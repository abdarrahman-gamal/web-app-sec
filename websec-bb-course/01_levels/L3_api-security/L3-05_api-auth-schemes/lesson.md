---
id: LSN-053
title: API Authentication Schemes (API Keys, Bearer JWT, OAuth2, HMAC, and mTLS)
level: 3
module: MOD-05
prereqs: [LSN-011, LSN-015, LSN-039, LSN-041]
concepts: [api-auth, api2, api-keys, bearer-tokens, oauth-scopes, hmac-signing, mtls, key-rotation]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0009, SRC-0011, SRC-0027, SRC-0041, SRC-0048, SRC-0067]
status: complete
verified: 2026-12-30
---

# `LSN-053`: مخططات مصادقة واجهات `API` (`API2:2023`)

بعد هذا الدرس ستستطيع مقارنة مخططات مصادقة `API` الخمسة الرئيسية (`API Keys`, `Bearer/JWT`, `OAuth 2.0 Scopes`, `HMAC Signatures`, `mTLS`)، وتحديد متى يكون كل مخطط مناسبًا أو غير كافٍ، وتشخيص أخطاء **`Broken Authentication` (`API2:2023`)** في الواجهات البرمجية، وتصميم دورة تدوير وحفظ مفاتيح آمنة.

## الهدف التعليمي

لا تُستخدم جلسات المتصفح (`Cookies`) دائمًا مع `APIs`. فالهواتف والخدمات البينية (`Server-to-Server`) والشركاء الخارجيون يستخدمون مفاتيح `API` ورموز `Bearer` و`OAuth 2.0` و`mTLS`. الخطأ الشائع هو الخلط بين **تحديد هوية التطبيق (`API Key`)** و**مصادقة المستخدم (`AuthN`)** أو ترك مفاتيح واسعة الصلاحيات دون انتهاء أو تدوير.

## المتطلبات

- إتمام [LSN-011](../../L0_foundations/L0-11_encoding-signing-randomness/lesson.md) و[LSN-015](../../L1_core-web-vulns/L1-03_sessions-and-jwt/lesson.md) و[LSN-039](../../L2_advanced-web/L2-11_oauth-oidc/lesson.md) و[LSN-041](../../L2_advanced-web/L2-13_jwt-advanced/lesson.md).

## الشرح النظري

### 1. مقارنة مخططات مصادقة `API` الخمسة (`SRC-0041`, `SRC-0048`)

| المخطط | الأنسب لـ | نقاط القوة | المزالق الشائعة |
|---|---|---|---|
| **`API Key`** | تتبع الاستهلاك / تعريف مشروع أو عميل عام | بسيط ومناسب للقياس (`Quota`) | **ليس مصادقة مستخدم قوية!** كثيرًا ما يُسرّب في `JS` أو `Git` أو يُرسل في `Query String` بلا تدوير |
| **`Bearer / JWT`** | عملاء `SPA` والجوال و`Microservices` | يدعم `iss`/`aud`/`exp`/`scope` القياسية | عمر طويل بلا إبطال، أخطاء `RFC 8725`, أو تخزين غير آمن في `localStorage` |
| **`OAuth 2.0`** (`RFC 9700`) | تفويض وصول محدود لطرف ثالث | تحكم دقيق بالصلاحيات (`Scopes`) و`PKCE` | إهمال فحص `scope` عند كل نقطة نهاية أو ضعف `redirect_uri` |
| **`HMAC Request Signing`** | تكاملات شركاء و`Webhooks` | يضمن سلامة **جسم الطلب** والتوقيت ضد التعديل وإعادة التشغيل | إغفال `Timestamp/Nonce` (إعادة تشغيل) أو مقارنة غير ثابتة الزمن (`LSN-011`) |
| **`mTLS` (شهادات متبادلة)** | اتصال `Server-to-Server` عالي الحساسية | مصادقة تشفيرية قوية جدًا على طبقة النقل (`Node-Level`) | تعقيد تدوير الشهادات، وضرورة عدم إغفال `AuthZ` داخل التطبيق |

