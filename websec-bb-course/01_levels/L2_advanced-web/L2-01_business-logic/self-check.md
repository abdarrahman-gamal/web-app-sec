---
id: CHK-029
title: Self-Check for LSN-029 (Business Logic)
level: 2
module: MOD-04
prereqs: [LSN-029]
concepts: [business-logic, self-check]
labs: [LAB-009]
assessment: ASM-003
sources: [SRC-0076]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-029`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-01.md](../../../04_solutions/SOL-L2-01.md).

1. ما المقصود بـ **`Invariant`** في تحليل منطق العمل؟
2. لماذا يُفضّل تخزين المبالغ المالية كأعداد صحيحة بأصغر وحدة عملة أو `Decimal` بدل `Float`؟
3. **(نقلي)** لماذا لا يحمي وضع `price` في `<input type="hidden">` من تعديل السعر؟
4. **(نقلي)** في تدفق 3 خطوات، لماذا يجب إعادة فحص شروط القسيمة عند لحظة التأكيد النهائي لا عند تطبيقها فقط؟
5. **(نقلي)** ما الخطأ الذي يرتكبه موقع يغيّر حالة الطلب إلى `paid` بمجرد عودة متصفح المستخدم إلى `/payment/success`؟

**معيار الاجتياز:** `>= 4/5`.
