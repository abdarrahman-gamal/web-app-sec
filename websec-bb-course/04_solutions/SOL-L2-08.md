---
id: SOL-036
title: Isolated Solutions for LSN-036 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-036]
concepts: [solutions, host-header]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0075]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-036`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. روابط استعادة كلمة المرور (تسرب رمز الاستعادة عند النقر).
2. `Web Cache Poisoning` (عكس النطاق داخل `HTML` مخزن مؤقتًا).
3. توجيه `Virtual Host` (وصول لخدمات أو لوحات داخلية).
4. `SSRF`/استعلامات داخلية تعتمد على `Host`.

### المستوى 2 (`Limited Hints`)
**`Password Reset Poisoning`**؛ الشرط المسبق: ألا يُعيد الـ `Proxy` كتابة `X-Forwarded-Host`، وأن ينقر الضحية الرابط المرسل إلى بريده. **النسخة الآمنة:**

```python
reset_link = f"{settings.SERVER_BASE_URL}/reset?t={token}"
send_mail(user.email, reset_link)
```

### المستوى 3 (`No Hints`)
قبول `Host` مختلف دون استخدامه في منطق حساس لا يحقق أثرًا أمنيًا ملموسًا (`Informative`/`N/A`)؛ بينما ظهوره في رابط استعادة كلمة المرور يثبت مسارًا فعليًا لتسرب رمز إعادة التعيين (`Account Takeover` محتمل).

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) تحديد `SERVER_BASE_URL` ثابت للروابط الخارجية والبريد، (2) فرض `ALLOWED_HOSTS` داخل التطبيق و`Nginx`، (3) مسح أو إعادة كتابة `X-Forwarded-Host` في `Nginx` وحصر `Trusted Proxies` بعناوين داخلية، و(4) في `Retest`: إرسال رأس بديل لحساب الاختبار والتحقق من بقاء الرابط في البريد والـ `canonical` ثابتًا على النطاق الرسمي.

## حلول `self-check.md`

1. `SERVER_BASE_URL` ثابت من ملف تهيئة الخادم/متغيرات البيئة.
2. لأن `Proxy` قد يحمي `Host` لكن التطبيق يثق بـ `X-Forwarded-Host` القادم من العميل.
3. لضمان عدم قبول رؤوس `X-Forwarded-*` إلا من خادم الـ `Proxy` الداخلي الموثوق فقط.
4. لأنه يتلاعب ببريد مستخدم حقيقي وقد يسرب رمز حسابه لطرف خارجي، مما يخالف `ROE` والسلامة.
5. عندما يعكس الخادم قيمة `Host`/`X-Forwarded-Host` غير المفهرسة داخل صفحة عامة مخزنة في `CDN`.
