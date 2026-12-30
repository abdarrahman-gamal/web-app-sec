---
id: CHK-028
title: Self-Check for LSN-028 (SSRF)
level: 1
module: MOD-03
prereqs: [LSN-028]
concepts: [ssrf, self-check]
labs: [LAB-009]
assessment: ASM-002
sources: [SRC-0033]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-028`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-16.md](../../../04_solutions/SOL-L1-16.md).

1. ما السبب الجذري المعماري لثغرة `SSRF`؟
2. لماذا تُعَدّ `Allowlist` للنطاقات أقوى من فحص قوائم الحظر متى كانت ممكنة؟
3. **(نقلي)** لماذا يشكل `allow_redirects=True` خطرًا حتى لو فُحِص الرابط الأول بدقة؟
4. **(نقلي)** ما دور جدار الحماية الصادر (`Egress Firewall`) كطبقة دفاع ثانية؟
5. **(نقلي)** عند اختبار `SSRF` في برنامج `Bug Bounty`، ما المحظور الذي يجب تجنبه؟

**معيار الاجتياز:** `>= 4/5`.
