---
id: LSN-036
title: HTTP Host Header Attacks (Routing, Password Reset Links, and Allowlist Defense)
level: 2
module: MOD-04
prereqs: [LSN-001, LSN-014, LSN-034]
concepts: [host-header, x-forwarded-host, password-reset-poisoning, web-cache, virtual-hosting, allowlist]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0001, SRC-0025, SRC-0075]
status: complete
verified: 2026-12-30
---

# `LSN-036`: هجمات رأس `HTTP Host Header`

بعد هذا الدرس ستستطيع تفسير لماذا لا يُعَدّ رأس `Host` (أو `X-Forwarded-Host`) موثوقًا تلقائيًا من التطبيق، وتحديد السياقات الأربعة التي يسبب فيها خطرًا حقيقيًا (روابط استعادة كلمة المرور، تسميم `Cache`، توجيه `Virtual Host`، والـ `SSRF` الداخلي)، وتصميم إصلاح جذري يعتمد نطاقًا ثابتًا وقائمة بيضاء صريحة.

## الهدف التعليمي

يفترض كثير من المطورين أن رأس `Host` في طلب `HTTP` ثابت ويطابق دائمًا اسم موقعهم الرسمي. في الواقع، يستطيع أي عميل تعديل قيمة `Host` أو إضافة `X-Forwarded-Host`! ومع أن أغلب البنية التحتية الحديثة تتحقق منه جزئيًا، إلّا أن الثقة به داخل منطق التطبيق لا تزال سببًا متكررًا للثغرات.

## المتطلبات

- إتمام [LSN-001](../../L0_foundations/L0-01_http-https/lesson.md) و[LSN-014](../../L1_core-web-vulns/L1-02_authentication/lesson.md) و[LSN-034](../L2-06_cache-poisoning/lesson.md).

## الشرح النظري

### 1. أين يظهر خطر رأس `Host`؟ (`PortSwigger`, `SRC-0075`)

| السياق | كيف يُساء استخدام الثقة في `Host`؟ | الأثر الواقعي |
|---|---|---|
| **1. توليد روابط استعادة كلمة المرور** | يبني الخادم الرابط كـ `https://{request.host}/reset?token=...` | قد يرسل البريد رابطًا يشير إلى نطاق خارجي ما يكشف الرمز عند النقر! (`Password Reset Poisoning`) |
| **2. تسميم التخزين المؤقت (`Cache Poisoning`)** | عكس `Host`/`X-Forwarded-Host` داخل `script src` أو `canonical` في صفحة مخزنة | التأثير على كل زوار الصفحة (`LSN-034`) |
| **3. تجاوز قواعد التوجيه / الوصول الداخلي** | اعتماد `Proxy` على رأس `Host` لتوجيه الطلبات لخدمات داخلية (`Virtual Hosts`) | كشف لوحات أو بيئات داخلية غير مقصودة |
| **4. `SSRF` / استعلامات داخلية** | استخدام `Host` داخل استدعاء `HTTP` خلفي يقوم به الخادم | توجيه الطلب الداخلي لوجهة أخرى |

```mermaid
flowchart LR
    U["طلب HTTP يحوي Host أو X-Forwarded-Host معدّلًا"] --> P["Front-End Proxy"]
    P -->|"إن لم يفرض قائمة بيضاء أو يُعِد كتابة الرأس"| A["تطبيق Backend"]
    A --> BAD["استخدام request.host في رابط Reset أو HTML أو Proxy"]
    A --> GOOD["استخدام SERVER_BASE_URL ثابت من الإعدادات + Allowed Hosts"]
```

### 2. لماذا لا يُفحَص `Host` وحده دون `X-Forwarded-*`؟

في كثير من الأطر (`Django`, `Rails`, `Express`, `Spring`)، قد يرفض الخادم تعديل `Host` الأساسي لكنه يقبل رأسًا بديلًا مثل `X-Forwarded-Host` أو `Forwarded` أو `X-Host` إذا ضُبطت ميزة "الثقة بالـ `Proxy`" دون تحديد قائمة عناوين `Proxy` موثوقة (`Trusted Proxies`)!

### 3. الإصلاح المعماري الصحيح (`SRC-0075`)

