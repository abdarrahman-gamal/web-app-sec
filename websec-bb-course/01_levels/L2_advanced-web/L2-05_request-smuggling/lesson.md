---
id: LSN-033
title: HTTP Request Smuggling (CL.TE, TE.CL, TE.TE, H2 Downgrading, 0.CL, and Timing Detection)
level: 2
module: MOD-04
prereqs: [LSN-001, LSN-002]
concepts: [request-smuggling, desync, cl-te, te-cl, te-te, h2-cl, 0-cl, http-request-smuggler, timeout-differential, rfc9112, rfc9113]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0025, SRC-0063]
status: complete
verified: 2026-12-31
---

# `LSN-033`: تهريب طلبات `HTTP` (`HTTP Request Smuggling` / `Desync`)

بعد هذا الدرس ستستطيع **كتابة وفحص طلبات `HTTP/1.1` و`HTTP/2` الخام** لأنماط **`CL.TE`** و**`TE.CL`** و**`TE.TE`** و**`H2.CL`** و**`0.CL`** داخل مختبرات `PortSwigger` المعزولة (`LAB-011`)، واستخدام إضافة **`HTTP Request Smuggler`** و**أسلوب التوقيت (`Timeout Differential`)** في `Burp Repeater` مع تعطيل `Update Content-Length`، وتوثيق دليل خام جاهز لـ `Triage`.

> **تحذير سلامة قاطع قبل أي تجربة:**
> هجمات `Request Smuggling` النشطة تلتصق فعلًا بطلبات **مستخدمين آخرين حقيقية** على خوادم الإنتاج المشتركة. طبّق كل الطلبات الخام أدناه **حصريًا داخل مختبرات `PortSwigger Academy` (`LAB-011`) أو بيئتك المحلية**. لا تنفّذ أي تجربة `Smuggling` نشطة على برنامج إنتاج حي إلا إذا سمحت `ROE` صراحةً واقتصرت على اختبار آمن دون إضرار.

## الهدف التعليمي

تقع ثغرة `Request Smuggling` في **المسافة الفاصلة بين محلّلَين (`Front-End Proxy` و`Back-End Origin`)** يتبادلان رسائل `HTTP` فوق **اتصال `TCP` مستمر (`Keep-Alive`) مشترك**. حين يختلفان على أين تنتهي الرسالة الأولى، تصبح البايتات الزائدة **بادئةً لطلب المستخدم التالي** (`Desynchronization`). هذا الدرس يعلّمك **كيف ترى الفارق بايتًا ببايت** وتكتب طلب الاكتشاف والتأكيد بنفسك — لا حفظ التعريف فقط!

## المتطلبات

- إتمام [LSN-001](../../L0_foundations/L0-01_http-https/lesson.md) و[LSN-002](../../L0_foundations/L0-02_web-architecture/lesson.md).
- تفعيل خيار **`Show non-printable chars`** (`\r\n`) داخل `Burp Repeater` وإيقاف **`Update Content-Length`** من قائمة إعدادات `Repeater`!

---

## 1) تهيئة `Burp Repeater` قبل إرسال أول بايت

1. افتح الطلب داخل `Repeater` وانتقل لـ **`Settings`** الخاصة بالطلب (أو `Repeater -> Request settings`).
2. **أوقف `Update Content-Length`** (إذا تركته مفعّلًا سيُصحّح `Burp` طول الجسم تلقائيًا ويُفشل `TE.CL`!).
3. اضغط زر **`\n` (Show non-printable chars)** لترى نهايات الأسطر `\r\n` (`CRLF`) بدقة.
4. لـ `HTTP/1.1`، تأكد من اختيار **`HTTP/1.1`** من القائمة (تأكد ألا يحوّلك `Repeater` إلى `HTTP/2` صامتًا في مختبرات `CL.TE`/`TE.CL`).
5. **عدّ البايتات بدقة:** كل سطر ينتهي بـ `\r\n` = **بايتان (`2 bytes`)**. `0\r\n\r\n` = **5 بايتات**.

---

## 2) الطلبات الخام التعليمية الكاملة (`LAB-011` — `PortSwigger`)

### أ) نمط **`CL.TE`** (`Front-End` يقرأ `Content-Length` · `Back-End` يقرأ `Transfer-Encoding`)

