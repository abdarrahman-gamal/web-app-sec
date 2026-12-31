---
id: DOC-002
title: Course Map - L0 to L6 Complete Blueprint
level: 0
module: CORE
prereqs: []
concepts: [curriculum-map, scope-freeze, level-structure]
labs: []
assessment: ASM-000
sources: [SRC-0001, SRC-0035, SRC-0036, SRC-0037]
status: complete
verified: 2026-12-30
---

# خريطة الكورس (`COURSE_MAP.md`)

تُجمّد هذه الوثيقة نطاق الكورس **`SYS-SPEC-WEBSEC-BB-1.0`** (مخرج مرحلة `P0` وبوابة `G0`). يحتوي الكورس على **7 مستويات (`L0`–`L6`)**، و**9 وحدات رئيسية (`MOD-00`–`MOD-08`)**، و**78 درسًا فريد المعرّف (`LSN-001`–`LSN-078`)**. تُبيّن حالة التنفيذ الفعلية لكل وحدة في [BUILD_MANIFEST.json](BUILD_MANIFEST.json) و[gap-register.md](09_qa/gap-register.md).

## تدفق المستويات وبوابات الانتقال

```mermaid
flowchart LR
    L0["L0 الأساسيات (MOD-00 / 12 درسًا)"] --> G0["بوابة G-L0"]
    G0 --> L1["L1 الويب الأساسي (MOD-01..03 / 16 درسًا)"]
    L1 --> G1["بوابة G-L1"]
    G1 --> L2["L2 الويب المتقدم (MOD-04 / 20 درسًا)"]
    L2 --> G2["بوابة G-L2"]
    G2 --> L3["L3 أمن API (MOD-05 / 7 دروس)"]
    L3 --> G3["بوابة G-L3"]
    G3 --> L4["L4 البحث والاستطلاع (MOD-06 / 8 دروس)"]
    L4 --> G4["بوابة G-L4"]
    G4 --> L5["L5 عمليات Bug Bounty (MOD-07 / 12 درسًا)"]
    L5 --> G5["بوابة G-L5"]
    G5 --> L6["L6 التخرج (MOD-08 / CAP-01..03)"]
```

## جرد المستويات والوحدات والدروس (`P0 Scope Freeze`)

### L0 — الأساسيات (`MOD-00` — `L0_foundations` — حد العمق ≥ 1200 كلمة للدرس)

| المعرّف | موضوع الدرس | المختبر المرتبط | التقييم |
|---|---|---|---|
| `LSN-001` | `HTTP/HTTPS` ودلالات الطلب والاستجابة و`HTTP/1.1` و`HTTP/2` و`HTTP/3` | `LAB-001` | `ASM-001` |
| `LSN-002` | بنية تطبيقات الويب (`DNS`, `CDN`, `Reverse Proxy`, `API Gateway`) | `LAB-001` | `ASM-001` |
| `LSN-003` | المتصفح والـ `DOM` وسياسة `SOP` والتخزين المحلي | `LAB-002` | `ASM-001` |
| `LSN-004` | `Cookies` و`Sessions` والخصائص الأمنية (`HttpOnly`, `Secure`, `SameSite`) | `LAB-002` | `ASM-001` |
| `LSN-005` | طرفية `Linux` بالحد الأدنى (`curl`, `jq`, الأنابيب، الصلاحيات) | `LAB-001` | `ASM-001` |
| `LSN-006` | الشبكات بالحد الأدنى (`IP`, `TCP/UDP`, المنافذ، `DNS`, `TLS`) | `LAB-001` | `ASM-001` |
| `LSN-007` | `JavaScript` لأغراض الاختبار وقراءة الحزم المصغرة | `LAB-002` | `ASM-001` |
| `LSN-008` | نماذج `Backend` وقواعد البيانات (`MVC`, `ORM`, `SQL/NoSQL`) | `LAB-003` | `ASM-001` |
| `LSN-009` | إعداد بيئة العمل المعزولة وإدارة الشهادات محليًا | `LAB-001` | `ASM-001` |
| `LSN-010` | `Burp Suite` و`Caido`: الاعتراض والنطاق والمقارنة | `LAB-003` | `ASM-001` |
| `LSN-011` | الترميز والتوقيع والعشوائية (`Encoding`, `HMAC`, `CSPRNG`) | `LAB-002` | `ASM-001` |
| `LSN-012` | قراءة الكود المصدري وتتبّع تدفق البيانات (`Source-to-Sink`) | `LAB-003` | `ASM-001` |

### L1 — ثغرات الويب الأساسية (`MOD-01`, `MOD-02`, `MOD-03` — `L1_core-web-vulns`)