1. **استخدام نطاق ثابت من إعدادات البيئة (`SERVER_BASE_URL`)** عند بناء أي رابط في رسائل البريد أو `Webhooks` أو `HTML`—**لا تستخدم `request.host` أبدًا في تدفقات الأمان!**
2. **فرض قائمة بيضاء (`ALLOWED_HOSTS`)** صريحة على مستوى الخادم الأمامي (`Nginx`/`CDN`) وإطار التطبيق معًا.
3. **تقييد `Trusted Proxies`** بحيث يتجاهل التطبيق رؤوس `X-Forwarded-*` تمامًا ما لم تصل من عنوان `Proxy` داخلي موثوق يعيد كتابتها.
4. **منع الـ `Virtual Host` الافتراضي من عرض أي خدمة داخلية**؛ وإرجاع خطأ موحد (`400`/`421`) لأي `Host` غير معروف.

## كيف تعمل الميزة طبيعيًا؟

عندما يطلب مستخدم رابط استعادة كلمة مرور، يقرأ الخادم القيمة الثابتة `SERVER_BASE_URL = "https://app.example.invalid"` من متغيرات البيئة ويولّد `https://app.example.invalid/reset?token=...` بغض النظر عمّا أُرسل في `Host` أو `X-Forwarded-Host`. وفي طبقة `Reverse Proxy`، تُضبط قائمة `Server Names` صريحة بحيث يُرفض أي نطاق غير مدرج برمز `400` أو `421 Misdirected Request` وتُحذَف الرؤوس البديلة غير القادمة من `Trusted Proxy`.

## موضع الخلل وسببه

1. استدعاء `request.host_url` أو `url_for(..., _external=True)` في إعداد لا يفرض `ALLOWED_HOSTS`.
2. الثقة برأس `X-Forwarded-Host` القادم من الإنترنت العام.
3. الاعتماد على `Host` وحده في تمييز بيئة `staging`/الإدارة أو تفعيل وضع `debug`.

## سيناريو واقعي (مفاهيمي)

تطبيق `SaaS` يرفض أي `Host` غير `app.example.invalid` عند طبقة `Nginx`، لكنه يثق برأس `X-Forwarded-Host` داخل التطبيق لأن المطورين فعّلوا `proxy_fix` لتسهيل معرفة النطاق خلف `Load Balancer` دون إعادة كتابة الرأس في `Nginx`. النتيجة: عند اختبار استعادة كلمة مرور **لبريدك التجريبي فقط** مع تغيير `X-Forwarded-Host` إلى نطاق محايد، ظهر النطاق المعدّل في رابط البريد الوارد! الإصلاح: تثبيت `SERVER_BASE_URL` وتنظيف الرأس عند `Nginx`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- في المختبر (`LAB-011`) أو حسابك التجريبي فقط: اختبر تغيير `Host` أو إضافة `X-Forwarded-Host` بقيمة محايدة غير ضارة (`probe.example.invalid`) ومراقبة هل تنعكس في بريدك التجريبي أو استجابة الصفحة أو إعادة التوجيه.
- **ممنوع:** إرسال روابط استعادة كلمة مرور ملوثة إلى بريد مستخدمين آخرين حقيقيين! يقتصر الاختبار 100% على بريدك التجريبي.
- **تنبيه `Triage`:** انعكاس `Host` داخل استجابة عادية دون أي أثر (`Password Reset`, `Cache`, `SSRF`) يُغلق غالبًا `Informative`/`N/A`.

## خطوات التطبيق العملية وطلبات `HTTP` الخام (`LAB-011` — `PortSwigger`)

1. **مصفوفة الفحص السريع لرأس `Host` في `Burp Repeater` (على حسابك التجريبي/المختبر فقط):**

```http
# 1) حقن X-Forwarded-Host أو Host بديل في طلب استعادة كلمة المرور:
POST /forgot-password HTTP/1.1
Host: lab.web-security-academy.net
X-Forwarded-Host: canary.oastify.com
Content-Type: application/x-www-form-urlencoded

csrf=LAB_CSRF&username=wiener

# 2) رأس Host مزدوج (عند اختلاف معالجة Front-End عن Back-End):
GET / HTTP/1.1
Host: lab.web-security-academy.net
Host: canary.oastify.com

# 3) صيغة Absolute-URI في سطر الطلب مع Host ملوث (RFC 9110):
GET https://lab.web-security-academy.net/ HTTP/1.1
Host: canary.oastify.com

# 4) Routing-based SSRF عبر تغيير Host لـ IP داخلي/Collaborator:
GET / HTTP/1.1
Host: UNIQUE.oastify.com
```

*(تذكّر تعطيل خيار `Update Host header to match target` في `Repeater` أثناء هذه التجارب!)*

