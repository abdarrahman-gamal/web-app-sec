---
id: SOL-059
title: Isolated Solutions for LSN-059 Exercises and Self-Check
level: 4
module: SOL
prereqs: [LSN-059]
concepts: [solutions, content-discovery]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-059`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
`Soft-404`: إعادة `200 OK` بمحتوى خطأ أو صفحة `index.html` عند طلب مسار غير موجود. تُفلتر بـ: `Content-Type`، الطول (`Content-Length`) أو عدد الكلمات، وتطابق نص معين داخل الجسم.

### المستوى 2 (`Limited Hints`)
أخطأ في عدم إرسال مسار عشوائي مستحيل أولًا لمعايرة سلوك الخادم. يضبط الفلتر لاستبعاد حجم `1420` بايت (أو `Content-Type: text/html`) وإظهار الردود ذات نوع `application/json` أو `text/plain` أو أحجام مختلفة فعليًا.

### المستوى 3 (`No Hints`)
لأنك بذلك تصل إلى أسرار وكود مصدري وربما `PII` غير لازمة لإثبات الانكشاف، ما يخرق مبدأ تقليل البيانات (`Data Minimization`) و`ROE`. الحد الأدنى الآمن هو إثبات وجود المسار وعنوان عام بسيط (منقّح) والتوقف فورًا.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) اختبار مسارين عشوائيين (مثل `/zzz_99` و`/zzz_99.json`) لتسجيل `Baseline`؛ (2) قائمة مصغرة موجهة لـ `FastAPI` (`/docs`, `/redoc`, `/openapi.json`, `/api/v1`, `/health`) بمعدل `<= 3 RPS`؛ (3) استبعاد `Soft-404`؛ و(4) فرز النتائج: صفحة `/admin` محمية ← ملاحظة فقط؛ `/openapi.json` ← مراجعة المسارات؛ ملف حساس ← توقف فوري وإبلاغ منقّح.

## حلول `self-check.md`

1. إرسال طلب لمسار عشوائي غير موجود لتسجيل `Baseline` وكشف `Soft-404` أو `Redirect`.
2. الأولى عامة بطبيعتها؛ والثانية محمية ولا تثبت غياب تفويض أو كشف بيانات.
3. لعدم تطابقها مع تقنية الهدف، فتزيد الضجيج ومخاطر تجاوز `ROE` دون فائدة.
4. `Content-Type: text/html` وحجم/بنية صفحة `index.html` مقابل `application/json` وبنية بيانات متخصصة.
5. التوقف فورًا دون سحب الأسرار أو كامل البيانات، وتوثيق أقل دليل منقح والإبلاغ عنه عبر القناة الرسمية.
