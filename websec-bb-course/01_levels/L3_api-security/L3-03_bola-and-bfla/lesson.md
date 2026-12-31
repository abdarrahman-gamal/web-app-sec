---
id: LSN-051
title: BOLA and BFLA in APIs (Object-Level and Function-Level Authorization)
level: 3
module: MOD-05
prereqs: [LSN-016, LSN-049, LSN-050]
concepts: [bola, bfla, api1, api5, authorization-matrix, nested-resources, method-consistency]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027, SRC-0038, SRC-0039, SRC-0048, SRC-0066, SRC-0067]
status: complete
verified: 2026-12-30
---

# `LSN-051`: ثغرات **`BOLA`** و**`BFLA`** في واجهات **`API`**

بعد هذا الدرس ستستطيع التمييز بدقة بين **`BOLA` (`API1:2023`)** و**`BFLA` (`API5:2023`)** و**`BOPLA` (`API3:2023`)**، وبناء **مصفوفة تفويض `API` كاملة (`Role × Method × Object`)**، وكشف أخطاء المسارات المتداخلة والطرق المنسية (`PUT`/`DELETE` مقارنة بـ `GET`)، وتصميم طبقة تفويض مركزية موثوقة.

## الهدف التعليمي

يتصدر **`BOLA`** (`Broken Object Level Authorization`) و**`BFLA`** (`Broken Function Level Authorization`) قائمة **`OWASP API Security Top 10 (2023)`** (`SRC-0027`) لسبب عملي مباشر: تتطور واجهات `API` بسرعة، وتفصل بين فريق البوابة (`Gateway`) وفريق الخدمات، فتظهر الفجوة حين تُؤمَّن عملية ويُنسى فحص ملكية أو دور في عملية أخرى أو طريقة `HTTP` أخرى.

## المتطلبات

- إتمام [LSN-016](../../L1_core-web-vulns/L1-04_access-control-idor/lesson.md) و[LSN-049](../L3-01_rest-and-openapi/lesson.md) و[LSN-050](../L3-02_mass-assignment-bopla/lesson.md).

## الشرح النظري

### 1. مثلث التفويض الكامل في `API Security` (`OWASP 2023`)

| التصنيف | السؤال الذي يفشل في الإجابة عنه | مثال مختصر |
|---|---|---|
| **`BOLA` (`API1:2023`)** | هل يملك المستخدم الحالي **هذا الكائن تحديدًا**؟ | `user_a` يقرأ/يعدّل `/api/orders/{id_of_b}` |
| **`BOPLA` (`API3:2023`)** | هل يُسمح للمستخدم برؤية/تعديل **هذه الخاصية تحديدًا**؟ | `user_a` يعدّل `role` داخل سجله أو يرى `internal_note` |
| **`BFLA` (`API5:2023`)** | هل يسمح دور المستخدم بتنفيذ **هذه الوظيفة أصلًا**؟ | `member` يستدعي `DELETE /api/admin/users/{id}` أو `POST /api/export-all` |

```mermaid
flowchart TD
    R["طلب API"] --> M1{"AuthN: من أنت؟"}
    M1 -->|فشل| R401["401 Unauthorized"]
    M1 -->|نجح| M2{"BFLA Check: هل يسمح دورك بهذه الطريقة وهذه الوظيفة؟"}
    M2 -->|لا| R403["403 Forbidden"]
    M2 -->|نعم| M3{"BOLA Check: هل الكائن يخصك / منظمتك؟"}
    M3 -->|لا| R404["403 أو 404"]
    M3 -->|نعم| M4{"BOPLA Check: تطبيق Request/Response DTO"}
    M4 --> OK["استجابة آمنة محددة الحقول"]
```

### 2. الأنماط الخفية لـ `BOLA` و`BFLA` في `APIs`

1. **اختلاف الحماية بين طرق `HTTP`:** قد تحمي الدالة `GET /api/v1/notes/{id}` لكنها تنسى فحص الدور أو الملكية على `PUT`/`DELETE` أو `PATCH`!
2. **التوقع الخاطئ للرابط:** يظن المطور أن `POST /api/v1/users/invite_admin` محمي لأنه غير ظاهر لغير المديرين في الواجهة، دون فحص دور `admin` بالخادم (`BFLA`).
3. **الروابط الجماعية (`Batch / Export / Search`):** قد تُحكم `GET /api/invoices/{id}` لكن `POST /api/invoices/bulk-export` تقبل قائمة `[id1, id2]` دون التحقق من ملكية **كل** معرّف داخل المصفوفة!
4. **ثغرات `Nested Resources`:** مثل `/api/v1/orgs/{org_id}/reports/{report_id}` حيث يُفحص الانتماء إلى `org_id` فقط دون التحقق أن `report_id` تابع لنفس المنظمة.

### 3. الإصلاح المعماري الصحيح (`SRC-0038`, `SRC-0039`)