```http
POST / HTTP/1.1\r\n
Host: YOUR-LAB-ID.web-security-academy.net\r\n
Content-Type: application/x-www-form-urlencoded\r\n
Content-Length: 6\r\n
Transfer-Encoding: chunked\r\n
\r\n
0\r\n
\r\n
G
```

**اشرح لنفسك ماذا يحدث بايتًا ببايت:**
1. **`Front-End` يعتمد `Content-Length: 6`** ← يحسب `0\r\n\r\nG` (`1+2+2+1 = 6` بايتات!) ويمرّرها كاملةً للـ `Back-End`.
2. **`Back-End` يعتمد `Transfer-Encoding: chunked`** ← يقرأ الـ chunk الصفري `0\r\n\r\n` ويعتقد أن الطلب الأول **انتهى هناك**.
3. يبقى الحرف **`G`** معلقًا في `buffer` الاتصال المشترك!
4. عندما ترسل **الطلب الطبيعي الثاني** `POST / HTTP/1.1` مباشرةً على نفس الاتصال، يراه `Back-End` هكذا: **`GPOST / HTTP/1.1`** ← فيردّ برسالة خطأ مميزة: **`Unrecognized method GPOST`**!

**إثبات التهريب إلى مسار غير مسموح (مثل `/admin` في مختبر `LAB-011`):**

```http
POST / HTTP/1.1\r\n
Host: YOUR-LAB-ID.web-security-academy.net\r\n
Content-Type: application/x-www-form-urlencoded\r\n
Content-Length: 35\r\n
Transfer-Encoding: chunked\r\n
\r\n
0\r\n
\r\n
GET /404test HTTP/1.1\r\n
X-Ignore: X
```
*(الطلب الثاني الطبيعي الذي يرسله المختبر يُلصق بعد `X-Ignore: X` فلا يُكسر صياغته، ويردّ الخادم بـ **`404 Not Found`** على طلبك الطبيعي `/` — دليل قاطع على عبور البادئة!)*

### ب) نمط **`TE.CL`** (`Front-End` يقرأ `Transfer-Encoding` · `Back-End` يقرأ `Content-Length`)

```http
POST / HTTP/1.1\r\n
Host: YOUR-LAB-ID.web-security-academy.net\r\n
Content-Type: application/x-www-form-urlencoded\r\n
Content-Length: 4\r\n
Transfer-Encoding: chunked\r\n
\r\n
5c\r\n
GPOST / HTTP/1.1\r\n
Content-Type: application/x-www-form-urlencoded\r\n
Content-Length: 15\r\n
\r\n
x=1\r\n
0\r\n
\r\n
```
- **لاحظ دقة الطول:** `5c` بالست عشري = طول البادئة حتى نهاية `x=1\r\n`. `Front-End` يقرأ الـ chunks حتى `0\r\n\r\n` ويمرّر كامل الجسم للـ `Back-End`.
- **`Back-End` يقرأ `Content-Length: 4` فقط** (`5c\r\n`) ويعتقد أن الطلب انتهى! فيبدأ الطلب التالي داخل الاتصال بـ **`GPOST / HTTP/1.1`**.
- **نفس المختبر — ملاحظة `Burp`:** ضع دائمًا **سطرين فارغين** (`\r\n\r\n`) بعد `0` وأطفئ `Update Content-Length`!

### ج) نمط **`TE.TE`** (تشويش `Transfer-Encoding` ليُربك أحد الطرفين)

عندما يدعم كلا الخادمين `TE`، جرّب تباينات تشويش الرأس (`Obfuscation`) واحدةً تلو الأخرى حتى يعود أحد الطرفين لقراءة `Content-Length`:

```http
Transfer-Encoding: xchunked
Transfer-Encoding : chunked
Transfer-Encoding: chunked
Transfer-Encoding: x
Transfer-Encoding:\tchunked
[space]Transfer-Encoding: chunked
X: X[\n]Transfer-Encoding: chunked
Transfer-Encoding
: chunked
```

### د) نمط **`HTTP/2 Downgrading`** (`H2.CL` / `H2.TE` / `H2.CRLF`)

