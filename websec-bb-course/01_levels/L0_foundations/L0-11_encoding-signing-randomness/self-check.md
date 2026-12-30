---
id: CHK-011
title: Self-Check for LSN-011 (Encoding, Signing, Randomness)
level: 0
module: MOD-00
prereqs: [LSN-011]
concepts: [encoding, signing, csprng, self-check]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0010, SRC-0011]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-011`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L0-11.md](../../../04_solutions/SOL-L0-11.md).

1. لماذا لا تُعد `Base64` عملية تشفير؟
2. ما الفرق بين `PRNG` العادي و`CSPRNG`؟ واذكر بديلًا آمنًا لـ `random` في `Python`.
3. **(نقلي)** لماذا لا يُوصى باستخدام `SHA-256` مباشرةً لتخزين كلمات المرور رغم أنها دالة تجزئة قوية؟
4. **(نقلي)** ما وظيفة `hmac.compare_digest()` في `Python` عند التحقق من توقيع `Webhook`؟
5. **(نقلي)** إذا استخدم تطبيق `JWT` موقّعًا (`JWS`) دون تشفير، هل يستطيع المستخدم قراءة `Claims` داخله؟ وهل يستطيع تعديلها وقبولها من خادم سليم؟

**معيار الاجتياز:** `>= 4/5`.
