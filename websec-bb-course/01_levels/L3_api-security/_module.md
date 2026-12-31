---
id: MOD-05
title: Level 3 - API Security (REST, OpenAPI, Mass Assignment, BOLA/BFLA, Rate Limits, GraphQL, gRPC)
level: 3
module: MOD-05
prereqs: [MOD-01, MOD-04]
concepts: [api-security, rest, openapi, mass-assignment, bopla, bola, bfla, rate-limiting, api-auth, graphql-advanced, grpc]
labs: [LAB-013, LAB-016, LAB-017, LAB-018]
assessment: ASM-004
sources: [SRC-0013, SRC-0014, SRC-0015, SRC-0027, SRC-0038, SRC-0039, SRC-0048, SRC-0049, SRC-0050, SRC-0051, SRC-0052, SRC-0066, SRC-0067, SRC-0068, SRC-0069, SRC-0070, SRC-0071]
status: complete
verified: 2026-12-30
---

# المستوى الثالث (`L3`): أمن واجهات برمجة التطبيقات (`MOD-05`)

يركّز هذا المستوى على تخصص **`API Security`** وفق **`OWASP API Security Top 10 (2023)`** (`SRC-0027`) ومواصفات `OpenAPI v3.2.1` و`GraphQL` و`gRPC`. صُمِّم ليكمّل أسس الويب في `L1`–`L2` ويزيل الخلط الشائع بين اختبار الصفحات واختبار العقود البرمجية (`Contracts & Schemas`) وتفويض الكائنات والخصائص والوظائف.

## دروس الوحدة (`LSN-049`–`LSN-055`)

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-049` | [`REST` و`OpenAPI/Swagger`](L3-01_rest-and-openapi/lesson.md) | `LAB-016` | مكتمل |
| `LSN-050` | [`Mass Assignment` / `BOPLA`](L3-02_mass-assignment-bopla/lesson.md) | `LAB-016` | مكتمل |
| `LSN-051` | [`BOLA` و`BFLA` في `APIs`](L3-03_bola-and-bfla/lesson.md) | `LAB-017` | مكتمل |
| `LSN-052` | [حدود المعدل (`Rate Limiting`) واستهلاك الموارد](L3-04_rate-limiting-resources/lesson.md) | `LAB-017` | مكتمل |
| `LSN-053` | [مخططات مصادقة `API`](L3-05_api-auth-schemes/lesson.md) | `LAB-017` | مكتمل |
| `LSN-054` | [أمن `GraphQL` المتقدم](L3-06_graphql-advanced/lesson.md) | `LAB-013` | مكتمل |
| `LSN-055` | [أساسيات أمن `gRPC`](L3-07_grpc-basics/lesson.md) | `LAB-018` | مكتمل |

## بوابة الاجتياز (`G-L3`) ومحطات التحديث الحديث (`2026`)

- **الاجتياز:** إكمال الدروس السبعة واجتياز [بوابة `G-L3` (`ASM-004`)](../../03_assessments/gates/G-L3_ASM-004.md) بدرجة `>= 14/18` دون أي بُعد `< 2`.
- **إلزامي قبل الانتقال لـ `L4`:**
  1. [وحدة `Stack 2026`](../../06_modern-stack-2026/README.md) (`Next.js/RSC`, `CVE-2025-29927`, `GraphQL Federation`, `SCIM`, `Passkeys`, `Edge`, و`AI/RAG/MCP`).
  2. حسم شريحتك التخصصية الواحدة من [التخصصات الـ 12 وحالات الحافة](../../07_reference/specializations-and-edge-cases.md).
