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

## خطوات التطبيق العملية

1. عند تشغيل `Docker Desktop` لاحقًا، طبّق هذا المنهج على **`VAmPI`** (`LAB-017`, `SRC-0067`) و**`OWASP crAPI`** (`LAB-016`, `SRC-0066`).
2. راجع المقتطف المعيوب في [exercises.md](exercises.md) وصححه لمعالجة `BOLA` و`BFLA` في مسار جماعي.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-017` (`VAmPI`, `SRC-0067` — محلي عبر `Docker`، `blocked` مؤقتًا وفق `GAP-001`) و`PortSwigger API Testing` (`SRC-0070` — متاح مجانًا عن بُعد).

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

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تمييز `BOLA` و`BFLA` و`BOPLA` بأمثلة واضحة، (2) تصميم مصفوفة `(Role × Method × Object)`، (3) إصلاح فجوة تفويض في مسار جماعي `bulk-export`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
