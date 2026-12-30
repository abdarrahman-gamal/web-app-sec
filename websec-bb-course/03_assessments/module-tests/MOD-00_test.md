---
id: ASM-M00
title: Module Test for MOD-00 (Foundations L0)
level: 0
module: MOD-00
prereqs: [LSN-001, LSN-002, LSN-003, LSN-004, LSN-005, LSN-006, LSN-007, LSN-008, LSN-009, LSN-010, LSN-011, LSN-012]
concepts: [module-test, foundations, http, cookies, sop, source-to-sink]
labs: [LAB-001, LAB-002, LAB-003]
assessment: ASM-M00
sources: [SRC-0001, SRC-0006, SRC-0017, SRC-0018, SRC-0061]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-00`: الأساسيات (`ASM-M00`)

> **مقاومة الحفظ:** 60% من الأسئلة نقلية (الأسئلة 3–5). الحلول المعزولة في [SOL-ASM-M00.md](../../04_solutions/SOL-ASM-M00.md).

1. عدّد مكونات `Origin` الثلاثة التي تحكم سياسة `Same-Origin Policy (SOP)`.
2. ما وظيفة كل من `HttpOnly` و`Secure` و`SameSite` في ترويسة `Set-Cookie`؟
3. **(نقلي)** إذا أُرسِل طلب عبر `HTTPS` وتضمّن ترويسة `Content-Type: text/plain` بينما يعيد الخادم `JSON` خامًا مع بيانات جلسة داخل `Base64`، لماذا لا يُعَدّ `Base64` حماية سرية؟
4. **(نقلي)** لماذا يؤدي تثبيت شهادة `Burp/Caido` الجذرية في متصفحك الشخصي اليومي إلى خطر أمني عليك؟
5. **(نقلي)** في مسار كود يقرأ `req.query.name` ويمرّره إلى `res.send("<h1>" + name + "</h1>")`، أين يقع الـ `Source` وأين يقع الـ `Sink` وما الحل الجذري؟

**معيار الاجتياز:** `>= 4/5` قبل التقدم إلى بوابة [G-L0](../gates/G-L0_ASM-001.md).
