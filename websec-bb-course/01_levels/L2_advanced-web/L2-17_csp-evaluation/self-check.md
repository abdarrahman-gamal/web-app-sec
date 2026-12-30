---
id: CHK-045
title: Self-Check for LSN-045 (CSP Evaluation)
level: 2
module: MOD-04
prereqs: [LSN-045]
concepts: [csp, self-check]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-045`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-17.md](../../../04_solutions/SOL-L2-17.md).

1. ما وظيفة كل من `object-src 'none'` و`base-uri 'none'`؟
2. ماذا يحدث لـ `'unsafe-inline'` في المتصفحات الحديثة عند إضافة `nonce` أو `hash` لنفس توجيه `script-src`؟
3. **(نقلي)** لماذا يصبح الـ `nonce` عديم الفائدة إذا خُزنت صفحة `HTML` المحتوية عليه داخل `CDN Cache`؟
4. **(نقلي)** لماذا لا يُعَدّ غياب `CSP` وحده ثغرة عالية الخطورة في معظم برامج `Bug Bounty`؟
5. **(نقلي)** متى يكون استخدام `hash` (`sha256-...`) أفضل عمليًا من `nonce`؟

**معيار الاجتياز:** `>= 4/5`.
