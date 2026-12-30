---
id: LSN-008
title: Backend Models, Routing, Middleware, ORMs, and SQL vs NoSQL Databases
level: 0
module: MOD-00
prereqs: [LSN-001, LSN-002, LSN-005]
concepts: [backend, mvc, routing, middleware, orm, sql, nosql, templates, parameterized-queries]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0029, SRC-0048, SRC-0050]
status: complete
verified: 2026-12-30
---

# `LSN-008`: نماذج `Backend` وقواعد البيانات (`SQL` و`NoSQL` و`ORM`)

بعد هذا الدرس ستستطيع شرح رحلة الطلب داخل تطبيق خادم ويب (`Routing` ← `Middleware` ← `Controller/Handler` ← `Service` ← `ORM/Database` ← `Template/JSON`)، والتمييز بين قواعد البيانات العلائقية (`SQL`) وغير العلائقية (`NoSQL`)، وفهم كيف تحمي **الاستعلامات المعاملية (`Parameterized Queries`)** ضد `SQLi` وكيف تنشأ أخطاء `Mass Assignment` و`AuthZ` حتى عند استخدام `ORM`.

## الهدف التعليمي

كثير من الثغرات الحرجة لا تُرى إلا في الخادم (`Server-Side`). سواء كنت تفحص تطبيقًا من الخارج (اختبار الصندوق الأسود) أو تراجع كودًا مصدريًا مفتوحًا (`CAP-01`)، فإن تخيل بنية الـ `Backend` وقاعدة البيانات يسمح لك بصياغة فرضيات دقيقة بدل التخمين العشوائي.

## المتطلبات

- إتمام [LSN-001](../L0-01_http-https/lesson.md) و[LSN-002](../L0-02_web-architecture/lesson.md) و[LSN-005](../L0-05_linux-cli-minimum/lesson.md).
- معرفة أولية بقراءة دوال `Python` بسيطة.

## الشرح النظري

### 1. مسار الطلب داخل خادم التطبيق (`MVC` والـ `Middleware`)

في أغلب أطر العمل (`Flask`, `Django`, `Express`, `Spring`, `Laravel`)، يمر الطلب بالطبقات التالية:

```mermaid
flowchart LR
    REQ["طلب HTTP"] --> MW["Middleware (سجلات / CORS / AuthN / Rate Limit)"]
    MW --> RT["Router (مطابقة المسار والطريقة)"]
    RT --> CTL["Controller / Handler (التحقق و AuthZ)"]
    CTL --> SVC["Service Layer (منطق الأعمال)"]
    SVC --> ORM["ORM / Query Builder / Driver"]
    ORM --> DB["قاعدة البيانات (SQL / NoSQL)"]
    CTL --> OUT["استجابة JSON أو Template HTML"]
```

- **`Middleware`:** شيفرة تعمل **قبل** (أو بعد) الوصول إلى الدالة النهائية. مثال: التحقق من جلسة المستخدم، إضافة رؤوس أمنية، أو فحص `CORS`. **الخطر:** استثناء مسار بالخطأ من الـ `Middleware`، أو الاعتماد على ترتيب خاطئ للطبقات.
- **`Router`:** يربط `GET /api/orders/<id>` بدالة برمجية معينة.
- **`Controller`:** يستخرج المعاملات، يستدعي فحص الصلاحية، ويقرر الاستجابة.
- **`Template Engine`:** مثل `Jinja2` أو `EJS` لتحويل البيانات لقالب `HTML` (موضع اهتمامنا لاحقًا في `SSTI` و`XSS`).

### 2. مقارنة قواعد البيانات: `SQL` مقابل `NoSQL`

| البُعد | قواعد بيانات `SQL` (مثل `PostgreSQL`, `SQLite`, `MySQL`) | قواعد بيانات `NoSQL` المستندية (مثل `MongoDB`) |
|---|---|---|
| بنية البيانات | جداول (`Tables`) وصفوف وأعمدة ومخطط صارم (`Schema`) | مجموعات (`Collections`) ومستندات `JSON/BSON` مرنة |
| لغة الاستعلام | نص `SQL` (`SELECT ... WHERE ...`) | كائنات استعلام وعوامل (`{"user": input}`) |
| عائلة الحقن الأساسية | `SQL Injection` (`CWE-89`, `SRC-0029`) | `NoSQL Injection` عند تمرير كائنات غير مفحوصة الأنواع |
| الدفاع الجذري | `Parameterized Queries` / `Prepared Statements` | التحقق الصارم من الأنواع (`Type Validation`) ومنع عوامل الاستعلام من المدخلات |