- تطبيق مبدأ **`Deny by Default`** على جميع المسارات والطرق.
- مركزة قرارات التفويض في دالة سياسة (`Policy Engine / Middleware`) تُستدعى صراحةً في كل نقطة نهاية (مع التحقق من **كل عنصر** في الطلبات الجماعية!).
- كتابة **اختبارات تكامل آلية (`Integration Tests`)** لمصفوفة `(Role × Method × Object)` داخل `CI/CD` بحيث يفشل البناء فورًا إذا أُضيفت نقطة نهاية بلا تفويض.
- استخدام **`UUID`** كدفاع عمق فقط، لا كبديل عن فحص الملكية!

## كيف تعمل الميزة طبيعيًا؟

في تطبيق **`VAmPI`** (`LAB-017`) عند إصلاحه، تُلزم كل نقطة تعديل أو قراءة بمقارنة `token_identity` مع مالك السجل المستخرج من قاعدة البيانات، وتفرض النقاط الإدارية (`GET /users/v1/_debug` أو حذف المستخدمين) دور `admin` صراحةً، وتفحص الطلبات الجماعية كل عنصر على حدة ضمن `Transaction`. كما يميّز النظام في السجلات الأمنية (`Audit Logs`) بين محاولات الوصول المرفوضة (`403 Forbidden`) وطلبات الموارد غير الموجودة (`404 Not Found`) بحيث يمكن لفريق الدفاع رصد محاولات التعداد المبكرة دون كشف وجود سجلات حساسة للمستخدم غير المالك.

## موضع الخلل وسببه

1. افتراض أن إخفاء المسارات الإدارية أو استخدام `UUID` يغني عن فحص الصلاحية.
2. فحص الصلاحية في نقطة الواجهة فقط دون المسار المخصص للتصدير أو التعديل أو الإصدار `v1`.
3. غياب اختبارات تفويض آلية (`Negative AuthZ Tests`) في خط أنابيب التطوير.

## سيناريو واقعي (مفاهيمي)

تطبيق محادثات مؤسسي يحمي `GET /api/v1/messages/{id}` بدقة عبر التحقق من أن المستخدم عضو في الغرفة. لكن الفريق أضاف ميزة جديدة: `POST /api/v1/messages/archive` تقبل `{"ids": [10, 11, 12]}`. بسبب عدم تطبيق فحص الملكية على كل معرّف داخل المصفوفة `ids`، ظهر خلل `BOLA` في المسار الجماعي رغم سلامة المسار الفردي!

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- أنشئ حسابين تجريبيين مملوكين لك (`user_a` و`user_b`) ودورين إن أمكن (`member`/`admin` داخل المختبر المحلي).
- ابنِ جدول **`Role × Method × Object Matrix`** وجرّب كل طريقة (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) مع تغيير **متغير واحد فقط** (`Authorization` أو `id` يخص حسابك التجريبي الآخر).
- افحص المسارات الجماعية (`bulk`, `batch`, `export`) والمسارات المتداخلة (`orgs/{a}/items/{b}`) ومقارنة `v1` مقابل `v2`.

## خطوات التطبيق العملية (`Autorize` + `HTTP` خام — `LAB-017` / `LAB-016`)

1. اسحب **`VAmPI`** (`LAB-017`) و**`crAPI`** (`LAB-016`) يدويًا وفق `runbook.md` الخاص بكل منهما (تذكّر: `verify.sh` يفحص المنفذ فقط؛ تأكد يدويًا من فتح `/users/v1` أو الواجهة!).
2. **أربعة طلبات `HTTP` خام تكشف أخطر أنماط `BOLA/BFLA` الخفية في `Repeater` (بين حسابيك التجريبيين فقط `user_a` و`user_b`):**

```http
# 1) Create/Attach IDOR: تمرير معرّف مورد يخص user_b داخل عملية إنشاء يملكها user_a!
POST /api/v2/reports/share HTTP/1.1
Host: 127.0.0.1:8888
Authorization: Bearer <USER_A_REDACTED>
Content-Type: application/json

{"workspace_id":"WS_OF_A","attachment_id":"FILE_ID_OF_B"}

# 2) مسار جماعي (Bulk Export / Archive) يفحص أول عنصر فقط أو لا يفحص المصفوفة:
POST /api/v2/invoices/bulk-export HTTP/1.1
Host: 127.0.0.1:8888
Authorization: Bearer <USER_A_REDACTED>
Content-Type: application/json

{"ids":[101, 205]}

# 3) مسار متداخل (Nested Resource) حيث يُفحَص org_id من المسار ولا يُفحَص ربط item_id به!
GET /api/v2/orgs/ORG_A/items/ITEM_OF_ORG_B HTTP/1.1
Host: 127.0.0.1:8888
Authorization: Bearer <USER_A_REDACTED>

# 4) مقارنة PUT/DELETE مع GET (حيث تُنسى BFLA في الطرق المغيرة للحالة!):
DELETE /api/v2/projects/PROJ_OF_A/members/MEMBER_OF_B HTTP/1.1
Host: 127.0.0.1:8888
Authorization: Bearer <USER_A_MEMBER_REDACTED>
```

