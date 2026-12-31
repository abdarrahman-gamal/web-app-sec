---
id: LAB-014
title: PortSwigger DOM Clobbering, Prototype Pollution, postMessage, and CSP Labs
level: 2
module: MOD-04
prereqs: [LSN-042, LSN-043, LSN-044, LSN-045, LSN-048]
concepts: [dom-clobbering, prototype-pollution, postmessage, csp, dom-invader, xss-waf]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021, SRC-0022, SRC-0031, SRC-0032, SRC-0063]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-014` — `DOM Clobbering` و`Prototype Pollution` و`postMessage` و`CSP`

## الأدوات المطلوبة
`Burp Browser` + **`DOM Invader`** (مدمج داخل Burp لاكتشاف `DOM XSS`/`Prototype Pollution`/`postMessage` فورًا!) · `DevTools`.

## المختبرات الإلزامية المحددة
1. **[DOM-based vulnerabilities & DOM Clobbering](https://portswigger.net/web-security/dom-based)** — حل: *Exploiting DOM clobbering to enable XSS* و*DOM XSS using web messages*.
2. **[Prototype Pollution](https://portswigger.net/web-security/prototype-pollution)** — حل: *Client-side prototype pollution via browser APIs*، *Privilege escalation via server-side prototype pollution*، و*Detecting server-side prototype pollution without polluted property reflection*.
3. **[XSS & CSP contexts](https://portswigger.net/web-security/cross-site-scripting)** — حلّ مختبرات `DOM XSS` وسياقات `JavaScript`/`Attribute` وتجاوز مرشحات وسوم/سمات.

## شرط النجاح (`Hunting-First`)
- **حل المختبرات المحددة فعليًا** (`Solved`) باستخدام `DOM Invader` + حفظ `Source → Sink` الخام (`postMessage` أو `__proto__` أو `id/name` clobber).
