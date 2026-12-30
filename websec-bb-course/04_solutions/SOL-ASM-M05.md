---
id: SOL-ASM-M05
title: Isolated Solutions for Module Test MOD-05
level: 3
module: SOL
prereqs: [ASM-M05]
concepts: [solutions, module-test, api-security]
labs: [LAB-013, LAB-016, LAB-017, LAB-018]
assessment: ASM-M05
sources: [SRC-0027, SRC-0050, SRC-0051, SRC-0052]
status: complete
verified: 2026-12-30
---

# حلول اختبار الوحدة `MOD-05` (`SOL-ASM-M05`)

1. `BOLA`: وصول لكائن/سجل لا يملكه المستخدم. `BFLA`: وصول لدالة/إجراء أعلى من دوره. `BOPLA/Mass Assignment`: تعديل أو كشف حقول داخلية غير مصرح بها في الكائن.
2. تعطيل `Introspection` مجرد إخفاء للمخطط (وقابل للاستدلال أحيانًا)، بينما `AuthZ` في الـ `Resolvers` هو الحاجز الفعلي الذي يمنع الوصول غير المصرح به للبيانات.
3. لأن كل حاوية تحتفظ بعدّادها المنفصل، ما يسمح بتوزيع الطلبات عبر النسخ الأربع ومضاعفة الحد الفعلي أربع مرات؛ الحل هو مخزن مركزي مشترك مثل `Redis`.
4. تظل عمليات `Streaming` غير مفحوصة الهوية أو الصلاحية رغم حماية `Unary`؛ يجب تسجيل كل من `Unary` و`Stream Interceptors`.
5. لأن النسخ القديمة غير الموثقة غالبًا تفتقر لتحديثات التفويض والـ `Rate Limit` التي أُضيفت للنسخة الجديدة (`Improper Inventory Management`).
