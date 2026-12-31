---
id: LAB-008
title: PortSwigger CSRF, CORS, and Clickjacking Labs
level: 1
module: MOD-03
prereqs: [LSN-024, LSN-025, LSN-026, LSN-027, LSN-046]
concepts: [csrf, cors, clickjacking, exploit-server]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0019, SRC-0034, SRC-0035, SRC-0036, SRC-0063]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-008` — `CSRF` و`CORS` و`Clickjacking`

## الأدوات المطلوبة
`Burp Repeater` · `Exploit Server` المرفق بكل مختبر `PortSwigger` · `Generate CSRF PoC` (في `Pro`) أو قالب `HTML` يدوي.

## المختبرات الإلزامية المحددة
1. **[CSRF vulnerability with no defenses](https://portswigger.net/web-security/csrf/lab-no-defenses)** — بناء نموذج `HTML` ذاتي الإرسال.
2. **[CSRF where token validation depends on request method](https://portswigger.net/web-security/csrf/lab-token-validation-depends-on-request-method)** — تحويل `POST` إلى `GET`.
3. **[CORS vulnerability with basic origin reflection](https://portswigger.net/web-security/cors/lab-basic-origin-reflection-attack)** — قراءة مفتاح `API` عبر `fetch(..., {credentials:'include'})`.
4. **[CORS vulnerability with trusted null origin](https://portswigger.net/web-security/cors/lab-null-origin-whitelisted-attack)** — إرسال طلب من `<iframe sandbox="allow-scripts">` يرسل `Origin: null`.
5. **[Basic clickjacking with CSRF token protection](https://portswigger.net/web-security/clickjacking/lab-basic-csrf-protected)** — طبقة `iframe` شفافة فوق زر تمويه.

*(فهرس إضافي: [CSRF](https://portswigger.net/web-security/csrf) · [CORS](https://portswigger.net/web-security/cors) · [Clickjacking](https://portswigger.net/web-security/clickjacking))*

## شرط النجاح (`Hunting-First`)
- **حل المختبرات الخمسة فعليًا** (`Solved`) + حفظ `PoC HTML` + زوج `HTTP` خام يثبت `ACAO` أو غياب `CSRF token`.
