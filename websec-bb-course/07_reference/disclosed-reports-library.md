---
id: REF-005
title: Disclosed Bug Bounty Reports Pattern Library (54 Real Reports)
level: 4
module: REF
prereqs: [LSN-016, LSN-029, LSN-033, LSN-039, LSN-051, LSN-071]
concepts: [hacktivity, crowdstream, disclosed-reports, patterns, triage, hacker101, portswigger-research]
labs: [LAB-020]
assessment: ASM-008
sources: [SRC-0054, SRC-0056, SRC-0059, SRC-0060, SRC-0063]
status: complete
verified: 2026-12-31
---

# مكتبة أنماط التقارير المفصح عنها (`54` تقريرًا حقيقيًا على `HackerOne`)

مهارة الصيد الأولى هي **التعرّف على الأنماط (`Pattern Recognition`)** — وتُبنى بقراءة عشرات ومئات التقارير الحقيقية المفصح عنها، لا بحفظ تعريفات الكتب. كل صف أدناه يربط **تقريرًا حقيقيًا على `HackerOne`** بالدرس المقابل وبالنمط الذي كشف الخلل.

> **ملاحظة تحقق:** جميع الروابط أدناه مأخوذة مباشرة من فهرس `HackerOne Hacktivity`؛ تُدرج `check_sources_http.py` حالة `HTTP` الفعلية (تنبيه: قد تعيد بعض صفحات `hackerone.com` تحدي `403/429` للطلبات البرمجية البسيطة وتفتح طبيعيًا في المتصفح).

