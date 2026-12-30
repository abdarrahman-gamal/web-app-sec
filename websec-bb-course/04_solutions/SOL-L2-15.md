---
id: SOL-043
title: Isolated Solutions for LSN-043 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-043]
concepts: [solutions, prototype-pollution]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-043`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
المفاتيح الثلاثة: `__proto__`, `constructor`, `prototype`. الكائن العادي `{}` يرث من `Object.prototype`، بينما `Object.create(null)` لا يملك أي `Prototype`.

### المستوى 2 (`Limited Hints`)
1. حظر `__proto__` فقط يتجاهل **`constructor`** و**`prototype`**.
2. غياب `Object.hasOwn(src, k)` داخل حلقة `for..in`، وغياب `Allowlist` للحقول المسموحة.
- **الإصلاح:** استعمال `Set` يحظر المفاتيح الثلاثة + `Object.keys`/`Object.hasOwn` + قائمة بيضاء للحقول (`Schema` مثل `Zod`) أو `Map`.

### المستوى 3 (`No Hints`)
لأن التعديل في `Node.js` يصيب `Object.prototype` المشترك في ذاكرة عملية الخادم **لجميع المستخدمين والطلبات**، ما قد يؤدي لأخطاء غير متوقعة أو `DoS` شامل. لذا يُمنع تجربتها عشوائيًا على خادم إنتاج ويجب الاقتصار على المختبرات المعزولة أو مراجعة الكود.

### المستوى 4 (`Composite & Unfamiliar Target`)
- `Source`: نقطة `PATCH /api/prefs` مع دالة الدمج غير الآمنة. `Gadget`: قراءة `options.redirectUrl` غير المهيأة صراحةً.
- **خطة التحصين:** (1) `Schema Validation` (`Zod`) يقبل المفاتيح المحددة فقط، (2) استبدال مكتبة الدمج القديمة أو استخدام `safeAssignKeys`، (3) التحقق بـ `Object.hasOwn(options, "redirectUrl")` وتعيين القيم الافتراضية صراحةً، و(4) تحديث المكتبات (`npm audit`).

## حلول `self-check.md`

1. دالة دمج/كتابة غير آمنة (`Source`) + شيفرة لاحقة تقرأ خاصية غير معرّفة (`Gadget`).
2. لا يحتويان على `Object.prototype` افتراضيًا فلا يمكن الوراثة أو التلويث عبرهما.
3. لأن سلسلة الوراثة تبقى قابلة للوصول عبر `constructor` و`prototype`.
4. `Client-Side` محصورة بتبويب مستخدم واحد؛ `Server-Side` تؤثر على ذاكرة الخادم المشتركة بين كل المستخدمين.
5. يضمن أن الخاصية مملوكة للكائن نفسه وليست موروثة من `Object.prototype`.
