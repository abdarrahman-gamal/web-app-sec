---
id: SOL-ASM-M00
title: Isolated Solutions for Module Test MOD-00
level: 0
module: SOL
prereqs: [ASM-M00]
concepts: [solutions, module-test, foundations]
labs: [LAB-001, LAB-002]
assessment: ASM-M00
sources: [SRC-0001, SRC-0017, SRC-0018]
status: complete
verified: 2026-12-30
---

# حلول اختبار الوحدة `MOD-00` (`SOL-ASM-M00`)

1. المكونات الثلاثة لـ `Origin`: `Scheme` (البروتوكول) + `Host` (النطاق) + `Port` (المنفذ).
2. `HttpOnly`: تمنع قراءة الكعكة من `JavaScript`. `Secure`: تمنع إرسالها إلا عبر `HTTPS`. `SameSite`: تقيّد إرسالها في الطلبات العابرة للمواقع.
3. لأن `Base64` **ترميز** قابل للعكس فورًا دون مفتاح، وليس تشفيرًا أو حماية سرية.
4. لأنه يسمح للوسيط (أو لأي برنامج يملك مفتاح الشهادة الخاصة محليًا) باعتراض وتفكيك اتصالاتك الشخصية الحساسة.
5. `Source` هو `req.query.name`، و`Sink` هو `res.send("<h1>" + ...)`؛ الحل الجذري هو الترميز المدرك للسياق (`HTML Output Encoding`) أو فصل البيانات عبر قوالب آمنة وإعادة `JSON` بنوع محتوى دقيق.
