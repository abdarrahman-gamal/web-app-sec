---
id: EX-041
title: Tiered Exercises for LSN-041 (Advanced JWT Risks)
level: 2
module: MOD-04
prereqs: [LSN-041]
concepts: [jwt-advanced, rfc8725, jku, jwk, kid]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0011, SRC-0078]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-041` (مخاطر `JWT` المتقدمة)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-13.md](../../../04_solutions/SOL-L2-13.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد الخطر الأساسي لكل حقل في رأس `JWT` إذا وثق به الخادم دون ضابط: `jwk` · `jku` · `kid` · `alg`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر للمقتطف التالي:

```python
hdr = jwt.get_unverified_header(token)
jwks = requests.get(hdr["jku"]).json()
key = find_key(jwks, hdr["kid"])
claims = jwt.decode(token, key, algorithms=["RS256"])
```

- **تلميح محدود:** افحص مصدر `JWKS` والتحقق من `iss`/`aud`/`exp` و`kid`.
- **المطلوب:** حدد 3 أخطاء أمنية خطيرة (منها خطر غير تشفيري كـ `SSRF`) وأعِد تصميم التدفق بأمان.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا قد يتسبّب تحديث `JWKS` تلقائيًا في كل طلب يحتوي `kid` غير معروف (دون `Rate Limit` أو `Cooldown`) في مشكلة توفر للـ `IdP`؟ وما التصميم الصحيح لتدوير المفاتيح؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة مالية تفكر بين استخدام `JWT` بعمر 24 ساعة أو **`Opaque Reference Token`** مع `Introspection` محلي داخل الشبكة.
1. قدّم تقييمًا سريعًا لأخطر فرضية هجومية في الحالتين (`Key Confusion`/`jwk`/`jku`/`aud` مقابل `Token Revocation`/`Introspection AuthZ`).
2. **المهمة العملية (`Hunting-First`):** باستخدام **`JWT Editor`** حلّ مختبرًا من `PortSwigger JWT` (`jwk` أو `jku` أو `RS256 → HS256`) في [LAB-012](../../../02_labs/remote/LAB-012/brief.md)، احفظ الرمز قبل/بعد التعديل وطلب `/admin` الخام مع ملخص `Triage` موجز *(التوصية المعمارية إضافة اختيارية +1)*.
