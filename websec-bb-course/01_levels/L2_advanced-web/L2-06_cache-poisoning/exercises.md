---
id: EX-034
title: Tiered Exercises for LSN-034 (Web Cache Poisoning)
level: 2
module: MOD-04
prereqs: [LSN-034]
concepts: [web-cache-poisoning, cache-key, unkeyed-input, vary-header]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0073]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-034` (`Web Cache Poisoning`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-06.md](../../../04_solutions/SOL-L2-06.md).

## المستوى 1 — تمرين موجّه (`Guided`)

عرّف كلًا من المصطلحات التالية في سطر واحد: `Cache Key` · `Unkeyed Input` · `Cache HIT` · `Cache Buster`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

يعيد مسار عام في متجر `HTML` يحتوي `<link rel="canonical" href="https://{{X-Forwarded-Host}}/item">` مع رأس `Cache-Control: public, max-age=600` و`Vary: Accept-Encoding`.
- **تلميح محدود:** راجع هل `X-Forwarded-Host` مذكور في `Vary` وهل يجب الوثوق به أصلًا.
- **المطلوب:** حدد السبب الجذري، واذكر الإصلاح الأولي المعماري الأصح (لا مجرد إضافته إلى `Vary`).

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا يفرض باحث `Bug Bounty` المنضبط معامل `Cache Buster` عند دراسة سلوك `Cache` في موقع حي؟ وما الخطر القانوني والتشغيلي إذا تجاهل ذلك على الصفحة الرئيسية للموقع؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك بنية موقع يستخدم `CDN` يطبّق `CORS` ديناميكيًا عبر `Origin` بدون `Vary: Origin`، ويعكس قيمة رأس `Accept-Language` خامًا داخل `HTML` لصفحة مساعدة مخزنة مؤقتًا.
1. حدد خطرين مستقلين مرتبطين بالتخزين المؤقت هنا واكتب **الطلب الخام في `Repeater` مع `Cache Buster` (`?cb=probe1`)** لإثبات كل منهما على مختبر `LAB-011`.
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Web cache poisoning with an unkeyed header`** (`PortSwigger`) واحفظ طلبي `Poison` و`Cache HIT` الخامين مع ملخص `Triage` موجز *(سياسة الرؤوس والإصلاح إضافة اختيارية +1)*.
