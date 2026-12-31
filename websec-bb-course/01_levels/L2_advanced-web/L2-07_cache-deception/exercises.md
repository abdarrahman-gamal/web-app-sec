---
id: EX-035
title: Tiered Exercises for LSN-035 (Web Cache Deception)
level: 2
module: MOD-04
prereqs: [LSN-035]
concepts: [web-cache-deception, cache-control, path-mapping]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0074]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-035` (`Web Cache Deception`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-07.md](../../../04_solutions/SOL-L2-07.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد الشرطين الأساسيين اللذين يجب اجتماعهما لوقوع `Web Cache Deception`. ثم اذكر كيف يختلف `X-Cache: HIT` هنا عن سلوك `/profile` الطبيعي.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

أضاف فريق عمليات قاعدة `CDN` تخزّن كل مسار ينتهي بـ `.js` أو `.css` لمدة ساعة بغض النظر عن `Cache-Control`، بينما يعيد مسار `/settings` في التطبيق بيانات حساب المستخدم حتى عند طلب `/settings/abc.css`.
- **تلميح محدود:** حدد مسؤولية كل من الـ `CDN` والـ `Origin`.
- **المطلوب:** اقترح تعديلين منفصلين (واحد على `CDN` وواحد على `Origin`) لسد الثغرة من جذرها.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

كيف تُثبت وجود `Web Cache Deception` في تقرير `Bug Bounty` **دون** استهداف أي مستخدم آخر أو لمس بيانات طرف ثالث؟ صف الخطوات بدقة مع ما يجب تنقيحه.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

بوابة عملاء تقدم لوحة فواتير على `/billing/summary`، وتستخدم `Reverse Proxy` يطبع المسار بقواعد مختلفة عن `Backend` عند وجود فواصل `;` أو بادئة `/static/`.
1. اكتب 3 طلبات `HTTP` خام تختبر تباين `Path Mapping` و`Delimiter` (`%23`, `%3b`, `..%2f`) باستخدام `Cache Buster` على حسابك التجريبي فقط.
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Exploiting path mapping for web cache deception`** (`LAB-011`) واحفظ طلبَي `MISS` (بحساب `A`) و`HIT` (بلا كوكيز!) مع ملخص `Triage` موجز *(تشديد `CDN`/`Origin` إضافة اختيارية +1)*.