```mermaid
flowchart TD
    Q["ما نوع المتصل بالـ API؟"] --> A["مستخدم بشري عبر تطبيق ويب/جوال"]
    Q --> B["تطبيق طرف ثالث يطلب وصولًا محدودًا"]
    Q --> C["خادم لشركاء / Webhook"]
    Q --> D["خدمات داخلية عالية الحساسية"]
    A --> A1["OAuth/OIDC + Access قصير (Cookie HttpOnly أو ذاكرة)"]
    B --> B1["OAuth 2.0 + PKCE + Scopes ضيقة"]
    C --> C1["HMAC-SHA256 مع Timestamp + Nonce + compare_digest"]
    D --> D1["mTLS + Service-Level AuthZ محلي"]
```

### 2. فرق حاسم: مفتاح `API` عام أم سري؟

تتكرر الإيجابيات الكاذبة في `Bug Bounty` عند العثور على مفتاح داخل ملفات `JavaScript`. يجب التحقق بوضوح:
- **مفتاح عام مقيّد (`Public Client Key`):** مثل معرّفات خرائط أو تحليلات مقيّدة بـ `HTTP Referrer` أو `Origin` ولا تمنح صلاحية قراءة بيانات خاصة أو تكلفة مالية عالية ← غالبًا **`Informative`/`N/A`**.
- **مفتاح سري خاص (`Secret Server Key`):** يمنح صلاحية قراءة/تعديل موارد خاصة أو استدعاء مزودي خدمات مدفوعين (`Billing`) أو الوصول لقواعد البيانات ← **خلل حقيقي يجب الإبلاغ عنه فورًا دون استخدامه لتغيير أي بيانات!**

### 3. دورة حياة المفاتيح والرموز الآمنة (`API2:2023`)

1. **توليد عبر `CSPRNG`** (`>= 32` بايت) وحفظ **تجزئة المفتاح فقط** في قاعدة البيانات (مثل `SHA-256` مع مقارنة ثابتة الزمن، أو مخزن أسرار متخصص `Secrets Manager`).
2. **عرض المفتاح مرة واحدة فقط** عند إنشائه (مثل `sk_live_...` مسبوقًا ببادئة لتمييز النوع والمسح التلقائي من تسريبات `Git`).
3. **أقل صلاحية (`Least Privilege Scopes`)**: لا تمنح `read:all write:all` لمفتاح مخصص لقراءة التقارير فقط.
4. **انتهاء صلاحية وتدوير (`Expiration & Rotation`)**: إتاحة إلغاء فوري للمفاتيح المسربة مع فترة تداخل قصيرة عند التدوير الدوري.
5. **عدم وضع المفتاح في `Query String`** (`?api_key=...`) بل في رأس `Authorization` فقط كي لا يظهر في السجلات وتاريخ المتصفح.

## كيف تعمل الميزة طبيعيًا؟

عند إنشاء تكامل شريك مع نظام مدفوعات، يصدر الخادم مفتاحًا ببادئة واضحة مقيدًا بـ `Scope` محدد وقائمة `IP` إن أمكن. يُرسَل المفتاح في رأس `Authorization: Bearer ...` عبر `HTTPS` فقط، ويُخزَّن مجزّأً على الخادم، ويوقَّع كل `Webhook` بـ `HMAC-SHA256` متضمّنًا `Timestamp` يُرفض إذا تجاوز نافذة قصيرة (مثل 5 دقائق) لمنع **`Replay Attacks`**.

## موضع الخلل وسببه

1. نقل `API Keys` داخل روابط `GET` (`Query String`) أو إيداعها في مستودع `Git` أو ملف `JS` عام.
2. قبول رمز `Bearer` في نقطة نهاية **دون التحقق من الـ `Scope`** الممنوح له (مثال: رمز `read:profile` ينجح في تنفيذ `DELETE /account`).
3. غياب `Timestamp`/`Nonce` في توقيعات `HMAC`، أو نسيان أن `mTLS` تحدد هوية **الخدمة** لا هوية **المستخدم النهائي**.
4. تعطيل فحص `AuthN` بالخطأ في نقطة بديلة أو قديمة (`v1`).

