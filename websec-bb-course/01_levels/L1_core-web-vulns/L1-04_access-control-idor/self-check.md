---
id: CHK-016
title: Self-Check for LSN-016 (Access Control and IDOR)
level: 1
module: MOD-01
prereqs: [LSN-016]
concepts: [access-control, idor, self-check]
labs: [LAB-003]
assessment: ASM-002
sources: [SRC-0038, SRC-0039]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-016`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-04.md](../../../04_solutions/SOL-L1-04.md).

1. ما الفرق الدقيق بين `AuthN` و`AuthZ`؟
2. ما الفرق بين `Horizontal` و`Vertical Access Control`؟
3. **(نقلي)** لماذا قد يظل مسار `/api/files/{uuid}` مصابًا بـ `IDOR` رغم استحالة تخمين `UUID`؟
4. **(نقلي)** أين تُختبر مشكلة `IDOR` عندما لا يتوفر سوى `GET` متأمن جيدًا؟ (اذكر موقعين آخرين غير `GET`).
5. **(نقلي)** لماذا لا يجوز تجربة معرّفات عشوائية لا تملكها لإثبات `IDOR` في برنامج `Bug Bounty`؟

**معيار الاجتياز:** `>= 4/5`.