### 3. الاستعلام النصي المدمج مقابل الاستعلام المعاملي (`Parameterized Query`)

تُعرّف ورقة `OWASP SQL Injection Prevention` (`SRC-0029`) السبب الجذري لـ `SQLi` بأنه **تحوّل بيانات غير موثوقة إلى جزء من بنية استعلام `SQL`**. انظر للفرق المعماري:

```python
# خطأ معماري: دمج البيانات مباشرة داخل بنية الاستعلام
query = f"SELECT id, total FROM orders WHERE owner_id = {user_id} AND id = {order_id}"

# نهج آمن: فصل البنية عن البيانات (Parameterized Query)
cursor.execute(
    "SELECT id, total FROM orders WHERE owner_id = ? AND id = ?",
    (current_user.id, order_id),
)
```

عند استخدام الاستعلام المعاملي، يترجم محرك قاعدة البيانات بنية الاستعلام أولًا، ثم يعامل المتغيرات كـ **قيم بيانات بحتة** لا يمكنها تغيير منطق الاستعلام. لكن لاحظ أمرًا بالغ الأهمية:
> **تحذير مهم:** لا تحل `Parameterized Queries` مشكلة `IDOR/BOLA`! إذا نسيت شرط `AND owner_id = ?`، يبقى الاستعلام محصّنًا من `SQLi` لكنه ما يزال يفضح طلبات المستخدمين الآخرين!

### 4. الـ `ORM` وخطر `Mass Assignment` (`CWE-915`, `SRC-0050`)

تسهّل مكتبات `ORM` (`SQLAlchemy`, `Django ORM`, `Mongoose`, `Prisma`) التعامل مع الجداول ككائنات برمجية. لكنها لا تجعل التطبيق آمنًا تلقائيًا:
1. قد يفتح المطور "هروبًا" لاستعلام خام غير معاملي (`raw SQL`) في أجزاء مثل `ORDER BY` (لأن أسماء الأعمدة لا تُمرَّر عادةً كمعاملات وتحتاج قائمة بيضاء صريحة).
2. **الربط التلقائي (`Autobinding / Mass Assignment`):** عندما يمرر المطور كامل جسم `JSON` القادم من العميل مباشرة إلى `User.update(req.body)` دون تحديد الحقول المسموح تعديلها (`DTO / Allowlist`)، قد يقبل الكائن حقولًا حساسة مثل `role` أو `is_verified` أو `balance`.

### 5. المعاملات الذرية (`Transactions & Locking`) وصلتها بالمنطق

عند تنفيذ عملية حساسة في قاعدة البيانات مثل خصم رصيد أو استرداد قسيمة مرة واحدة، يتطلب التصميم الصحيح **معاملة ذرية (`Database Transaction`)** مع قفل أو تحديث شرطي (`UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?`). غياب هذه الذرية هو السبب المعماري الكامن خلف **حالات التسابق (`Race Conditions` — `LSN-030`)** عندما يصل طلبان متوازيان في نفس اللحظة ويقرأ كلاهما الرصيد القديم قبل تحديثه.

## كيف تعمل الميزة طبيعيًا؟

في بنية `Backend` سليمة:
1. يفحص الـ `Middleware` هوية المستخدم (`AuthN`).
2. تتحقق الدالة من المدخلات بنوع وطول محدد عبر مخطط (`Schema / DTO` مثل `Pydantic` أو `Zod`).
3. تفرض طبقة الأعمال شرط التفويض (`AuthZ`: هل `current_user.id` يملك هذا المورد أو يملك دور `admin`؟).
4. تنفذ طبقة البيانات استعلامًا معامليًا (`Parameterized Query`) وترجع فقط الحقول المخصصة للعرض لا كامل صف قاعدة البيانات (تجنب تسريب حقول مثل `password_hash`).

## موضع الخلل وسببه

