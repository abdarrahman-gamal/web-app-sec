---
id: ASM-M01
title: Module Test for MOD-01 (Identity, Sessions, and Access Control)
level: 1
module: MOD-01
prereqs: [LSN-013, LSN-014, LSN-015, LSN-016]
concepts: [module-test, authn, sessions, jwt, access-control, idor]
labs: [LAB-003, LAB-004]
assessment: ASM-M01
sources: [SRC-0010, SRC-0011, SRC-0038, SRC-0039, SRC-0040]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-01`: المصادقة والجلسات والتحكم بالوصول (`ASM-M01`)

> **مقاومة الحفظ:** 60% أسئلة نقلية (3–5). الحلول في [SOL-ASM-M01.md](../../04_solutions/SOL-ASM-M01.md).

1. ما الفرق الدقيق بين `Authentication` و`Authorization`؟
2. اذكر خاصيتين أساسيتين للتحقق من `JWT` وفق `RFC 8725`.
3. **(نقلي)** قام مطوّر باستبدال أرقام الفواتير التسلسلية (`101, 102`) بمعرّفات `UUID` لكنه لم يضف فحص ملكية على الخادم؛ هل زالت ثغرة `IDOR` جذريًا؟ علّل.
4. **(نقلي)** لماذا لا يكفي إخفاء زر "حذف" من واجهة المستخدم لمنع مستخدم عادي من تنفيذ العملية؟
5. **(نقلي)** في نقطة تغيير كلمة المرور، ما العيب إذا لم تُبطَل الجلسات النشطة الأخرى فور التغيير؟

**معيار الاجتياز:** `>= 4/5`.