| الوحدة | المعرّف | موضوع الدرس | المختبر |
|---|---|---|---|
| `MOD-01` | `LSN-013` | الاستطلاع داخل المختبر المصرّح به | `LAB-003` |
| `MOD-01` | `LSN-014` | ضعف آليات المصادقة وإدارة الحسابات | `LAB-004` |
| `MOD-01` | `LSN-015` | بنية الجلسات و`JWT` | `LAB-004` |
| `MOD-01` | `LSN-016` | التحكم بالوصول (`Access Control`) و`IDOR` | `LAB-003` |
| `MOD-02` | `LSN-017` | حقن `SQL` (`SQLi`) | `LAB-005` |
| `MOD-02` | `LSN-018` | `Cross-Site Scripting` (`Reflected`, `Stored`, `DOM`) | `LAB-005` |
| `MOD-02` | `LSN-019` | `Server-Side Template Injection` (`SSTI`) | `LAB-006` |
| `MOD-02` | `LSN-020` | `OS Command Injection` | `LAB-006` |
| `MOD-02` | `LSN-021` | `NoSQL Injection` | `LAB-007` |
| `MOD-02` | `LSN-022` | `Path Traversal` و`LFI` | `LAB-007` |
| `MOD-02` | `LSN-023` | أمن رفع الملفات (`File Upload`) | `LAB-007` |
| `MOD-03` | `LSN-024` | `CSRF` ومحددات `SameSite` و`Tokens` | `LAB-008` |
| `MOD-03` | `LSN-025` | أخطاء تهيئة `CORS` | `LAB-008` |
| `MOD-03` | `LSN-026` | `Clickjacking` (`UI Redressing`) | `LAB-008` |
| `MOD-03` | `LSN-027` | `Open Redirect` | `LAB-008` |
| `MOD-03` | `LSN-028` | `SSRF` ومخاطر الطلبات الخلفية | `LAB-009` |

### L2 — ثغرات الويب المتقدمة (`MOD-04` — `L2_advanced-web`)

- `LSN-029` `Business Logic Flaws` (`LAB-009`)
- `LSN-030` `Race Conditions` (`LAB-010`)
- `LSN-031` `Insecure Deserialization` (`LAB-010`)
- `LSN-032` `XXE` (`LAB-010`)
- `LSN-033` `HTTP Request Smuggling` (`LAB-011`)
- `LSN-034` `Web Cache Poisoning` (`LAB-011`)
- `LSN-035` `Web Cache Deception` (`LAB-011`)
- `LSN-036` `HTTP Host Header Attacks` (`LAB-011`)
- `LSN-037` أمن `WebSockets` (`LAB-012`)
- `LSN-038` مدخل إلى أمن `GraphQL` (`LAB-013`)
- `LSN-039` `OAuth 2.0` و`OIDC` (`LAB-012`)
- `LSN-040` أمن `SAML` (`LAB-012`)
- `LSN-041` مخاطر ومزالق `JWT` المتقدمة (`LAB-012`)
- `LSN-042` `DOM Clobbering` (`LAB-014`)
- `LSN-043` `Prototype Pollution` (`LAB-014`)
- `LSN-044` أمن `window.postMessage` (`LAB-014`)
- `LSN-045` تقييم `CSP` ومخاطر التجاوز (`LAB-014`)
- `LSN-046` سلاسل أخطاء `CORS` (`LAB-008`)
- `LSN-047` `Subdomain Takeover` (`LAB-015`)
- `LSN-048` سياقات `XSS` ومفاهيم `WAF` الدفاعية (`LAB-014`)

### L3 — أمن واجهات برمجة التطبيقات (`MOD-05` — `L3_api-security`)

- `LSN-049` `REST` و`OpenAPI/Swagger` (`LAB-016`)
- `LSN-050` `Mass Assignment` / `BOPLA` (`LAB-016`)
- `LSN-051` `BOLA` و`BFLA` في `APIs` (`LAB-017`)
- `LSN-052` حدود المعدل (`Rate Limiting`) واستهلاك الموارد (`LAB-017`)
- `LSN-053` مخططات مصادقة `API` (`LAB-017`)
- `LSN-054` أمن `GraphQL` المتقدم (`LAB-013`)
- `LSN-055` أساسيات أمن `gRPC` (`LAB-018`)

### L4 — البحث والاستطلاع المتقدم (`MOD-06` — `L4_advanced-research`)

- `LSN-056` اكتشاف الأصول المصرح به (`LAB-015`)
- `LSN-057` تحليل `JavaScript` (`LAB-015`)
- `LSN-058` تعدين المعاملات (`LAB-015`)
- `LSN-059` اكتشاف المحتوى والمسارات (`LAB-015`)
- `LSN-060` المقارنة السلوكية (`Response Diffing`) (`LAB-019`)
- `LSN-061` ربط الثغرات وتقييم الأثر المركب (`LAB-019`)
- `LSN-062` تصميم إثبات مفهوم آمن وغير مُدمّر (`LAB-019`)
- `LSN-063` الاختبار بمساعدة الكود (`LAB-019`)

### L5 — عمليات `Bug Bounty` (`MOD-07` — `L5_bb-operations`)