3. **ضبط إضافة `Autorize` في `Burp` لتفادي فخ `200 OK`:**
   - أدخل ترويسة `Authorization: Bearer <USER_B>` في `Autorize` (أو كوكيز `user_b`) مع إبقاء **`Check unauthenticated`** مفعّلًا.
   - **الفخ القاتل:** تعتمد `Autorize` افتراضيًا على تشابه الطول/الحالة، لكن كثيرًا من الـ `APIs` ترجع **`200 OK`** مع `{"error":"forbidden"}` أو `{"data":[]}`؛ لذلك أضف **`Enforcement Detector`** (مثل `"error":"forbidden"` أو `"Unauthorized"`) وراجع يدويًا كل صف ملوّن بالأحمر (**`Bypassed!`**) أو البرتقالي (**`Is enforced?`**)!
   - لا تُهمل **معرّفات غير مرقّمة (`UUID` / `hash`)**: لا يمكنك تخمينها، لكن يمكن تسريبها عبر مسار آخر (`comments`, `activity log`, `mentions`, `GraphQL`) ثم تمريرها لـ `BOLA`! راجع **`Multi-Tenant SaaS AuthZ`** في [REF-004](../../../07_reference/specializations-and-edge-cases.md).
4. **تقارير `HackerOne` حقيقية:** [Shopify #2207248](https://hackerone.com/reports/2207248) (`BillingInvoice GraphQL IDOR`) · [Uber #1116387](https://hackerone.com/reports/1116387) · [Slack #165727](https://hackerone.com/reports/165727) (`iOS API` مقابل `Web`).
5. **مزلقة `Triage`:** إثبات قراءة مورد عام (`is_public: true`) بحساب `user_b` ليس `BOLA`! تأكد أولًا من إعداد المورد كـ **`Private`** على حساب `user_a` مع حفظ لقطة الإعدادين قبل كتابة التقرير.
6. **قائمة الصيّاد السريعة (`60-Second Checklist`) لاختراق عزل `Multi-Tenant SaaS`:**
   - **جرّب أربعة مفاتيح في `Header` و`Query`:** كثير من التطبيقات تثق في `X-Org-Id` أو `X-Tenant-Id` أو `?workspaceId=...` أو `org_id` داخل جسم `JSON` حتى مع وجود `org_id` مختلف في الـ `JWT`!
   - **ميزة `Clone` / `Export` / `PDF` / `Webhook`:** هي أقل الميزات خضوعًا لمراجعة `AuthZ` مقارنة بـ `GET /resource/{id}`. بدّل معرّف القالب أو التقرير أو الداشبورد بمورد `user_b` عند استدعاء **`POST /reports/clone`** أو **`POST /export/pdf`**!
   - **حالات سحب الصلاحية (`Revocation`):** اطرد `user_b` من الفريق، ثم أعد إرسال آخر طلب `PUT/GET` محفوظ في `Repeater` — غالبًا يظل الـ `JWT` أو `WebSocket` أو رابط التحميل الموقع يعمل حتى انتهاء صلاحيته!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-017` (`VAmPI`, `SRC-0067` — محلي عبر `Docker`، `manual_pull_required` وفق `GAP-001`) و`PortSwigger API Testing` (`SRC-0070` — متاح مجانًا عن بُعد).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-03.md](../../../04_solutions/SOL-L3-03.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفرق بوضوح بين `BOLA` و`BFLA` و`BOPLA`، وتفحص الطلبات الجماعية والمتداخلة والطرق البديلة، وتصمّم اختبارات تكامل تمنع تراجع التفويض.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| اختبار `GET` فقط ونسيان `PUT`/`PATCH`/`DELETE` و`bulk` | كثيرًا ما تكون الفجوة في الطريقة المغيّرة للحالة أو التصدير لا في القراءة |
| استخدام `user_id` مرسل في جسم `JSON` بدل الهوية داخل الرمز | يجب استخلاص الهوية حصريًا من سياق الجلسة الموثق بالخادم |
| تجربة معرّفات تخص مستخدمين حقيقيين | خرق واضح لـ `ROE` والخصوصية؛ اختبر حصرًا بين حساباتك التجريبية |

## مصادر مرجعية محققة

- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/) (`API1:2023`, `API5:2023`).
- `SRC-0038`: [OWASP IDOR Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet).
- `SRC-0039`: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- `SRC-0067`: [VAmPI](https://github.com/erev0s/VAmPI).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) تشغيل **`Autorize`** مع **`Enforcement Detector`** على مختبر `VAmPI`/`crAPI` أو تطبيقك المحلي (`Builder Labs`) وتوثيق ثغرة `BOLA` أو `BFLA` حقيقية بطلبي `user_a`/`user_b` الخامين، (2) فحص الأنماط الأربعة (`Create/Attach`, `Bulk`, `Nested Org/Item`, `PUT/DELETE vs GET`)، (3) كتابة تقرير موجز يثبت خصوصية المورد *(تصميم `Policy Engine` واختبارات التكامل إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
