---
id: SOL-ASM-M03
title: Isolated Solutions for Module Test MOD-03
level: 1
module: SOL
prereqs: [ASM-M03]
concepts: [solutions, module-test, csrf, cors, ssrf]
labs: [LAB-008, LAB-009]
assessment: ASM-M03
sources: [SRC-0019, SRC-0033, SRC-0034, SRC-0036]
status: complete
verified: 2026-12-30
---

# حلول اختبار الوحدة `MOD-03` (`SOL-ASM-M03`)

1. `CSRF` يُجبر متصفح الضحية على إرسال طلب لتنفيذ إجراء (كتابة/حالة)؛ `CORS` خطؤه يتيح لموقع خارجي **قراءة** استجابة خاصة من الخادم.
2. ترويسة `Content-Security-Policy` بتوجيه `frame-ancestors`.
3. لا غالبًا؛ لأنه مسموح لمحتوى عام غير حساس ولا يتيح إرسال بيانات اعتماد الجلسة (`Credentials`).
4. لأن حظر كلمة واحدة يسهل تجاوزه بتمثيلات عناوين بديلة أو إعادة توجيه `DNS`؛ الإصلاح الجذري هو قائمة سماح صارمة للمضيفين والبروتوكولات والتحقق من العنوان المحلول بعد `DNS` قبل الاتصال.
5. عند اقترانه بـ `OAuth` أو تدفق إعادة توجيه موثوق يمرّر رموز جلسة أو تفويض نحو نطاق يتحكم به مهاجم.
