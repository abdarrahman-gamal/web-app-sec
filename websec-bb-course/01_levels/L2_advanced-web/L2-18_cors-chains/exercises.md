---
id: EX-046
title: Tiered Exercises for LSN-046 (CORS Trust Chains)
level: 2
module: MOD-04
prereqs: [LSN-046]
concepts: [cors-chains, subdomain-trust, same-site]
labs: [LAB-008]
assessment: ASM-003
sources: [SRC-0035]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-046` (سلاسل أخطاء `CORS`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-18.md](../../../04_solutions/SOL-L2-18.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر 3 مخاطر مختلفة تنشأ عندما تسمح `api.corp.invalid` بـ `CORS + ACAC: true` لكل من: (أ) `*.corp.invalid`، (ب) `http://app.corp.invalid`، و(ج) `null`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

قالت مهندسة خلفية: "ثقنا بكل `*.corp.invalid` في `CORS` لكن كوكي الجلسة `SameSite=Lax`، لذا لن تُرسَل من `promo.corp.invalid` إلى `api.corp.invalid`".
- **تلميح محدود:** قارن `Origin` بـ `Site` (`eTLD+1`).
- **المطلوب:** فنّد الادعاء بدقة تقنية واذكر الإصلاح المعماري.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

كيف تحدد ما إذا كان قبول `api.corp.invalid` للنطاق `https://blog.corp.invalid` يستحق تقريرًا حقيقيًا عالي الأثر في `Bug Bounty` أم يُصنَّف فقط كملاحظة تشديد؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة `SaaS` تضم `api.saas.invalid` وتثق في `*.saas.invalid` مع `ACAC: true` وبدون `Vary: Origin`. وتستضيف في الوقت نفسه نظام تذاكر خارجي على `help.saas.invalid` وبيئة تجريبية قديمة على `old.saas.invalid`. ضع خطة معمارية من 4 خطوات لفصل حدود الثقة ومنع سلاسل `CORS`.
