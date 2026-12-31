---
id: LSN-060
title: Behavioral Response Diffing (Raw JSON Pairs, Noise Stripping, and Authorization Oracles)
level: 4
module: MOD-06
prereqs: [LSN-010, LSN-058, LSN-059]
concepts: [response-diffing, baseline, noise-normalization, json-diff, bopla, oracle, autorize, comparer]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0026, SRC-0061, SRC-0062, SRC-0065]
status: complete
verified: 2026-12-31
---

# `LSN-060`: المقارنة السلوكية (`Response Diffing`) بأزواج `HTTP/JSON` خام

بعد هذا الدرس ستستطيع التقاط `Baseline` نظيف، وتجريد **الضوضاء الديناميكية (`Noise Stripping`)**، والتمييز العملي بين **إنذار كاذب (`200 OK` خادع)** وبين **خلل تفويض أو تسريب خصائص (`BOPLA`) حقيقي** باستخدام أزواج `HTTP/JSON` خام و**`Burp Comparer`** / **`Autorize`** / `jq + diff`.

## الهدف التعليمي

تطبيقات `2026` (`SPA`, `REST`, `GraphQL`, `Next.js RSC`) نادرًا ما ترمي `403` نظيفة في كل مكان؛ كثيرًا ما تعيد **`200 OK` حتى عند الرفض** أو تخفي حقلًا مسرّبًا داخل استجابة من 40 سطرًا. إذا قارنت `Content-Length` وحده فستغرق في `False Positives` وتقارير `N/A`!

---

## 1) زوجان خامان حقيقيان: ضوضاء كاذبة مقابل خلل فعلي

### الزوج أ — **ضوضاء طبيعية و`200 OK` خادع (إنذار كاذب — لا تبلّغ!)**

**استجابة `User A` (المالك):**
```http
HTTP/1.1 200 OK
Date: Wed, 31 Dec 2026 15:01:02 GMT
X-Request-Id: 91e4a0c1-7f12
Content-Type: application/json

{"ok":true,"ts":1767193262,"invoice":{"id":101,"total_cents":4500}}
```
**استجابة `User B` (غير المالك — عند نفس `id=101`):**
```http
HTTP/1.1 200 OK
Date: Wed, 31 Dec 2026 15:01:05 GMT
X-Request-Id: 44b8f192-3c09
Content-Type: application/json

{"ok":false,"ts":1767193265,"error":"forbidden","invoice":null}
```
- **لاحظ كيف يخدع المبتدئ:** `Status = 200` في الحالتين، والحجم متقارب (`68` مقابل `63` بايت)، وترويستا `Date` و`X-Request-Id` مختلفتان! لكن بعد **تطبيع الضوضاء** (`ts`, `Date`, `X-Request-Id`)، تجد `invoice: null` — **هذا رفض سليم (`Negative Testing`).**

### الزوج ب — **فرق هيكلي خفي (`BOPLA` / `Excessive Data Exposure` حقيقي!)**

**طلب 1 — `GET /api/v2/users/me` (`Accept: application/json`):**
```json
{"id": 42, "display_name": "Nadia", "role": "member"}
```
**طلب 2 — تغيير متغير واحد فقط (مسار قديم `v1` أو إضافة `?_expand=billing` من حزمة `JS`):**
```json
{
  "id": 42,
  "display_name": "Nadia",
  "role": "member",
  "org_billing_secret_ref": "acct_live_ref_8821",
  "invited_by_email": "<INTERNAL_EMAIL_REDACTED>",
  "feature_flags": ["beta_export_all"]
}
```
- **الملاحظة الحاسمة:** رمز الحالة `200` لم يتغير! التغيير الوحيد كان **ظهور مفاتيح `JSON` جديدة** (`org_billing_secret_ref`, `invited_by_email`) تكشف بيانات داخلية أو أسماء حقول يمكن اختبارها فورًا في `PATCH /api/v2/users/me` (`Mass Assignment`)!

