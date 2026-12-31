---
id: ASM-007
title: Practical Assessment for CAP-01 and CAP-02
level: 6
module: MOD-08
prereqs: [LSN-076, LSN-077]
concepts: [assessment, cap-01, cap-02, source-review, rubric-0-18]
labs: [LAB-003, LAB-016, LAB-019]
assessment: ASM-007
sources: [SRC-0025, SRC-0026, SRC-0027]
status: complete
verified: 2026-12-30
---

# تقييم المشاريع العملية `ASM-007` (`CAP-01` و`CAP-02`)

يُستخدم هذا التقييم لقياس أدائك المستقل في [CAP-01](../../05_capstones/CAP-01_source-review/README.md) و[CAP-02 (`RelayDesk`)](../../05_capstones/CAP-02_bespoke-target/README.md) وفق [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` لكل مشروع ولا يوجد أي بُعد `< 2`).

## مهام التقييم
1. **لـ `CAP-01` (مراجعة الكود):**
   - سلّم خريطة 5 نقاط دخول وحارسها الأمني.
   - قدّم تقرير خلل حقيقي واحد على الأقل مع تتبّع `Source-to-Sink` + اختبار `Regression`.
   - برّر استبعاد إنذار كاذب واحد على الأقل.
2. **لـ `CAP-02` (`RelayDesk` — `12` مكوّنًا / `≥ 10` عائلات / سلسلة عيبَين):**
   - صنّف المكوّنات الـ 12 ذات الصياغة المحايدة في [spec-and-architecture.md](../../05_capstones/CAP-02_bespoke-target/spec-and-architecture.md) إلى عائلاتها الأمنية العليا (`≥ 10` عائلات).
   - اربط عيبَين بسلسلة واقعية واحدة واستبعد أي ملاحظة خلفية لا تضيف أثرًا.
   - قدّم إصلاحًا معماريًا جذريًا وخطة `Retest` لكل عيب.
   - **سؤال نقلي (35%):** لو أضافت `RelayDesk` ميزة استعادة كلمة مرور تعتمد على ترويسة `Host` دون قائمة سماح، أي عائلة ضعف تظهر وما الإصلاح الجذري؟

- **الحلول ومعيار التصحيح المعزول:** [SOL-ASM-007.md](../../04_solutions/SOL-ASM-007.md).
