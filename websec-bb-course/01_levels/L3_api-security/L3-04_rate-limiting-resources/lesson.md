---
id: LSN-052
title: API Rate Limiting and Unrestricted Resource Consumption (API4:2023)
level: 3
module: MOD-05
prereqs: [LSN-014, LSN-049, LSN-051]
concepts: [rate-limiting, api4, resource-consumption, pagination, timeouts, ip-spoofing, otp-protection]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027, SRC-0048, SRC-0066, SRC-0067]
status: complete
verified: 2026-12-30
---

# `LSN-052`: حدود المعدل (`Rate Limiting`) واستهلاك الموارد (`API4:2023`)

بعد هذا الدرس ستستطيع شرح أبعاد **`Unrestricted Resource Consumption` (`API4:2023`)** التي تتجاوز مجرد "عدد الطلبات في الثانية" (مثل `Pagination`, حجم الملف/الجسم، تكلفة التصدير، و`OTP`/الرسائل المكلفة)، وتشخيص أخطاء تطبيق `Rate Limit` (الثقة بـ `X-Forwarded-For`، وتطبيقه بالـ `IP` فقط دون الهوية)، والتزام ضوابط السلامة الصارمة بعدم تنفيذ اختبارات `DoS` على الإنتاج.

## الهدف التعليمي

كثير من المبتدئين يظنون أن غياب `Rate Limiting` يعني "هجوم `DoS`" أو "تخمين كلمات مرور" فقط. في `API4:2023` (`SRC-0027`) الصورة أوسع: غياب حدود الموارد قد يؤدي لاستنزاف مالي (إرسال `SMS`/`Email` مكلفة، استدعاءات `LLM/AI` أو خرائط)، أو كشف آلاف السجلات بطلب واحد (`page_size=100000`)، أو تخمين رموز قصيرة (`OTP`).

## المتطلبات

- إتمام [LSN-014](../../L1_core-web-vulns/L1-02_authentication/lesson.md) و[LSN-049](../L3-01_rest-and-openapi/lesson.md) و[LSN-051](../L3-03_bola-and-bfla/lesson.md).

## الشرح النظري

### 1. أبعاد `API4:2023` الأربعة (`OWASP`, `SRC-0027`)

| البُعد | مثال معماري للخلل | الضابط المعماري الصحيح |
|---|---|---|
| **1. معدل الطلبات (`Rate Limit`)** | غياب حد على `Login`, `OTP`, `SMS`, `Password Reset`, أو عمليات مكلفة | حدود لكل **حساب/مفتاح `API`** + لكل `IP` حقيقي موثوق (في مخزن مركزي كـ `Redis`) |
| **2. حجم الاستجابة والـ `Pagination`** | قبول `?limit=999999` يعيد كامل الجدول في طلب واحد | فرض سقف أقصى صارم (مثال: `limit = min(max(req_limit, 1), 100)`) |
| **3. حجم الطلب والمهل (`Size & Timeouts`)** | قبول جسم `JSON` ضخمة أو رفع ملفات بلا سقف أو غياب مهلة `timeout` | حدود `max_body_size` و`timeout` و`Concurrency` على بوابة `API` |
| **4. التكلفة التشغيلية (`Billing / Third-Party APIs`)** | تكرار طلب يولّد `PDF` ثقيل أو يرسل `SMS` عبر مزود مدفوع | `Quota` لكل حساب يوميًا/شهريًا + `CAPTCHA`/تحقق إنساني عند اللزوم |

```mermaid
flowchart TD
    R["طلب API"] --> GW["API Gateway (حد الحجم + المهلة + Rate Limit حسب IP الموثوق)"]
    GW --> APP["الخدمة (Rate Limit حسب الحساب/المستأجر + سقف Pagination)"]
    APP --> QUOTA{"هل العملية مكلفة (SMS / Email / Export / AI)؟"}
    QUOTA -->|نعم| Q["تطبيق Quota يومي + قفل/إبطاء تصاعدي"]
    QUOTA -->|لا| OK["معالجة آمنة وإرجاع 429 عند تجاوز الحد"]
```

### 2. أخطاء تصميم `Rate Limiting` الشائعة

| الخطأ | لماذا يفشل؟ | الإصلاح |
|---|---|---|
| **تطبيق الحد على `X-Forwarded-For` غير الموثوق** | يستطيع العميل تزييف رأس `HTTP` ليبدو وكأنه من `IP` مختلف في كل طلب | اشتقاق `IP` من اتصال المقبس أو من `Trusted Proxy` يضيف/يعيد كتابة الرأس فقط |
| **الحد حسب `IP` فقط دون `User/Account ID`** | لا يوقف طلبات موزعة تستهدف حسابًا واحدًا (`OTP` أو استعادة كلمة مرور) | تطبيق حد مزدوج (`Per-Account` + `Per-IP`) |
| **حفظ العدادات في ذاكرة خادم واحد (`In-Memory`)** | مع 4 نسخ خوادم يتضاعف الحد 4 مرات أو يتباين | استخدام مخزن مركزي مشترك (مثل `Redis`) بعمليات ذرية |
| **تأمين `/api/v2/otp` ونسيان `/api/v1/otp`** | يعود نفس الخطر عبر `API9:2023` | فرض السياسة على كل الإصدارات أو إغلاق القديم |

