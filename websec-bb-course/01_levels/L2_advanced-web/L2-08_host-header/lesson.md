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

## خطوات التطبيق العملية

1. أنجز الدروس التمهيدية لقسم `HTTP Host header attacks` على `PortSwigger Academy` (`LAB-011`).
2. راجع كود `Python`/`JS` محلي وابحث عن `request.host` أو `url_for` وتأكد من وجود `SERVER_BASE_URL` و`ALLOWED_HOSTS`.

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

- `SRC-0001`: [RFC 9110 — HTTP Semantics](http://datatracker.ietf.org/doc/rfc9110).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0075`: [PortSwigger HTTP Host Header Attacks](https://portswigger.net/web-security/host-header).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تسمية 4 سياقات خطرة لرأس `Host`، (2) شرح لماذا يفشل تقييد `Host` إذا تُرك `X-Forwarded-Host` مفتوحًا، (3) تصميم إصلاح يجمع `SERVER_BASE_URL` و`ALLOWED_HOSTS` و`Trusted Proxies`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
