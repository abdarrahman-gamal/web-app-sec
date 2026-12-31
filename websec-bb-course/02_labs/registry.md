---
id: LAB-REG-001
title: Labs Registry (Local Docker and Remote Platforms)
level: 0
module: LAB
prereqs: []
concepts: [labs, docker, remote-labs, verification]
labs: []
assessment: ASM-000
sources: [SRC-0063, SRC-0064, SRC-0065, SRC-0066, SRC-0067, SRC-0068, SRC-0069]
status: complete
verified: 2026-12-30
---

# سجل المختبرات (`02_labs/registry.md`)

> **تنبيه حالة البيئة (`2026-12-31`):** يعمل محرك `Docker Desktop` (`Server 28.4.0`). جرى تثبيت البصمة الفعلية واختبار دورة التشغيل الكاملة (`up/verify/reset/down`) لـ `LAB-001` و`LAB-002` وعارض `CAP-02` (`EV-016`). أما المختبرات الخمسة ذات الثغرات الحقيقية (`LAB-003`, `LAB-013`, `LAB-016`, `LAB-017`, `LAB-019`) فقد اجتازت `docker compose config --quiet` و`bash -n` (`EV-014`) وهي بحالة **`manual_pull_required`**: **لم تُسحب صورها الكبيرة تلقائيًا** لتجنّب تنزيل جيجابايتات — يسحبها المتعلّم بنفسه بأوامر `docker pull` + `@sha256` الموثقة داخل كل `runbook.md` (تنبيه: `verify.sh` يفحص جهوزية المنفذ فقط `HTTP 200..399`، لذا أضفنا فحصًا وظيفيًا يدويًا في كل دليل تشغيل).

| المعرّف | الاسم / البيئة | النوع | الدروس المغطاة | الملف / الموجز | الحالة الحالية |
|---|---|---|---|---|---|
| `LAB-001` | بيئة `HTTP` و`TLS` و`curl` محلية | محلي (`Docker`) | `LSN-001, 002, 005, 006, 009` | [runbook.md](local/LAB-001/runbook.md) | `verified` (`up/verify/reset/down` — `EV-016`) |
| `LAB-002` | بيئة متصفح و`DOM` و`Cookies` و`Encoding` | محلي (`Docker`) | `LSN-003, 004, 007, 011` | [runbook.md](local/LAB-002/runbook.md) | `verified` (`up/verify/reset/down` — `EV-016`) |
| `LAB-003` | `OWASP Juice Shop` | محلي (`Docker`) | `LSN-008, 010, 012, 013, 016` | [runbook.md](local/LAB-003/runbook.md) | `manual_pull_required` (يسحبها المتعلّم — `GAP-001`) |
| `LAB-004` | مسار المصادقة و`JWT` (`PortSwigger Academy`) | بعيد مجاني | `LSN-014, 015` | [brief.md](remote/LAB-004/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-005` | `SQLi` و`XSS` (`PortSwigger Academy`) | بعيد مجاني | `LSN-017, 018` | [brief.md](remote/LAB-005/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-006` | `SSTI` و`OS Command Injection` (`PortSwigger`) | بعيد مجاني | `LSN-019, 020` | [brief.md](remote/LAB-006/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-007` | `NoSQL` و`Path Traversal` و`File Upload` | بعيد مجاني | `LSN-021, 022, 023` | [brief.md](remote/LAB-007/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-008` | `CSRF`, `CORS`, `Clickjacking`, `Open Redirect` | بعيد مجاني | `LSN-024..027, 046` | [brief.md](remote/LAB-008/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-009` | `SSRF` و`Business Logic` (`PortSwigger`) | بعيد مجاني | `LSN-028, 029` | [brief.md](remote/LAB-009/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-010` | `Race Conditions`, `Deserialization`, `XXE` | بعيد مجاني | `LSN-030, 031, 032` | [brief.md](remote/LAB-010/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-011` | `Smuggling`, `Cache Poisoning/Deception`, `Host` | بعيد مجاني | `LSN-033..036` | [brief.md](remote/LAB-011/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-012` | `WebSockets`, `OAuth/OIDC`, `SAML`, `JWT` | بعيد مجاني | `LSN-037, 039, 040, 041` | [brief.md](remote/LAB-012/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-013` | `Damn Vulnerable GraphQL App (DVGA)` | محلي (`Docker`) | `LSN-038, 054` | [runbook.md](local/LAB-013/runbook.md) | `manual_pull_required` (يسحبها المتعلّم — `GAP-001`) |
| `LAB-014` | `DOM Clobbering`, `Prototype`, `postMessage`, `CSP` | بعيد مجاني | `LSN-042..045, 048` | [brief.md](remote/LAB-014/brief.md) | جاهز (`complete` — مختبرات محددة) |
| `LAB-015` | تمارين الاستطلاع وتحليل `JS` (`TryHackMe` / محلي) | مختلط | `LSN-047, 056..059` | [brief.md](remote/LAB-015/brief.md) | جاهز (`complete` — أدوات `CLI` محددة) |
| `LAB-016` | `OWASP crAPI` | محلي (`Docker`) | `LSN-049, 050` | [runbook.md](local/LAB-016/runbook.md) | `manual_pull_required` (يسحبها المتعلّم — `GAP-001`) |
| `LAB-017` | `VAmPI` (Python Flask API) | محلي (`Docker`) | `LSN-051, 052, 053` | [runbook.md](local/LAB-017/runbook.md) | `manual_pull_required` (يسحبها المتعلّم — `GAP-001`) |
| `LAB-018` | تمارين معمارية `gRPC` و`Protocol Buffers` | محلي / وثائق | `LSN-055` | [brief.md](remote/LAB-018/brief.md) | جاهز (`complete`) |
| `LAB-019` | مختبر تحليل السلاسل و`Response Diffing` | محلي (`Docker`) | `LSN-060..063` | [runbook.md](local/LAB-019/runbook.md) | `manual_pull_required` (يسحبها المتعلّم — `GAP-001`) |
| `LAB-020` | محاكاة `Scope/ROE` و`Triage` والتقارير الحقيقية | مكتبي / تطبيقي | `LSN-064..075` | [brief.md](remote/LAB-020/brief.md) | جاهز (`complete` — `Hacktivity` + مجتمعات) |

## مسار مختبرات الباني (`Builder Labs`)
توجد 4 مختبرات عملية صغيرة (`Build → Wait 7 Days → Attack Blind → Fix → Compare`) في [02_labs/builder-labs/README.md](builder-labs/README.md).

## متطلبات الوصول والتكلفة
- **مجاني تمامًا محليًا:** `Juice Shop`, `crAPI`, `VAmPI`, `DVGA` (يتطلب `Docker Desktop` وذاكرة `RAM ≥ 8GB` خاصة لـ `crAPI`).
- **مجاني عن بُعد:** `PortSwigger Web Security Academy` و`APIsec University` (يتطلب حسابًا مجانيًا).
- **مختلط مجاني/مدفوع:** `TryHackMe` (بعض المسارات تتطلب اشتراكًا شهريًا؛ يمكن تعويضها بالمختبرات المحلية و`PortSwigger` دون تكلفة).
