---
id: CHK-017
title: Self-Check for LSN-017 (SQL Injection)
level: 1
module: MOD-02
prereqs: [LSN-017]
concepts: [sqli, self-check]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0029]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-017`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-05.md](../../../04_solutions/SOL-L1-05.md).

1. ما السبب الجذري التقني لثغرة `SQL Injection`؟
2. ما أهم دفاع أولي ضد `SQLi` وفق `OWASP`؟
3. **(نقلي)** لماذا تظل `ORDER BY` بحاجة إلى قائمة بيضاء (`Allowlist`) حتى داخل مشروع يستخدم `ORM`؟
4. **(نقلي)** ما دور مبدأ أقل صلاحية (`Least Privilege`) لحساب قاعدة البيانات إذا وقع خلل `SQLi` رغم المراجعات؟
5. **(نقلي)** لماذا يُعدّ تشغيل `SQLMap` أو حمولات تأخير ثقيلة على خادم إنتاج دون تصريح خرقًا لـ `ROE` والسلامة؟

**معيار الاجتياز:** `>= 4/5`.
