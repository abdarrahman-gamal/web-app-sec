---
id: LSN-058
title: Parameter Mining and Hidden Input Analysis (Authorized Methodology)
level: 4
module: MOD-06
prereqs: [LSN-049, LSN-050, LSN-057]
concepts: [parameter-mining, hidden-params, mass-assignment, headers, response-diffing, roe]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0026, SRC-0049, SRC-0050, SRC-0058]
status: complete
verified: 2026-12-30
---

# `LSN-058`: تعدين المعاملات وتحليل المدخلات المخفية (`Parameter Mining`)

بعد هذا الدرس ستستطيع استخراج المعاملات والرؤوس غير الموثقة بطرق هادئة ومنضبطة (**من `JS`, `OpenAPI`, واستجابات `GET` نفسه!**)، وتحديد الفرق بين معلمة عادية غير مستعملة ومعلمة **تؤثر فعليًا على سلوك التطبيق** (`Response Diffing`)، والالتزام بضوابط `ROE` لتجنب الفحص الصاخب.

## الهدف التعليمي

المعاملات الظاهرة في النموذج الرسمي (مثل `name` و`email`) يفحصها كل الباحثين منذ اليوم الأول. لكن كثيرًا من أطر العمل ونقاط النهاية تقبل **معاملات اختيارية أو داخلية أو رؤوس `HTTP` غير ظاهرة** (مثل `debug`, `include`, `role`, `tenant_id`, `callback`, `X-Forwarded-Host`) تغيّر سلوك المسار أو تكشف `Mass Assignment` أو `SSRF` أو `Cache Poisoning`!

## المتطلبات

- إتمام [LSN-049](../../L3_api-security/L3-01_rest-and-openapi/lesson.md) و[LSN-050](../../L3_api-security/L3-02_mass-assignment-bopla/lesson.md) و[LSN-057](../L4-02_js-analysis/lesson.md).

## الشرح النظري

### 1. أين تعيش المعاملات المخفية؟ (مصادر ذكية بلا تخمين أعمى)

| المصدر | كيف تستخرج منه المعاملات؟ | نوع الثغرة المرشح غالبًا |
|---|---|---|
| **استجابات `GET` لنفس الكائن** | أسماء مفاتيح `JSON` العائدة (`status`, `tier`, `org_id`, `is_verified`) | `Mass Assignment / BOPLA` (`API3:2023`) |
| **حزم `JavaScript` و`Source Maps`** | كائنات `params`, `query`, `payload`, وتعريفات نماذج الواجهة (`TypeScript/DTO`) | `BOLA`, `Open Redirect`, `SSRF`, `Filter Injection` |
| **مواصفات `OpenAPI` أو `GraphQL` أو `v1` القديمة** | حقول اختيارية أو مهملة (`deprecated: true`) | `API9:2023`, `BFLA` |
| **رسائل خطأ التحقق (`Validation Errors`)** | أخطاء `JSON` تشرح الحقول المطلوبة أو المرفوضة (`required`, `unknown field`) | كشف بنية المخطط الداخلي |
| **رؤوس `HTTP` القياسية** | `Origin`, `X-Forwarded-Host`, `Accept-Language`, `Accept` | `CORS`, `Host Header`, `Cache Poisoning` |

```mermaid
flowchart LR
    S["مصادر المعاملات (GET JSON / JS / OpenAPI / Errors)"] --> C["قائمة مرشحات صغيرة ومخصصة للسياق"]
    C --> B["Baseline Request (بدون تعديل)"]
    B --> T["اختبار هادئ لمرشح واحد فقط (حسابك التجريبي!)"]
    T --> D{"هل تغيّر السلوك (Status / Length / Body / Cache / Error)؟"}
    D -->|لا| N["توثيق كمعامل غير مؤثر (Negative Testing)"]
    D -->|نعم| P["تحليل السبب الجذري والأثر الأمني"]
```

### 2. الفرق بين `Parameter Mining` السياقي والتخمين العشوائي الصاخب

| البُعد | التخمين العشوائي بقوائم ضخمة | التعدين السياقي الذكي |
|---|---|---|
| عدد الطلبات | آلاف الطلبات (يثقل الخادم وقد يخالف `ROE`) | عشرات قليلة موجهة ومبنية على بنية التطبيق |
| معدل النتائج المفيدة | منخفض جدًا مع ضجيج عالٍ | **أعلى بكثير** لأن الأسماء مستوحاة من الكود والاستجابات |
| توافق `ROE` | قد يُرفض كـ `Automated Scanning` | هادئ ويدوي ومتوافق مع معظم البرامج |

### 3. ما المؤشرات الحقيقية التي تثبت قبول الخادم للمعاملة؟