| موضع الخلل | السبب الجذري | العائلة الناتجة |
|---|---|---|
| بناء استعلام `SQL` بدمج نصوص | خلط الكود والبيانات | `SQL Injection` |
| استدعاء دالة `UPDATE` بكامل `req.body` | غياب قائمة بيضاء (`DTO`) للحقول القابلة للكتابة | `Mass Assignment / BOPLA` |
| تمرير `current_user` خارج شرط `WHERE` | إغفال التحقق من الملكية (`AuthZ`) | `IDOR / BOLA` |
| تمرير `req.body` إلى استعلام `MongoDB` دون فحص النوع | قبول كائن عوامل بدل نص خام | `NoSQL Injection` |
| إرجاع `SELECT *` مباشرة إلى `JSON` | غياب تصفية حقول الاستجابة (`Response Serialization`) | تسريب بيانات زائدة (`Excessive Data Exposure`) |
| دمج مدخل مستخدم في نص قالب (`render_template_string`) | تفسير البيانات كشيفرة قالب | `SSTI` |

## سيناريو واقعي (مفاهيمي)

تطبيق مهام يستخدم `Flask` و`SQLAlchemy`. عند تحديث الملف الشخصي، استقبل الخادم `JSON` عبر `PATCH /api/profile` ومرّر المفاتيح إلى حلقة `setattr(user, key, val)` لاختصار الكود. لم تكن هناك ثغرة `SQLi` لأن `SQLAlchemy` تستعمل استعلامات معاملية؛ لكن بسبب غياب `Allowlist` للحقول المسموح بها (`display_name`, `bio`)، ظهر خطر `Mass Assignment` (`CWE-915`) يتيح تعديل خصائص داخلية لم تقصد الواجهة فتحها.

## طرق الاكتشاف (المصرح بها)

- عند مراجعة كود مصدري (`CAP-01`): تتبع مسار الطلب من `Router` إلى طبقة `ORM`/`SQL` وتحقق من ثلاثة أسئلة: (1) هل الاستعلام معاملي؟ (2) هل يوجد شرط ملكية/دور؟ (3) هل تُفلتر حقول الإدخال والإخراج بقائمة بيضاء؟
- عند الاختبار الخارجي في مختبرك (`LAB-003` أو `LAB-017`): قارن الحقول العائدة في `GET` (الاستجابة) بالحقول التي يرسلها النموذج في `POST`/`PUT` لرصد الفجوات التصميمية (`BOPLA`) دون تجربة تدميرية.

## خطوات التطبيق العملية

1. اكتب على ورقة مخطط `Middleware -> Router -> Controller -> DB` لمسار واحد تعرفه (مثل تحديث البريد الإلكتروني).
2. أعد كتابة دالة وهمية غير آمنة تستخدم `f-string` إلى نسخة آمنة تستخدم `Parameterized Query` مع شرط `AND owner_id = ?`.
3. حدد في تلك الدالة **قائمة بيضاء (`Allowlist`)** للحقول المسموح تعديلها، وأخرى للحقول المسموح إرجاعها للمستخدم.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-003` (`OWASP Juice Shop`, `SRC-0065` — راجع [registry.md](../../../02_labs/registry.md)). يتيح التطبيق بعد تشغيل `Docker Desktop` رؤية التفاعل بين واجهة `SPA` وخادم `Node.js` وقواعد `SQLite`/`NoSQL` معًا.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L0-08.md](../../../04_solutions/SOL-L0-08.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر لماذا يمنع الـ `Parameterized Query` حقن `SQL` ولا يمنع `IDOR`، وتصمم `DTO` آمنًا لمنع `Mass Assignment` وتسريب الحقول.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن استخدام `ORM` يمنع جميع ثغرات قواعد البيانات | الـ `ORM` لا يمنع `IDOR` ولا `Mass Assignment` ولا الاستعلامات الخام (`raw SQL`) غير الآمنة |
| استخدام `ORDER BY ?` كمعامل | أسماء الجداول والأعمدة واتجاه الفرز لا تقبل عادةً التمرير كمعاملات قيم؛ تحتاج قائمة بيضاء صريحة (`Allowlist`) |
| إرجاع `SELECT *` للمتصفح والاعتماد على الواجهة لإخفاء الحقول | أي حقل في استجابة `HTTP` مرئي للمستخدم بالكامل في `Proxy`/`DevTools` |

## مصادر مرجعية محققة

- `SRC-0029`: [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).
- `SRC-0048`: [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).
- `SRC-0050`: [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) رسم طبقات الـ `Backend` الست وتسمية خطر أمني مرتبط بكل طبقة، (2) تحويل استعلام `SQL` نصي إلى معاملي مع إضافة ضابط ملكية `owner_id`، (3) شرح سبب عدم كفاية `ORM` ضد `Mass Assignment`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
