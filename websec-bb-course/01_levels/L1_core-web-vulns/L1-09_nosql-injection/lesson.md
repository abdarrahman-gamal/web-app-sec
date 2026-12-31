---
id: LSN-021
title: NoSQL Injection (Operator Injection, Type Confusion, and Safe Queries)
level: 1
module: MOD-02
prereqs: [LSN-008, LSN-012, LSN-017]
concepts: [nosql-injection, mongodb, operator-injection, type-confusion, schema-validation]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-021`: حقن قواعد البيانات غير العلائقية (`NoSQL Injection`)

بعد هذا الدرس ستستطيع تفسير كيف تنشأ ثغرات `NoSQL Injection` رغم عدم وجود لغة `SQL` أصلًا، وتمييز النمطين الرئيسيين (**حقن عوامل الاستعلام `Operator Injection`** و**الخلط النوعي `Type Confusion`**)، وتصميم طبقة تحقق صارمة للأنواع والمخططات (`Schema Validation`) تمنع هذه العائلة بالكامل.

## الهدف التعليمي

يفترض كثير من المطورين الجدد أن الانتقال من `MySQL/PostgreSQL` إلى `MongoDB` يقضي تلقائيًا على ثغرات الحقن. الحقيقة أن قواعد البيانات غير العلائقية تبدّل شكل الاستعلام من "نص `SQL`" إلى "كائنات `JSON/BSON`"، وإذا مُرّر مدخل المستخدم مباشرة ككائن دون التحقق الصارم من نوعه، تعود مشكلة خلط البيانات بالمنطق (`Data vs Logic`) بصورة أخرى!

## المتطلبات

- إتمام [LSN-008](../../L0_foundations/L0-08_backend-and-databases/lesson.md) و[LSN-017](../L1-05_sqli/lesson.md).

## الشرح النظري

### 1. الفرق المعماري بين `SQLi` و`NoSQLi`

| المعيار | `SQL Injection` | `NoSQL Injection` (المستندية مثل `MongoDB`) |
|---|---|---|
| صيغة الاستعلام | نص `SQL` مدمج | كائن `JSON/BSON` يحتوي مفاتيح وعوامل مقارنة |
| سبب الحقن | دمج مدخل نصي داخل بنية الاستعلام | قبول **كائنات أو مصفوفات أو عوامل** (مثل المفاتيح التي تبدأ بـ `$`) بدل قيمة نصية بحتة |
| المظهر الشائع | تجاوز منطق `WHERE` عبر بناء جملة نصية | تمرير كائن مقارنة بدل نص `string` في `login` أو `filter` |
| الدفاع الجذري | `Parameterized Queries` | **التحقق الصارم من النوع (`typeof === "string"` / `Schema`)** + تعطيل `JavaScript` داخل الاستعلام |

```mermaid
flowchart LR
    U["مدخل JSON من الطلب"] --> T{"هل جرى التحقق من النوع والمخطط؟"}
    T -->|"لا: تمرير req.body مباشرة إلى findOne()"| BAD["قد يُفسَّر كعامل استعلام $ (NoSQLi)"]
    T -->|"نعم: فرض string/int ومخطط صارم"| GOOD["تُعامَل القيمة كنص/رقم خام فقط"]
