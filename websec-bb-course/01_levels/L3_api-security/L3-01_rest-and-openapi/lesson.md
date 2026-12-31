---
id: LSN-049
title: REST APIs, OpenAPI/Swagger Contracts, and Inventory Management
level: 3
module: MOD-05
prereqs: [LSN-001, LSN-008, LSN-013]
concepts: [rest, openapi, swagger, api-inventory, api9, api-versioning, schema-drift, shadow-apis]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0013, SRC-0027, SRC-0048, SRC-0049, SRC-0066, SRC-0069, SRC-0070]
status: complete
verified: 2026-12-30
---

# `LSN-049`: أمن `REST APIs` وملفات `OpenAPI/Swagger`

بعد هذا الدرس ستستطيع قراءة مواصفة **`OpenAPI`** (`v3.x`) لاستخراج المخطط الكامل لنقاط النهاية والمعاملات وطرق المصادقة، واكتشاف انحراف المخطط (`Schema Drift`) والواجهات المنسية أو القديمة (`Shadow / Legacy APIs` — `API9:2023`)، وتمييز الأخطار المعمارية في عقود `REST` وفق **`OWASP REST Security / Assessment`** (`SRC-0048`, `SRC-0049`).

## الهدف التعليمي

تختلف مراجعة `REST API` عن اختبار صفحات `HTML` في أن الـ `API` مصممة للاستهلاك البرمجي عبر `JSON` والعقود القياسية (`OpenAPI`/`Swagger`). عندما يتطور المنتج بسرعة، تتراكم إصدارات قديمة (`v1`, `v2`, `beta`) ونقاط غير موثقة (`Shadow APIs`) يقل عنها الفحص الأمني، فتظهر ثغرات التفويض وكشف البيانات في الزوايا المنسية لا في الواجهة الرسمية.

## المتطلبات

- اجتياز بوابة `G-L2` (`ASM-003`) وإتمام [LSN-001](../../L0_foundations/L0-01_http-https/lesson.md) و[LSN-008](../../L0_foundations/L0-08_backend-and-databases/lesson.md) و[LSN-013](../../L1_core-web-vulns/L1-01_lab-recon/lesson.md).

## الشرح النظري

### 1. تشريح مواصفة `OpenAPI` (`SRC-0013`)

توفر مواصفة **`OpenAPI Specification v3.2.1`** وصفًا قياسيًا يقرؤه الإنسان والآلة لكل قدرات `HTTP API`:

```mermaid
flowchart LR
    OAS["ملف OpenAPI (JSON / YAML)"] --> P["paths (المسارات + الطرق GET/POST/PUT/DELETE)"]
    OAS --> S["components.schemas (بنية الكائنات والحقول)"]
    OAS --> SEC["securitySchemes / security (نوع المصادقة المطلوب)"]
    OAS --> SRV["servers (بيئات الإنتاج / الاختبار)"]
    P --> R["مقارنة العقد المعلن مع السلوك الفعلي (Schema Drift)"]
    SEC --> R
```

| القسم داخل `OpenAPI` | ما الذي يراجعه متخصص أمن `API`؟ | الخطر المحتمل |
|---|---|---|
| `servers` | هل تضم روابط لبيئات `staging` أو `internal` غير مقصودة؟ | `API9:2023` (إدارة أصول وإصدارات غير سليمة) |
| `paths` | ما الطرق الحساسة (`PUT`/`PATCH`/`DELETE`) والمسارات الإدارية أو القديمة (`v1`)؟ | تباين قواعد التفويض أو نسيان إيقاف مسار قديم |
| `security` | هل يوجد مسار نُسي له `security` فصار متاحًا دون مصادقة؟ | خلل `Broken Authentication` (`API2:2023`) أو `BFLA` |
| `components.schemas` | ما الحقول المعلنة كـ `readOnly` (مثل `role`, `id`, `balance`)؟ | مرشحات عالية القيمة لفحص `Mass Assignment` (`LSN-050`) |
| `responses` | هل توثّق الاستجابة حقولًا خاصة أكثر مما تحتاجه الواجهة؟ | تسريب بيانات زائدة (`BOPLA` / `Excessive Data Exposure`) |

### 2. انحراف المخطط (`Schema Drift`) والواجهات الظلّية (`Shadow APIs` — `API9:2023`)

يُعدّ **`Improper Inventory Management` (`API9:2023`)** من أكثر المشكلات انتشارًا في الشركات السريعة النمو:

| النمط | الوصف | لماذا يتجاوز المراجعات المعتادة؟ |
|---|---|---|
| **`Legacy Versioning`** | إبقاء `/api/v1/` حيًا بجانب `/api/v2/` | تُضاف الضوابط الجديدة (`Rate Limit`, `AuthZ`, `DTO`) إلى `v2` وتُنسى `v1` |
| **`Shadow / Undocumented APIs`** | مسارات تُستخدم من تطبيق الجوال أو أداة داخلية ولا تظهر في `OpenAPI` | لا تشملها مراجعات العقود الآلية أو الاختبارات الدورية |
| **`Debug / Docs Exposure`** | نشر `/swagger-ui`, `/openapi.json`, `/actuator` للعموم دون قصد | كشف خريطة كاملة أو إعدادات تشخيص داخلية في بيئة إنتاجية |
| **`Method Confusion`** | توثيق `GET` فقط مع ترك `PUT`/`DELETE` فعالة | تجاوز ضابط فُرض على الطريقة الموثقة فقط |

