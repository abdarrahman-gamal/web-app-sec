---
id: CHK-041
title: Self-Check for LSN-041 (Advanced JWT Risks)
level: 2
module: MOD-04
prereqs: [LSN-041]
concepts: [jwt-advanced, self-check]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0011]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-041`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-13.md](../../../04_solutions/SOL-L2-13.md).

1. لماذا يُمنع استخدام حقل `jwk` المضمن داخل رأس `JWT` للتحقق من هوية الرمز؟
2. ما الفرق بين `Path Traversal` عبر `kid` و`SSRF` عبر `jku`؟
3. **(نقلي)** لماذا لا تكفي قيمة `RS256` الثابتة وحدها لإغلاق خطر `Cross-Service Replay`؟
4. **(نقلي)** ما فائدة التحقق من مطالبة `typ` في منظومة `OIDC`؟
5. **(نقلي)** متى يكون `Opaque Token` خيارًا أفضل أمنيًا من `JWT`؟

**معيار الاجتياز:** `>= 4/5`.
