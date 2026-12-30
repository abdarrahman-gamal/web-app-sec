---
id: SOL-046
title: Isolated Solutions for LSN-046 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-046]
concepts: [solutions, cors-chains]
labs: [LAB-008]
assessment: ASM-003
sources: [SRC-0035]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-046`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `*.corp.invalid`: أي `XSS` أو `Takeover` في نطاق فرعي منخفض الثقة يصبح جسرًا لقراءة الـ `API`.
- `http://app.corp.invalid`: إمكانية اعتراض الشبكة (`MITM`) وحقن محتوى غير مشفر.
- `null`: إمكانية توليده من `iframe sandbox` أو سياقات غير موثوقة.

### المستوى 2 (`Limited Hints`)
الادعاء خاطئ؛ لأن `promo.corp.invalid` و`api.corp.invalid` هما `Cross-Origin` لكنهما **`Same-Site`** (يتشاركان `corp.invalid`)، ولذلك فإن المتصفح **يرسل** كوكي `SameSite=Lax` بينهما! **الإصلاح:** قائمة بيضاء حرفية (`Exact Match`) تقتصر على `https://app.corp.invalid` فقط وعزل نطاق التسويق.

### المستوى 3 (`No Hints`)
يُصنَّف كخلل عالي الأثر فقط إذا ثبت وجود خلل حقيقي (مثل `XSS` أو `Takeover`) داخل `blog.corp.invalid` يُمكّن عمليًا من قراءة بيانات خاصة؛ أما بدونه فيكون غالبًا توصية تشديد/منخفض الخطورة.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) قصر `ALLOWED_ORIGINS` على `https://app.saas.invalid` فقط، (2) إضافة `Vary: Origin` و`Cache-Control: no-store` للبيانات الخاصة، (3) نقل نظام التذاكر الخارجي إلى نطاق مسجل منفصل (`saas-help.invalid`)، و(4) إزالة أو إيقاف البيئة القديمة `old.saas.invalid` وتقييد الكوكي ببادئة `__Host-`.

## حلول `self-check.md`

1. لأنه يدمج نطاقات فرعية قديمة أو خارجية منخفضة الثقة في نفس حدود قراءة بيانات `API` الحساسة.
2. هما `Cross-Origin` لكنهما **`Same-Site`**.
3. لأن اعتراض اتصال `http://` يتيح حقن سكربت في سياق مقبول ضمن `CORS` فيقرأ استجابات `https://api`.
4. يمنع الـ `CDN` من تخزين استجابة أصل واحد وإعادتها لأصل آخر.
5. وجود خلل قابل للاستغلال في ذلك النطاق الفرعي الموثوق (مثل `XSS` أو `Subdomain Takeover`) + وجود بيانات حساسة + إرسال الاعتمادات.
