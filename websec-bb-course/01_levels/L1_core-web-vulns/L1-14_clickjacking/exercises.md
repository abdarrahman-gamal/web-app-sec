---
id: EX-026
title: Tiered Exercises for LSN-026 (Clickjacking)
level: 1
module: MOD-03
prereqs: [LSN-026]
concepts: [clickjacking, frame-ancestors, x-frame-options, samesite]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0036]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-026` (`Clickjacking`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-14.md](../../../04_solutions/SOL-L1-14.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد أي الترويستين التاليين هي الأفضل معماريًا ولماذا: `X-Frame-Options: DENY` أم `CSP: frame-ancestors 'none'` أم الجمع بينهما؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

أضاف مطوّر وسم `<meta http-equiv="Content-Security-Policy" content="frame-ancestors 'none'">` داخل رأس `HTML` وألغى `X-Frame-Options` ثم أعلن إغلاق ثغرة `Clickjacking`.
- **تلميح محدود:** تذكّر أين يفرض المتصفح توجيه `frame-ancestors`.
- **المطلوب:** لماذا يُعَدّ هذا الإصلاح غير فعال؟ وما التعديل الصحيح؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

فحص باحث صفحة تسجيل دخول عامة ووجد غياب `X-Frame-Options` مع كوكي `SameSite=Lax`. وضّح لماذا يُغلق تقريره غالبًا بـ `Informative` وما الشروط التي تغيّر هذا الحكم.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

صفحة موافقة `OAuth` تتيح نقرة واحدة لربط حساب الضحية بتطبيق خارجي، وتستعمل `SameSite=None` بلا `frame-ancestors` وتعتمد فقط على `JS Frame-Busting`.
1. حدد جميع أسباب فشل الحماية الحالية.
2. صمّم إصلاحًا من طبقتين (رؤوس `HTTP` + تصميم تجربة تأكيد آمنة).
