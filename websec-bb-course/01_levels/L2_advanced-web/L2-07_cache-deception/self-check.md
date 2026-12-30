---
id: CHK-035
title: Self-Check for LSN-035 (Web Cache Deception)
level: 2
module: MOD-04
prereqs: [LSN-035]
concepts: [web-cache-deception, self-check]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0074]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-035`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-07.md](../../../04_solutions/SOL-L2-07.md).

1. ما الدور الذي يؤديه تباين تفسير المسار في `Web Cache Deception`؟
2. ما الترويسة الأساسية التي يجب إرسالها من `Origin` لمنع تخزين صفحات الحساب الخاصة؟
3. **(نقلي)** لماذا لا تكفي ترويسة `Cache-Control: no-store` وحدها إذا طغت قاعدة `CDN` عليها بالاعتماد على الامتداد؟
4. **(نقلي)** إذا أعاد `/profile/test.css` رمز `404 Not Found`، هل يعد ذلك خلل `Cache Deception`؟ ولماذا؟
5. **(نقلي)** ما الخطأ الذي يرتكبه باحث يشارك رابط اختبار `Cache Deception` مع مستخدمين حقيقيين لإثبات الثغرة؟

**معيار الاجتياز:** `>= 4/5`.
