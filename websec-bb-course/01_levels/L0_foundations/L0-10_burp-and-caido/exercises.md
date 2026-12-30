---
id: EX-010
title: Tiered Exercises for LSN-010 (Burp Suite and Caido)
level: 0
module: MOD-00
prereqs: [LSN-010]
concepts: [burp-suite, caido, scope, repeater, replay, diffing]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-010` (`Burp Suite` و`Caido`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L0-10.md](../../../04_solutions/SOL-L0-10.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر المكافئ المقابل في `Caido` لكل ميزة في `Burp Suite`:
1. `Target -> Scope`
2. `Target -> Site map`
3. `Proxy -> HTTP history`
4. `Repeater`
5. `Dashboard / Issue`

ثم صف ماذا تلاحظ عند إرسال طلب `GET /` إلى `http://127.0.0.1:8000` عبر `Repeater`/`Replay` ومقارنة `GET` مع `HEAD`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

يحاول مبتدئ اختبار `IDOR` في `Repeater` داخل مختبر محلي. غيّر في نفس الطلب ثلاثة أشياء معًا: (1) رقم الفاتورة من `10` إلى `11`، (2) رمز `Authorization` إلى حساب آخر، (3) قيمة `Accept` من `application/json` إلى `text/html`. فعاد الخادم برمز `406 Not Acceptable`.
- **تلميح محدود:** فكّر في قاعدة التجربة المضبوطة (`Baseline` ومتغير واحد).
- **المطلوب:** لماذا فشل اختباره كدليل؟ وما الخطوات الصحيحة لإعادة الاختبار بشكل سليم؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا قد يعطي برنامج `Bug Bounty` نتائج `N/A` أو يحظر حساب باحث يكتفي بتشغيل ماسح آلي افتراضي، رغم أن نفس الباحث يملك `Burp Pro`؟ اذكر سببين إجرائيين/تقنيين واضحين.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق `API` جديد مصرح لك بفحصه يحتوي حسابي اختبار (`user_a` و`user_b`). اكتشفت 35 طلبًا في `HTTP History` من بينها ملفات صور وخطوط، ومكالمة `GET /api/v1/orgs/42/members`، ومكالمة `POST /api/v1/orgs/42/export`، وطلب خارجي لنطاق تحليلات `analytics.thirdparty.invalid`.

1. ما أول خطوة إلزامية قبل فحص أي طلب؟ وما الطلب الذي يجب استبعاده من `Scope` تمامًا؟
2. صمّم جدول مصفوفة اختبار يدوي هادئ (`Authorization Matrix`) لطلب `GET /api/v1/orgs/42/members` بثلاث حالات (`No Auth`, `user_a`, `user_b`) مع توضيح الاستجابة المتوقعة الآمنة.
3. ما البيانات التي يجب تنقيحها من هذا الطلب قبل لصقه في تقرير `report.md`؟
