---
id: SOL-ASM-002
title: Isolated Solutions and Scoring Guide for G-L1 (ASM-002)
level: 1
module: SOL
prereqs: [ASM-002]
concepts: [solutions, gate-assessment, core-web-vulns]
labs: [LAB-003, LAB-004, LAB-005, LAB-006, LAB-007, LAB-008, LAB-009]
assessment: ASM-002
sources: [SRC-0011, SRC-0023, SRC-0029, SRC-0033, SRC-0035, SRC-0037, SRC-0042]
status: complete
verified: 2026-12-30
---

# الحل المرجعي ودليل تصحيح بوابة `G-L1` (`ASM-002`)

## 1. العيوب السبعة المستقلة (أو أكثر) وإصلاحاتها

| # | العيب | الدرس | السبب الجذري | الإصلاح الجذري + `Retest` |
|---:|---|---|---|---|
| 1 | `JWT alg` من رأس غير موثوق + غياب `iss`/`aud`/`exp` | `LSN-015` | الثقة بحقل `hdr["alg"]` يفتح باب `none` أو `Key Confusion` | تثبيت `algorithms=["RS256"]` مع `audience`/`issuer`/`exp`؛ `Retest`: رفض أي خوارزمية أخرى بـ `401` |
| 2 | `SQLi` في `view_ticket` | `LSN-017` | دمج `ticket_id` نصيًا داخل `f"SELECT ..."` | `Parameterized Query`؛ `Retest`: رفض أي مدخل غير عددي وعدم تأثر بنية الاستعلام |
| 3 | `Cross-Tenant BOLA/IDOR` في مسار متداخل | `LSN-016` | غياب `AND org_id = ?` رغم وجود `is_member(sub, org_id)` | ربط الاستعلام بـ `WHERE id = ? AND org_id = ?`؛ `Retest`: طلب `ticket_id` لمنظمة `2` بعضوية `1` ← `403/404` |
| 4 | رفع ملف غير آمن (`f.filename` + `SVG` في `/var/www/uploads`) | `LSN-022`, `LSN-023` | `Path Traversal` بالاسم + `Stored XSS` من `SVG` على نفس `Origin` | منع `SVG` أو تحويله، اسم `UUID`، تخزين معزول، و`nosniff` + `attachment`؛ `Retest`: رفض المسار المخصص وعرض ملفات من نطاق معزول |
| 5 | `SSTI` في `export_note` | `LSN-019` | تمرير `header_tpl` مباشرةً إلى `render_template_string` | قالب ثابت + تمرير نص خام أو محرك `Logic-less`؛ `Retest`: عرض نص التعبير حرفيًا |
| 6 | `CORS` متساهل مع `ACAC: true` و`SameSite=None` | `LSN-025` | عكس أي `Origin` مع كوكي تُرسل عبر المواقع | مطابقة تامة لقائمة `ALLOWED_ORIGINS` + `Vary: Origin` + `SameSite=Lax` حيث أمكن؛ `Retest`: عدم انعكاس أصل خارجي |
| 7 | `Open Redirect` (`startswith("/")` فقط) | `LSN-027` | يسمح بالرابط النسبي للبروتوكول `//...` أو `\` | `urlsplit` صارم أو `REDIRECT_MAP`؛ `Retest`: تحويل `//example.invalid` إلى `/` |
| 8 | `SSRF` بفلتر نصي و`allow_redirects=True` | `LSN-028` | إغفال `DNS`, `IPv6`, `RFC 1918`, `169.254.0.0/16`, `Redirects` | `Allowlist` / فحص `IP` بعد الحل + تعطيل `Redirects` + `Egress Firewall` + `IMDSv2` |

## 2. الأولويات والأثر الواقعي
- `Open Redirect` منفردًا غالبًا **`Low`/`Informative`**، لكنه يصعد إذا رُبط بتدفق `OAuth`.
- `SQLi` و`JWT alg` و`SSTI` و`Cross-Tenant BOLA` و`CORS` مع `SameSite=None` تصعد إلى **`High`/`Critical`** لتأثيرها المباشر على الهوية أو بيانات جميع المستأجرين أو الخادم.

## 3. التحقق الآمن والتنقيح
- اقتصار الاختبارات على حسابين مملوكين لك (`org1`/`org2` داخل مختبر `127.0.0.1`)، عدم سحب بيانات أو ملفات نظام، عدم توجيه `Webhooks` لخدمات داخلية إنتاجية، واستخدام `https://example.invalid` للتحقق من `Open Redirect`.
- **التنقيح:** إزالة قيم `JWT`/`Cookie` وأي بيانات عملاء قبل التقرير.
