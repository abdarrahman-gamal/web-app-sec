---
id: REF-001
title: Verified Official Sources Index
level: 0
module: REF
prereqs: []
concepts: [sources, references, verification]
labs: []
assessment: ASM-000
sources: [SRC-0001, SRC-0023, SRC-0025, SRC-0026, SRC-0027, SRC-0054, SRC-0056]
status: complete
verified: 2026-12-30
---

# فهرس المصادر الرسمية المحققة (`07_reference/sources-index.md`)

يضم هذا الفهرس **80 مصدرًا رسميًا** مسجلًا في [SOURCES.json](SOURCES.json) ومفحوصًا بتاريخ `2026-12-30`. لم يُدرَج أي رابط مدونة مجهول أو محتوى تسويقي أو رابط مختلق. **نسبة التحقق (`G1`):** `80/80 = 100%` عبر مقتطفات البحث الرسمية (`search_index_excerpt`) مع تسجيل قيود التحقق المباشر لـ `curl`/`lychee` في [gap-register.md](../09_qa/gap-register.md) (`GAP-005`).

## 1. المعايير والبروتوكولات (`RFC` / `OpenID` / `OpenAPI` / `GraphQL` / `gRPC`)

| المعرّف | العنوان | الناشر | النوع | البديل الداخلي |
|---|---|---|---|---|
| `SRC-0001` | [RFC 9110 - HTTP Semantics](https://datatracker.ietf.org/doc/rfc9110) | IETF | مجاني | `LSN-001` |
| `SRC-0002` | [RFC 9112: HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112) | RFC Editor | مجاني | `LSN-001`, `LSN-033` |
| `SRC-0003` | [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113) | RFC Editor | مجاني | `LSN-001`, `LSN-033` |
| `SRC-0004` | [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html) | RFC Editor | مجاني | `LSN-001` |
| `SRC-0005` | [RFC 9846: TLS 1.3](https://www.rfc-editor.org/rfc/rfc9846.html) | RFC Editor | مجاني | `LSN-001`, `LSN-006` |
| `SRC-0006` | [RFC 6265: HTTP Cookies](https://www.rfc-editor.org/info/rfc6265) | RFC Editor | مجاني | `LSN-004` |
| `SRC-0007` | [RFC 6455: WebSocket Protocol](https://www.rfc-editor.org/rfc/rfc6455.html) | RFC Editor | مجاني | `LSN-037` |
| `SRC-0008` | [RFC 6749: OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749) | RFC Editor | مجاني | `LSN-039` |
| `SRC-0009` | [RFC 9700: OAuth 2.0 Security BCP](https://www.rfc-editor.org/info/rfc9700) | RFC Editor | مجاني | `LSN-039` |
| `SRC-0010` | [RFC 7519: JWT](https://www.rfc-editor.org/info/rfc7519) | RFC Editor | مجاني | `LSN-015`, `LSN-041` |
| `SRC-0011` | [RFC 8725: JWT BCP](https://www.rfc-editor.org/rfc/rfc8725.html) | RFC Editor | مجاني | `LSN-015`, `LSN-041` |
| `SRC-0012` | [OpenID Connect Core 1.0 Specs](https://openid.net/developers/specs) | OpenID Foundation | مجاني | `LSN-039` |
| `SRC-0013` | [OpenAPI Specification v3.2.1](https://spec.openapis.org/oas/latest.html) | OpenAPI Initiative | مجاني | `LSN-049` |
| `SRC-0014` | [GraphQL Spec (Sept 2026)](https://spec.graphql.org/September2026) | GraphQL Foundation | مجاني | `LSN-038`, `LSN-054` |
| `SRC-0015` | [gRPC Docs](https://grpc.io/docs/index.html) | gRPC / CNCF | مجاني | `LSN-055` |

## 2. توثيق المتصفح والويب (`MDN`)

- `SRC-0016` — [HTTP Overview](https://developer.mozilla.org/en-US/docs/Web/HTTP)
- `SRC-0017` — [Using HTTP Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- `SRC-0018` — [Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
- `SRC-0019` — [CORS Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- `SRC-0020` — [Access-Control-Allow-Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin)
- `SRC-0021` — [CSP Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- `SRC-0022` — [Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)

## 3. أُطُر `OWASP` والـ `Cheat Sheets`

- المعايير الكبرى: `SRC-0023` [Top 10:2025](https://owasp.org/Top10/2025) · `SRC-0024` [Top 10:2021](https://owasp.org/Top10/2021) · `SRC-0025` [ASVS 5.0.0](https://asvs.owasp.org/) · `SRC-0026` [WSTG](https://owasp.org/projects/web-security-testing-guide) · `SRC-0027` [API Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0x00-header/) · `SRC-0028` [Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- أوراق الوقاية التفصيلية (`SRC-0029` إلى `SRC-0053`): تشمل `SQLi`, `XSS`, `DOM XSS`, `DOM Clobbering`, `SSRF`, `CSRF`, `CORS`, `Clickjacking`, `Unvalidated Redirects`, `IDOR`, `Authorization`, `Session Management`, `Authentication Patterns`, `File Upload`, `OS Command Injection`, `Deserialization`, `XXE`, `JWT`, `SAML`, `REST Security`, `REST Assessment`, `Mass Assignment`, `GraphQL`, `gRPC`, و`WebSocket`. راجع الروابط الدقيقة في [SOURCES.json](SOURCES.json).

## 4. معايير التصنيف والمنصات والأدوات والمختبرات

- التصنيف والخطورة: `SRC-0054` [CVSS v4.0](https://www.first.org/cvss/v4-0/specification-document) · `SRC-0055` [CWE Top 25 (2026)](https://cwe.mitre.org/top25/index.html) · `SRC-0056` [Bugcrowd VRT v1.19](https://bugcrowd.com/vulnerability-rating-taxonomy)
- منصات `Bug Bounty`: `SRC-0057` [HackerOne Safe Harbor](https://docs.hackerone.com/en/articles/8494502-safe-harbor-overview-faq) · `SRC-0058` [HackerOne Scope](https://docs.hackerone.com/en/articles/8494552-defining-scope) · `SRC-0059` [HackerOne Disclosure Guidelines](https://www.hackerone.com/terms/disclosure-guidelines) · `SRC-0060` [Intigriti Triage Standards](https://kb.intigriti.com/en/articles/10335710-intigriti-triage-standards)
- أدوات الفحص: `SRC-0061` [Burp Suite Docs](https://portswigger.net/burp/documentation) · `SRC-0062` [Caido Target & Scope](https://docs.caido.io/burp-suite/core/target-and-scope.html)
- منصات المختبرات والمستودعات الرسمية: `SRC-0063` [PortSwigger Academy](https://portswigger.net/web-security/all-materials) · `SRC-0064` [TryHackMe Paths](https://tryhackme.com/paths) · `SRC-0065` [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) · `SRC-0066` [OWASP crAPI](https://github.com/OWASP/crAPI) · `SRC-0067` [VAmPI](https://github.com/erev0s/VAmPI) · `SRC-0068` [DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application) · `SRC-0069` [APIsec University](https://www.apisecuniversity.com/courses) · ومراجع `PortSwigger` المتخصصة (`SRC-0070`–`SRC-0080`).

## سياسة التعامل عند تعطل رابط خارجي

لكل مصدر في `SOURCES.json` حقل `internal_fallback` يحدد الدرس أو الملف الداخلي المستقل داخل الكورس. إذا تعطل أي رابط خارجي لاحقًا، يكفي شرح المفهوم الداخلي مع الحفاظ على اسم المعيار للمراجعة من أرشيف الإنترنت أو المستودعات الرسمية على `GitHub`.