2. **هجوم `Connection State Attack`:** بعض الخوادم الأمامية (`Front-End`) تفحص `Host` في **الطلب الأول فقط** على اتصال `HTTP/1.1 Keep-Alive` ثم تمرّر الطلب الثاني على نفس الاتصال دون إعادة تحقق! في `Burp Repeater` ضع طلبين في **`Tab Group`** واختر **`Send group in sequence (single connection)`**؛ الطلب الأول `GET /` بـ `Host` شرعي والثاني `GET /admin` بـ `Host: 192.168.0.1` أو `localhost`.
3. **التموضع في الواقع عبر `Param Miner` وتقارير مفصح عنها:**
   - شغّل `Param Miner → Guess headers` لاكتشاف رؤوس بديلة مثل `X-Host`, `X-Forwarded-Server`, `X-HTTP-Host-Override`, `Forwarded: host=...`.
   - **تقارير `HackerOne` حقيقية لدراسة الأثر:** [Concrete CMS #226659](https://hackerone.com/reports/226659) (`Host Header Injection` → `Password Reset Poisoning`) · [U.S. DoD #1108874](https://hackerone.com/reports/1108874) (تلاعب بـ `Host` في استعادة كلمة المرور) · [Mavenlink #281575](https://hackerone.com/reports/281575) (`Password Reset` عبر رأس غير موثوق). لاحظ كيف يُثبت التقرير وصول البريد فعليًا **لحساب الباحث نفسه** مع ظهور النطاق المعدّل في رابط الـ `Reset`!
4. **ملاحظة `Dangling Markup` / `Cache` / `Triage`:**
   - إذا انعكس `Host` في `<a href="https://CANARY/...">` داخل صفحة مُخزَّنة في `CDN` (`X-Cache: hit`) فقد يتصعّد إلى **`Web Cache Poisoning`** (`LSN-034`).
   - أمّا مجرد قبول `Host: evil.invalid` ثم إعادة توجيه `302` إلى نفسك دون أي `Reset` أو `Cache` أو `SSRF` فهو `Informative` بنسبة شبه كاملة. لا تراسل بريد ضحايا آخرين قط!
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) لرأس `Host`:**
   - اختبر دائمًا **أربع طرق معًا** في `Repeater` (مع تعطيل `Update Host header`): `X-Forwarded-Host`, `Host` مزدوج, `Absolute-URI`, و`Connection State Attack`.
   - ابحث عن أي **رسالة بريد إلكتروني تلقائية** (`Password Reset`, `Email Confirmation`, `Team Invite`, `Magic Link`): كثيرًا ما يصلح المطور `Reset Password` وينسى `Team Invite` أو `Magic Link`!
   - عند اختبار `Routing-based SSRF`، جرّب `Host: 192.168.0.1` ثم نطاق `Collaborator` ثم `169.254.169.254` (فقط داخل بيئة المختبر أو ضمن ما يسمح به `ROE` في البرامج الحية).

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-011` (`PortSwigger Academy — Host Header`, `SRC-0063`, `SRC-0075`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-08.md](../../../04_solutions/SOL-L2-08.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفحص السياقات الأربعة لـ `Host` و`X-Forwarded-Host`، وتميز الانعكاس غير المؤثر عن `Password Reset Poisoning`، وتقترح `SERVER_BASE_URL` و`Trusted Proxies`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن قبول `Host` مختلف دون إثبات أثر فعلي | يُغلق غالبًا `Informative`/`N/A` ما لم يؤثر على `Reset`, `Cache`, `Routing`, أو `SSRF` |
| نسيان فحص `X-Forwarded-Host` بعد التحقق من `Host` | قد يرفض الـ `Proxy` تغيير `Host` ويترك الرأس البديل مفتوحًا |
| تجربة `Password Reset Poisoning` على بريد مستخدم حقيقي | اختبر فقط على بريد حسابك التجريبي المملوك لك |

## مصادر مرجعية محققة

- `SRC-0001`: [RFC 9110 — HTTP Semantics](https://datatracker.ietf.org/doc/rfc9110).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0075`: [PortSwigger HTTP Host Header Attacks](https://portswigger.net/web-security/host-header).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبري **`Basic password reset poisoning`** و**`Routing-based SSRF`** أو **`Host header authentication bypass`** في [LAB-011](../../../02_labs/remote/LAB-011/brief.md) (`Solved`) مع حفظ طلب `HTTP` الخام (`Update Host header` مطفأ)، (2) تجربة `Connection State Attack` و`X-Forwarded-Host` و`Absolute-URI` كفرضيات قياسية، (3) كتابة تقرير موجز يثبت الأثر الفعلي على حسابك التجريبي فقط *(إصلاح `SERVER_BASE_URL` و`Trusted Proxies` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
