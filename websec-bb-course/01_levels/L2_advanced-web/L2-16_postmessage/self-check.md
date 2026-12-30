---
id: CHK-044
title: Self-Check for LSN-044 (window.postMessage)
level: 2
module: MOD-04
prereqs: [LSN-044]
concepts: [postmessage, self-check]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0022, SRC-0025]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-044`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-16.md](../../../04_solutions/SOL-L2-16.md).

1. ما الشرط الذي يفرضه `ASVS 5.0.0 §3.5.5` على مستمع `postMessage`؟
2. ما الفرق بين خطأ `targetOrigin: "*"` في المرسِل وغياب `event.origin` في المستقبِل؟
3. **(نقلي)** لماذا تفشل `event.origin.endsWith("trusted.invalid")` كفحص أصل؟
4. **(نقلي)** لماذا لا يُنصح بالاعتماد على `event.origin` وحده وتمرير `event.data` مباشرة إلى `innerHTML`؟
5. **(نقلي)** كيف تتصرف إذا وجدت `postMessage({ height: 200 }, "*")` في برنامج `Bug Bounty`؟

**معيار الاجتياز:** `>= 4/5`.