```mermaid
flowchart LR
    B1["Baseline (User A)"] --> N["تطبيع الضوضاء: Date / X-Request-Id / ts / ETag / nonce"]
    B2["Modified (تغيير متغير واحد: User B أو v1 أو Accept)"] --> N
    N --> D["مقارنة الأبعاد الخمسة (jq -S + diff / Burp Comparer)"]
    D --> F{"هل تغيّرت بنية JSON أو البيانات أو الحالة الدائمة؟"}
    F -- لا --> FP["سلوك سليم / ضوضاء (سجّل Negative Testing)"]
    F -- نعم --> BUG["فرضية مؤكدة تستحق إثبات HTTP خام!"]
```

---

## 2) أبعاد المقارنة الخمسة وما تستبعده

| البُعد | ما تبحث عنه | ضوضاء تستبعدها دائمًا |
|---|---|---|
| **رمز الحالة (`Status`)** | `403 → 200`, `401 → 200`, `200 → 500` | `304 Not Modified` بسبب الكاش |
| **بنية ومفاتيح `JSON`** | ظهور/اختفاء مفاتيح جديدة أو بيانات حساب `User B` | `timestamp`, `uuid` طلب, `csrf_token` |
| **الترويسات (`Headers`)** | `X-Cache: HIT`, `Vary`, `Location`, `Set-Cookie`, `Access-Control-*` | `Date`, `CF-Ray`, `X-Request-Id`, `Server-Timing` |
| **الزمن (`Timing`)** | تفاوت متكرر `> 5×` عبر 3–5 قراءات هادئة | تذبذب شبكة عابر (`Jitter`) |
| **الحالة الدائمة (`State`)** | تغيّر سجل `User A` بعد طلب بدا وكأنه أرجع `400` أو `403`! | تحديث `last_seen_at` |

---

## 3) خطوات التطبيق بأدوات الصيد (`Autorize` + `jq` + `Burp Comparer`)

1. **مصفوفة تلقائية هادئة:** شغّل **`Autorize`** في `Burp` (بوضع `User B` + `Unauth`) وتصفّح بحساب `User A` داخل `Juice Shop` (`LAB-003`) أو `VAmPI` (`LAB-017`) — **تحقق يدويًا من كل صف `Bypassed!`** في `Repeater` لفلترة `200 OK` الخادع مثل الزوج `أ`.
2. **مقارنة هيكلية نظيفة من الطرفية:**
   ```bash
   diff -u <(jq -S 'del(.ts,.request_id)' user_a.json) <(jq -S 'del(.ts,.request_id)' user_b.json)
   ```
3. **لاختبار عدة مسارات بهدوء (`RPS=1`):** استعمل **القالب `أ`** في [quiet-automation-and-delta-recon.md](../../../06_recon-and-bb/quiet-automation-and-delta-recon.md).
4. **اختبار الحالة الدائمة (`State Check`):** بعد أي طلب تعديل أعاد `400`/`403`/`500`، أعد طلب `GET` نظيف لتتأكد أن قاعدة البيانات **لم تتغير** بصمت.

