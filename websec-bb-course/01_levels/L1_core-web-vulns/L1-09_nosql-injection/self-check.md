---
id: CHK-021
title: Self-Check for LSN-021 (NoSQL Injection)
level: 1
module: MOD-02
prereqs: [LSN-021]
concepts: [nosql-injection, self-check]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-021`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-09.md](../../../04_solutions/SOL-L1-09.md).

1. ما السبب الجذري الأساسي لثغرة `NoSQL Injection` في قواعد المستندات؟
2. لماذا يُوصى بعدم التحقق من كلمة المرور داخل استعلام `findOne` مباشرةً؟
3. **(نقلي)** لماذا تفشل تصفية علامات الاقتباس النصية (`'`, `"`) في إيقاف `Operator Injection` في `JSON`؟
4. **(نقلي)** ما دور مكتبات التحقق من المخطط (`Zod`/`Joi`/`Pydantic`) كدفاع جوهري ضد `NoSQLi`؟
5. **(نقلي)** ما الممارسة الموصى بها تجاه ميزة تشغيل `JavaScript` داخل محرك قاعدة البيانات (`$where`)؟

**معيار الاجتياز:** `>= 4/5`.
