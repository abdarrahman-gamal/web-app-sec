---
id: EX-045
title: Tiered Exercises for LSN-045 (CSP Evaluation)
level: 2
module: MOD-04
prereqs: [LSN-045]
concepts: [csp, nonce, strict-dynamic, unsafe-inline]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-045` (تقييم `CSP`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-17.md](../../../04_solutions/SOL-L2-17.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد العيب في كل ترويسة مما يلي:
1. `script-src 'self' 'unsafe-inline'`
2. `script-src 'nonce-abc123'` (ثابتة عند تحديث الصفحة 5 مرات)
3. `default-src 'self'` دون ذكر `object-src` أو `base-uri` أو `frame-ancestors`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر لهذه السياسة المنشورة في صفحة تعرض ملفات مستخدمين:
`Content-Security-Policy: script-src 'self' https://*.public-cdn.invalid data:;`
- **تلميح محدود:** ابحث عن النطاقات العامة و`data:` والتوجيهات الناقصة.
- **المطلوب:** اذكر 3 نقاط ضعف فيها، وأعد كتابة سياسة حديثة قائمة على `nonce`.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ `Content-Security-Policy-Report-Only` خطوة تشغيلية ذكية قبل فرض سياسة جديدة على موقع إنتاج كبير؟ ومتى يقبل `Triage` الإشارة إلى ضعف `CSP`؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

لنفترض تطبيق `SPA` يجمع صفحات ثابتة مخزنة في `CDN` وصفحات ديناميكية خاصة بالمستخدم، وتريد الإدارة إضافة `CSP` بـ `nonce`. اشرح التعارض المحتمل بين `nonce` والتخزين المؤقت العام (`CDN`)، وصمّم الحل المعماري المناسب (متى تستخدم `hash` مقابل `nonce`?).
