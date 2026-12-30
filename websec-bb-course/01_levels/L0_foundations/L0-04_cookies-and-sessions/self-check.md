---
id: CHK-004
title: Self-Check for LSN-004 (Cookies and Sessions)
level: 0
module: MOD-00
prereqs: [LSN-004]
concepts: [cookies, sessions, self-check]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0006, SRC-0025]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-004`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L0-04.md](../../../04_solutions/SOL-L0-04.md).

1. ما الشروط الثلاثة الإلزامية لقبول المتصفح لكوكي تحمل البادئة `__Host-`؟
2. ما الفرق الرئيسي بين `Stateful Session` و`Stateless Token` عند تسجيل الخروج الفوري؟
3. **(نقلي)** لماذا لا تكفي سمة `SameSite=Lax` دائمًا للحماية إذا كانت `https://blog.example.invalid` و`https://app.example.invalid` تحملان نفس النطاق المسجل؟
4. **(نقلي)** أضاف مطوّر السمة `Secure` لكوكي الجلسة ثم نسي `HttpOnly`. ما الخطر الذي بقي قائمًا وما الذي تم تغطيته؟
5. **(نقلي)** ما الضابط اللازم مباشرةً عند لحظة نجاح تسجيل الدخول لمنع `Session Fixation`؟

**معيار الاجتياز:** `>= 4/5`.
