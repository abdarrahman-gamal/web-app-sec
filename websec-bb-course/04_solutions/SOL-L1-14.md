---
id: SOL-026
title: Isolated Solutions for LSN-026 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-026]
concepts: [solutions, clickjacking]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0036]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-026`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
**الجمع بينهما** هو الأفضل عمليًا: `Content-Security-Policy: frame-ancestors 'none';` كمعيار أساسي حديث ومرن، ومعه `X-Frame-Options: DENY` لدعم المتصفحات القديمة.

### المستوى 2 (`Limited Hints`)
تتجاهل المتصفحات توجيه **`frame-ancestors`** عندما يأتي داخل وسم `<meta>` في `HTML`؛ يجب إرساله كـ **رأس استجابة `HTTP`**.

### المستوى 3 (`No Hints`)
صفحة عامة بلا إجراء حساس بنقرة واحدة، مع `SameSite=Lax` التي تمنع إرسال الكوكي داخل إطار خارجي (`Third-Party`)؛ لذلك لا يتحقق أثر أمني عملي واضح إلا عند وجود إجراء حساس وجلسة فعالة داخل الإطار.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. غياب `frame-ancestors`/`X-Frame-Options`، سهولة تعطيل `JS Frame-Busting` عبر `iframe sandbox`، وجود `SameSite=None` التي تُبقي الجلسة نشطة داخل الإطار، وتنفيذ قرار `OAuth` حساس بنقرة واحدة.
2. **الإصلاح:** إضافة رأسي `frame-ancestors 'none'` و`X-Frame-Options: DENY` على شاشة الموافقة + تقليص `SameSite` أو طلب تأكيد إضافي/إعادة مصادقة للربط الحساس.

## حلول `self-check.md`

1. خداع المستخدم للنقر على إجراء حساس في صفحة موثوقة مخفية داخل `iframe` تحت واجهة خادعة.
2. `Content-Security-Policy: frame-ancestors`.
3. لأن مواصفة `CSP` تحظر معالجة `frame-ancestors` داخل `<meta>` ويلزم إرساله كرأس `HTTP`.
4. تمنع المتصفح عادةً من إرسال كوكي الجلسة داخل `iframe` قادم من موقع خارجي.
5. لأن المبلّغ يذكر غياب الرأس فقط على صفحة عامة دون إثبات إجراء حساس قابل للتنفيذ بجلسة الضحية.
