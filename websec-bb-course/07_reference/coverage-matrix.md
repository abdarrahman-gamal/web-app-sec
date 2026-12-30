---
id: REF-002
title: Curriculum Coverage Matrix (Spec Section 8 to IDs)
level: 0
module: REF
prereqs: []
concepts: [coverage-matrix, traceability, gate-g2]
labs: []
assessment: ASM-000
sources: [SRC-0023, SRC-0025, SRC-0026, SRC-0027]
status: complete
verified: 2026-12-30
---

# مصفوفة التغطية الكاملة (`07_reference/coverage-matrix.md`)

تربط هذه المصفوفة كل متطلب في القسم 8 من مواصفة `SYS-SPEC-WEBSEC-BB-1.0` بالدروس (`LSN`) والمختبرات (`LAB`) والتقييمات (`ASM`) والمصادر (`SRC`) والملف التكميلي، لضمان **عدم وجود فجوة أو معرّف يتيم** (بوابة `G2`). تُوضّح حالة الكتابة الفعلية لكل ملف في [BUILD_MANIFEST.json](../BUILD_MANIFEST.json).

| المستوى | متطلب المواصفة (القسم 8) | الدرس (`LSN`) | المختبر (`LAB`) | التقييم (`ASM`) | المصادر (`SRC`) | حالة التخطيط |
|---|---|---|---|---|---|---|
| `L0` | HTTP/HTTPS | `LSN-001` | `LAB-001` | `ASM-001` | `SRC-0001..0005, SRC-0016` | مربوط |
| `L0` | بنية الويب | `LSN-002` | `LAB-001` | `ASM-001` | `SRC-0001, SRC-0016` | مربوط |
| `L0` | المتصفح وDOM | `LSN-003` | `LAB-002` | `ASM-001` | `SRC-0018, SRC-0022` | مربوط |
| `L0` | Cookies/Sessions | `LSN-004` | `LAB-002` | `ASM-001` | `SRC-0006, SRC-0017, SRC-0040` | مربوط |
| `L0` | طرفية Linux أدنى حد | `LSN-005` | `LAB-001` | `ASM-001` | `SRC-0026` | مربوط |
| `L0` | شبكات أدنى حد | `LSN-006` | `LAB-001` | `ASM-001` | `SRC-0001, SRC-0005` | مربوط |
| `L0` | JS للاختبار | `LSN-007` | `LAB-002` | `ASM-001` | `SRC-0018, SRC-0022` | مربوط |
| `L0` | نماذج Backend وقواعد البيانات | `LSN-008` | `LAB-003` | `ASM-001` | `SRC-0029, SRC-0048` | مربوط |
| `L0` | بيئة العمل | `LSN-009` | `LAB-001` | `ASM-001` | `SRC-0061, SRC-0062` | مربوط |
| `L0` | Burp/Caido | `LSN-010` | `LAB-003` | `ASM-001` | `SRC-0061, SRC-0062` | مربوط |
| `L0` | الترميز والتوقيع والعشوائية | `LSN-011` | `LAB-002` | `ASM-001` | `SRC-0010, SRC-0011, SRC-0025` | مربوط |
| `L0` | قراءة الكود المصدري | `LSN-012` | `LAB-003` | `ASM-001` | `SRC-0025, SRC-0026` | مربوط |
| `L1` | الاستطلاع داخل مختبرك | `LSN-013` | `LAB-003` | `ASM-002` | `SRC-0026, SRC-0065` | مربوط |
| `L1` | المصادقة | `LSN-014` | `LAB-004` | `ASM-002` | `SRC-0023, SRC-0041` | مربوط |
| `L1` | بنية الجلسات وJWT | `LSN-015` | `LAB-004` | `ASM-002` | `SRC-0010, SRC-0011, SRC-0040, SRC-0046` | مربوط |
| `L1` | Access Control وIDOR | `LSN-016` | `LAB-003` | `ASM-002` | `SRC-0023, SRC-0038, SRC-0039` | مربوط |
| `L1` | SQL Injection | `LSN-017` | `LAB-005` | `ASM-002` | `SRC-0029, SRC-0063` | مربوط |
| `L1` | XSS | `LSN-018` | `LAB-005` | `ASM-002` | `SRC-0030, SRC-0031` | مربوط |
| `L1` | SSTI | `LSN-019` | `LAB-006` | `ASM-002` | `SRC-0063` | مربوط |
| `L1` | Command Injection | `LSN-020` | `LAB-006` | `ASM-002` | `SRC-0043, SRC-0063` | مربوط |
| `L1` | NoSQL Injection | `LSN-021` | `LAB-007` | `ASM-002` | `SRC-0063` | مربوط |
| `L1` | Path Traversal وLFI | `LSN-022` | `LAB-007` | `ASM-002` | `SRC-0079` | مربوط |
| `L1` | File Upload | `LSN-023` | `LAB-007` | `ASM-002` | `SRC-0042, SRC-0080` | مربوط |
| `L1` | CSRF | `LSN-024` | `LAB-008` | `ASM-002` | `SRC-0034, SRC-0063` | مربوط |
| `L1` | CORS | `LSN-025` | `LAB-008` | `ASM-002` | `SRC-0019, SRC-0020, SRC-0035` | مربوط |
| `L1` | Clickjacking | `LSN-026` | `LAB-008` | `ASM-002` | `SRC-0036, SRC-0063` | مربوط |
| `L1` | Open Redirect | `LSN-027` | `LAB-008` | `ASM-002` | `SRC-0037` | مربوط |
| `L1` | SSRF | `LSN-028` | `LAB-009` | `ASM-002` | `SRC-0033, SRC-0063` | مربوط |
| `L2` | Business Logic | `LSN-029` | `LAB-009` | `ASM-003` | `SRC-0076` | مربوط |
| `L2` | Race Conditions | `LSN-030` | `LAB-010` | `ASM-003` | `SRC-0072` | مربوط |
| `L2` | Deserialization | `LSN-031` | `LAB-010` | `ASM-003` | `SRC-0044, SRC-0063` | مربوط |
| `L2` | XXE | `LSN-032` | `LAB-010` | `ASM-003` | `SRC-0045, SRC-0063` | مربوط |
| `L2` | Request Smuggling | `LSN-033` | `LAB-011` | `ASM-003` | `SRC-0002, SRC-0003, SRC-0063` | مربوط |
| `L2` | Cache Poisoning | `LSN-034` | `LAB-011` | `ASM-003` | `SRC-0073` | مربوط |
| `L2` | Cache Deception | `LSN-035` | `LAB-011` | `ASM-003` | `SRC-0074` | مربوط |
| `L2` | Host Header | `LSN-036` | `LAB-011` | `ASM-003` | `SRC-0075` | مربوط |
| `L2` | WebSockets | `LSN-037` | `LAB-012` | `ASM-003` | `SRC-0007, SRC-0053` | مربوط |
| `L2` | GraphQL (أساسي) | `LSN-038` | `LAB-013` | `ASM-003` | `SRC-0014, SRC-0051, SRC-0068, SRC-0071` | مربوط |
| `L2` | OAuth/OIDC | `LSN-039` | `LAB-012` | `ASM-003` | `SRC-0008, SRC-0009, SRC-0012, SRC-0077` | مربوط |
| `L2` | SAML | `LSN-040` | `LAB-012` | `ASM-003` | `SRC-0047` | مربوط |
| `L2` | هجمات JWT | `LSN-041` | `LAB-012` | `ASM-003` | `SRC-0011, SRC-0046, SRC-0078` | مربوط |
| `L2` | DOM Clobbering | `LSN-042` | `LAB-014` | `ASM-003` | `SRC-0032` | مربوط |
| `L2` | Prototype Pollution | `LSN-043` | `LAB-014` | `ASM-003` | `SRC-0063` | مربوط |
| `L2` | postMessage | `LSN-044` | `LAB-014` | `ASM-003` | `SRC-0022, SRC-0025` | مربوط |
| `L2` | تجاوز CSP (مفاهيم) | `LSN-045` | `LAB-014` | `ASM-003` | `SRC-0021, SRC-0063` | مربوط |
| `L2` | سلاسل CORS | `LSN-046` | `LAB-008` | `ASM-003` | `SRC-0019, SRC-0020, SRC-0035` | مربوط |
| `L2` | Subdomain Takeover | `LSN-047` | `LAB-015` | `ASM-003` | `SRC-0026` | مربوط |
| `L2` | سياقات XSS ومفاهيم WAF | `LSN-048` | `LAB-014` | `ASM-003` | `SRC-0030, SRC-0031, SRC-0063` | مربوط |
| `L3` | REST/OpenAPI | `LSN-049` | `LAB-016` | `ASM-004` | `SRC-0013, SRC-0048, SRC-0049, SRC-0070` | مربوط |
| `L3` | Mass Assignment | `LSN-050` | `LAB-016` | `ASM-004` | `SRC-0027, SRC-0050` | مربوط |
| `L3` | BOLA/BFLA | `LSN-051` | `LAB-017` | `ASM-004` | `SRC-0027, SRC-0038, SRC-0039, SRC-0066, SRC-0067` | مربوط |
| `L3` | حدود المعدل | `LSN-052` | `LAB-017` | `ASM-004` | `SRC-0027, SRC-0066` | مربوط |
| `L3` | مخططات مصادقة API | `LSN-053` | `LAB-017` | `ASM-004` | `SRC-0027, SRC-0041, SRC-0048` | مربوط |
| `L3` | GraphQL المتقدم | `LSN-054` | `LAB-013` | `ASM-004` | `SRC-0014, SRC-0051, SRC-0068, SRC-0071` | مربوط |
| `L3` | gRPC أساسي | `LSN-055` | `LAB-018` | `ASM-004` | `SRC-0015, SRC-0052` | مربوط |
| `L4` | اكتشاف الأصول | `LSN-056` | `LAB-015` | `ASM-005` | `SRC-0026, SRC-0058` | مربوط |
| `L4` | تحليل JavaScript | `LSN-057` | `LAB-015` | `ASM-005` | `SRC-0026` | مربوط |
| `L4` | تعدين المعاملات | `LSN-058` | `LAB-015` | `ASM-005` | `SRC-0026, SRC-0049` | مربوط |
| `L4` | اكتشاف المحتوى | `LSN-059` | `LAB-015` | `ASM-005` | `SRC-0026` | مربوط |
| `L4` | المقارنة (Diffing) | `LSN-060` | `LAB-019` | `ASM-005` | `SRC-0061, SRC-0062` | مربوط |
| `L4` | السلاسل (Chaining) | `LSN-061` | `LAB-019` | `ASM-005` | `SRC-0054, SRC-0056` | مربوط |
| `L4` | كتابة PoC جديد آمن | `LSN-062` | `LAB-019` | `ASM-005` | `SRC-0059, SRC-0060` | مربوط |
| `L4` | الاختبار بمساعدة الكود | `LSN-063` | `LAB-019` | `ASM-005` | `SRC-0025, SRC-0026` | مربوط |
| `L5` | المنصات والنماذج | `LSN-064` | `LAB-020` | `ASM-006` | `SRC-0057, SRC-0058, SRC-0059, SRC-0060` | مربوط |
| `L5` | النطاق وROE | `LSN-065` | `LAB-020` | `ASM-006` | `SRC-0057, SRC-0058` | مربوط |
| `L5` | VDPs | `LSN-066` | `LAB-020` | `ASM-006` | `SRC-0057, SRC-0059` | مربوط |
| `L5` | اختيار البرامج | `LSN-067` | `LAB-020` | `ASM-006` | `SRC-0058` | مربوط |
| `L5` | إدارة التكرار | `LSN-068` | `LAB-020` | `ASM-006` | `SRC-0059, SRC-0060` | مربوط |
| `L5` | Triage | `LSN-069` | `LAB-020` | `ASM-006` | `SRC-0059, SRC-0060` | مربوط |
| `L5` | الأثر والخطورة | `LSN-070` | `LAB-020` | `ASM-006` | `SRC-0054, SRC-0055, SRC-0056` | مربوط |
| `L5` | كتابة التقارير | `LSN-071` | `LAB-020` | `ASM-006` | `SRC-0059, SRC-0060` | مربوط |
| `L5` | الاقتصاد | `LSN-072` | `LAB-020` | `ASM-006` | `SRC-0057` | مربوط |
| `L5` | OPSEC | `LSN-073` | `LAB-020` | `ASM-006` | `SRC-0059` | مربوط |
| `L5` | دليل أول مكافأة | `LSN-074` | `LAB-020` | `ASM-006` | `SRC-0058, SRC-0060` | مربوط |
| `L5` | حلقة تحسين المنهجية | `LSN-075` | `LAB-020` | `ASM-006` | `SRC-0026` | مربوط |
| `L6` | `CAP-01` مراجعة كود | `LSN-076` | `CAP-01` | `ASM-007` | `SRC-0025, SRC-0065` | مربوط |
| `L6` | `CAP-02` هدف مبني محليًا | `LSN-077` | `CAP-02` | `ASM-007` | `SRC-0025, SRC-0027` | مربوط |
| `L6` | `CAP-03` برنامج حي / VDP | `LSN-078` | `CAP-03` | `ASM-008` | `SRC-0057, SRC-0058, SRC-0059` | مربوط |
