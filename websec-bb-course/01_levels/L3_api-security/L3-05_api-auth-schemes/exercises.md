---
id: EX-053
title: Tiered Exercises for LSN-053 (API Authentication Schemes)
level: 3
module: MOD-05
prereqs: [LSN-053]
concepts: [api-auth, api-keys, hmac, mtls, oauth-scopes]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0041, SRC-0048]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-053` (مخططات مصادقة `API`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-05.md](../../../04_solutions/SOL-L3-05.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اختر مخطط المصادقة الأنسب (`API Key`, `OAuth 2.0 + PKCE`, `HMAC + Timestamp`, `mTLS`) لكل سيناريو:
1. تطبيق هاتف يطلب وصولًا محدودًا لبيانات مستخدم في خدمة خارجية.
2. تكامل `Webhook` يرسل إشعار دفع إلى خادم شريك.
3. تواصل داخلي عالي الحساسية بين خدمتي محاسبة وخزينة.
4. تتبّع استهلاك خرائط عامة مقيّد بـ `Origin`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

وجد باحث مبتدئ مفتاح `Maps API` داخل `bundle.js` وأرسل تقريرًا `Critical` فورًا دون فحص هل هو مقيد بالنطاق أو الصلاحية. في مكان آخر وجد مسارًا يقبل `?api_key=sk_live_...` داخل `URL` في `GET`.
- **تلميح محدود:** فرّق بين المفتاح العام المقيد والمفتاح السري في `Query String`.
- **المطلوب:** قيّم الحالتين بصدق واذكر الإصلاح المطلوب للثانية.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح لماذا لا تكفي عبارة `verify_hmac(body, sig)` وحدها لمنع `Replay Attacks` في `Webhook`، وما البيانات الإضافية اللازم إدراجها داخل التوقيع؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك منصة تمنح عملاءها مفاتيح `API` بصلاحيات متعددة (`read`, `write`, `admin`) وتخزنها نصيًا واضحًا في جدول `api_keys` بلا انتهاء صلاحية، وتتحقق فقط من `WHERE token = ? AND active = 1`.
1. حدد ثلاث ثغرات تصميمية مستقلة في هذا النظام.
2. صمّم دورة حياة كاملة وآمنة لمفاتيح الـ `API` (`Generation`, `Storage`, `Transport`, `Scope Check`, `Rotation/Revocation`).
