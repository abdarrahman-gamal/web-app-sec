---
id: SOL-024
title: Isolated Solutions for LSN-024 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-024]
concepts: [solutions, csrf]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0034]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-024`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. **لا تنطبق `CSRF`:** المصادقة غير تلقائية (رأس `Authorization` يدوي لا يرسله المتصفح تلقائيًا).
2. **تنطبق `CSRF`:** فعل حساس + كوكي تُرسل عبر المواقع (`SameSite=None`) + غياب رمز `CSRF`.
3. **تنطبق `CSRF`:** `SameSite=Lax` تسمح بإرسال الكوكي في التنقل العلوي عبر `GET`.

### المستوى 2 (`Limited Hints`)
1. `if token` يجعل التحقق اختياريًا؛ حذفه يتخطاه كليًا (`Fail-Open`).
2. `is_valid_token_in_pool(token)` لا يربط الرمز بجلسة المستخدم الحالية (يمكن استخدام رمز جلسة أخرى).
3. فحص `"bank.invalid" in Referer` قابل للالتفاف عبر نطاق يحتوي نفس النص الفرعي.
- **الإصلاح (`Fail-Closed`):** اشتراط وجود الرمز دومًا ومطابقته **مع جلسة المستخدم الحالية** عبر `hmac.compare_digest`، بالإضافة لمطابقة `Origin` تمامًا (`===`) أو `Sec-Fetch-Site == "same-origin"` و`SameSite=Lax/Strict`.

### المستوى 3 (`No Hints`)
غالبًا تتطلب `Logout CSRF` إزعاجًا فقط دون كشف بيانات أو تغيير صلاحيات، بينما تغيير البريد أو الصلاحيات قد يقود لـ `Account Takeover` كامل؛ لذلك تصنّف المنصات الأولى غالبًا `Informative` أو مستبعدة.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. تعتمد حماية الرأس المخصص على أن المتصفح يرفض إرسال طلب عابر للأصل برأس مخصص ما لم يوافق الخادم عبر `CORS Preflight`؛ وعندما يعكس الخادم أي `Origin` مع `Allow-Credentials: true`، يسقط هذا الضمان بالكامل!
2. **الإصلاح:** (أ) تقييد `CORS` بقائمة بيضاء صارمة لـ `Origin` الموثوق مع `Vary: Origin`، (ب) إضافة رمز `CSRF` مرتبط بالجلسة أو `Sec-Fetch-Site`، و(ج) الإبقاء على `SameSite=Lax/Strict` والتحقق من `Content-Type`.

## حلول `self-check.md`

1. فعل مغيّر للحالة + مصادقة تلقائية من المتصفح (كوكي) + غياب رمز/تحقق مصدر فعّال.
2. `CSRF` لا تقرأ الاستجابة (تمنعها `SOP`)؛ `XSS` تقرأها لأنها داخل نفس `Origin`.
3. لأن أي مستخدم يملك جلسة يمكنه الحصول على رمز صحيح لنفسه واستخدامه في نموذج يستهدف ضحية أخرى.
4. لأن `SameSite=Lax` مصممة للسماح بإرسال الكوكي في طلبات التنقل العلوي الآمنة (`GET`).
5. عندما تعتمد حصريًا على رأس مخصص مثل `Authorization: Bearer` غير مرسل تلقائيًا من المتصفح (وليس على كوكيز).
