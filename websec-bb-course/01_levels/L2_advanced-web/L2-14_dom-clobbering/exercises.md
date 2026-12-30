---
id: EX-042
title: Tiered Exercises for LSN-042 (DOM Clobbering)
level: 2
module: MOD-04
prereqs: [LSN-042]
concepts: [dom-clobbering, named-access, html-sanitization]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0032]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-042` (`DOM Clobbering`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-14.md](../../../04_solutions/SOL-L2-14.md).

## المستوى 1 — تمرين موجّه (`Guided`)

عرّف `Named Access on Window`، واذكر أي سمتين من سمات `HTML` تسببان `DOM Clobbering` حتى دون وجود `<script>`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

يسمح منتدى بإدراج `HTML` منقى يبقي على سمة `id`، وتحتوي الصفحة أيضًا السطر التالي:
`const base = window.appSettings || { endpoint: "/api/v1" };`
- **تلميح محدود:** ابحث عن غياب التهيئة وعن سلوك `DOMPurify` تجاه `id`/`name`.
- **المطلوب:** اشرح لماذا هذا السطر هش وما التعديلان (واحد في `JS` وواحد في المنقّي) لحل المشكلة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا يرفض مهندس `Triage` تقرير `DOM Clobbering` يقول فقط: "المنقّي يسمح لي بإضافة `id='hello'` في التعليق" دون ذكر أي كود `JavaScript` أو `Sink` يتأثر بذلك؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك صفحة توثيق داخلية تستخدم `ES Modules` وتقرأ تعليقات المستخدمين بعد تنقيتها بـ `DOMPurify` مع حاجتها لإبقاء `id` للعناوين لعمل روابط داخل الصفحة. صمّم خطة تحصين من 3 بنود تحافظ على ميزة الروابط الداخلية دون فتح باب `DOM Clobbering`.
