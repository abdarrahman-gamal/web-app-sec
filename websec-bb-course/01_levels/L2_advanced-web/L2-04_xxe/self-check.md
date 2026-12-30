---
id: CHK-032
title: Self-Check for LSN-032 (XXE)
level: 2
module: MOD-04
prereqs: [LSN-032]
concepts: [xxe, self-check]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0045]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-032`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-04.md](../../../04_solutions/SOL-L2-04.md).

1. ما السبب الجذري لثغرة `XXE` (`CWE-611`)؟
2. لماذا يُفضّل تعطيل `DOCTYPE` بالكامل بدل فحص نصي لكلمة `SYSTEM`؟
3. **(نقلي)** لماذا لا تكفي إيقاف `DTD` وحدها إذا بقي `XInclude` مفعّلًا؟
4. **(نقلي)** كيف يمكن لنقطة `REST API` مصممة لـ `JSON` فقط أن تصبح عرضة لـ `XXE`؟
5. **(نقلي)** لماذا يُحظر اختبار هجمات `Entity Expansion` (`Billion Laughs`) على خوادم الإنتاج؟

**معيار الاجتياز:** `>= 4/5`.
