---
id: QA-001
title: Evidence Ledger (QA Log)
level: 0
module: QA
prereqs: []
concepts: [qa, evidence-ledger, verification]
labs: []
assessment: ASM-000
sources: []
status: complete
verified: 2026-12-30
---

# سجل الأدلة والفحوص (`09_qa/qa-log.md`)

يُوثّق هذا السجل كل أمر نُفّذ فعليًا أو تحقق جرى إجراؤه. **لا يُقبل أي ادعاء نجاح أو تشغيل بدون صف مقابل هنا ومقتطف مخرج حقيقي.**

| ID | الادعاء | الأمر / الأداة | مقتطف المخرج | التوقيت (`+02:00`) | الحالة |
|---|---|---|---|---|---|
| `EV-001` | مساحة العمل تحتوي على `README.md` فقط قبل بناء الكورس | `Get-ChildItem -Force c:\Users\gaa77\Desktop\masar` | `README.md (30878 bytes, 30-Dec-26 4:18 PM)` — Exit code `0` | `2026-12-30 17:00` | `PASS` |
| `EV-002` | `Docker` غير متاح داخل الـ `sandbox` | `docker info` (sandboxed) | `WARNING: Error loading config file: open C:\Users\gaa77\.docker\config.json: Access is denied.` / `open //./pipe/docker_engine: The system cannot find the file specified.` — Exit code `1` | `2026-12-30 17:00` | `BLOCKED` |
| `EV-003` | `Docker` مثبّت على الجهاز لكن محرك `Docker Desktop` غير مشغَّل حاليًا | `docker info` (`BypassSandbox: true`) | `Client: Version: 28.4.0, Context: desktop-linux, Compose: v2.39.4-desktop.1` / `Server: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.` — Exit code `1` | `2026-12-30 17:01` | `BLOCKED` |
| `EV-004` | أدوات الجودة `markdownlint`, `lychee`, `yamllint`, `shellcheck`, `mmdc` غير مثبَّتة محليًا؛ بينما `Python 3.12.10` و`pyyaml` و`node` و`git` و`bash` متاحة | فحص توفر الأدوات (`task-314` السابق) | `docker 28.4.0`, `python 3.12.10`, `pyyaml`, `requests 2.34.2`, `beautifulsoup4 4.15.0`, `node`, `npm`, `npx`, `git`, `bash`, `wsl` متاحة؛ الأدوات الخمس للـ lint مفقودة | `2026-12-30` | `LOGGED` |
| `EV-005` | التحقق من مصادر `P1` الرسمية (`RFCs`, `OWASP`, `MDN`, `PortSwigger`, `HackerOne`, `Bugcrowd`, `Intigriti`, `FIRST CVSS`, `CWE`, `gRPC`, `OpenAPI`, `GraphQL`, `Caido`, `TryHackMe`) | `parallel_parallel-search: web_search` (مجموعات `steps/318`, `323`, `337`, `338`, `339`, `340`, `346`, `349`, `352`, `353`, `357`) | استرجاع مقتطفات وعناوين رسمية محققة دون اختلاق أي رابط (مثل `OWASP Top 10:2025`, `ASVS 5.0.0`, `RFC 9700`, `RFC 9846`, `Bugcrowd VRT 1.19`, `OpenAPI v3.2.1`, `GraphQL September 2026`) | `2026-12-30 17:02` | `PASS` |
| `EV-006` | بوابة `G0`: تجميد نطاق الكورس (`L0`–`L6`, `MOD-00`–`MOD-08`, `LSN-001`–`LSN-078`) | إنشاء [COURSE_MAP.md](../COURSE_MAP.md) و[00_START_HERE.md](../00_START_HERE.md) و[GRADUATION_STANDARD.md](../GRADUATION_STANDARD.md) و[GLOSSARY.md](../GLOSSARY.md) | 7 مستويات، 9 وحدات، 78 معرف درس فريد، معيار `Rubric 0–18`، فصل أنواع الأدلة العلمية | `2026-12-30` | `PASS` |
| `EV-007` | بوابة `G1`: بناء فهرس المصادر الرسمية (`SOURCES.json` و`sources-index.md`) | تحقق `validate_course.py` من JSON والمعرّفات | `80 sources` فريدة، `verification_method: search_index_excerpt` (`GAP-005`) | `2026-12-30` | `PASS` |
| `EV-008` | بوابة `G2` وجزء `G3`: فحص 45 ملف Markdown والروابط والـ Front Matter وعمق `LSN-001`–`LSN-004` | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | `Scanned 45 markdown files, 80 sources, 45 unique IDs.` — `LSN-001: 1827 words / 5`, `LSN-002: 1452 words / 4`, `LSN-003: 1326 words / 6`, `LSN-004: 1313 words / 4` — `ALL CHECKS PASSED.` (Exit code `0`) | `2026-12-30` | `PASS` |
| `EV-009` | إكمال المستوى التأسيسي `L0` كاملًا (`LSN-001`–`LSN-012` + `ASM-001` + `SOL-ASM-001`) مع تصحيح 5 دروس كانت دون عتبة 1200 كلمة | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | `Scanned 79 markdown files, 80 sources, 79 unique IDs.` — كل دروس `L0` الـ 12 بين `1200` و`1827` كلمة مع `4–6` مخططات/جداول — `ALL CHECKS PASSED.` (Exit code `0`) | `2026-12-30` | `PASS` |
| `EV-010` | إكمال المستوى الأول `L1` كاملًا (`MOD-01..03`: `LSN-013`–`LSN-028` + `ASM-002` + `SOL-ASM-002`) مع توسعة `LSN-022`/`026`/`027` فوق عتبة 900 كلمة | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | `Scanned 146 markdown files, 80 sources, 146 unique IDs.` — دروس `L1` الـ 16 بين `902` و`1105` كلمة مع `3–5` مخططات/جداول — `ALL CHECKS PASSED.` (Exit code `0`) | `2026-12-30` | `PASS` |
| `EV-011` | إكمال المستوى الثاني `L2` كاملًا (`MOD-04`: `LSN-029`–`LSN-048` + `ASM-003` + `SOL-ASM-003`) مع إصلاح رابط `LSN-011` في `LSN-040` وتوسعة الدروس فوق عتبة 900 كلمة | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | دروس `L2` الـ 20 بين `900` و`998` كلمة مع `3–5` مخططات/جداول بعد إصلاح `LSN-047` (895 ← 909) — ضمن الفحص الكامل أدناه | `2026-12-30` | `PASS` |
| `EV-012` | إكمال المستوى الثالث `L3` كاملًا (`MOD-05`: `LSN-049`–`LSN-055` + `ASM-004` + `SOL-ASM-004`) مع توسعة `LSN-050`/`051` فوق عتبة 900 كلمة | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | `Scanned 260 markdown files, 80 sources, 260 unique IDs.` — دروس `L3` الـ 7 بين `905` و`1057` كلمة مع `3–4` مخططات/جداول — `ALL CHECKS PASSED.` (Exit code `0`) | `2026-12-30` | `PASS` |
| `EV-013` | إكمال `L4` (`MOD-06`: `LSN-056`–`LSN-063` + `ASM-005` + `SOL-ASM-005`) و`L5` (`MOD-07`: `LSN-064`–`LSN-075` + `ASM-006` + `SOL-ASM-006`) و`L6` (`MOD-08`: `LSN-076`–`LSN-078`) والمشاريع `CAP-01..03` واختبارات الوحدات `MOD-00..08` | `python c:\Users\gaa77\Desktop\masar\websec-bb-course\09_qa\validate_course.py` | `Scanned 406 markdown files, 80 sources, 406 unique IDs.` — كل دروس `L0`–`L6` الـ 78 تحقق عتبة الكلمات (`L0 >= 1200`, `L1–L6 >= 900`) و`>= 2` مخطط/جدول وعزل الحلول — `ALL CHECKS PASSED.` (Exit code `0`) | `2026-12-30` | `PASS` |
| `EV-014` | فحص صياغة جميع سكربتات `.sh` الـ 14 وجميع ملفات `docker-compose.yml` الـ 8 | `git-bash -n` و`docker compose -f <file> config --quiet` (`task-979`, `BypassSandbox: true`) | `bash -n exit=0` لجميع الـ 14 سكربت (`LAB-001, 002, 003, 013, 016, 017, 019`) و`compose config exit=0` لجميع الـ 8 ملفات (`+ CAP-02_bespoke-target`) — `Docker Server 28.4.0` | `2026-12-30` | `PASS` |
| `EV-015` | سحب صورة `nginx:alpine` الرسمية وقراءة البصمة الفعلية من `Docker Hub` دون اختلاق | `docker pull nginx:alpine; docker image inspect --format="{{index .RepoDigests 0}}" nginx:alpine` (`task-1009`) | `nginx@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8` — Exit code `0` | `2026-12-30` | `PASS` |
| `EV-016` | اختبار دورة حياة `Docker` الفعلية (`up -d` ← `verify.sh` ← `reset.sh` ← `down -v`) لـ `LAB-001` و`LAB-002` وعارض `CAP-02` | تشغيل متتابع خارج `sandbox` (`task-1030`) | `OK: LAB-001 responded with HTTP 200 at http://127.0.0.1:8081` (مرتين بعد `reset.sh`), `OK: LAB-002 responded with HTTP 200 at http://127.0.0.1:8082` (مرتين بعد `reset.sh`), `CAP-02 HTTP 200` على `127.0.0.1:8088`, و`down -v` نظيف للثلاثة — Exit code `0` | `2026-12-30` | `PASS` |
| `EV-017` | جرد الأحجام النهائية لملفات الكورس (`P9`) | `Get-ChildItem -Recurse -File` على `websec-bb-course` | `TOTAL_FILES=433 TOTAL_BYTES=1773245` (قبل إضافة `DELIVERY_REPORT.md`) — Exit code `0` | `2026-12-30` | `PASS` |