## 1) مصادر القراءة اليومية والممارسين الكبار
- **[HackerOne Hacktivity](https://hackerone.com/hacktivity)** — البث الحي للتقارير المفصح عنها عالميًا.
- **[Bugcrowd Crowdstream](https://bugcrowd.com/crowdstream)** — تقارير عامة مصنّفة وفق `Bugcrowd VRT` (`P1–P4`).
- **[Hacker101](https://www.hacker101.com/)** — مسار مجاني من `HackerOne` + `CTF` للربط بسوق الباونتي.
- **[PortSwigger Research](https://portswigger.net/research)** — أبحاث أصلية لـ **`James Kettle`** (`Desync`, `Cache`, `Race Conditions`) و**`Gareth Heyes`** (`DOM`/`mXSS`/`CSPT`).
- **كتب ممارسين يُنصح بها بعد الأساسيات:** **Vickie Li** (*Bug Bounty Bootcamp*) و**Peter Yaworski** (*Real-World Bug Hunting*).
- **للتغذية الراجعة البشرية:** [communities-and-peer-review.md](../06_recon-and-bb/communities-and-peer-review.md).

---

## 2) فهرس التقارير الحقيقية (`54` تقريرًا مرتبطًا بالدروس)

### أ) `IDOR / BOLA / Cross-Tenant / GraphQL AuthZ` (`LSN-016`, `LSN-038`, `LSN-051`, `LSN-054`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة (`Edge Case`) | درس الترياج |
|---:|---|---|---|---|
| 1 | [Uber #1116387](https://hackerone.com/reports/1116387) | `LSN-016`, `LSN-054` | `GraphQL` على `restaurant.uber.com` كشف إحصاءات ومبيعات أي مطعم بتبديل المعرّف | أثر تجاري مباشر بين مستأجرين |
| 2 | [Shopify #2207248](https://hackerone.com/reports/2207248) | `LSN-016`, `LSN-051` | `IDOR` في استعلامات `GraphQL` (`BillingDocumentDownload` / `BillingInvoice`) عبر المتاجر | اختبر تنزيل الفواتير لا عرضها فقط |
| 3 | [HackerOne #489146](https://hackerone.com/reports/489146) | `LSN-038`, `LSN-054` | ترحيل `GraphQL` لأنواع `class-based` سرّب بيانات سرية وبيانات وصفية محدودة لتقارير وبرامج | تغيّر البنية (`Migration`) يولّد `BOLA` |
| 4 | [HackerOne #1618347](https://hackerone.com/reports/1618347) | `LSN-054` | كشف معرّفات `PolicyPageAssetGroup` في برامج خاصة عبر `/graphql` | قارن الحقول غير الظاهرة في الواجهة |
| 5 | [Nuri #862835](https://hackerone.com/reports/862835) | `LSN-037`, `LSN-054` | `GraphQL Introspection` مفتوحة عبر **`WebSocket`** غير مصادق رغم إغلاقها على `HTTP` | اختبر نفس `API` على قناة `WS`! |

### ب) `HTTP Request Smuggling / Desync` (`LSN-033`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 6 | [Basecamp #919175](https://hackerone.com/reports/919175) | `LSN-033`, `LSN-034` | `Request Smuggling` متبوع بـ `Web Cache Poisoning` عبر `X-Forwarded-Host` لتحويل الزوار | ربط ثغرتين يضاعف الخطورة |
| 7 | [Essity #3589269](https://hackerone.com/reports/3589269) | `LSN-033` | **`0.CL Desync`** — الواجهة الأمامية تجاهلت `CL` مشوّهًا بينما عالجه الخلفي (`Turbo Intruder`) | أساليب `Desync` الحديثة تتخطى `CL.TE` الكلاسيكي |
| 8 | [Slack #737140](https://hackerone.com/reports/737140) | `LSN-033` | `HTTP Request Smuggling` سمح بالاستيلاء على جلسات/حسابات مستخدمين آخرين | أثبت الالتقاط على **طلبك أنت** في الإنتاج |
| 9 | [Zomato #771666](https://hackerone.com/reports/771666) | `LSN-033` | `Request Smuggling` كشف رموز/طلبات مستخدمين آخرين عبر عدم تزامن الحدود | اقرأ `ROE` جيدًا قبل اختبار `Smuggling` |

### ج) `Web Cache Poisoning / Cache Deception / Host Header` (`LSN-034`, `LSN-035`, `LSN-036`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 10 | [Expedia #1760213](https://hackerone.com/reports/1760213) | `LSN-034` | `Cache Poisoning Stored XSS` عبر **`Cookie` غير مفهرسة (`hav`)** انعكست داخل `JS` | ليست كل `Unkeyed Inputs` رؤوسًا! |
| 11 | [Shopify #977851](https://hackerone.com/reports/977851) | `LSN-034` | تسميم كاش المدونة عبر `X-Forwarded-Host` غير المفهرس | استخدم `Cache Buster` عند الإثبات |
| 12 | [Shopify #1096609](https://hackerone.com/reports/1096609) | `LSN-034`, `LSN-036` | `Host` بمنفذ مغلق سمّم الكاش وأحدث **`CPDoS`** | أثبت `MISS → HIT` ثم قدّر الأثر بصدق |
| 13 | [Gratipay #158482](https://hackerone.com/reports/158482) | `LSN-036` | `Host Header Poisoning` أدى لإعادة توجيه عشوائية وتداعيات كاش | تحقّق إن كانت الاستجابة مخزنة أو تُرسَل ببريد |
| 14 | [Nextcloud #429747](https://hackerone.com/reports/429747) | `LSN-034` | تسميم كاش صفحات المساعدة عبر رؤوس محقونة أدت لاحتمال `XSS` جماعي | النطاقات الثانوية (`help.*`) أقل تشديدًا |
| 15 | [Shopify #1271944](https://hackerone.com/reports/1271944) | `LSN-035` | `Web Cache Deception` سرّبت بيانات شخصية ورموز `CSRF` | اختبر حسابك ثم اطلب الرابط **بلا كوكي** |
| 16 | [Algolia #1530066](https://hackerone.com/reports/1530066) | `LSN-035` | `Web Cache Deception` سرّبت معلومات شخصية من مسارات ديناميكية | تحقّق من ترويسة `X-Cache` و`Age` |
| 17 | [Expedia #1698316](https://hackerone.com/reports/1698316) | `LSN-035` | `Cache Deception` ارتقت إلى **`Account Takeover`** عبر تسريب رمز جلسة/وصول | الأثر يتصاعد حسب ما يحتويه الجسم المخزّن |
| 18 | [Concrete CMS #226659](https://hackerone.com/reports/226659) | `LSN-036` | `Password Reset Host Header Poisoning` سرّب رابط الاستعادة لنطاق خارجي | كلاسيكي: اختبره على **بريدك أنت فقط** |
| 19 | [U.S. DoD #1108874](https://hackerone.com/reports/1108874) | `LSN-036` | اختطاف رابط استعادة كلمة المرور عبر `Host Header` أدى لـ `ATO` | راقب `X-Forwarded-Host` أيضًا لا `Host` فقط |
| 20 | [Mavenlink #281575](https://hackerone.com/reports/281575) | `LSN-036` | حقن `Host` داخل رابط بريد استعادة كلمة المرور المرسل من بنية موثوقة | انتبه لإصلاح `BASE_URL` الثابت |

### د) `OAuth / OIDC / SAML / JWT / Rate Limit` (`LSN-015`, `LSN-039`, `LSN-040`, `LSN-041`, `LSN-052`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 21 | [Uber #397497](https://hackerone.com/reports/397497) | `LSN-039` | `Stored XSS` عبر معامل `redirect_uri` في `/oauth/v2/authorize` ← `ATO` | معامل `redirect_uri` لا يُفحص لـ `Open Redirect` فقط |
| 22 | [Uber #206591](https://hackerone.com/reports/206591) | `LSN-027`, `LSN-039` | `Open Redirect` في تدفق تسجيل الدخول `OAuth` ← `ATO` | `Open Redirect` وحده منخفض، **مع `OAuth` = حرج** |
| 23 | [Semrush #861940](https://hackerone.com/reports/861940) | `LSN-039` | تجاوز `redirect_uri` بهجوم `IDN homograph` وتسريب `access_token` | جرّب حالات `Unicode` وتطبيع النطاقات |
| 24 | [Pixiv #1861974](https://hackerone.com/reports/1861974) | `LSN-039` | تجاوز مسار (`Path Traversal`) داخل `redirect_uri` لسرقة `authorization code` | `..` و`..;/` قد تعيد التوجيه لمسار يحوي `Open Redirect` |
| 25 | [GSA Bounty #665651](https://hackerone.com/reports/665651) | `LSN-039` | سرقة رموز `OAuth` عبر `Open Redirect` في `redirect_uri` | أرفق خطوة التسريب كاملة على حسابك |
| 26 | [Uber #173551](https://hackerone.com/reports/173551) | `LSN-014` | تسريب رمز استعادة كلمة المرور مباشرةً في جسم الاستجابة ← `ATO` | افحص **كل** `JSON Response` في `Burp History` |
| 27 | [Snapchat #1626281](https://hackerone.com/reports/1626281) | `LSN-014`, `LSN-045` | تسريب رموز الاستعادة عبر تقارير `CSP` / وجهات خارجية | فكّر أين يذهب `Referer` و`report-uri` |
| 28 | [HackerOne #888930](https://hackerone.com/reports/888930) | `LSN-040` | **`SAML Response Reuse`** — قبول إعادة إرسال نفس رد `SAML` | اختبر `Replay` على ردك التجريبي الملتقط |
| 29 | [8x8 #3800870](https://hackerone.com/reports/3800870) | `LSN-041` | **`JWT Algorithm Confusion`** (`RS256 → HS256`) بمفتاح عام مستخدم كسر `HMAC` | افحص إن كان المفتاح العام متاحًا أو في `JWKS` |
| 30 | [8x8 #1210502](https://hackerone.com/reports/1210502) | `LSN-015`, `LSN-041` | تجاوز مصادقة `JWT` في `Jitsi Meet` عبر خوارزمية متماثلة ضعيفة | قارن ما يقبله الخادم مقابل ما يصدره |
| 31 | [IBB / Argo CD #1889161](https://hackerone.com/reports/1889161) | `LSN-041` | عدم التحقق من مطالبة **`aud`** داخل `JWT` سمح بقبول رموز خدمات أخرى | لا تفحص التوقيع فقط — افحص `aud/iss/typ` |
| 32 | [Report #1760403](https://hackerone.com/reports/1760403) | `LSN-041` | تجاوز التحقق من توقيع `JWT` وتعديل `exp` ← `ATO` | جرّب تعديل المطالبات بعد تغيير التوقيع |
| 33 | [Algolia #128777](https://hackerone.com/reports/128777) | `LSN-052` | غياب `Rate Limit` على `2FA` سمح بتجاوز التحقق | لا تختبر `Brute Force` كاملًا في الإنتاج! |
| 34 | [Slack #165727](https://hackerone.com/reports/165727) | `LSN-052`, `LSN-053` | وجود `Rate Limit` على الويب وغيابه على **`iOS API` (`/api/auth.signin`)** | **قارن الويب مقابل الجوال و`v1`!** |
| 35 | [Smule #903363](https://hackerone.com/reports/903363) | `LSN-052` | غياب حدود المعدل على دخول `OTP` بالهاتف | قدّم عيّنة محدودة على حسابك فقط |
| 36 | [Courier #1067533](https://hackerone.com/reports/1067533) | `LSN-052` | تجاوز `Rate Limit` عبر **`X-Forwarded-For: 127.0.0.1`** | جرّب تدوير الترويسات الموثوقة افتراضيًا |

### هـ) `Race Conditions / Business Logic / Mass Assignment` (`LSN-029`, `LSN-030`, `LSN-050`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 37 | [IBB #55140](https://hackerone.com/reports/55140) | `LSN-030`, `LSN-039` | **`Race Condition` في `OAuth 2.0`**: إرسال طلبات متزامنة بنفس `code` يولّد عدة `access/refresh tokens` | طابع زمني بـ `ms` يثبت التوازي |
| 38 | [HackerOne #488985](https://hackerone.com/reports/488985) | `LSN-030` | سباق طلبات أثناء المطالبة ببيانات اعتماد برنامج | أي ميزة «مرة واحدة فقط» هدف مثالي لـ `Turbo Intruder` |
| 39 | [Lovable VDP #3591764](https://hackerone.com/reports/3591764) | `LSN-029` | تجاوز منطق عمل يتيح تعيين دور دون اشتراك `Pro` | اختبر حدود الخطط (`Free` vs `Pro`) عبر `API` |
| 40 | [Tucows #3255473](https://hackerone.com/reports/3255473) | `LSN-029` | تجاوز خطوة التحقق من `OTP` أثناء التسجيل (`Workflow Skip`) | جرّب استدعاء الخطوة 3 مباشرةً بعد 1 |
| 41 | [Uber #99424](https://hackerone.com/reports/99424) | `LSN-050` | `Mass Assignment` في `partners.uber.com` | أضف حقولًا رأيتها في `GET` إلى `PATCH/PUT` |

### و) `Client-Side: postMessage / Prototype Pollution / DOM Clobbering / CORS / CSRF / CSWSH` (`LSN-024..026`, `LSN-042..046`, `LSN-037`)
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 42 | [HackerOne #398054](https://hackerone.com/reports/398054) | `LSN-044` | `DOM XSS` على `hackerone.com` عبر `postMessage` من نموذج طرف ثالث (`Marketo`) | التكاملات المضمّنة كنز لـ `postMessage` |
| 43 | [Automattic #2371019](https://hackerone.com/reports/2371019) | `LSN-044` | `DOM XSS` عبر عدة نطاقات بسبب `avatar_url` قادم من `postMessage` إلى `innerHTML` | خلل واحد في `widget` مشترك يصيب عشرات النطاقات |
| 44 | [HackerOne #986386](https://hackerone.com/reports/986386) | `LSN-043` | `Prototype Pollution` عبر `?__proto__[ggg]=aaa` ← `XSS` في مشغّل `Wistia` | افحص مكتبات `embed` الطرف الثالث |
| 45 | [Swiftype #998398](https://hackerone.com/reports/998398) | `LSN-043` | `Prototype Pollution` من `location.hash` (`deparam`) ← `Script Gadget` ← `XSS` | لا تنسَ تحليل `location.hash` لا `query` فقط |
| 46 | [Slack #1077136](https://hackerone.com/reports/1077136) | `LSN-042` | `DOM Clobbering` لتجاوز دوال `document` وإحداث خلل بالصفحة | ابحث عن `window.*` و`document.*` غير المعرّفة |
| 47 | [Grammarly/Superhuman #535436](https://hackerone.com/reports/535436) | `LSN-037` | غياب فحص `Origin` قاد إلى **`CSWSH`** | أثبت الاتصال من صفحة `HTML` خارجية مملوكة لك |
| 48 | [IBB / Argo CD #2326194](https://hackerone.com/reports/2326194) | `LSN-024`, `LSN-025` | تجاوز **`SameSite=Lax`** بين النطاق الأصلي والنطاق الفرعي + `Content-Type` | **`Same-Site != Same-Origin`!** |
| 49 | [UPchieve #1309435](https://hackerone.com/reports/1309435) | `LSN-024`, `LSN-025` | `CORS` متساهل + غياب `SameSite` ← `CSRF` واسع | تحقّق من اقتران الأثر لا مجرد غياب ترويسة |

### ز) `SSRF / SQLi / NoSQLi / SSTI / XXE / Path Traversal / File Upload / Subdomain Takeover`
| # | البرنامج والتقرير | الدرس | النمط الجوهري / المفاجأة | درس الترياج |
|---:|---|---|---|---|
| 50 | [GitLab #632101](https://hackerone.com/reports/632101) | `LSN-028` | تجاوز حماية `SSRF` في `Webhooks` باستخدام **`DNS Rebinding`** للوصول لـ `169.254.169.254` | الفحص الأول للـ `DNS` لا يمنع `Rebinding` |
| 51 | [Omise #508459](https://hackerone.com/reports/508459) | `LSN-028` | `SSRF` في `Webhooks` كشفت مفاتيح `AWS IAM` | أثبت أقل دليل ممكن وتوقّف عند أول مفتاح! |
| 52 | [HackerOne #2301565](https://hackerone.com/reports/2301565) | `LSN-028` | تجاوز فلتر `IP` في `Webhook` باستخدام **`IPv6-mapped IPv4`** | جرّب `[::ffff:127.0.0.1]` والتمثيل العشري |
| 53 | [Rocket.Chat #1130874](https://hackerone.com/reports/1130874) | `LSN-021` | `Blind NoSQL Injection` في `users.list` سرّب رموز استعادة و`2FA` ← `RCE` | عوامل `$regex` تكشف أسرارًا حرفًا حرفًا |
| 54 | [Trellix #2817658](https://hackerone.com/reports/2817658) | `LSN-020`, `LSN-022` | `Path Traversal` + `Command Injection` بلا مصادقة | سلاسل تحليل المسار في المنتجات المؤسسية |

**روابط إضافية للقراءة السريعة (55–60):**
- [IBM #1527284](https://hackerone.com/reports/1527284) (`SQLi` داخل مسار الرابط `URL path`) · [Glovo #1104349](https://hackerone.com/reports/1104349) (`SSTI` في حقل الاسم داخل رسائل البريد) · [Unikrn #164224](https://hackerone.com/reports/164224) (`Smarty SSTI`) · [Report #836877](https://hackerone.com/reports/836877) (`XXE` داخل بيانات `XMP` لصورة `JPEG`!) · [Nextcloud #155690](https://hackerone.com/reports/155690) (`Arbitrary HTML Upload`) · [Shopify #207576](https://hackerone.com/reports/207576) (`S3 Subdomain Takeover`).