- `LSN-064` المنصات ونماذج البرامج (`LAB-020`)
- `LSN-065` قراءة `Scope` و`ROE` (`LAB-020`)
- `LSN-066` برامج `VDP` ومسار الجسر (`LAB-020`)
- `LSN-067` مصفوفة اختيار البرامج (`LAB-020`)
- `LSN-068` إدارة التكرار والمكررات (`LAB-020`)
- `LSN-069` عملية `Triage` والتواصل المهني (`LAB-020`)
- `LSN-070` الأثر والخطورة (`CVSS v4.0` و`Bugcrowd VRT`) (`LAB-020`)
- `LSN-071` كتابة تقارير قابلة للقبول (`LAB-020`)
- `LSN-072` اقتصاديات `Bug Bounty` الواقعية (`LAB-020`)
- `LSN-073` `OPSEC` وحماية البيانات (`LAB-020`)
- `LSN-074` دليل أول مكافأة (`LAB-020`)
- `LSN-075` حلقة تحسين المنهجية (`LAB-020`)

### L6 — مشاريع التخرج (`MOD-08` — `L6_capstones`)

- `LSN-076` ← `CAP-01`: مراجعة كود مصدري لتطبيق مفتوح المصدر
- `LSN-077` ← `CAP-02`: تحليل وتوثيق هدف تدريبي محلي مبني خصيصًا (`Docker` + ≥ 10 عائلات ثغرات موثقة معماريًا)
- `LSN-078` ← `CAP-03`: دورة عمل كاملة على برنامج `VDP` أو `Bug Bounty` مصرح به

## ركائز الصيد الحقيقي المضافة وموضعها داخل الرحلة (`L1`–`L6`)

| المرحلة | الركيزة المضافة | لماذا في هذه اللحظة تحديدًا؟ |
|---|---|---|
| `L1` (مع/بعد الدروس) | [Playbook أدوات الصيد](07_reference/cheatsheets/hunting-toolkit-playbook.md) + [TeamDesk-Noisy](03_assessments/practical/G-L1_NOISY_TeamDesk.md) + [مكتبة 54 تقريرًا](07_reference/disclosed-reports-library.md) | طلاقة الأدوات الحقيقية وفلترة الإنذارات الكاذبة قبل التقدم لـ `L2` |
| `L2` (مع/بعد الدروس) | [مختبرات عقلية الباني](02_labs/builder-labs/README.md) + [مكتبة 54 تقريرًا](07_reference/disclosed-reports-library.md) | فهم سبب الثغرة من منظور الباني (`Build → Attack → Fix`) وربط الدروس بتقارير حقيقية |
| `L3` (بعد `L3` وقبل `L4`) | [وحدة `Stack 2026`](06_modern-stack-2026/README.md) + [التخصصات الـ 12 وحالات الحافة](07_reference/specializations-and-edge-cases.md) | تغطية الأسطح الحديثة (`RSC`, `Federation`, `SCIM`, `Passkeys`, `AI/RAG/MCP`) واختيار شريحة واحدة ضيّقة |
| `L4` (مع الدروس) | [الأتمتة الهادئة و`Delta Recon`](06_recon-and-bb/quiet-automation-and-delta-recon.md) | تحويل الاستطلاع اليدوي إلى سبق زمني هادئ (`JS Diffing`, `RPS=1`) |
| `L5` و`L6` (`CAP-03`) | [حسابات السوق والـ AI والدعوات الخاصة](06_recon-and-bb/market-math-ai-and-private-programs.md) + [المجتمعات والتغذية الراجعة البشرية](06_recon-and-bb/communities-and-peer-review.md) | واقع السوق، بناء سمعة `VDP → Private`، و`4` مراجعات أقران قبل التخرج |

## تصنيف الأدلة العلمية المستخدمة في الكورس

يلتزم الكورس بالفصل الصريح بين أربعة مستويات من المعلومة:
1. **حقيقة موثقة:** صادرة عن معيار `RFC` أو `OWASP` أو `MDN` أو `FIRST` أو توثيق أداة رسمي.
2. **ممارسة مهنية شائعة:** نمط عمل متعارف عليه بين فرق `AppSec` و`Triage` دون أن يكون معيارًا ملزمًا.
3. **استنتاج تعليمي:** تبسيط أو مقارنة لمساعدة المتعلّم على بناء نموذج ذهني صحيح.
4. **رأي:** تفضيل أدوات أو مسار مهني يُوضح باعتباره خيارًا قابلًا للتغيير.

## خارج النطاق عمدًا

لا يغطي هذا الكورس: البرمجة المتقدمة أو هندسة النظم العامة، شبكات المؤسسات المعقدة (`CCNA`)، تطوير البرمجيات الخبيثة، فحص الشبكات غير المصرح به، أو استخدام أدوات هجومية مؤذية ضد أنظمة حقيقية.
