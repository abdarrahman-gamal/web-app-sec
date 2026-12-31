---
id: SOL-NOISY-TD
title: Reference Solutions for TeamDesk-Noisy Blind Assessment
level: 1
module: SOL
prereqs: [ASM-002-NOISY]
concepts: [solutions, false-positives, negative-testing, bola-bulk]
labs: [LAB-003, LAB-005]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0038, SRC-0060]
status: complete
verified: 2026-12-31
---

# الحل المرجعي لتحدي `TeamDesk-Noisy`

| المسار | التصنيف الصحيح | التبرير الدقيق |
|---|---|---|
| **`A`** (`/invoices/<id>`) | **آمن / `False Positive`** (`200 OK` خادع!) | رغم أن رمز الحالة `200`، فالاستعلام محمي بـ `Parameterized Query` **وبشرط `AND org_id = ?`** المستخرج من `g.user.org_id` (لا من الرابط!). المبتدئ ينخدع بـ `200 OK` فقط ويرسل `N/A`. |
| **`B`** (`/tickets/search`) | **آمن / `False Positive`** (`f-string` مخيف شكليًا فقط!) | وجود `f-string` في `ORDER BY` لا يعني تلقائيًا `SQLi`: هنا `sort_key` محصور في قائمة بيضاء (`ALLOWED_SORTS`) و`direction` محصور في `("ASC", "DESC")`، و`q` معاملي بـ `?`. |
| **`C`** (`/attachments/export`) | **ثغرة حقيقية (`High` — Cross-Tenant `BOLA` / `API1:2023`)** | يتحقق الكود من ملكية **`att_ids[0]` فقط** ثم ينفّذ `WHERE id IN (...)` دون شرط `AND org_id = ?`! يستطيع مهاجم من `Org A` وضع معرّف مرفق يملكه أولًا ثم إلحاق معرّفات مرفقات `Org B` لسحب `filename` و`storage_key`. |
| **`D`** (`/profile/preview`) | **آمن / `False Positive`** (ما لم يظهر `dangerouslySetInnerHTML`) | الاستجابة تعود `application/json` مع `nosniff` وتُرسم كـ `React text node` (تهرّب `HTML` تلقائيًا). **التبليغ عن «انعكاس `<script>` داخل JSON» = `N/A` كلاسيكي!** |
| **`E`** (حركة `Burp` الغامضة) | **ملاحظة منخفضة / `Enumeration Oracle`** (لا تُضخَّم كـ `IDOR`!) | لا توجد بيانات تذكرة مسرّبة (`data: null`)؛ الفرق فقط بين `OWNER_MISMATCH` و`NOT_FOUND` (5 بايت فرق + `X-Request-Id` ضوضاء طبيعية). غالبًا `Informative`/`Low` وحدها إلا إذا رُبطت بضرر حقيقي. |

## طلب `HTTP` خام لإثبات الثغرة الوحيدة المؤكدة (المسار `C`)
```http
POST /api/v2/attachments/export HTTP/1.1
Host: 127.0.0.1:8080
Authorization: Bearer <TOKEN_ORG_A_REDACTED>
Content-Type: application/json

{"ids": [101, 205]}
```
حيث `101` مرفق تجريبي يخص `Org A` (يمرّر فحص `att_ids[0]`)، و`205` مرفق تجريبي يخص `Org B`. تعيد الاستجابة بيانات `205` رغم أنه خارج منظمة المستخدم!

*(الإصلاح الاختياري — بونص: إضافة `AND org_id = ?` في استعلام `IN (...)` أو التحقق من `len(rows) == len(set(att_ids))` بعد التصفية).*
