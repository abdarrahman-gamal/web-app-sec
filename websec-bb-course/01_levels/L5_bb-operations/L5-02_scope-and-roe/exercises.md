---
id: EX-065
title: Tiered Exercises for LSN-065 (Reading Scope and ROE)
level: 5
module: MOD-07
prereqs: [LSN-065]
concepts: [scope, roe, safe-harbor, out-of-scope]
labs: [LAB-020]
assessment: ASM-006
sources: [SRC-0057, SRC-0058]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-065` (قراءة `Scope` و`ROE`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L5-02.md](../../../04_solutions/SOL-L5-02.md).

## المستوى 1 — تمرين موجّه (`Guided`)
سياسة البرنامج: `In-Scope: *.cloudlab.invalid`، `Out-of-Scope: blog.cloudlab.invalid, tickets.cloudlab.invalid (مزود خارجي)`، `ROE: إضافة ترويسة X-Research-Id، منع الماسحات الآلية، حسابات اختبار خاصة فقط`. صنّف ما يلي (`مسموح` / `ممنوع`):
1. `api.cloudlab.invalid` مع ترويسة `X-Research-Id`.
2. `tickets.cloudlab.invalid`.
3. تشغيل فحص آلي عالي السرعة على `api.cloudlab.invalid`.
4. `app.cloudlab.invalid` بحسابَي اختبار دون ترويسة `X-Research-Id`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)
أرسل متعلم تقريرًا صحيحًا عن أصل مكتوب أمامه `In-Scope / Eligible for Thanks Only (No Bounty)` وطالب بمكافأة مالية معتقدًا أن كل أصل داخل النطاق يدفع مالًا.
- **تلميح محدود:** فرّق بين `In-Scope` و`Bounty Eligible`.
- **المطلوب:** صحّح فهمه وبيّن كيف يتجنب هذا الخطأ قبل الفحص.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)
اشرح لماذا تغلب قائمة الاستثناءات (`Out-of-Scope`) دائمًا نطاق `Wildcard (*.domain)` وما العاقبة القانونية لتجاهل هذا الترتيب؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)
اقرأ مقتطف السياسة التالي: «يُصرَّح باختبار `portal.eduapp.invalid` فقط (`No Wildcard`). يُحظر اختبار `auth-sso.vendor.invalid` وفحوص `DoS` والهندسة الاجتماعية. تُستبعَد ملاحظات غياب الرؤوس الشكلية أو `Rate Limit` على نماذج التسجيل العامة. إذا ظهرت بيانات طالب، توقف فورًا ولا تحفظها. لا إفصاح عام دون موافقة مكتوبة.» استخرج ورقة تشغيل من 5 بنود (الأصول، قواعد التنفيذ، الاستثناءات، حد التوقف، إعدادات `Proxy Scope`).
