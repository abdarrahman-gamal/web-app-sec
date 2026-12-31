---
id: LAB-009
title: PortSwigger SSRF and Business Logic Labs
level: 1
module: MOD-03
prereqs: [LSN-028, LSN-029]
concepts: [ssrf, business-logic, collaborator, repeater]
labs: [LAB-009]
assessment: ASM-002
sources: [SRC-0033, SRC-0063, SRC-0076]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-009` — `SSRF` ومنطق الأعمال `Business Logic`

## الأدوات المطلوبة
`Burp Repeater` · **`Burp Collaborator`** (أو `Interactsh` لاختبارات `Blind SSRF`).

## المختبرات الإلزامية المحددة
1. **[Basic SSRF against the local server](https://portswigger.net/web-security/ssrf/lab-basic-ssrf-against-localhost)** — جلب `http://localhost/admin` عبر معلمة `stockApi`.
2. **[Basic SSRF against another back-end system](https://portswigger.net/web-security/ssrf/lab-basic-ssrf-against-backend-system)** — مسح نطاق داخلي داخل المختبر باستخدام `Intruder`.
3. **[SSRF with blacklist-based input filter](https://portswigger.net/web-security/ssrf/lab-ssrf-with-blacklist-filter)** — تجاوز `localhost`/`admin` عبر `127.1` والترميز المزدوج.
4. **[Low-level logic flaw](https://portswigger.net/web-security/logic-flaws/examples/lab-logic-flaws-low-level)** — تجربة `Integer Overflow` / قيم غير متوقعة في سلة الشراء.
5. **[Inconsistent handling of requests](https://portswigger.net/web-security/logic-flaws)** (فهرس `Business Logic` الكامل لاختيار 2 إضافيين بلا عنوان عبر `Mystery Labs`).

## شرط النجاح (`Hunting-First`)
- **حل المختبرات المحددة فعليًا** (`Solved`) + حفظ طلب/استجابة `HTTP` الخام لكل منها + صياغة تقرير موجز لثغرة `SSRF` (ميّز `Blind` عن `In-Band` بصدق).
