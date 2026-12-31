---
id: LAB-007
title: PortSwigger NoSQL, Path Traversal, and File Upload Labs
level: 1
module: MOD-02
prereqs: [LSN-021, LSN-022, LSN-023]
concepts: [nosql-injection, path-traversal, file-upload, repeater]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0042, SRC-0063, SRC-0079, SRC-0080]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-007` — `NoSQLi` وتجاوز المسار `Path Traversal` ورفع الملفات `File Upload`

## الأدوات المطلوبة
`Burp Repeater` · `Burp Intruder` (أو `ffuf` لقوائم الامتدادات/المسارات داخل المختبر).

## المختبرات الإلزامية المحددة
1. **[Detecting NoSQL injection](https://portswigger.net/web-security/nosql-injection/lab-nosql-injection-detection)** — كشف التباين البولياني داخل `NoSQL`.
2. **[Exploiting NoSQL operator injection to bypass authentication](https://portswigger.net/web-security/nosql-injection/lab-nosql-injection-bypass-authentication)** — تمرير معاملات مثل `{"$ne": ""}` عبر `JSON`.
3. **[File path traversal, simple case](https://portswigger.net/web-security/file-path-traversal/lab-simple)** — قراءة `../../../etc/passwd` داخل المختبر.
4. **[File path traversal, traversal sequences stripped with superfluous URL-decode](https://portswigger.net/web-security/file-path-traversal/lab-superfluous-url-decode)** — الترميز المزدوج `%252e%252e%252f`.
5. **[Remote code execution via web shell upload](https://portswigger.net/web-security/file-upload/lab-file-upload-remote-code-execution-via-web-shell-upload)** — رفع ملف تنفيذي داخل المختبر المعزول.
6. **[Web shell upload via Content-Type restriction bypass](https://portswigger.net/web-security/file-upload/lab-file-upload-web-shell-upload-via-content-type-restriction-bypass)** — تعديل `Content-Type` في `Repeater`.

*(فهرس إضافي: [NoSQLi](https://portswigger.net/web-security/nosql-injection) · [Path Traversal](https://portswigger.net/web-security/file-path-traversal) · [File Upload](https://portswigger.net/web-security/file-upload))*

## شرط النجاح (`Hunting-First`)
- **حل المختبرات الستة فعليًا** (`Solved`) + حفظ الطلب الخام + ملخص تقرير واحد لأخطر خلل وجدته.
