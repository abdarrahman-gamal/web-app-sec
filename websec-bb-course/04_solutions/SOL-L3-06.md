---
id: SOL-054
title: Isolated Solutions for LSN-054 Exercises and Self-Check
level: 3
module: SOL
prereqs: [LSN-054]
concepts: [solutions, graphql-advanced]
labs: [LAB-013]
assessment: ASM-004
sources: [SRC-0051, SRC-0071]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-054`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `Aliases`: تسمية عدة استدعاءات لنفس الحقل أو العملية داخل استعلام واحد.
- `Batching`: إرسال عدة استعلامات كمصفوفة في طلب `HTTP` واحد.
- `Field Suggestions`: تلميحات المحرك في رسائل الخطأ بأسماء الحقول القريبة.
- `Persisted Queries`: قصر التنفيذ على استعلامات محفوظة ومسموحة مسبقًا بالخادم.

### المستوى 2 (`Limited Hints`)
1. `Aliases`/`Batching` تسمح بتجاوز حد طلبات `HTTP` واستنزاف المعالج باستعلام مسطح.
2. غياب سقف `Pagination` داخل الحقول القائمية (`first/limit`).
3. بقاء `Field Suggestions` مفعّلة يعيد كشف أسماء الحقول رغم تعطيل `Introspection`.
- **الإصلاح:** `Query Cost` + حد `Aliases`/`Batching` + سقف `Pagination` + تعطيل `Field Suggestions`.

### المستوى 3 (`No Hints`)
مثالية للتطبيقات المغلقة لأن جميع الاستعلامات الشرعية معروفة مسبقًا وقت البناء، فتُغلق باب الاستعلامات الحرة المعقدة تمامًا. لا تكفي وحدها لـ `API` عامة مفتوحة للمطورين لأنها تتطلب استعلامات ديناميكية، وعندها تلزم `Query Cost` و`Rate Limiting` و`AuthZ` بالـ `Resolvers`.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) `Query Cost` + حد `Aliases`/`Batching` + سقف `Pagination`، (2) فحص `Origin` و`AuthZ` وإلغاء عند `Logout` للـ `Subscriptions`، (3) نفس ضوابط رفع الملفات (`Allowlist`, `UUID`, `nosniff`, نطاق معزول)، (4) قصر `Mutations` على `POST application/json` وحماية `Origin`/`CSRF`، و(5) فرض `AuthZ` في كل `Resolver` وطبقة الخدمة.

## حلول `self-check.md`

1. `Depth Limit` يحسب عدد المستويات فقط؛ `Query Cost` يحسب التكلفة الفعلية مضروبة بأحجام القوائم و`Aliases`.
2. تمنع إرسال استعلامات حرة غير متوقعة وتسمح فقط باستعلامات موثقة ومراجعة مسبقًا.
3. لأن رسائل الخطأ تقترح أسماء حقول مشابهة عند الخطأ الإملائي.
4. التحقق الصارم من رأس `Origin` (`CSWSH`) والتحقق من `AuthZ` لكل اشتراك وإغلاقه عند `Logout`.
5. لأن ذلك يضاعف الحمل على قاعدة البيانات وقد يسبب `DoS` ويخالف `ROE`.