### 3. التقييم المهني الصادق في `Bug Bounty`

**ملاحظة `Triage` مهمة:** كثير من برامج `Bug Bounty` تستبعد صراحةً تقارير "غياب `Rate Limiting` العام" أو `DoS`. يصبح التقرير مقبولًا ومؤثرًا غالبًا عندما يثبت **أثرًا ملموسًا دون إضرار** على تدفق حساس (مثل غياب حد على `OTP` قصير مكوّن من 4–6 أرقام على **حسابك التجريبي فقط** أو ميزة إرسال مكلفة محدودة الإثبات، أو إذا لم يكن البند في قائمة الاستثناءات `Core Ineligible Findings`).

## كيف تعمل الميزة طبيعيًا؟

عندما يطلب مستخدم تحديث الصفحة أو استعلام القائمة، يرد الخادم برمز `429 Too Many Requests` مع رأس `Retry-After` فور تجاوز الحد المضبوط في `Redis`. وتقتصر استعلامات القوائم على حد أقصى (`limit <= 100`) مع `Cursor Pagination` لمنع مسح الجداول بعمق كبير.

## موضع الخلل وسببه

1. الثقة برأس `X-Forwarded-For` أو `Client-IP` قادم من العميل مباشرةً.
2. استخدام `limit` قادم من `Query String` بلا سقف أعلى (`max`).
3. نسيان فرض `Quota` على الوظائف التي تتصل بمزودي `SMS` أو `Email` أو خدمات مدفوعة.

## سيناريو واقعي (مفاهيمي)

تطبيق حجز مطاعم فرض حدًا أقصى 5 محاولات لتحقق رمز `OTP` على مستوى `IP` لكنه اعتمد على قيمة رأس `X-Forwarded-For` بدون قائمة `Trusted Proxies`. في الوقت نفسه سمحت نقطة `GET /api/reviews?limit=50000` بسحب آلاف المراجعات دفعة واحدة. **الإصلاح:** إزالة الثقة برأس العميل، فرض الحد على `account_id` و`IP` الحقيقي داخل `Redis`، وتحديد سقف `limit <= 50`.

## طرق الاكتشاف (المصرح بها وضوابط السلامة الصارمة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن `X-Forwarded-For`, `limit`, `page_size`, `timeout`, ومكتبات `limiter` للتأكد من وجود مخزن مشترك وسقوف ثابتة.
- **في برامج `Bug Bounty`:** **ممنوع إطلاقًا** تنفيذ اختبارات حمل أو `DoS` أو إرسال مئات رسائل `SMS`/`Email` حقيقية (تلك تكلفة مالية وإزعاج مباشر لمستخدمين آخرين!). اختبر بعينة صغيرة محدودة جدًا (على حسابك التجريبي فقط) وراجع `ROE` لمعرفة ما إذا كان غياب `Rate Limit` مستثنى أصلًا أم مقبولًا.

## خطوات التطبيق العملية وقائمة تجاوز `Rate Limit` (`LAB-017` / `PortSwigger`)

1. **مصفوفة تجاوز حدود المعدل القياسية (اختبرها بعينة صغيرة غير مزعجة على حسابك التجريبي/المختبر فقط!):**

| التقنية | مثال `HTTP` خام في `Repeater` / `Turbo Intruder` | لماذا تنجح أحيانًا؟ |
|---|---|---|
| **تزييف رؤوس `IP`** | `X-Forwarded-For: 1.2.3.4` · `X-Originating-IP` · `X-Real-IP` · `True-Client-IP` · `Forwarded: for=1.2.3.4` | تطبيق الحد على رأس غير موثوق بدل اتصال الـ `Socket` الحقيقي |
| **تطبيع المسار (`Path Normalization`)** | `/api/otp/` أو `/api//otp` أو `/api/OTP` أو `/api/otp.json` أو `/api/otp?x=1` | تطابق قاعدة `WAF`/البوابة حرفيًا مع مسار واحد بينما يمرر `Router` الكل لنفس الدالة |
| **تباين العميل (`Web` مقابل `Mobile/v1`)** | إرسال نفس العملية عبر `/api/v1/...` أو نقطة تطبيق `iOS`/`Android` | تطبيق الحد على واجهة الويب فقط ونسيان مسار الجوال أو الإصدار القديم! |
| **شرائح `IPv6` أو تبديل الحالة** | تغيّر العنوان ضمن `/64` (أو تبديل `Trailing Space` في البريد/المستخدم) | حساب العداد بالبريد حرفيًا دون `trim()/lower()` |
| **سباق متوازٍ (`Race` / `Single-Packet`)** | إرسال `10` محاولات `OTP` متزامنة بـ **`Turbo Intruder`** أو `Send group in parallel` | قراءة العداد `attempts < 5` قبل تحديثه الذري في قاعدة البيانات! |
| **تضخيم `GraphQL Aliases`** | `a1: verifyOtp(...), a2: verifyOtp(...), ...` في طلب `POST` واحد | `Rate Limit` يحسب عدد طلبات `HTTP` لا عدد العمليات بداخلها (`LSN-054`) |

