---
id: CHK-007
title: Self-Check for LSN-007 (JavaScript for Testing)
level: 0
module: MOD-00
prereqs: [LSN-007]
concepts: [javascript, source-sink, self-check]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0022, SRC-0031]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-007`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L0-07.md](../../../04_solutions/SOL-L0-07.md).

1. ما الفرق بين `Source` و`Sink` في تحليل `JavaScript` الأمني؟
2. اذكر طريقتين للكتابة النصية في الـ `DOM` تُعدّان أكثر أمانًا من `innerHTML` عند عرض نص خام.
3. **(نقلي)** لماذا لا تكفي عبارة `event.origin.includes("trusted.invalid")` للتحقق من مرسل رسالة `postMessage`؟
4. **(نقلي)** رغم أن `React` ترمّز القيم النصية تلقائيًا، ما نوع الميزة التي تعيد إدخال خطر `XSS` إذا استُخدمت مع مدخل غير معقّم؟
5. **(نقلي)** ما أسرع استراتيجية لفحص ملف `bundle.js` مصغّر حجمه 2 ميجابايت للعثور على مسارات `API` ومصبات حساسة؟

**معيار الاجتياز:** `>= 4/5`.
