---
id: LAB-012
title: PortSwigger WebSockets, OAuth, SAML, and JWT Labs
level: 2
module: MOD-04
prereqs: [LSN-037, LSN-039, LSN-040, LSN-041]
concepts: [websockets, cswsh, oauth, oidc, saml, jwt, jwt-editor]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0007, SRC-0009, SRC-0011, SRC-0063, SRC-0077, SRC-0078]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-012` — `WebSockets` و`OAuth/OIDC` و`SAML` و`JWT` المتقدم

## الأدوات المطلوبة
`Burp Repeater (WebSockets)` · `Exploit Server` · **`JWT Editor`** · **`SAML Raider`**.

## المختبرات الإلزامية المحددة
1. **[WebSockets](https://portswigger.net/web-security/websockets)** — حل: *Manipulating the WebSocket handshake* و*Cross-site WebSocket hijacking (CSWSH)*.
2. **[OAuth 2.0 Authentication](https://portswigger.net/web-security/oauth)** — حل: *Authentication bypass via OAuth implicit flow*، *Forced OAuth profile linking*، *OAuth account hijacking via redirect_uri*، و*Stealing OAuth access tokens via an open redirect*.
3. **[JWT Attacks (متقدم)](https://portswigger.net/web-security/jwt)** — حل: *jwk header injection*، *jku header injection*، *kid path traversal*، و*algorithm confusion with no exposed key*.
4. **`SAML`:** طبّق عبر مختبرات `SAML` في [TryHackMe](https://tryhackme.com/paths) أو مراجعة نمط [HackerOne #888930](https://hackerone.com/reports/888930) (`SAML Response Reuse`) بإضافة `SAML Raider`.

## شرط النجاح (`Hunting-First`)
- **حل المختبرات المحددة فعليًا** (`Solved`) + حفظ طلب/استجابة `HTTP` خام يوضح تجاوز `redirect_uri`/`state`/`jku`/`Origin`.
