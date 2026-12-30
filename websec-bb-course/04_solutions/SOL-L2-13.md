---
id: SOL-041
title: Isolated Solutions for LSN-041 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-041]
concepts: [solutions, jwt-advanced]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0011, SRC-0078]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-041`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `jwk`: قبول مفتاح مرفق بالرسالة يسمح بتزوير التوقيع بمفتاح خارجي.
- `jku`: جلب مفتاح من رابط غير موثوق + خطر `SSRF`.
- `kid`: `Path Traversal` أو `SQLi` إذا دُمج مباشرةً في مسار أو استعلام.
- `alg`: قبول `none` أو `Key Confusion`.

### المستوى 2 (`Limited Hints`)
1. جلب `JWKS` من `hdr["jku"]` يسقط نموذج الثقة تمامًا ويفتح `SSRF`.
2. غياب التحقق من `iss`, `aud`, `exp`, `typ`.
3. استخدام `kid` بلا تحقق قاموس/تنسيق أو تخزين مؤقت مقيد.
- **التصميم الآمن:** جلب `JWKS` من **`settings.JWKS_URL` ثابت** فقط مع `Cache` و`Cooldown`، واختيار `kid` عبر قاموس آمن، وتمرير `audience`/`issuer`/`algorithms=["RS256"]` لـ `jwt.decode`.

### المستوى 3 (`No Hints`)
يمكن لطرف خارجي إرسال سيل من طلبات برموز تحوي قيم `kid` عشوائية مختلفة مما يُجبر الخدمة على استدعاء `IdP` باستمرار (`Cache-Busting DoS`). **الحل:** وضع فترة تهدئة (`Cooldown`/حد معدل) لتحديث `JWKS` المخبأ وعدم إعادة الجلب فور كل `kid` مجهول.

### المستوى 4 (`Composite & Unfamiliar Target`)
في منصة مالية تحتاج **إبطالًا فوريًا** عند الاشتباه بتسريب جلسة، يُفضَّل **`Opaque Reference Token`** (مع `Introspection` أو مخزن جلسات مركزي) أو `JWT` قصير جدًا (`5` دقائق) مع `Refresh Token` مخزن بالخادم، وفحص صارم لـ `typ` و`aud` و`iss` وتدوير المفاتيح عبر `JWKS` ثابت.

## حلول `self-check.md`

1. لأنه يسمح لأي مرسل بتوقيع الرمز بمفتاحه الخاص وإرفاق مفتاحه العام للتحقق منه.
2. `kid` يُستخدم غالبًا محليًا (ملف/`SQL`) فيسبب `Traversal`/`SQLi`؛ بينما `jku` رابط `URL` يُجلَب خارجيًا فيسبب `SSRF` وتزوير مصدر المفتاح.
3. لأن الرمز الموقّع بصورة سليمة لخدمة `A` يظل صالحًا في خدمة `B` ما لم تُفحَص `aud` و`scope`.
4. يمنع الخلط بين أنواع الرموز المختلفة (مثل تمرير `ID Token` بدل `Access Token`).
5. عندما يتطلب النظام إبطالًا لحظيًا للجلسة دون انتظار انتهاء `exp` أو الرغبة بإخفاء المطالبات عن العميل كليًا.
