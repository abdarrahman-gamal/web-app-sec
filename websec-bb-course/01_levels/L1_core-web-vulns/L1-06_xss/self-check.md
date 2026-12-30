---
id: CHK-018
title: Self-Check for LSN-018 (XSS)
level: 1
module: MOD-02
prereqs: [LSN-018]
concepts: [xss, self-check]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0030, SRC-0031]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-018`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-06.md](../../../04_solutions/SOL-L1-06.md).

1. ما الفرق الرئيسي بين `Stored XSS` و`Reflected XSS` و`DOM-Based XSS`؟
2. ما الغاية من استخدام `Canary` غير تنفيذي في المرحلة الأولى من الفحص؟
3. **(نقلي)** لماذا لا يمنع `HTML Entity Encoding` وحده الخطر داخل سمة `<a href="...">`؟
4. **(نقلي)** إذا فُعِّلت سمة `HttpOnly` على كوكي الجلسة، فلماذا تظل `XSS` عالية الأثر؟
5. **(نقلي)** لماذا يُنصح باستخدام `DOMPurify` (قائمة بيضاء) بدل `regex` منزلي عند الحاجة لقبول `HTML` منسّق؟

**معيار الاجتياز:** `>= 4/5`.
