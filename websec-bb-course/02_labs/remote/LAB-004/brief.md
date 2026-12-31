---
id: LAB-004
title: PortSwigger Authentication and JWT Labs
level: 1
module: MOD-01
prereqs: [LSN-014, LSN-015]
concepts: [auth, jwt, sessions, intruder, jwt-tool]
labs: [LAB-004]
assessment: ASM-002
sources: [SRC-0063, SRC-0078]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-004` — مصادقة الويب و`JWT` (مختبرات `PortSwigger` محددة)

## الأدوات المطلوبة
`Burp Repeater` · `Burp Intruder` (أو `ffuf` / `Caido Automate`) · إضافة `JWT Editor`.

## المختبرات الإلزامية المحددة (مجانية على `PortSwigger Academy`)
1. **[Username enumeration via different responses](https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-different-responses)** — التقط فرق الاستجابة عبر `Intruder` / `Comparer`.
2. **[Username enumeration via subtly different responses](https://portswigger.net/web-security/authentication/password-based/lab-username-enumeration-via-subtly-different-responses)** — لاحظ الفروق الطفيفة في النص (`Oracle`).
3. **[JWT authentication bypass via unverified signature](https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-unverified-signature)** — عدّل المطالبة (`sub`) وتحقق من غياب فحص التوقيع.
4. **[JWT authentication bypass via flawed signature verification / jwk](https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-flawed-signature-verification)** و**[jwk header injection](https://portswigger.net/web-security/jwt/lab-jwt-authentication-bypass-via-jwk-header-injection)** — إضافةً إلى مختبرات `algorithm confusion` داخل [فهرس JWT](https://portswigger.net/web-security/jwt).

*(فهرس إضافي: [Authentication](https://portswigger.net/web-security/authentication) · [JWT](https://portswigger.net/web-security/jwt))*

## المهام وشرط النجاح (`Hunting-First`)
1. **حل المختبرات الأربعة فعليًا** حتى تظهر شارة `Solved` داخل المنصة.
2. **التقط زوج الطلب/الاستجابة الخام (`Before/After`)** من `Repeater` لكل خلل، مع تنقيح رموز الجلسة.
3. اكتب ملخص تقرير قصير (`report.md`) لأحد مختبرات `JWT` يوضّح الشروط المسبقة والأثر الواقعي (الإصلاح اختياري بونص).
- **شرط النجاح:** **اجتياز المختبرات المحددة فعليًا + دليل `HTTP` خام يعيد الإنتاج في دقائق.**