### 3. الضوابط الأساسية لتأمين `REST APIs` (`SRC-0048`)

1. **فرض `HTTPS` حصريًا** ورفض الاتصالات غير المشفرة لحماية الرموز والمفاتيح.
2. **التفويض المحلي عند كل نقطة نهاية (`Local Endpoint AuthZ`):** عدم الاتكاء وحده على `API Gateway`، وفحص الملكية والدور لكل مسار وطريقة.
3. **التحقق الصارم من المخطط والـ `Content-Type`:** رفض أي `Content-Type` غير متوقع (`415 Unsupported Media Type`)، ورفض الحقول غير المعرّفة في الـ `Schema` (`additionalProperties: false`).
4. **جرد وإيقاف الإصدارات القديمة (`Lifecycle Sunset`)** وربط ملف `OpenAPI` تلقائيًا ببوابة `API` في خط أنابيب `CI/CD`.
5. **توحيد معالجة الأخطاء:** عدم إعادة `Stack Traces` أو استثناءات داخلية في استجابات `4xx`/`5xx`.

## كيف تعمل الميزة طبيعيًا؟

في مؤسسة ناضجة أمنيًا، يُحفَظ ملف `openapi.yaml` داخل مستودع الكود كمصدر حقيقة واحد (`Single Source of Truth`). عند كل تحديث، يولّد خط البناء (`CI`) اختبارات توافق تتحقق أن جميع النقاط المنشورة موثقة، وأن كل نقطة خاصة تحمل سياسة `security` واضحة، وتُغلق الإصدارات القديمة بعد فترة انتقال معلنة مع عدم نشر لوحات `Swagger UI` الداخلية على الإنترنت العام.

## موضع الخلل وسببه

1. توثيق `OpenAPI` يدوي منفصل عن الكود، مما يسبب **انجرافًا مستمرًا** بين ما يظن الفريق أنه منشور وما يعمل فعليًا.
2. إبقاء مسارات `v1`/`beta`/`dev` تعمل على نفس قاعدة البيانات الحية لتوافق عميل قديم واحد.
3. قبول طرق `HTTP` غير موثقة أو `Content-Type` غير متوقع (`application/xml` بدل `application/json`).
4. الاعتقاد بأن وجود ملف `OpenAPI` متاحًا عامًا هو وحده "ثغرة `Critical`". (في الحقيقة، يكون مقصودًا في الـ `APIs` العامة؛ الخطر الفعلي هو كشف مسارات **غير محمية** أو **بيئات داخلية** أو **أسرار**).

## سيناريو واقعي (مفاهيمي)

أطلقت شركة ميزة حذف الحساب والملفات عبر `/api/v2/users/me` محمية بمصادقة وتفويض و`Rate Limiting`. لكن أثناء تحليل تطبيق الويب وملفات `OpenAPI` القديمة في مختبر `crAPI` (`LAB-016`) أو `VAmPI` (`LAB-017`)، يتبيّن أن المسار القديم `/api/v1/users/{id}` لا يزال يعمل ويقبل طلبات دون نفس القيود الحديثة. هنا تكمن قيمة مقارنة **الإصدارات والطرق** لا فحص المسار الحالي وحده.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- ابحث في `HTTP History` ومخرجات `JavaScript` المصرّح بفحصها عن مراجع `/openapi.json`, `/swagger.json`, `/api-docs`, أو فروق الإصدارات (`v1`, `v2`, `internal`).
- في مختبر محلي مثل **`OWASP crAPI`** (`LAB-016`) أو **`PortSwigger API Testing`** (`SRC-0070`)، استورد ملف `OpenAPI` إن توفر وقارن كل مسار بثلاث حالات: بلا مصادقة، بحساب `A`، وبحساب `B`.
- تحقق من الطرق البديلة الموثقة وغير الموثقة على حسابك التجريبي فقط دون إغراق الخادم بقواميس صاخبة.

## خطوات التطبيق العملية وطلبات `HTTP` الخام (`LAB-016` / `PortSwigger API Testing`)

1. **استخراج خريطة `API` من `OpenAPI` وملفات `JS` (سلسلة الاستطلاع الهادئة):**