لا يعني إرسال `?foo=1` ورجوع `200 OK` أن الخادم قبلها! قد يكون تجاهلها تمامًا. ابحث عن **دليل تغيّر سلوكي حقيقي (`Behavioral Delta`)**:
1. تغيّر **رمز الحالة** (مثلًا من `200` إلى `400`/`422`/`403` برسالة تحقق تخص تلك المعلمة).
2. تغيّر **قيمة حقل** في الاستجابة أو سجل لاحق (في `POST`/`PATCH` على حسابك التجريبي!).
3. **انعكاس القيمة** داخل `HTML` أو `Location` أو رابط `canonical` (مرشح `XSS`/`Open Redirect`/`Cache Poisoning`).
4. **اختلاف زمن أو حجم/محتوى** الاستجابة بين قيمة صالحة وأخرى غير صالحة (مثل `sort=date` مقابل `sort=invalid`).

## كيف تعمل الميزة طبيعيًا؟

في تطبيق محصّن ضد المعاملات غير الموثقة، يعتمد كل مسار مخططًا صارمًا (`Pydantic extra="forbid"` / `Zod .strict()`)، يتجاهل أو يرفض (`400`) أي معامل غير مصرح به، ويستخدم قائمة بيضاء لحقول الترتيب والفلترة، ولا يسمح بأي معامل `debug` أو `preview` في بيئة الإنتاج.

## موضع الخلل وسببه

1. استخدام نفس الكائن الداخلي لقبول طلبات الإنشاء والتعديل معًا (`Mass Assignment`).
2. ترك معاملات تشخيص أو تبديل لغة أو قالب (`debug=true`, `format=xml`, `redirect=...`) فعّالة في الإنتاج دون حماية.
3. قبول رؤوس `X-*` لتحديد النطاق أو الدور أو `IP`.

## سيناريو واقعي (مفاهيمي)

أثناء فحص نقطة `GET /api/v2/profile` داخل مختبر مصرح به، لاحظ باحث أن الاستجابة تحوي حقلًا اسمه `"export_format_hint"` وحقلًا آخر `"account_tier": "free"`. بدل تشغيل قائمة عشوائية من 5000 كلمة، اختبر الباحث بهدوء إضافة `account_tier` في طلب `PATCH /api/v2/profile` لحسابه التجريبي و`?format=xml` في مسار التصدير. هنا يُكتشَف خلل `Mass Assignment` أو `XXE` بأقل من 5 طلبات هادئة!

## طرق الاكتشاف (المصرح بها)

- التزم بقائمة `ROE`: إذا حظر البرنامج الأدوات الآلية لتعدين المعاملات (مثل `Arjun`/`ffuf`)، اعتمد **يدويًا بالكامل** على `GET JSON` و`JS` و`OpenAPI` و`Repeater`/`Replay`.
- لا تغيّر معاملات حساسة مثل `balance` أو `plan` على حسابات غير مملوكة لك، ولا ترسل `debug` أو تغييرات تؤثر على بيانات مشتركة.
- وثّق المعاملات التي لم تؤثر كـ `Negative Testing` لتجنب تكرار الفحص.

## خطوات التطبيق العملية

1. خذ استجابة `JSON` من مختبر محلي (`Juice Shop` أو `VAmPI`) واستخرج منها قائمة المرشحات المنطقية للكتابة في `PATCH`/`PUT`.
2. طبّق منهج `Baseline -> Single Change -> Delta Check` كما في [exercises.md](exercises.md).
3. تحقق من الفارق بين التغيير المؤقت في الواجهة والتغيير الدائم في قاعدة البيانات عبر طلب `GET` لاحق من جلسة نظيفة قبل تسجيل أي ملاحظة أمنية.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-015` (بالإضافة إلى `LAB-016`/`LAB-017` عند تشغيل `Docker Desktop` محليًا — `SRC-0066`, `SRC-0067`).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L4-03.md](../../../04_solutions/SOL-L4-03.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تبني قائمة مرشحات ذكية من `GET`/`JS`/`OpenAPI`، وتثبت قبول المعاملة بدليل `Behavioral Delta` لا بمجرد `200 OK`، وتلتزم بحدود `ROE`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `200 OK` عند إضافة `?admin=1` يعني نجاح الاختراق | قد يكون الخادم تجاهل المعلمة تمامًا؛ تحقق من `Behavioral Delta` الفعلي |
| تشغيل أدوات تخمين ضخمة على برامج تمنع الأتمتة | استخدم التعدين السياقي اليدوي من `JS` و`GET JSON` و`OpenAPI` |
| تغيير عدة معاملات في طلب واحد | غيّر معلمة واحدة فقط لتحديد أيها سببت الفرق |

## مصادر مرجعية محققة

- `SRC-0026`: [OWASP WSTG](https://owasp.org/projects/web-security-testing-guide).
- `SRC-0049`: [OWASP REST Assessment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Assessment_Cheat_Sheet.html).
- `SRC-0050`: [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet).
- `SRC-0058`: [HackerOne Defining Scope](https://docs.hackerone.com/en/articles/8494552-defining-scope).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) استخلاص 5 مرشحات معاملات ذكية من `GET JSON` و`JS`، (2) تمييز القبول الفعلي من تجاهل الخادم عبر `Behavioral Delta`، (3) تبرير رفض التخمين الصاخب، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