## سيناريو واقعي (مفاهيمي)

أضافت منصة تقارير ميزة `API Tokens` يختار فيها العميل صلاحية `reports:read` أو `admin:full`. لكن عند المراجعة (`CAP-01`) اتضح أن `Middleware` تتحقق فقط من أن المفتاح **موجود ونشط في قاعدة البيانات** دون قراءة عمود `scopes`! النتيجة: أي مفتاح محدود الصلاحية يتصرف كمفتاح كامل الصلاحيات (`API2`/`API5`).

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- راجع في مختبر **`VAmPI`** (`LAB-017`) أو مراجعة الكود (`CAP-01`) هل يُمرَّر المفتاح في `Header` أم `URL`، وهل يُتحقق من `scopes` و`exp` و`revocation` لكل مسار.
- **ضابط سلامة صارم:** إذا عثرت على مفتاح سري حي لبرنامج `Bug Bounty` في ملف عام أو مستودع، **لا تستخدمه لاستخراج بيانات عملاء أو تنفيذ عمليات مكلفة!** توقف فورًا وأبلغ الفريق بمكان وجود المفتاح منقّحًا (`<KEY_REDACTED>`).

## خطوات التطبيق العملية وفرز المفاتيح والـ `HMAC`/`SCIM` (`LAB-017`)

1. **جدول الفرز السريع لمفاتيح `API` المكتشفة داخل ملفات `JS` أو `Git` (قبل أن تضيع سمعتك بـ `N/A`!):**

| نوع البادئة / المفتاح | التقييم المعتاد | خطوة التحقق الآمنة (دون أي تعديل أو سحب عملاء!) |
|---|---|---|
| `NEXT_PUBLIC_*`, `GA_MEASUREMENT_ID`, `pk_live_*` (Stripe Publishable), `Sentry DSN` عام | **`Informative / N/A` غالبًا** | صُمّمت لتظهر للمتصفح؛ لا تقترح التبليغ عنها وحدها |
| **`sk_live_*`**, `AKIA...` (AWS), `ghp_...` / `github_pat_...`, `SUPABASE_SERVICE_ROLE_KEY`, مفتاح `OpenAI/Anthropic` | **حقيقي — قد يصل `High/Critical`** | **توقف!** لا تستخرج بيانات أو تستنزف رصيدًا؛ راجع `ROE` وأبلغ بالموقع منقّحًا (`<KEY_REDACTED>`) |
| `AIza...` (Google Maps / Firebase API Key) | يعتمد على القيود (`API/Referrer`) | اختبر **بملاحظة غير مكلفة** إن كانت قواعد `Firestore`/`RTDB` مفتوحة أو `Maps` غير مقيّدة بـ `HTTP Referrer`! |

2. **مواطن خلل حقيقية يغفل عنها الفحص السطحي في `2026`:**
   - **عزل رموز `SCIM` (`System for Cross-domain Identity Management`):** في منتجات `SaaS` (`Okta`/`Entra` provisioning)، يُمنَح كل مستأجر (`Tenant`) رمز `Bearer` لنقطة `/scim/v2/Users`. جرّب (بين مؤسستيك التجريبيتين فقط!) استخدام رمز `SCIM` للمؤسسة `A` لتعديل/قراءة مستخدم في المؤسسة `B`، أو تصعيد دور إلى `admin` عبر `PATCH /scim/v2/Users/{id}`! راجع قسم `SCIM` في [MOD-STACK-2026](../../../06_modern-stack-2026/README.md).
   - **أخطاء `HMAC` في `Webhooks` و`API Signing`:**

```http
POST /webhooks/billing HTTP/1.1
Host: target.invalid
X-Signature: sha256=<SIGNATURE_REDACTED>
X-Timestamp: 1735680000
Content-Type: application/json

{"event":"invoice.paid","id":"inv_123"}
```