2. **مثال رأس `HTTP` خام لفحص `X-Forwarded-For` على مختبر `PortSwigger` (`Password brute-force protection bypass via IP header`):**

```http
POST /login HTTP/1.1
Host: LAB_HOST.web-security-academy.net
X-Forwarded-For: 127.0.0.1
Content-Type: application/x-www-form-urlencoded

username=carlos&password=wrongpassword
```

3. **تقارير `HackerOne` حقيقية لدراسة الأثر المقبول:** [Courier #1067533](https://hackerone.com/reports/1067533) (`X-Forwarded-For` لتجاوز `Rate Limit`) · [Slack #165727](https://hackerone.com/reports/165727) (`iOS API` بلا حد معدل مماثل لـ `Web`) · [Algolia #128777](https://hackerone.com/reports/128777) (تجاوز حد `OTP`/مصادقة) · [Smule #903363](https://hackerone.com/reports/903363) (تخمين `OTP` لغياب حد فعلي).
4. **تنبيه عملي:** قبل أي فحص في برنامج حي، اقرأ قسم **`Out of Scope` / `Core Ineligible Findings`**. إذا استثنى البرنامج `Missing Rate Limiting` و`SMS Bombing`، فلا تُرسل تقارير عنه؛ وجّه وقتك نحو **`OTP` 4–6 أرقام على حسابك التجريبي فقط** أو **`Race Condition`** على الرصيد/القسائم (`LSN-035`)!
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) لفرز `Rate Limit` في 3 دقائق:**
   - **الخطوة 1:** أرسل `6–8` محاولات خاطئة فقط على **حسابك التجريبي** في `OTP` أو `Reset Password`؛ لا تتجاوز `15` طلبًا إذا لم يظهر `429`!
   - **الخطوة 2:** إذا ظهر `429`, غيّر متغيرًا واحدًا فقط في كل تجربة: أضف `X-Forwarded-For: 1.2.3.4` ← أضف مسافة أو غيّر حالة الحرف في البريد ← جرّب مسار `/api/v1/` أو نهاية `.json` ← جرّب `Send group in parallel` بـ `5` طلبات.
   - **الخطوة 3:** إن تمكنت من تنفيذ `10` محاولات ناجحة دون حظر فعلي على `OTP` قصير `4` أرقام أو `2FA`، احسب احتمال النجاح رياضيًا (`10000` احتمال) وأرفقه مع لقطات `429` التي جرى تجاوزها دون لمس حساب أي مستخدم حقيقي!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-017` (`VAmPI`, `SRC-0067` و`crAPI`, `SRC-0066` — محلي عبر `Docker`، `manual_pull_required` وفق `GAP-001`).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-04.md](../../../04_solutions/SOL-L3-04.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تعالج أبعاد `API4:2023` الأربعة كلها، وتكتشف أخطاء `X-Forwarded-For` و`In-Memory Counter` و`Pagination`, وتلتزم بسلامة عدم إجراء `DoS`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن غياب `Rate Limit` على صفحة بحث عامة دون قراءة الاستثناءات | غالبًا `N/A`/`Informative` ويؤذي سمعتك |
| إرسال مئات رسائل `SMS` لإثبات عدم وجود حد | مخالفة `ROE` وإضرار مالي مباشر؛ اقتصر على أقل تحقق مصرح به أو التقرير المعماري |
| الظن أن `Rate Limit` بالـ `IP` فقط تحمي رمز `OTP` | يجب تطبيق حد **لكل حساب (`Per-Account`)** مع تدوير وإبطال الرمز بعد محاولات محدودة |

## مصادر مرجعية محققة

- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/) (`API4:2023`).
- `SRC-0048`: [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
- `SRC-0066`: [OWASP crAPI](https://github.com/OWASP/crAPI).
- `SRC-0067`: [VAmPI](https://github.com/erev0s/VAmPI).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبر تجاوز حد المحاولات في `PortSwigger Authentication` (باستخدام `X-Forwarded-For` أو تجميع `JSON`/مسارات) وحفظ الطلب الخام في `Repeater`/`Turbo Intruder`، (2) تطبيق مصفوفة التجاوز الست (`IP Headers`, `Path Normalization`, `Mobile/v1`, `Trim/Case`, `Single-Packet Race`, `GraphQL Aliases`)، (3) كتابة تقرير موجز يثبت أثرًا فعليًا دون `DoS` *(دالة `Pagination` الآمنة إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
