---
id: CHK-063
title: Self-Check for LSN-063 (Code-Assisted Testing)
level: 4
module: MOD-06
prereqs: [LSN-063]
concepts: [code-assisted-testing, self-check]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0025]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-063`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L4-08.md](../../../04_solutions/SOL-L4-08.md).

1. ما الفرق بين التحقق الساكن (`Static Reading`) والتحقق الديناميكي (`Dynamic Confirmation`)؟
2. ماذا يعني مصطلح `Reachability` عند تقييم دالة خطرة في الكود؟
3. **(نقلي)** لماذا قد يؤدي الاعتماد على `req.body.userId` بدل `req.session.userId` إلى خلل تفويض حتى لو وُجد `requireAuth`؟
4. **(نقلي)** ما الخطر المنهجي عند الحكم بوجود ثغرة اعتمادًا على بحث نصي سريع عن اسم دالة دون تتبّع السياق؟
5. **(نقلي)** لماذا يوصى بإرفاق اختبار وحدة (`Regression Test`) مع وصف الإصلاح؟

**معيار الاجتياز:** `>= 4/5`.
