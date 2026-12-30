---
id: SOL-058
title: Isolated Solutions for LSN-058 Exercises and Self-Check
level: 4
module: SOL
prereqs: [LSN-058]
concepts: [solutions, parameter-mining]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0049, SRC-0050]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-058`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
(1) استجابات `GET JSON`، (2) حزم `JavaScript` و`Source Maps`، (3) مواصفات `OpenAPI` أو الإصدارات القديمة، و(4) رسائل خطأ التحقق من المخطط.

### المستوى 2 (`Limited Hints`)
عودة `200 OK` بنفس المحتوى تمامًا (`role: "user"`) تعني غالبًا أن الخادم **تجاهل** المعلمة كليًا ولم يحدث أي `Behavioral Delta`. يجب التحقق على طلب التعديل المناسب أو مقارنة الحالة/الخطأ/المحتوى الفعلي مع `Baseline` وتجربة قيمة غير صالحة لقياس إن كان المحلّل يفحصها أصلًا.

### المستوى 3 (`No Hints`)
لأنها قد تنشئ آلاف الحسابات الوهمية أو ترسل بريدًا/إشعارات متكررة وتملأ قواعد البيانات والسجلات، ما يشكل ضررًا تشغيليًا مباشرًا ومخالفة صريحة لـ `ROE`.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. `role` (`Mass Assignment / BFLA`), `org_id` (`Cross-Tenant / BOLA`), `credit_cents` (`Business Logic / BOPLA`), `debug_mode` (سلوك تشخيص غير متوقع).
2. إرسال `PATCH` مع **حقل واحد فقط في كل مرة** على حسابك التجريبي ومراقبة هل يعود `400`/`422` أم يتغير الحقل عند إعادة قراءة `GET /api/v1/account`.
3. `Request DTO` بقائمة بيضاء تحوي `name` فقط مع `extra="forbid"` (`additionalProperties: false`) و`Response DTO` يخفي `debug_mode`.

## حلول `self-check.md`

1. تغيّر ملموس في سلوك الخادم (رمز الحالة، طول أو محتوى الجسم، خطأ تحقق محدد، أو تغير قيمة لاحقًا) مقارنةً بـ `Baseline`.
2. تكشف أسماء الحقول الحقيقية في نموذج البيانات الداخلي التي قد تُقبل خطأً في التعديل.
3. لأن معظم الخوادم تتجاهل المعاملات غير المعروفة في `GET` وتعيد `200 OK` عادية؛ يلزم إثبات تغير فعلي أو رفض تحقق.
4. أقل ضجيجًا، متوافق مع `ROE`، وأعلى دقة لأنه مستمد من بنية التطبيق الحقيقية.
5. توثّقها كـ **`Negative Testing`** في `finding-note.md` حتى لا يُكرر الجهد لاحقًا.
