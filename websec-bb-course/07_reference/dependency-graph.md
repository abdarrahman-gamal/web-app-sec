---
id: REF-003
title: Prerequisite Dependency Graph (Mermaid)
level: 0
module: REF
prereqs: []
concepts: [dependencies, learning-path, gate-g2]
labs: []
assessment: ASM-000
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# مخطط الاعتماديات (`07_reference/dependency-graph.md`)

يُوضّح هذا المخطط العلاقات الشرطية بين الوحدات والمفاهيم الحرجة بحيث لا ينتقل المتعلّم إلى ثغرة متقدمة قبل امتلاك الأساس المعماري اللازم لها. النسخة المهيكلة القابلة للمعالجة آليًا موجودة في [dependency-graph.json](dependency-graph.json).

```mermaid
flowchart TD
    HTTP["LSN-001..002 HTTP وبنية الويب"] --> NET["LSN-005..006 Linux والشبكات"]
    HTTP --> COOKIE["LSN-003..004 المتصفح وSOP وCookies"]
    HTTP --> TOOL["LSN-009..010 البيئة وBurp/Caido"]
    COOKIE --> JS["LSN-007 JavaScript للاختبار"]
    NET --> BE["LSN-008 Backend وقواعد البيانات"]
    BE --> CODE["LSN-012 قراءة الكود المصدري"]
    JS --> CODE
    TOOL --> RECON1["LSN-013 استطلاع المختبر"]
    COOKIE --> AUTH["LSN-014..015 المصادقة وJWT"]
    CODE --> IDOR["LSN-016 Access Control وIDOR"]
    BE --> INJ["LSN-017..021 SQLi / XSS / SSTI / Cmd / NoSQL"]
    BE --> FILES["LSN-022..023 Traversal / LFI / Upload"]
    COOKIE --> BROWSER["LSN-024..027 CSRF / CORS / Clickjacking / Redirect"]
    NET --> SSRF["LSN-028 SSRF"]
    INJ --> ADV_WEB["LSN-029..036 Logic / Race / Deser / XXE / Smuggling / Cache / Host"]
    AUTH --> SSO["LSN-037..041 WebSockets / GraphQL / OAuth / SAML / JWT"]
    JS --> CLIENT["LSN-042..048 DOM Clobbering / Prototype / postMessage / CSP / WAF"]
    IDOR --> API["LSN-049..055 REST / OpenAPI / Mass Assignment / BOLA / BFLA / gRPC"]
    SSO --> API
    ADV_WEB --> RES["LSN-056..063 البحث المتقدم والسلاسل وPoC الآمن"]
    API --> RES
    CLIENT --> RES
    RES --> BB["LSN-064..075 عمليات Bug Bounty وROE وTriage وOPSEC"]
    BB --> CAP["LSN-076..078 CAP-01 / CAP-02 / CAP-03"]
```

## المسارات السريعة الممكنة بعد التقييم التشخيصي (`DIAG-01`)

| الخلفية السابقة | أين تبدأ بعد `DIAG-01`؟ | ما الذي لا يُنصح بتجاوزه؟ |
|---|---|---|
| مبتدئ كامل (HTML + قليل من Python/C) | `LSN-001` بالتسلسل الكامل | لا تتجاوز `L0` أبدًا |
| مبرمج ويب يعرف `HTTP` و`JS` و`SQL` | أجرِ `DIAG-01`، وقد تتجاوز `LSN-001`–`LSN-008` مع مراجعة `LSN-009`–`LSN-012` | لا تتجاوز `LSN-004` و`LSN-011` و`LSN-012` |
| مختبر ويب أساسي يعرف `OWASP Top 10` | اختبر بوابة `G-L1` مباشرة | لا تتجاوز `L3` (`API`) و`L5` (`ROE`/`OPSEC`) |