### حالات `Response Diffing` الخادعة في برامج `2026` الحقيقية
- **تطبيقات `GraphQL`:** تعيد دائمًا **`HTTP 200 OK`** حتى عند رفض الصلاحية أو خطأ الاستعلام؛ الفرق الحقيقي يظهر داخل `errors[].message` مقابل امتلاء `data.*`! لذا اضبط `Autorize` أو سكربتك لفحص محتوى الجسم (`data` ≠ `null`) لا رمز الحالة وحده.
- **حسابان ببيانات غير متكافئة:** إذا كان `User A` يملك 10 تذاكر و`User B` يملك 0، ففرق الحجم ناتج عن البيانات لا عن خلل! أنشئ **حالتَين متوازيتَين** (بيانات متماثلة الطول بعلامات فريدة لكل حساب مثل `ORG_A_CANARY` و`ORG_B_CANARY`).
- **`Content-Type` و`Accept` و`API Version` Diffing:** جرّب إرسال نفس الطلب مع تغيير `Accept: application/xml` أو استبدال `/api/v2/` بـ `/api/v1/` أو إضافة `X-HTTP-Method-Override: PUT` — ثم قارن الاستجابة هيكليًا مع `Baseline`. هذا النمط يكشف غالبًا مسارات قديمة (`API9:2023`) أو تسريب خصائص (`BOPLA`).
- **متى يكون فرق الاستجابة `Enumeration Oracle` منخفض الأثر؟** إذا لم تتسرّب أي بيانات خاصة وعاد فقط `"OWNER_MISMATCH"` مقابل `"NOT_FOUND"` (فرق 5 بايت كما في الزوج `أ` وتحدي `TeamDesk-Noisy`)، فلا تضخّمه كـ `IDOR`؛ وثّقه كـ `Oracle` فقط إذا ساعد فعليًا ضمن سلسلة أوسع (مثل ربطه بكشف حسابات أو تخطي حد معدل).
- **اختلاف `RSC Flight Payload` (`text/x-component`):** في تطبيقات `Next.js`، قارن استجابة الصفحة العادية (`HTML`) باستجابة `RSC: 1`؛ أحيانًا يُرسل `Server Component` حقول `DB` إضافية داخل الـ `Payload` الخام رغم إخفائها عن شاشة المتصفح!
- **ضابط التوقيت (`Timing Oracle`):** عند اختبار شذوذ زمني، لا تطلق دفعة ضخمة؛ التقط 3 قراءات لـ `Baseline` و3 للطلب المعدّل بهدوء، واحسب الوسيط (`Median`) لتجاهل تذبذب الشبكة العابر.

### نموذج `diff` نظيف جاهز لملحق تقرير `Triage`
عند تسليم تقرير `BOPLA` أو `BOLA`، قصّ الأسطر غير المهمة وأرفق فقط **الفرق الصافي بين الاستجابتين**:
```diff
--- user_a_v2_me.json
+++ user_a_v1_me.json
 {
   "id": 42,
   "display_name": "Nadia",
-  "role": "member"
+  "role": "member",
+  "org_billing_secret_ref": "<REDACTED>",
+  "feature_flags": ["beta_export_all"]
 }
```
هذا الأسلوب يُمكّن أي `Triager` من رؤية الخلل خلال 5 ثوانٍ فقط دون الغرق في 400 سطر `JSON`!

## 4) تقارير حقيقية توضّح قوة المقارنة السلوكية
- **[Uber #1116387](https://hackerone.com/reports/1116387)** — فرق بيانات `GraphQL` عند تبديل معرّف المطعم.
- **[Slack #165727](https://hackerone.com/reports/165727)** — مقارنة مسار الويب مقابل مسار الجوال `/api/auth.signin` كشفت غياب `Rate Limit`.
- **[Shopify #2207248](https://hackerone.com/reports/2207248)** — فرق تفويض استعلامات تنزيل الفواتير في `GraphQL`.

## التمارين
انتقل إلى [exercises.md](exercises.md) وطبّق كذلك تحدي [TeamDesk-Noisy](../../../03_assessments/practical/G-L1_NOISY_TeamDesk.md). الحلول المعزولة في [SOL-L4-05.md](../../../04_solutions/SOL-L4-05.md).

## شرط الإتقان القابل للقياس (`Hunting-First`)
تُعد متقنًا عند: **(1)** تشغيل `Autorize` أو قالب `Python` لمقارنة `User A/B` على `LAB-017`/`LAB-019`، **(2)** تفريق الزوج `أ` (`False Positive`) عن الزوج `ب` (`BOPLA`) مع دليل `diff` نظيف، و**(3)** اجتياز `TeamDesk-Noisy` دون أي إنذار كاذب.
