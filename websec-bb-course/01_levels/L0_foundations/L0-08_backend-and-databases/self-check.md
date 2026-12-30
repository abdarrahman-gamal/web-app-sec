---
id: CHK-008
title: Self-Check for LSN-008 (Backend and Databases)
level: 0
module: MOD-00
prereqs: [LSN-008]
concepts: [backend, sql, nosql, orm, self-check]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0029, SRC-0050]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-008`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L0-08.md](../../../04_solutions/SOL-L0-08.md).

1. ما الفرق الأساسي بين بنية قاعدة بيانات `SQL` وقاعدة بيانات `NoSQL` المستندية؟
2. ما السبب الجذري لثغرة `Mass Assignment` (`CWE-915`)؟
3. **(نقلي)** لماذا لا تمنع `Parameterized Queries` ثغرة `IDOR/BOLA` رغم أنها تمنع `SQL Injection`؟
4. **(نقلي)** عند ترتيب النتائج في استعلام `SQL` باستخدام `ORDER BY` من اختيار المستخدم، ما الضابط الصحيح ولماذا لا تكفي علامة `?` المعاملية عادةً؟
5. **(نقلي)** لماذا يُعد إرجاع `SELECT *` لعميل `SPA` ثم إخفاء الأعمدة الحساسة في الواجهة تصميمًا خاطئًا؟

**معيار الاجتياز:** `>= 4/5`.
