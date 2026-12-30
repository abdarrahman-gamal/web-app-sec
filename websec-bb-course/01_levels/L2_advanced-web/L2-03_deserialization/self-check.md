---
id: CHK-031
title: Self-Check for LSN-031 (Insecure Deserialization)
level: 2
module: MOD-04
prereqs: [LSN-031]
concepts: [deserialization, self-check]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0044]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-031`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-03.md](../../../04_solutions/SOL-L2-03.md).

1. ما الفرق الأمني الأساسي بين `JSON` و`pickle`؟
2. ما البديل الآمن لدالة `yaml.load()` في `Python`؟
3. **(نقلي)** لماذا يفشل التحقق من نوع الكائن (`isinstance`) إذا وُضع **بعد** `pickle.loads()`؟
4. **(نقلي)** ما دور توقيع `HMAC` قبل فك التسلسل عندما يتعذر التخلص الفوري من صيغة قائمة؟
5. **(نقلي)** لماذا لا يُعدّ استخدام `JSON.parse()` تلقائيًا ثغرة `CWE-502` مماثلة لـ `unserialize()`؟

**معيار الاجتياز:** `>= 4/5`.
