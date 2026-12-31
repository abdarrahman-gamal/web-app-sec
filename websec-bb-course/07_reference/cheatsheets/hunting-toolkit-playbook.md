---
id: CS-004
title: Bug Bounty Hunting Toolkit Playbook (Burp Extensions and Quiet CLI Pipeline)
level: 1
module: REF
prereqs: [LSN-005, LSN-010, LSN-016]
concepts: [burp-extensions, autorize, turbo-intruder, param-miner, collaborator, smuggler, subfinder, httpx, nuclei, ffuf]
labs: [LAB-003, LAB-010, LAB-011, LAB-015, LAB-017]
assessment: ASM-002
sources: [SRC-0026, SRC-0061, SRC-0062, SRC-0063]
status: complete
verified: 2026-12-31
---

# دليل أدوات الصيد العملي (`Hunting Toolkit Playbook`)

هذا الدليل يسدّ الفجوة بين «معرفة تعريف الثغرة» و«امتلاك أدوات صائد ثغرات فعلي». كل أداة هنا مرتبطة **بموضع استخدامها الفعلي** داخل مختبرات الكورس وبرامج `VDP`/`BBP` المصرح بها فقط.

> **قاعدة الانضباط:** الأداة لا تكتشف الثغرات نيابةً عنك — هي **تختصر التكرار وتلتقط الإشارات الهادئة** لتتفرّغ أنت لفهم منطق العمل وحدود الثقة.

## 1) إضافات `Burp Suite` الأساسية (`BApp Store` / `Extensions`)

| الإضافة | ماذا تحلّ لك في الصيد؟ | خطوات التشغيل السريعة (على `Juice Shop` / `VAmPI` / `VDP`) | تنبيه `ROE` |
|---|---|---|---|
| **`Autorize`** | كشف `BOLA/IDOR` و`BFLA` تلقائيًا أثناء تصفّحك الطبيعي | (1) ضع ترويسة/كوكي `User B` في `Autorize` · (2) فعّل فحص `Unauthenticated` أيضًا · (3) تصفّح التطبيق بحساب **`User A`** (أو `Admin`) · (4) راقب الصفوف الملوّنة بـ `Bypassed!` وتحقق يدويًا من `Body` في `Repeater` (انتبه لـ `200 OK` الخادعة!) | استخدم حسابات اختبار مملوكة لك فقط وأضف فلتر `Scope` حتى لا يعيد إرسال طلبات طرف ثالث |
| **`Turbo Intruder`** | `Race Conditions` (`HTTP/2 Single-Packet Attack` و`last-byte sync`)، `0.CL Desync`، وفحص حدود المعدل | افتح الطلب في `Repeater` أو أرسله لـ `Turbo Intruder` ← استخدم قالب `race-single-packet-attack.py` (لتزامن حتى 20 طلبًا في حزمة `TCP` واحدة عبر `HTTP/2`) أو `last-byte` لـ `HTTP/1.1` | **ممنوع** إرسال مئات الطلبات المتوازية على إنتاج حي؛ اقتصر على أقل عدد يثبت السباق (`5–15` طلبًا) على حسابك التجريبي فقط |
| **`Param Miner`** | كشف الرؤوس غير المفهرسة (`Unkeyed Headers` لـ `Cache Poisoning`) والمعاملات المخفية (`Hidden Params`) | كليك يمين على الطلب ← `Extensions -> Param Miner -> Guess headers` (أو `Guess params`)؛ عند اكتشاف انعكاس أو تغير في `X-Cache`/`Age`/`Content-Length` أضف **دائمًا `Cache Buster`** (`?cb=<rand>`) وأعد التحقق في `Repeater` | بطّئ السرعة (`Throttle`) ولا تسمّم مسار `/` العام أبدًا دون `Cache Buster` |
| **`HTTP Request Smuggler`** | رصد فروق تحليل `CL.TE`, `TE.CL`, `TE.TE`, `H2.CL`, `0.CL` بأسلوب التوقيت (`Timeout Differential`) | في `LAB-011` (`PortSwigger`) شغّل `Smuggle probe` لقراءة أي تأخير زمني في الاستجابة (`read timeout`)، ثم انقل الطلب الخام يدويًا إلى `Repeater` وفعّل خيار **`Update Content-Length = Off`** وأظهر `\r\n` (`Show non-printable chars`) | **عالي الخطورة على الإنتاج:** قد يعترض طلبات مستخدمين حقيقيين! لا تشغّله على إنتاج حي إلا إذا سمح `ROE` صراحةً |
| **`Burp Collaborator`** (أو **`Interactsh`** مجانًا) | إثبات الثغرات العمياء خارج النطاق (`Blind SSRF`, `Blind XXE`, `OOB SQLi`, `Blind XSS`, `DNS Rebinding`) | انسخ نطاق `Collaborator` الفريد (مثل `<id>.oastify.com`) ← ضعه في حقل `webhook`/`url`/`SVG`/`Host` ← اضغط `Poll now` لالتقاط تفاعل `DNS`/`HTTP` | وصول `DNS` وحده كثيرًا ما يُصنَّف `Informative`/`Low`؛ حاول إثبات وصول داخلي مسموح أو أثر حقيقي قبل التبليغ |
| **`Logger++`** | تسجيل كامل حركة الطلبات بما فيها الطلبات الصادرة من الإضافات (`Autorize`/`Intruder`) | فعّل الفلتر `In Scope` وابحث لاحقًا عن `500`, `403`, `X-Cache: HIT`, أو معرّف مستخدمك `user_b` | مفيد لحفظ الأدلة المنقّحة قبل كتابة التقرير |

