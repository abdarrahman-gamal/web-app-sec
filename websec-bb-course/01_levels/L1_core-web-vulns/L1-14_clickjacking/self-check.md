---
id: CHK-026
title: Self-Check for LSN-026 (Clickjacking)
level: 1
module: MOD-03
prereqs: [LSN-026]
concepts: [clickjacking, self-check]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0036]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-026`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-14.md](../../../04_solutions/SOL-L1-14.md).

1. ما المقصود بـ `Clickjacking / UI Redressing`؟
2. ما الترويسة المعيارية الأحدث والأقوى لمنع التضمين داخل الإطارات؟
3. **(نقلي)** لماذا يفشل وضع `frame-ancestors 'none'` داخل وسم `<meta>` في `HTML`؟
4. **(نقلي)** كيف تؤثر سمة `SameSite=Lax` على جدوى `Clickjacking` في المتصفحات الحديثة؟
5. **(نقلي)** لماذا يُغلق كثير من تقارير غياب `X-Frame-Options` بحالة `Informative` في برامج `Bug Bounty`؟

**معيار الاجتياز:** `>= 4/5`.
