---
id: MOD-L1
title: Level 1 - Core Web Application Vulnerabilities
level: 1
module: MOD-01
prereqs: [MOD-00]
concepts: [lab-recon, authentication, jwt, access-control, idor, injection, files, csrf, cors, clickjacking, open-redirect, ssrf]
labs: [LAB-003, LAB-004, LAB-005, LAB-006, LAB-007, LAB-008, LAB-009]
assessment: ASM-002
sources: [SRC-0023, SRC-0024, SRC-0025, SRC-0026, SRC-0063]
status: complete
verified: 2026-12-30
---

# المستوى الأول (`L1`): ثغرات الويب الأساسية (`MOD-01` · `MOD-02` · `MOD-03`)

يبني هذا المستوى فهمًا معماريًا وعمليًا لأساسيات ثغرات تطبيقات الويب (`OWASP Top 10:2025/2021`). يركز كل درس على **السبب الجذري (`Root Cause`)**، و**شروط الحدوث**، و**طرق التحقق الآمنة غير المُدمّرة** داخل المختبرات المصرح بها فقط، و**الإصلاح المعماري الصحيح (`Remediation`)**.

## خريطة الوحدات والدروس (`LSN-013`–`LSN-028`)

### الوحدة `MOD-01`: الاستطلاع والمصادقة والجلسات والتحكم بالوصول

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-013` | [الاستطلاع داخل المختبر المصرّح به](L1-01_lab-recon/lesson.md) | `LAB-003` | مكتمل |
| `LSN-014` | [ضعف آليات المصادقة وإدارة الحسابات](L1-02_authentication/lesson.md) | `LAB-004` | مكتمل |
| `LSN-015` | [بنية الجلسات و`JWT`](L1-03_sessions-and-jwt/lesson.md) | `LAB-004` | مكتمل |
| `LSN-016` | [التحكم بالوصول (`Access Control`) و`IDOR`](L1-04_access-control-idor/lesson.md) | `LAB-003` | مكتمل |

### الوحدة `MOD-02`: الحقن ومعالجة المسارات والملفات

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-017` | [حقن `SQL` (`SQLi`)](L1-05_sqli/lesson.md) | `LAB-005` | مكتمل |
| `LSN-018` | [`Cross-Site Scripting` (`XSS`)](L1-06_xss/lesson.md) | `LAB-005` | مكتمل |
| `LSN-019` | [`Server-Side Template Injection` (`SSTI`)](L1-07_ssti/lesson.md) | `LAB-006` | مكتمل |
| `LSN-020` | [`OS Command Injection`](L1-08_command-injection/lesson.md) | `LAB-006` | مكتمل |
| `LSN-021` | [`NoSQL Injection`](L1-09_nosql-injection/lesson.md) | `LAB-007` | مكتمل |
| `LSN-022` | [`Path Traversal` و`LFI`](L1-10_path-traversal-lfi/lesson.md) | `LAB-007` | مكتمل |
| `LSN-023` | [أمن رفع الملفات (`File Upload`)](L1-11_file-upload/lesson.md) | `LAB-007` | مكتمل |

### الوحدة `MOD-03`: أمن المتصفح والطلبات العابرة

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-024` | [`CSRF`](L1-12_csrf/lesson.md) | `LAB-008` | مكتمل |
| `LSN-025` | [أخطاء تهيئة `CORS`](L1-13_cors/lesson.md) | `LAB-008` | مكتمل |
| `LSN-026` | [`Clickjacking` (`UI Redressing`)](L1-14_clickjacking/lesson.md) | `LAB-008` | مكتمل |
| `LSN-027` | [`Open Redirect`](L1-15_open-redirect/lesson.md) | `LAB-008` | مكتمل |
| `LSN-028` | [`SSRF`](L1-16_ssrf/lesson.md) | `LAB-009` | مكتمل |

## بوابة الاجتياز (`G-L1`) ومحطات الصيد المرافقة

- **الاجتياز الأساسي:** إكمال الدروس الستة عشر واجتياز [بوابة `G-L1` (`ASM-002` — `TeamDesk` التأسيسي)](../../03_assessments/gates/G-L1_ASM-002.md) بدرجة `>= 14/18` دون أي بُعد `< 2`.
- **الخطوة التالية الإلزامية قبل `L2`/`VDP`:** تحدّي الضوضاء **[`TeamDesk-Noisy`](../../03_assessments/practical/G-L1_NOISY_TeamDesk.md)** (فرز `200 OK` الخادع والإنذارات الكاذبة و`Negative Testing`).
- **الأدوات والأنماط المرافقة:** [Playbook أدوات الصيد](../../07_reference/cheatsheets/hunting-toolkit-playbook.md) · [مختبرات عقلية الباني (المشاريع 1–2)](../../02_labs/builder-labs/README.md) · [مكتبة 54 تقريرًا مفصحًا عنه](../../07_reference/disclosed-reports-library.md).
