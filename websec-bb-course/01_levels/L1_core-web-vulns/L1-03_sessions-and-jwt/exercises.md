---
id: EX-015
title: Tiered Exercises for LSN-015 (Sessions and JWT)
level: 1
module: MOD-01
prereqs: [LSN-015]
concepts: [jwt, sessions, rfc8725, claims]
labs: [LAB-004]
assessment: ASM-002
sources: [SRC-0011, SRC-0046]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-015` (بنية الجلسات و`JWT`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-03.md](../../../04_solutions/SOL-L1-03.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد وظيفة كل مطالبة (`Claim`) قياسية في `JWT`: `sub` · `iss` · `aud` · `exp` · `jti`. ثم اذكر متى يُفضَّل `RS256` على `HS256`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى دالة التحقق التالية المكتوبة في خدمة تجريبية:

```python
def get_current_user(token: str):
    header = jwt.get_unverified_header(token)
    alg = header.get("alg", "HS256")
    return jwt.decode(token, PUBLIC_KEY, algorithms=[alg], options={"verify_aud": False})
```

- **تلميح محدود:** راقب مصدر `alg` وخيارات التحقق من `aud` وتوافق نوع المفتاح.
- **المطلوب:** حدد 3 عيوب أمنية ضد `RFC 8725` واكتب النسخة الآمنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

يستخدم فريق تطبيقًا محليًا يصدر `JWT` يعيش 30 يومًا دون `Refresh Token` ويخزنه في `localStorage` مع وضع حقل `internal_notes` داخله. وضّح لماذا يُشكل هذا القرار **ثلاث مخاطر منفصلة** واقترح بنية بديلة متكاملة.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك بنية `SSO` داخلية جديدة تتكون من مُصدِر هوية مركزي و3 خدمات مصغرة (`Billing`, `Docs`, `Admin`). إحدى الخدمات تقرأ حقل `kid` من رأس `JWT` وتمرره مباشرة إلى `open(f"/keys/{kid}.pem")`، كما تبقى الرموز صالحة بعد تسجيل الخروج.
1. حدد جميع المخاطر المعمارية في هذا التصميم (≥ 3 مخاطر).
2. اشرح السبب الجذري لكل خطر والضابط الدفاعي الصحيح.
3. ما قاعدة `OPSEC` الإلزامية قبل فحص أي `JWT` تجده في برنامج `VDP` أو `Bug Bounty`؟