عندما يستقبل `Front-End` اتصال `HTTP/2` ثنائيًا (`RFC 9113`, `SRC-0003`) ثم **يعيد ترجمته إلى `HTTP/1.1` نصي** للخادم الخلفي:
- **`H2.TE`:** أرسل طلب `HTTP/2` يحوي ترويسة `transfer-encoding: chunked`؛ إذا لم يحذفها المترجم ولم يرفضها، قد تُعامل `CL` في `H2` مقابل `TE` في `H1.1`!
- **`H2.CL`:** في `HTTP/2` يُحدَّد طول الجسم بالإطارات الثنائية، لكن بعض الوسطاء ينسخون `content-length: 0` الذي يضعه العميل إلى طلب `HTTP/1.1` الخلفي!
- **`H2.CRLF`:** حقن `\r\n` داخل **اسم أو قيمة ترويسة `HTTP/2`** (لأن الإطار الثنائي لا يعتمد `CRLF` كفاصل!)، فتتحوّل بعد الترجمة إلى `HTTP/1.1` إلى **سطر ترويسة جديد** أو طلب ثانٍ!
- **في `Burp Repeater`:** افتح التبويب **`Inspector -> Request Attributes -> HTTP/2`** لإرسال ترويسات `HTTP/2` خام غير قياسية (مثل `:path` مضاف له `\r\n`).