```bash
# 1) سحب مسارات OpenAPI إذا توفرت علنًا واستخراج الطرق والحساسة:
jq -r '.paths | to_entries[] | .key as $p | .value | keys[] | "\(ascii_upcase) \($p)"' openapi.json | sort -u

# 2) فحص مسارات API مخفية بهدوء بمعدل منخفض (داخل Scope فقط!):
ffuf -u https://target.invalid/api/FUZZ -w api-endpoints-small.txt -rate 5 -mc 200,201,400,401,403,405 -fc 404

# 3) استخراج مسارات مخفية من ملفات JS الحديثة (v1/v2/internal/graphql):
# ابحث في حزم JS عن: /api/v1/, /api/v2/, /internal/, /admin/, /graphql, /openapi
```

2. **حيل التبديل السريعة على أي نقطة `REST` في `Burp Repeater`:**

```http
# 1) تجربة إصدار قديم (v1) أو مسار mobile يغفل ضوابط v2:
GET /api/v1/users/1002/invoice HTTP/1.1
Host: target.invalid
Authorization: Bearer <USER_A_REDACTED>

# 2) Method Override (تجاوز فلتر يمنع DELETE أو PUT على البوابة!):
POST /api/v2/users/1002 HTTP/1.1
Host: target.invalid
X-HTTP-Method-Override: DELETE
Content-Type: application/json

{}

# 3) تبديل Content-Type (إيقاظ محلل XML أو Form/JSON متفاوت التحقق):
POST /api/v2/profile HTTP/1.1
Host: target.invalid
Content-Type: application/x-www-form-urlencoded

display_name=test&role=admin
```

*(لا تنسَ فحص `405 Method Not Allowed` في `OPTIONS` أو الاستجابة: أحيانًا يعيد `Allow: GET, POST, PATCH, DELETE` فيكشف طرقًا غير مذكورة في `OpenAPI`!)*

3. **سير عمل `PortSwigger API Testing` (`SRC-0070`) + `crAPI` (`LAB-016`):**
   - حلّ مختبر **`Exploiting an API endpoint using documentation`** (التقط `/api` من حذف مسار في `Repeater`: `/api/user/wiener` → `/api/user` → `/api` لكشف `Swagger UI`!) ومختبر **`Finding and exploiting an unused API endpoint`** (`PATCH` بدل `GET` على `/api/products/1/price`!).
   - **تقييم `JS Diffing`:** راجع ملفات `JS` دوريًا (`BB-008`) لاكتشاف مسار `beta` أو `internal` جديد أُضيف قبل تحديث التوثيق؛ هذا من أعلى مصادر الثغرات غير المكررة في `Bug Bounty`.
4. **مزلقة `Triage`:** إرسال لقطة لـ `/swagger.json` أو `/openapi.json` عام في برنامج يعرض `Public Developer API` يُغلق `N/A` فورًا؛ اربطه دومًا بمسار فعلي غير محمي (`BOLA`/`BFLA`/`API2`), أو `staging` مكشوف بأسرار/بيانات حقيقية.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-016` (`OWASP crAPI`, `SRC-0066` — محلي عبر `Docker`، حالته `manual_pull_required` وفق `GAP-001` — راجع خطوات السحب اليدوي في `runbook.md`؛ ولا تعتمد على `verify.sh` وحده لأنه يفحص المنفذ فقط) بالإضافة إلى `PortSwigger API Testing` (`SRC-0070` — متاح مجانًا عن بُعد).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-01.md](../../../04_solutions/SOL-L3-01.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تقرأ مواصفة `OpenAPI` لاستخراج نقاط المراجعة ذات الأولوية، وتميز بين وجود توثيق عام مقصود وبين `API9:2023` الفعلية، وتحدد أسباب `Schema Drift`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن `/swagger-ui` عام لـ `API` عمومية كثغرة `High` | غالبًا `Informative`/`N/A` ما لم يكشف نقاطًا غير محمية أو بيئات داخلية أو أسرارًا |
| فحص `v2` فقط وإهمال مسارات `v1` أو `mobile` | الإصدارات القديمة هي الأكثر احتمالًا لغياب الضوابط الحديثة (`API9:2023`) |
| إغفال `Content-Type` وقبول `additionalProperties` | فرض مخطط صارم يمنع قبول حقول وصيغ غير مقصودة |

## مصادر مرجعية محققة

- `SRC-0013`: [OpenAPI Specification v3.2.1](https://spec.openapis.org/oas/latest.html).
- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/).
- `SRC-0048`: [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
- `SRC-0049`: [OWASP REST Assessment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Assessment_Cheat_Sheet.html).
- `SRC-0066`: [OWASP crAPI](https://github.com/OWASP/crAPI).
- `SRC-0070`: [PortSwigger API Testing](https://portswigger.net/web-security/api-testing).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبري **`Exploiting an API endpoint using documentation`** و**`unused API endpoint`** في `PortSwigger API Testing` (`SRC-0070`) وحفظ طلبات `HTTP` الخام، (2) استخراج المسارات بـ `jq` واختبار `v1/v2` و`X-HTTP-Method-Override` و`Content-Type Swap`، (3) كتابة تقرير موجز يتجنب التبليغ عن `Swagger UI` عام وحده *(حوكمة `Lifecycle Sunset` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
