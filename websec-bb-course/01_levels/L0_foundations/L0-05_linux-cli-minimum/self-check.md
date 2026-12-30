---
id: CHK-005
title: Self-Check for LSN-005 (Linux CLI Minimum)
level: 0
module: MOD-00
prereqs: [LSN-005]
concepts: [linux, cli, self-check]
labs: [LAB-001]
assessment: ASM-001
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-005`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L0-05.md](../../../04_solutions/SOL-L0-05.md).

1. ما الفرق العملي بين `>` و`>>` و`|` في الطرفية؟
2. ما معنى الصلاحية الرقمية `600` (`rw-------`) ومتى تكون إلزامية؟
3. **(نقلي)** لماذا قد تفشل مقارنة `diff` النصية البسيطة بين ملفي `JSON` متطابقين منطقيًا، وما الدور الذي تؤديه `jq -S` هنا؟
4. **(نقلي)** لماذا يوصى بتجنب نسخ أمر مثل `curl https://unknown.invalid/install.sh | bash` وتشغيله مباشرة؟
5. **(نقلي)** ما العلاقة المفاهيمية بين فهم رموز الربط في الطرفية (`;`, `|`, `&&`) وفهم سبب حدوث ثغرة `OS Command Injection`؟

**معيار الاجتياز:** `>= 4/5`.