### هـ) أنماط أحدث: **`0.CL`** و**`Client-Side Desync` (`CSD`)**
- **`0.CL`:** يُظهر تقرير **[Essity #3589269](https://hackerone.com/reports/3589269)** كيف تجاهل `Front-End` ترويسة `Content-Length` مشوّهة (فعامل الجسم كطوله صفر!) بينما عالجها `Back-End`.
- **`Pause-Based Desync` و`CSD`:** أبحاث **`James Kettle`** ([PortSwigger Research](https://portswigger.net/research)) بيّنت إمكانية إحداث `Desync` عبر **توقيت إرسال البايتات** أو استغلال متصفح الضحية نفسه دون حاجة لاشتراك اتصال خلفي!

---

## 3) أسلوب التوقيت (`Timeout Differential`) — لماذا هو الأول في الاكتشاف؟

إرسال طلب `GPOST` أعمى على خادم مشترك قد يصيب مستخدمًا بريئًا! لذلك تبدأ **دائمًا باكتشاف آمن بالتوقيت (`Differential Response Timing`)** على نفس الطلب:

| النمط المختبَر | الطلب المرسل | لماذا يحدث تأخير زمني (`Timeout`)؟ |
|---|---|---|
| **سبر `CL.TE`** | `Content-Length: 4` + `Transfer-Encoding: chunked` + الجسم: `1\r\nZ\r\nQ` | يمرّر `Front-End` أول 4 بايتات (`1\r\nZ`) فقط! ينتظر `Back-End` بقية الـ chunk والـ `0\r\n\r\n` فتنتهي مهلة القراءة (`Timeout`) |
| **سبر `TE.CL`** | `Content-Length: 6` + `Transfer-Encoding: chunked` + الجسم: `0\r\n\r\nX` | يمرّر `Front-End` كامل `chunked` حتى `0\r\n\r\n` (5 بايتات) فقط! ينتظر `Back-End` البايت السادس (`Content-Length: 6`) فيعلّق الطلب! |

```mermaid
flowchart LR
    P["1. سبر التوقيت الآمن (CL.TE ثم TE.CL)"] --> T{"هل تأخّرت الاستجابة بوضوح؟"}
    T -->|نعم| R["2. تأكيد تفاضلي بطلبين متتابعين في Repeater (404 / GPOST)"]
    T -->|لا| H2["3. جرّب TE.TE أو H2.CL / H2.TE / H2.CRLF في HTTP/2"]
    R --> D["4. توثيق الطلبين الخامين (مع \\r\\n) + قياس الأثر الحقيقي"]
```

---

## 4) استخدام إضافة **`HTTP Request Smuggler`** و**`Turbo Intruder`**

1. ثبّت **`HTTP Request Smuggler`** و**`Turbo Intruder`** من `Burp BApp Store`.
2. في `LAB-011`، كليك يمين على الطلب ← **`Extensions -> HTTP Request Smuggler -> Smuggle probe`** (خيار `Launch Smuggle Probe`).
3. افحص تبويب **`Dashboard -> Issue activity`** عند ظهور `Possible HTTP Request Smuggling`.
4. **لا تعتمد على تنبيه الإضافة وحده أبدًا!** انقل الطلب الخام إلى `Repeater` (مع تعطيل `Update Content-Length`) وتأكد من إعادة إنتاج `404` أو `GPOST` أو التقاط طلبك التجريبي الثاني.
5. للمسارات التي تتطلب **توقيتًا دقيقًا جدًا** (مثل `0.CL` أو `Pause-Based Desync`)، استخدم **`Turbo Intruder`** بقالب `desync` المناسب من مستودع PortSwigger الرسمي.

---

## 5) تقارير `HackerOne` حقيقية للقراءة والتشريح
1. **[Basecamp #919175](https://hackerone.com/reports/919175)** — ربط `Request Smuggling` بـ `Web Cache Poisoning` عبر `X-Forwarded-Host` لتحويل زوار الموقع.
2. **[Essity #3589269](https://hackerone.com/reports/3589269)** — اكتشاف `0.CL Desync` مع `Turbo Intruder`.
3. **[Slack #737140](https://hackerone.com/reports/737140)** — `Request Smuggling` سمح بالاستيلاء على طلبات/جلسات مستخدمين آخرين.
4. **[Zomato #771666](https://hackerone.com/reports/771666)** — كشف رموز وطلبات عبر عدم تزامن الحدود.

---

## 6) خطوات التطبيق العملية (`LAB-011` — `PortSwigger`)

1. افتح مختبر **`HTTP request smuggling, basic CL.TE vulnerability`** على `PortSwigger Academy`.
2. التقط طلب `POST /` إلى `Repeater` ← أوقف `Update Content-Length` ← أظهر `\r\n` ← بدّل الطريقة لـ `POST` وأرسل طلب `CL.TE` أعلاه مرتين متتاليتين حتى ترى **`Unrecognized method GPOST`**.
3. كرّر نفس الخطوة مع مختبر **`basic TE.CL vulnerability`** (أثبت الفرق في حساب الطول `4` مقابل `5c`).
4. شغّل **`HTTP Request Smuggler -> Smuggle probe`** على أحد المختبرات لملاحظة كيف يبني سبر التوقيت (`Timeout`).
5. طبّق مختبر **`HTTP/2 request smuggling via CRLF injection`** باستخدام `Inspector -> Request Attributes -> HTTP/2`.
6. وثّق دليل **`HTTP` خام** يجمع الطلب المهرِّب والاستجابة التفاضلية داخل قالب [report.md](../../../08_templates/report.md).

## التمارين
انتقل إلى [exercises.md](exercises.md) لتنفيذ المهام العملية الأربع (استغلال + تشخيص أعمى + دليل خام + تقرير). الحلول المعزولة في [SOL-L2-05.md](../../../04_solutions/SOL-L2-05.md).

## مرجع الإصلاح (اختياري إضافي — بونص)
- استخدام `HTTP/2` شامل (`End-to-End`) بين الـ `Front-End` والـ `Back-End`.
- رفض أي طلب يحمل `CL` و`TE` معًا أو قيمًا متناقضة فورًا برمز **`400 Bad Request`** وإغلاق الاتصال (`RFC 9112`, `SRC-0002`).
- إيقاف إعادة استخدام اتصالات `TCP` الداخلية للطلبات المشبوهة.

## مصادر مرجعية محققة
- `SRC-0002`: [RFC 9112 — HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112)
- `SRC-0003`: [RFC 9113 — HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- `SRC-0063`: [PortSwigger Request Smuggling](https://portswigger.net/web-security/request-smuggling)
- [PortSwigger Research — James Kettle](https://portswigger.net/research)

## شرط الإتقان القابل للقياس (`Hunting-First`)
تُعد متقنًا لهذا الدرس عند: **(1)** حل مختبرَي `basic CL.TE` و`basic TE.CL` فعليًا (`Solved`)، **(2)** التقاط زوج طلب/استجابة `HTTP` خام يظهر فيه `GPOST` أو `404` مع `\r\n` وحساب بايتات صحيح، **(3)** تنفيذ سبر توقيت بـ `HTTP Request Smuggler` أو يدويًا، و**(4)** تحقيق `>= 4/5` في [self-check.md](self-check.md). *(الإصلاح المعماري بونص اختياري لا شرط إتقان).*
