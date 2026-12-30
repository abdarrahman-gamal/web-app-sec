---
id: CHK-030
title: Self-Check for LSN-030 (Race Conditions)
level: 2
module: MOD-04
prereqs: [LSN-030]
concepts: [race-conditions, self-check]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0072]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-030`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-02.md](../../../04_solutions/SOL-L2-02.md).

1. ماذا يعني اختصار `TOCTOU`؟
2. اذكر آليتين جذريتين في قاعدة البيانات تمنعان `Race Conditions`.
3. **(نقلي)** لماذا لا يمنع تعطيل زر "أرسل الطلب" بـ `JavaScript` بعد أول نقرة حدوث حالة تسابق؟
4. **(نقلي)** في `UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?`، ما القيمة الحاسمة التي يجب التحقق منها بعد التنفيذ؟
5. **(نقلي)** لماذا يُحظر إرسال مئات الطلبات المتزامنة ضد أنظمة إنتاج أثناء التحقق؟

**معيار الاجتياز:** `>= 4/5`.
