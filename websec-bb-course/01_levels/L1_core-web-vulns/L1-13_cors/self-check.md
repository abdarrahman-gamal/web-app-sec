---
id: CHK-025
title: Self-Check for LSN-025 (CORS)
level: 1
module: MOD-03
prereqs: [LSN-025]
concepts: [cors, self-check]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0019, SRC-0035]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-025`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-13.md](../../../04_solutions/SOL-L1-13.md).

1. ما وظيفة رأس `Access-Control-Allow-Origin` ورأس `Access-Control-Allow-Credentials`؟
2. متى تكون تهيئة `Access-Control-Allow-Origin: *` طبيعية وغير خطرة؟
3. **(نقلي)** لماذا يجب إضافة `Vary: Origin` كلما كان `ACAO` يتغير ديناميكيًا وفق طلب العميل؟
4. **(نقلي)** كيف تقلّص سمة `SameSite=Lax` أو `Strict` من الأثر العملي لخطأ عكس `Origin` في `CORS`؟
5. **(نقلي)** لماذا لا تُعَدّ `CORS` بديلًا عن `Authentication` أو `Authorization`؟

**معيار الاجتياز:** `>= 4/5`.
