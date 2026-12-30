---
id: EX-003
title: Tiered Exercises for LSN-003 (Browser, DOM, SOP)
level: 0
module: MOD-00
prereqs: [LSN-003]
concepts: [dom, sop, origin, web-storage]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0018, SRC-0022]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-003` (المتصفح والـ `DOM` و`SOP`)

> لا توجد حلول داخل هذا الملف. الحلول المعزولة في [SOL-L0-03.md](../../../04_solutions/SOL-L0-03.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد لكل زوج هل هما `Same-Origin` أم `Cross-Origin` واذكر السبب في سطر واحد:
1. `https://shop.example.invalid/cart` و`https://shop.example.invalid/checkout`
2. `https://shop.example.invalid/` و`http://shop.example.invalid/`
3. `https://shop.example.invalid/` و`https://cdn.example.invalid/`
4. `http://127.0.0.1:3000/` و`http://localhost:3000/`
5. `https://shop.example.invalid:443/` و`https://shop.example.invalid/`

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

شركة تخزن رمز الجلسة (`Session Token`) في `localStorage` وقالت في المراجعة الداخلية: "هذا الخيار آمن تمامًا لأنه يحمينا من هجمات `CSRF` ومن الوصول العابر من النطاقات الأخرى".

- **تلميح محدود:** فكّر فيما يحدث إذا وجدت مكتبة إعلانات أو ثغرة `XSS` داخل **نفس** النطاق.
- **المطلوب:** حدد ما الصحيح في كلام الشركة وما الخطر الجوهري الذي أغفلته، واقترح بديل التخزين الموصى به مع خصائصه.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

يفحص متعلّم مصدر الصفحة (`View Source`) في تطبيق `SPA` ولم يجد النص الذي أدخله في البحث، لكنه يجده واضحًا في `DevTools -> Elements`. فسّر لماذا حدث ذلك تقنيًا، ولماذا يُعَد هذا التمييز ضروريًا لاكتشاف `DOM-based XSS`.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة تعليمية تضع تطبيق الطلاب على `https://learn.example.invalid/student` ونظام رفع المقالات المجتمعي المفتوح للمحررين الخارجيين على `https://learn.example.invalid/community`، وتسمح أيضًا بتضمين واجهة الدفع من `https://pay.vendor.invalid` داخل `iframe`.

1. ما العلاقة الأمنية تحت `SOP` بين `/student` و`/community`؟ ولماذا يُعد ذلك خطرًا معماريًا؟
2. ما العلاقة الأمنية بين `/student` وإطار الدفع `https://pay.vendor.invalid`؟
3. صمّم خطة عزل وتواصل آمنة (3 ضوابط محددة) تشمل فصل النطاقات وقواعد `postMessage` وحماية الكوكيز.
