---
id: CHK-039
title: Self-Check for LSN-039 (OAuth 2.0 and OIDC)
level: 2
module: MOD-04
prereqs: [LSN-039]
concepts: [oauth2, oidc, self-check]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0009, SRC-0012]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-039`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-11.md](../../../04_solutions/SOL-L2-11.md).

1. ما قاعدة المطابقة الصحيحة لـ `redirect_uri` وفق `RFC 9700`؟
2. ما الغرض الأساسي من معلمة `state` في تدفق `OAuth 2.0`؟
3. **(نقلي)** لماذا لا يجوز مطابقة حسابات `OIDC` بالاعتماد على `email` وحده دون فحص `email_verified`؟
4. **(نقلي)** كيف يقلّل `PKCE` من خطر تسرب `Authorization Code`؟
5. **(نقلي)** لماذا يُعَدّ إغفال `state` في صفحة "ربط حساب خارجي" (`Link Account`) أخطر عادةً من صفحة تسجيل الدخول العادي؟

**معيار الاجتياز:** `>= 4/5`.