## 2) استخدام **`Burp Intruder`** و`Repeater` (بدائل مجانية سريعة)

- **`Burp Repeater -> Send group in parallel`:** في `Burp Community` و`Pro`، يمكنك وضع 10 تبويبات طلبات متطابقة في `Tab Group` ثم اختيار **`Send group in parallel (single-packet attack)`** لتنفيذ اختبارات `Race Conditions` (`LSN-030`) دون الحاجة إلى `Turbo Intruder`!
- **`Burp Intruder` (ملاحظة السرعة):** النسخة المجانية تحدّ السرعة؛ لهذا يُفضَّل **`ffuf`** أو **`Caido Automate`** للفرز البطيء المنضبط بقوائم صغيرة.
  - **`Sniper`:** موضع واحد + قائمة واحدة (مثل `X-Forwarded-Host` أو قيم `sort=`).
  - **`Pitchfork`:** موضعان متزامنان (مثل زوج `user_id` + `token` مملوكَين لك).
  - **`Cluster bomb`:** تقاطع قائمتين (استخدمه بحذر شديد وبحجم صغير داخل المختبر فقط!).

## 3) سلسلة الـ `CLI` الهادئة: `subfinder → httpx → nuclei` + `ffuf`

هذه السلسلة معيار صناعي لفرز الأصول **ضمن النطاق المصرّح به (`In-Scope`) فقط**:

```bash
# 1) اكتشاف نطاقات فرعية سلبيًا (لا يرسل طلبات للهدف نفسه)
subfinder -d target.example -silent -o subs.txt

# 2) تصفية النطاقات الحية وقراءة العنوان والتقنيات بمعدل هادئ + ترويسة ROE
httpx -l subs.txt -title -tech-detect -status-code -rl 5 \
  -H "X-Bug-Bounty: your_handle" -silent -o live.txt

# 3) فحص قوالب مخصصة (وليس رش آلاف القوالب العامة!)
cut -d' ' -f1 live.txt | nuclei -t ./my-custom-templates/ -rl 5 -c 5 \
  -H "X-Bug-Bounty: your_handle" -o findings.txt

# 4) اكتشاف مسارات ومعاملات مخصصة على أصل واحد (أمثلة localhost)
ffuf -u "http://127.0.0.1:3000/api/FUZZ" -w ./api-words.txt -rate 5 -mc 200,201,401,403,405
ffuf -u "http://127.0.0.1:5000/users/v1/test?FUZZ=1" -w ./params.txt -rate 5 -fs 42
```

### لماذا قوالب `nuclei` العامة تخسرك في `Bug Bounty`؟
- مئات الباحثين يشغّلون نفس القوالب العامة فور ظهور أي `CVE` أو أصل جديد؛ أي نتيجة تجدها بقالب عام احتمال كونها **`Duplicate`** يقارب **95%+**.
- **الاستخدام الذكي لـ `nuclei`:** اكتب **قوالب YAML خاصة بك** لاختبار نمط/خطأ تهيئة وجدته يدويًا على أصل واحد وتريد التأكد بسرعة وهدوء هل يتكرر في بقية أصول نفس البرنامج (راجع [quiet-automation-and-delta-recon.md](../../06_recon-and-bb/quiet-automation-and-delta-recon.md)).

## 4) قائمة التحقق السريع قبل تشغيل أي أداة على هدف حي
1. هل النطاق مأذون به صراحةً اليوم داخل `Scope`؟
2. هل يحظر البرنامج الأتمتة/الماسحات الآلية؟ (إذا نعم ← عمل يدوي في `Repeater` فقط).
3. هل وضعت حد `rate-limit` (`-rl` / `-rate`) وترويسة التعريف `ROE`؟
4. هل عطّلت حفظ البيانات الحقيقية في الملفات العامة أو لصقها في أدوات `AI` خارجية؟
