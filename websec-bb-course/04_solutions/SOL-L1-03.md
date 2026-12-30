---
id: SOL-015
title: Isolated Solutions for LSN-015 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-015]
concepts: [solutions, jwt, rfc8725]
labs: [LAB-004]
assessment: ASM-002
sources: [SRC-0011, SRC-0046]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-015`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `sub`: معرّف صاحب الرمز. `iss`: مُصدِر الرمز. `aud`: الخدمة المستهدفة. `exp`: وقت انتهاء الصلاحية. `jti`: معرّف فريد للرمز يدعم الإبطال.
- يُفضَّل `RS256` (أو `ES256`/`EdDSA`) عندما تتحقق عدة خدمات من رمز يصدره خادم هوية واحد؛ لأنها لا تحتاج لمشاركة المفتاح الخاص للتوقيع.

### المستوى 2 (`Limited Hints`)
1. أخذ `alg` من رأس غير موثوق يفتح باب قبول `none` أو `Key Confusion` (`HS256` مع `PUBLIC_KEY`).
2. تعطيل التحقق من الجمهور (`verify_aud: False`) يسمح بقبول رموز مخصصة لخدمات أخرى.
3. غياب فرض التحقق من `iss` و`exp` صراحةً.
- **النسخة الآمنة:**

```python
def get_current_user(token: str):
    return jwt.decode(
        token,
        PUBLIC_KEY,
        algorithms=["RS256"],
        audience="billing-api",
        issuer="https://idp.example.invalid",
        options={"require": ["exp", "sub", "iss", "aud"]},
    )
```

### المستوى 3 (`No Hints`)
1. عمر 30 يومًا بلا إبطال يجعل أي تسريب خطيرًا طوال الشهر.
2. التخزين في `localStorage` يعرّض الرمز للسرقة المباشرة عند أي `XSS` (غياب `HttpOnly`).
3. وضع `internal_notes` في `JWS` يكشفها فورًا للمستخدم لأن `Base64URL` ليست تشفيرًا.
- **البديل:** `Access Token` قصير (5–15 دقيقة) في كوكي `HttpOnly; Secure; SameSite` أو ذاكرة التطبيق مع `Refresh Token` مدوَّر ومُبطل بالخادم، وحفظ `internal_notes` بقاعدة البيانات فقط.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. **المخاطر الثلاثة:** (أ) **`Path Traversal` عبر حقل `kid` غير الموثوق** داخل `open()`, (ب) **غياب آلية الإبطال (`Revocation`)** عند تسجيل الخروج، و(ج) **خطر خلط الصلاحيات بين الخدمات** إن لم يُفرض `aud` صارم لكل خدمة من الثلاث.
2. **الضوابط:** استبدال قراءة المسار بخريطة مفاتيح ثابتة (`KEY_MAP.get(kid)`) أو `JWKS` موثوق؛ إضافة `aud` و`iss` صارمين لكل خدمة؛ وتقصير `exp` مع `Refresh Token` قابل للإبطال بالخادم (`Denylist` لـ `jti` عند الحاجة).
3. **قاعدة `OPSEC`:** فك ترميز `Base64URL` **محليًا** على جهازك فقط وعدم لصق أي رمز حقيقي في مواقع خارجية.

## حلول `self-check.md`

1. `JWS` موقّع فقط ومحتواه مقروء بالكامل لمن يملكه؛ أما `JWE` فيشفّر المحتوى لحماية السرية.
2. لتقليل نافذة الضرر عند تسرب `Access Token` وإتاحة الإبطال الفوري والتدوير عبر `Refresh Token` المخزن بالخادم.
3. لأنه يسمح للعميل غير الموثوق باختيار آلية التحقق نفسها (مثل `none` أو `HS256` مع مفتاح عام).
4. يمكن إعادة استخدام رمز صحيح صادر لخدمة أقل حساسية (`Chat`) للوصول لخدمة `Admin` (`Cross-Service Token Reuse`).
5. لأن الموقع الخارجي قد يسجّل الرمز ويحتفظ به مما يعرض جلسة المستخدم أو بيانات البرنامج للخطر (`OPSEC`/`NDA`).
