---
id: MOD-04
title: Level 2 - Advanced Web Application Vulnerabilities
level: 2
module: MOD-04
prereqs: [MOD-01, MOD-02, MOD-03]
concepts: [business-logic, race-conditions, deserialization, xxe, request-smuggling, cache-poisoning, cache-deception, host-header, websockets, graphql, oauth, oidc, saml, jwt, dom-clobbering, prototype-pollution, postmessage, csp, cors-chains, subdomain-takeover, waf-concepts]
labs: [LAB-008, LAB-009, LAB-010, LAB-011, LAB-012, LAB-013, LAB-014, LAB-015]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0007, SRC-0008, SRC-0009, SRC-0011, SRC-0014, SRC-0021, SRC-0022, SRC-0025, SRC-0032, SRC-0044, SRC-0045, SRC-0047, SRC-0063, SRC-0072, SRC-0073, SRC-0074, SRC-0075, SRC-0076]
status: complete
verified: 2026-12-30
---

# المستوى الثاني (`L2`): ثغرات الويب المتقدمة (`MOD-04`)

ينقلك هذا المستوى من الثغرات الكلاسيكية إلى العيوب المعمارية وبروتوكولات الويب والهوية والـ `Client-Side` المتقدمة التي يقلّ فيها الـ `Duplicate` في برامج `Bug Bounty` لأن الماسحات الآلية نادرًا ما تكتشفها. تقتصر جميع الشروحات على السبب الجذري، والشروط المسبقة، ومبادئ التحقق الآمن غير المدمّر، والإصلاحات المعمارية الموثقة.

## دروس الوحدة (`LSN-029`–`LSN-048`)

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-029` | [`Business Logic Flaws`](L2-01_business-logic/lesson.md) | `LAB-009` | مكتمل |
| `LSN-030` | [`Race Conditions`](L2-02_race-conditions/lesson.md) | `LAB-010` | مكتمل |
| `LSN-031` | [`Insecure Deserialization`](L2-03_deserialization/lesson.md) | `LAB-010` | مكتمل |
| `LSN-032` | [`XXE`](L2-04_xxe/lesson.md) | `LAB-010` | مكتمل |
| `LSN-033` | [`HTTP Request Smuggling`](L2-05_request-smuggling/lesson.md) | `LAB-011` | مكتمل |
| `LSN-034` | [`Web Cache Poisoning`](L2-06_cache-poisoning/lesson.md) | `LAB-011` | مكتمل |
| `LSN-035` | [`Web Cache Deception`](L2-07_cache-deception/lesson.md) | `LAB-011` | مكتمل |
| `LSN-036` | [`HTTP Host Header Attacks`](L2-08_host-header/lesson.md) | `LAB-011` | مكتمل |
| `LSN-037` | [أمن `WebSockets`](L2-09_websockets/lesson.md) | `LAB-012` | مكتمل |
| `LSN-038` | [مدخل إلى أمن `GraphQL`](L2-10_graphql-intro/lesson.md) | `LAB-013` | مكتمل |
| `LSN-039` | [`OAuth 2.0` و`OIDC`](L2-11_oauth-oidc/lesson.md) | `LAB-012` | مكتمل |
| `LSN-040` | [أمن `SAML`](L2-12_saml/lesson.md) | `LAB-012` | مكتمل |
| `LSN-041` | [مخاطر `JWT` المتقدمة](L2-13_jwt-advanced/lesson.md) | `LAB-012` | مكتمل |
| `LSN-042` | [`DOM Clobbering`](L2-14_dom-clobbering/lesson.md) | `LAB-014` | مكتمل |
| `LSN-043` | [`Prototype Pollution`](L2-15_prototype-pollution/lesson.md) | `LAB-014` | مكتمل |
| `LSN-044` | [أمن `window.postMessage`](L2-16_postmessage/lesson.md) | `LAB-014` | مكتمل |
| `LSN-045` | [تقييم `CSP` ومخاطر التجاوز](L2-17_csp-evaluation/lesson.md) | `LAB-014` | مكتمل |
| `LSN-046` | [سلاسل أخطاء `CORS`](L2-18_cors-chains/lesson.md) | `LAB-008` | مكتمل |
| `LSN-047` | [`Subdomain Takeover`](L2-19_subdomain-takeover/lesson.md) | `LAB-015` | مكتمل |
| `LSN-048` | [سياقات `XSS` ومفاهيم `WAF` الدفاعية](L2-20_xss-contexts-waf/lesson.md) | `LAB-014` | مكتمل |

## بوابة الاجتياز (`G-L2`) ومحطات الصيد المرافقة

- **الاجتياز:** إكمال الدروس العشرين (المعمّقة بنهج `Hunting-First` وطلبات `HTTP`/`XML`/`GraphQL`/`JWT` خام) واجتياز [بوابة `G-L2` (`ASM-003`)](../../03_assessments/gates/G-L2_ASM-003.md) بدرجة `>= 14/18` دون أي بُعد `< 2`.
- **التطبيق والأنماط المرافقة:** [مختبرات عقلية الباني (4 مشاريع)](../../02_labs/builder-labs/README.md) · [Playbook أدوات الصيد](../../07_reference/cheatsheets/hunting-toolkit-playbook.md) · [مكتبة 54 تقريرًا مفصحًا عنه](../../07_reference/disclosed-reports-library.md).
- **اختيار المسار العميق بعد `G-L2`:** ابدأ بقراءة [التخصصات الـ 12 وحالات الحافة](../../07_reference/specializations-and-edge-cases.md) لتختار شريحة واحدة تركّز عليها في `L3`–`CAP-03`.