```

### 2. السبب الجذري في سياق `JSON` و`Query Parameters`

في `Node.js/Express` مثلًا، إذا قبلت نقطة `POST /api/login` جسم `JSON` ومرّرته مباشرة:

```javascript
// غير آمن: لا يوجد تحقق أن username و password من نوع string
const user = await users.findOne({ username: req.body.username, password: req.body.password });
```

إذا لم يتحقق الكود من نوع القيمة (`string`)، فقد تصل بيانات بصيغة كائن مقارنة بدل نص، فيغيّر المحرك الدلالة من "مطابقة قيمة حرفية" إلى "تحقيق شرط مقارنة". نفس الفكرة تحدث أيضًا في `Query String` عندما يُحوّل محلّل الاستعلامات المعاملات ذات الأقواس المربعة إلى كائن متداخل!

### 3. نمط ثانٍ: التعبيرات البرمجية داخل القاعدة (`Server-Side JS`)

بعض قواعد `NoSQL` تدعم قديمًا عوامل تشغّل تعبيرات `JavaScript` داخل الاستعلام نفسه (مثل `$where`). دمج مدخل نصي داخل هذه الدالة يعيد إحياء نفس خطر الحقن النصي ويبطئ الأداء بشدة. التوصية المعمارية واضحة: **تعطيل تنفيذ `JavaScript` داخل محرك قاعدة البيانات إن لم يكن ضروريًا**.

### 4. الدفاع الصحيح (طبقات الحماية)

```javascript
// مثال دفاعي آمن: فرض النوع والتحقق من المخطط + تجزئة كلمة المرور خارج الاستعلام
function safeFilter(input) {
  if (typeof input.username !== "string" || typeof input.category !== "string") {
    throw new Error("Invalid types");
  }
  const username = input.username.trim();
  const category = input.category.trim();
  if (username.length > 64 || category.length > 32) {
    throw new Error("Invalid length");
  }
  return { username, category };
}
```

إلى جانب ذلك:
1. استخدام مكتبات تحقق مخطط مثل `Zod`, `Joi`, أو `Pydantic`.
2. **عدم البحث بكلمة المرور النصية داخل `findOne` أصلًا!** الصحيح هو جلب المستخدم بالـ `username` فقط ثم مقارنة تجزئة كلمة المرور (`bcrypt`/`Argon2id`) في كود التطبيق.
3. تصفية أو رفض المفاتيح التي تبدأ بـ `$` أو تحتوي `.` عند الحاجة.
4. تطبيق مبدأ أقل صلاحية (`Least Privilege`) لحساب اتصال قاعدة البيانات.

## كيف تعمل الميزة طبيعيًا؟

في خدمة سليمة مبنية على `MongoDB`، يتلقى المسار طلبًا ويحوّله إلى بنية موثقة (`DTO`) تضمن أن `username` نص لا يتجاوز طولًا معينًا، ثم يستعلم `{ username }` فقط ويقارن تجزئة كلمة المرور محليًا بـ `Argon2id` أو `bcrypt`.

## موضع الخلل وسببه

1. تمرير `req.body` أو `req.query` مباشرة إلى دوال البحث (`find`, `findOne`, `updateOne`).
2. الاعتماد على `Express` مع محلّل `qs` الذي يحوّل الأقواس المربعة إلى كائنات دون أن يتنبه المطور لذلك.
3. غياب مكتبة `Schema Validation` (`Zod`/`Joi`/`Pydantic`).
4. التحقق من كلمة المرور عبر مطابقتها داخل استعلام قاعدة البيانات بدل مقارنة التجزئة.

## سيناريو واقعي (مفاهيمي)

تطبيق تذاكر يستخدم `Node.js` و`MongoDB`، أضاف ميزة تصفية التذاكر عبر `GET /api/tickets?status=open` وتُمرِّر `req.query.status` مباشرة إلى `db.tickets.find({ owner_id: user.id, status: req.query.status })`. رغم وجود `owner_id`، فإن عدم التأكد أن `status` نص واحد من قائمة بيضاء (`open`, `closed`, `pending`) سمح بتمرير عوامل مقارنة غير متوقعة وكشف حالات أو سجلات لم يقصد المطور إتاحتها بالشرط.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن `findOne(`, `find(`, `req.query`, `req.body`, `$where`, وتأكد من فرض `typeof === "string"` أو `Schema` قبل الوصول للقاعدة.
- **في المختبرات المصرّح بها (`LAB-007`):** طبّق مختبرات `NoSQL Injection` على `PortSwigger Academy` ضمن بيئة التدريب فقط.
- **ضابط سلامة:** لا تحاول استخراج كلمات مرور أو بيانات حسابات مستخدمين حقيقيين أو تنفيذ استعلامات ثقيلة تستهلك `CPU` في خوادم الإنتاج.

## خطوات التطبيق العملية

1. أنجز الدروس التمهيدية لقسم `NoSQL Injection` في `PortSwigger Academy` (`LAB-007`).
2. راجع الشيفرة التوضيحية في [exercises.md](exercises.md) وحوّلها لدالة تفرض `typeof === "string"` وقائمة بيضاء (`Allowlist`) مع مقارنة تجزئة كلمة المرور خارج الاستعلام.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-007` (`PortSwigger Academy — NoSQL Injection`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-09.md](../../../04_solutions/SOL-L1-09.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسّر لماذا لا تحمي `NoSQL` تلقائيًا من الحقن، وتتعامل مع خلط الأنواع (`Type Confusion`)، وتصمّم مسار مصادقة سليمًا يقارن التجزئة خارج الاستعلام.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن عدم وجود `SQL` يعني انعدام خطر الحقن | كل لغة استعلام أو كائن عوامل يعاني نفس الخطر إن خُلطت البيانات بالمنطق |
| الاكتفاء بمنع علامة الاقتباس `'` في `MongoDB` | هذا لا يمنع تمرير كائنات `JSON` أو عوامل `$`؛ الحل هو فرض النوع والمخطط |
| البحث عن كلمة المرور داخل `findOne` مباشرة | استرجع المستخدم بالاسم/البريد فقط، ثم تحقّق من تجزئة كلمة المرور (`Argon2id`/`bcrypt`) داخل التطبيق |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](https://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials) (قسم `NoSQL injection`).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) مقارنة `SQLi` و`NoSQLi` من حيث السبب الجذري والدفاع، (2) تشخيص خلل تمرير `req.body` أو `req.query` مباشرة إلى `findOne`، (3) إعادة كتابة مسار البحث والمصادقة بمخطط صارم، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
