---
id: LAB-005
title: PortSwigger SQLi and XSS Labs
level: 1
module: MOD-02
prereqs: [LSN-017, LSN-018]
concepts: [sqli, xss, union, dom-xss, repeater]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0029, SRC-0030, SRC-0063]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-005` — حقن `SQLi` و`XSS` (مختبرات `PortSwigger` محددة)

## الأدوات المطلوبة
`Burp Repeater` · `Burp Browser / DOM Invader` · `DevTools`.

## المختبرات الإلزامية المحددة (مجانية على `PortSwigger Academy`)
1. **[SQL injection vulnerability in WHERE clause allowing retrieval of hidden data](https://portswigger.net/web-security/sql-injection/lab-retrieve-hidden-data)** — إثبات كسر شرط `WHERE` بحمولة `' OR 1=1--`.
2. **[SQL injection vulnerability allowing login bypass](https://portswigger.net/web-security/sql-injection/lab-login-bypass)** — تجاوز تسجيل الدخول عبر `administrator'--`.
3. **[SQL injection UNION attack, determining the number of columns](https://portswigger.net/web-security/sql-injection/union-attacks/lab-determine-number-of-columns)** — `ORDER BY` و`UNION SELECT NULL`.
4. **[Reflected XSS into HTML context with nothing encoded](https://portswigger.net/web-security/cross-site-scripting/reflected/lab-html-context-nothing-encoded)** — إثبات `<script>alert(1)</script>`.
5. **[Stored XSS into HTML context with nothing encoded](https://portswigger.net/web-security/cross-site-scripting/stored/lab-html-context-nothing-encoded)** — إثبات التنفيذ المخزّن في التعليقات.

*(فهرس إضافي: [SQLi](https://portswigger.net/web-security/sql-injection) · [XSS](https://portswigger.net/web-security/cross-site-scripting) — جرّب مختبرات `Blind SQLi` و`DOM XSS` بالـ `DOM Invader` بعد ذلك).*

## المهام وشرط النجاح (`Hunting-First`)
1. **حل المختبرات الخمسة فعليًا** (`Solved`).
2. **التقط الطلب والاستجابة الخام** التي تُظهر الحمولة وموضع الانعكاس أو البيانات المستخرجة.
3. اكتب ملخص تقرير قصير يميز أثر `XSS` مع وجود `HttpOnly` (الإصلاح اختياري بونص).
- **شرط النجاح:** **اجتياز المختبرات الخمسة + دليل `HTTP` خام قابل للإعادة.**