افحص ثلاث نقاط في الكود/المختبر: (1) هل يُقبل **نفس الطلب حرفيًا** بعد أكثر من 5–10 دقائق (`Replay Attack` لغياب فحص `Timestamp`/`Nonce`)؟، (2) هل تتجاهل دالة التوقيع جزءًا من الجسم (`Raw Body` مقابل `Parsed/Re-serialized JSON` `Canonicalization Bug`)؟، (3) هل يؤدي إرسال `X-Signature: ""` أو حذف الرأس إلى تجاوز شرط `if sig:` في الكود؟
   - **تفاعل `Cookie` مع `Bearer` (`CSRF` غير متوقع!):** أحيانًا تقبل `API` **إما** `Authorization: Bearer` **أو** `Cookie: session=...`؛ إذا جربت إزالة رأس `Authorization` في `Repeater` وبقيت الكوكي تعمل، فالنقطة أصبحت قابلة لفحص **`CSRF`**!
   - **تصعيد `OAuth Scope`:** ولّد رمزًا تجريبيًا بنطاق `read:profile` فقط، وحاول به استدعاء `DELETE` أو `POST` إداري للتحقق مما إذا كان الـ `Middleware` يفحص وجود الرمز فقط دون عمود `scopes`.

3. **سير عمل المراجعة والتقارير:** استخدم `VAmPI` (`LAB-017`) لاختبار كشف مسارات بلا مصادقة أو رموز طويلة العمر، واستعن بملاحظات **`API Keys` / `Multi-Tenant AuthZ`** في [REF-004](../../../07_reference/specializations-and-edge-cases.md). وتذكّر: الإبلاغ عن «لا يوجد `exp` على مفتاح `API`» وحده يُغلق `Informative` غالبًا ما لم يُقترن بتسريب فعلي أو فشل إلغاء بعد الحذف (`Revocation Bypass`).

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-017` (`VAmPI`, `SRC-0067` — محلي عبر `Docker`، `manual_pull_required` وفق `GAP-001`) ومراجعة `APIsec University` (`SRC-0069`).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-05.md](../../../04_solutions/SOL-L3-05.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تختار مخطط المصادقة المناسب لكل حالة، وتميز المفاتيح العامة المقيّدة عن السرية، وتراجع `scopes` و`Replay` وتدوير المفاتيح.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن كل `API Key` داخل `JS` كثغرة `Critical` | تحقق أولًا من نوعه وصلاحياته وتقييد `Origin` قبل التصنيف |
| استخدام `API Key` ثابت مشترك بدل `OAuth` للمستخدمين | لا يوفر عزلًا ولا انتهاء ولا تحكمًا دقيقًا بالصلاحيات لكل مستخدم |
| التحقق من صحة `HMAC` بلا `Timestamp`/`Nonce` | يترك الباب مفتوحًا لإعادة إرسال نفس الرسالة الموقّعة (`Replay`) |

## مصادر مرجعية محققة

- `SRC-0009`: [RFC 9700 — OAuth 2.0 Security BCP](https://www.rfc-editor.org/info/rfc9700).
- `SRC-0011`: [RFC 8725 — JWT BCP](https://www.rfc-editor.org/rfc/rfc8725.html).
- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/).
- `SRC-0041`: [OWASP Authentication Patterns Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Patterns_Cheat_Sheet.html).
- `SRC-0048`: [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) فرز 5 أنواع مفاتيح `API` (`NEXT_PUBLIC_`/`pk_live_` مقابل `sk_live_`/`service_role`/`AIza`) بدقة دون تضخيم أو استغلال ضار، (2) اختبار فجوات `OAuth Scope` و`Cookie vs Bearer CSRF` و`HMAC Replay/Canonicalization` و`SCIM` بين حسابيك/مؤسستيك التجريبيتين، (3) كتابة تقرير موجز يتضمن تنقيح المفاتيح (`<KEY_REDACTED>`) *(دورة حياة المفاتيح إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
