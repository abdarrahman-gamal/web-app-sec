> **روابط سريعة:** [الموقع التفاعلي للكورس (Cloudflare Workers)](https://web-app-sec.youren3000.workers.dev/) · [المسار الواقعي (`90 يومًا`)](https://web-app-sec.youren3000.workers.dev/realistic/index.html) · [ابدأ الكورس من هنا (`00_START_HERE.md`)](websec-bb-course/00_START_HERE.md) · [خريطة الكورس (`COURSE_MAP.md`)](websec-bb-course/COURSE_MAP.md)

# دليل وبحث قنوات يوتيوب لتعلّم ومتابعة **API Security** و **Web Application Security Bug Bounty**

> **تاريخ الرصد والتحقق:** 30 ديسمبر 2026  
> **منهجية الفحص:** مراجعة قوائم التشغيل، أحدث الفيديوهات وتواريخ النشر، الوصف والفصول، والنصوص الأصلية (`-orig` transcripts) عبر `yt-dlp` وصفحات يوتيوب المباشرة.  
> **تنبيه سلامة:** جميع التطبيقات العملية يجب أن تقتصر حصراً على المعامل المخصصة أو برامج `Bug Bounty` المصرّح بها صراحةً وضمن النطاق المحدد (`In-Scope`).

---

## 1) النطاق المعتمد ومعيار الجودة

### أ) التخصصات المستهدفة
1. **API Security Bug Bounty**
   - **الأصول:** واجهات `REST/JSON`، `GraphQL`، `SOAP/gRPC`، `WebSockets`، ملفات التوثيق (`OpenAPI/Swagger`)، أنظمة المصادقة والتفويض (`JWT`, `OAuth 2.0`, API Keys)، وخلفية تطبيقات الويب والموبايل.
   - **أبرز الثغرات:** `OWASP API Security Top 10 (2023)` — خصوصاً `BOLA/IDOR`، `Broken Authentication`، `BOPLA/Mass Assignment`، `Unrestricted Resource Consumption`، `BFLA`، `Sensitive Business Flows`، `SSRF`، `Security Misconfiguration`، `Improper Inventory Management`، `Unsafe Consumption of APIs`، إضافةً إلى ثغرات `GraphQL`.
2. **Web Application Security Bug Bounty**
   - **الأصول:** تطبيقات الويب (`Server-side` و `Client-side/DOM`)، إدارة الجلسات والمصادقة، `Reverse Proxies`، `CDNs/Caches`، ومعالجة الملفات.
   - **أبرز الثغرات:** `XSS`، `SQL Injection`، `SSRF`، `CSRF`، `CORS`، `Broken Access Control / IDOR`، `SSTI`، `Insecure Deserialization`، `Path Traversal`، `HTTP Request Smuggling / Desync`، `Cache Poisoning / Key Injection`، `Race Conditions`، `Business Logic`، `DOM Clobbering`، وثغرات `OAuth/JWT`.
   - **أنشطة البحث:** `Recon`، تحليل `JavaScript`، الاختبار اليدوي بالبروكسي (`Burp Suite` / `Caido`)، إثبات الأثر الآمن، ربط الثغرات (`Chaining`)، وكتابة التقارير (`Reporting/Triage`).

### ب) معيار الجودة المرجعي (`Billy J03l`)
تُستخدم قناة [Billy J03l (`@billy_j03l`)](https://www.youtube.com/@billy_j03l) **كمعيار للعمق التقني والتخصص الضيق والالتزام فقط** (وليس كموضوع).  
بيانات المعايرة المؤكدة (30 ديسمبر 2026):
- **النشاط الحديث:** `5` فيديوهات في آخر 3 أشهر (منها 4 في ديسمبر 2026)، و`10` فأكثر في آخر 6 و12 شهراً.
- **البنية:** 4 سلاسل مترابطة (`Malware Development بالعربي`، `Malware Analysis بالعربي`، `Recoding BabylonRAT`، `Recoding The HeartBeat APT`).

### ج) خلاصة الفجوة العربية
- **API Security Bug Bounty:** لا توجد حالياً قناة يوتيوب عربية متخصصة (بشرح عربي منطوق فعلي) تبلغ عتبة التوصية القوية (`25/35` فأكثر). الموجود بالعربية هو حلقات تطبيقية متفرقة مثل جزأَي `OWASP API Top 10` عند **Rootforce Security** ودرس `APIs & JWT` عند **Mohamed Sayed**. *(ملاحظة: الباحث المصري **AmrSec** يشرح بالإنجليزية، لذا يُصنَّف ضمن القنوات الإنجليزية مع الإشارة لوجود ترجمة عربية يدوية على بعض دروسه).*
- **Web Application Security Bug Bounty:** تتوفر عدة قنوات عربية ممتازة للتأسيس وحلول اللابات (`18–25/35`)، لكن لا توجد قناة عربية نشطة حالياً تصل إلى عمق الأبحاث المتقدمة (`Desync`, `Cache Poisoning`, `Race Conditions`, `DOM Clobbering`) مقارنةً بأفضل المصادر الإنجليزية.

---

## 2) جدول المقارنة الشامل (24 قناة مُقيّمة)

الأوزان السبعة (كل بُعد من `0` إلى `5`، والمجموع من `35`):  
`تخصص` · `عمق` · `عملي` · `ترابط/منهج` · `مكتبة/حجم` · `استمرارية` · `أدلة/إعادة تطبيق`

| # | القناة | النطاق | `3م / 6م / 12م`* | تخصص | عمق | عملي | منهج | مكتبة | استمرارية | أدلة | المجموع | لغة الشرح الفعلية | القرار |
|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 1 | [Rana Khalil](https://www.youtube.com/@ranakhalilhacks) | Web + WebSockets | `8 / 8 / 8` | 5 | 5 | 5 | 5 | 5 | 5 | 5 | **35/35** | إنجليزي | Core (Web) |
| 2 | [AmrSec](https://www.youtube.com/@AmrSecOfficial) | Web + API/Auth | `4 / 7 / 10` | 5 | 5 | 4 | 4 | 4 | 5 | 4 | **31/35** | إنجليزي (ترجمة عربية يدوية جزئية) | Core (Web + API) |
| 3 | [APIsec University](https://www.youtube.com/@apisecu) | API (+AppSec/AI) | `9 / 10 / 10` | 4 | 4 | 4 | 4 | 5 | 5 | 4 | **30/35** | إنجليزي | Core (API) |
| 4 | [PortSwigger](https://www.youtube.com/@PortSwiggerTV) | Web + HTTP | `3 / 3 / 3` | 4 | 5 | 4 | 3 | 4 | 3 | 5 | **28/35** | إنجليزي | Core (Research) |
| 5 | [Critical Thinking](https://www.youtube.com/@criticalthinkingpodcast) | Web + API (Podcast) | `10 / 10 / 10` | 5 | 5 | 2 | 2 | 5 | 5 | 4 | **28/35** | إنجليزي | Core (Follow-up) |
| 6 | [The XSS Rat](https://www.youtube.com/@TheXSSRat) | API + Web | `10 / 10 / 10` | 4 | 3 | 4 | 2 | 5 | 5 | 3 | **26/35** | إنجليزي | Supplement |
| 7 | [Bug Bounty Reports Explained](https://www.youtube.com/@BugBountyReportsExplained) | Web + API | `0 / 0 / 1` | 5 | 4 | 3 | 3 | 5 | 2 | 4 | **26/35** | إنجليزي | Supplement / Archive |
| 8 | [GenTiL Security](https://www.youtube.com/@gentil.security) | Web (`SQLi/XSS`) | `2 / 2 / 2` | 3 | 3 | 4 | 4 | 4 | 3 | 4 | **25/35** | **عربي (`ar-orig` مؤكد)** | Core (عربي) |
| 9 | [YesWeHack](https://www.youtube.com/@yeswehack1337) | Web + Research | `2 / 6 / 10` | 4 | 4 | 4 | 2 | 3 | 4 | 4 | **25/35** | إنجليزي | Supplement |
| 10 | [Intigriti](https://www.youtube.com/@intigriti) | API/GraphQL/Web | `3 / 3 / 4`† | 4 | 3 | 4 | 3 | 4 | 2 | 5 | **25/35** | إنجليزي | Supplement / Archive |
| 11 | [Lostsec](https://www.youtube.com/@lostsec_ftw) | Web + Swagger/AI | `4 / 10 / 10` | 5 | 3 | 4 | 2 | 3 | 5 | 3 | **25/35** | إنجليزي | Supplement |
| 12 | [NahamSec](https://www.youtube.com/@NahamSec) | Web + Field/AI | `10 / 10 / 10` | 3 | 3 | 3 | 3 | 5 | 5 | 3 | **25/35** | إنجليزي | Supplement |
| 13 | [InsiderPhD](https://www.youtube.com/@InsiderPhD) | API + Web | `0 / 0 / 1` | 4 | 4 | 4 | 4 | 4 | 1 | 4 | **25/35** | إنجليزي | Archive / Supplement |
| 14 | [LiveOverflow](https://www.youtube.com/@LiveOverflow) | Security/Binary | `9 / 10 / 10` | 2 | 5 | 3 | 4 | 4 | 3 | 4 | **25/35** | إنجليزي | Archive (Web) |
| 15 | [Rootforce Security](https://www.youtube.com/@rootforcesec) | Web + API (THM) | `4 / 5 / 10` | 3 | 3 | 4 | 2 | 3 | 5 | 4 | **24/35** | **عربي (`ar-orig` مؤكد)** | Supplement (عربي نشط) |
| 16 | [Mohamed Sayed](https://www.youtube.com/@MohamedSayed_flex0geek) | Web (+JWT/API) | `0 / 0 / 5`† | 3 | 4 | 4 | 4 | 4 | 1 | 4 | **24/35** | **عربي (`ar-orig` مؤكد)** | Core (تأسيس) / Archive |
| 17 | [DR. Process](https://www.youtube.com/@DrProcess) | Web + WebSockets | `2 / 2 / 4`† | 3 | 3 | 4 | 4 | 3 | 2 | 4 | **23/35** | **عربي (`ar-orig` مؤكد)** | Supplement / Archive |
| 18 | [Khaled ibn Al-Walid](https://www.youtube.com/@khaledibnalwalid22) | Web (أرشيف) | `0 / 0 / 2`† | 4 | 3 | 4 | 4 | 3 | 1 | 3 | **22/35** | **عربي (`ar-orig` مؤكد)** | Archive |
| 19 | [Popo Hack](https://www.youtube.com/@popo_hack) | API + GraphQL | `0 / 0 / 0` | 4 | 3 | 4 | 3 | 3 | 1 | 4 | **22/35** | إنجليزي (`en-orig` مؤكد) | Archive / Supplement |
| 20 | [Raccoon راكون](https://www.youtube.com/@Raccoon-55) | Bug Bounty Field | `2 / 7 / 10` | 4 | 2 | 3 | 2 | 2 | 5 | 2 | **20/35** | **عربي (`ar-orig` مؤكد)** | Supplement (ميداني) |
| 21 | [Cyber 3rb](https://www.youtube.com/@Cyber3rb) | Web Guidance | `1 / 1 / 4` | 4 | 3 | 2 | 2 | 2 | 2 | 3 | **18/35** | **عربي (`ar-orig` مؤكد)** | Supplement |
| 22 | [Anas Education](https://www.youtube.com/@Anas_Education) | Web تمهيدي | `2 / 5 / 8` | 2 | 2 | 3 | 3 | 2 | 4 | 2 | **18/35** | **عربي/دارجة (`ar-orig`)** | Supplement (تمهيدي) |
| 23 | [Appsec Academy](https://www.youtube.com/@Appsec-academy) | AppSec/DevSecOps | `0 / 0 / 3` | 2 | 3 | 3 | 1 | 2 | 2 | 3 | **16/35** | **عربي (`ar-orig` مؤكد)** | Supplement (دفاعي) |
| 24 | [SYS TECH](https://www.youtube.com/@sys.tech.j) | أمن عام/أدوات | `1 / 3 / 8`† | 2 | 2 | 2 | 1 | 1 | 2 | 2 | **12/35** | **عربي (`ar-orig`)** | Reject |

*\* عدد الرفعات في آخر 3 / 6 / 12 شهراً محسوبة **من أحدث 10 فيديوهات مرصودة** لكل قناة حتى 30 ديسمبر 2026 (`10` تعني 10 فأكثر).*  
*† رفعات 2026 المرصودة ليست في صميم Web/API Bug Bounty (تدوينات شخصية في `Mohamed Sayed`، إعلانات قصيرة في `Intigriti`، خصوصية وشهادات في `DR. Process`، ذكاء اصطناعي في `Khaled ibn Al-Walid`، و`Docker/Kali/OSINT` في `SYS TECH`).*

---

## 3) أبرز القنوات العربية (مع روابط وقوائم ودروس ممثلة)

### 1. [GenTiL Security | Ahmed Hamdy](https://www.youtube.com/@gentil.security) — `25/35`
- **الدور:** `Curriculum / Lab Walkthrough` (Web AppSec).
- **اللغة:** **عربي مصري أصلي (`ar-orig` مؤكد)** في كامل أحدث 10 فيديوهات (`2025-02-14` ← `2026-12-24`)؛ القناة تضيف ترجمات محلية إنجليزية وهندية (`en-IN`, `en-US`, `hi`) ما قد يُربك بعض أدوات الجلب، لكن الصوت الأصلي عربي.
- **قوائم التشغيل الرئيسية:**
  - [Web App Pentesting for Beginners | Full Course](https://www.youtube.com/playlist?list=PLX621demLUSaA7ngeN7UfVzYJihHnEfv0) (`45` فيديو)
  - `Cross Site Scripting (XSS) For Beginners` (`33` فيديو)
  - `SQL Injection Explained` (`8` فيديوهات)
- **دروس ممثلة:**
  - [SQLMap كما لم تسمع عنها من قبل!🔥| SQL injection](https://www.youtube.com/watch?v=UdNa0LPmnVo) (24 ديسمبر 2026 — `26:37`)
  - [OSINT: كل المعلومات اللي تقدر توصلها من اسم مستخدم انستقرام](https://www.youtube.com/watch?v=vsd6WvtjcY4) (12 أكتوبر 2026 — `6:14`)
  - [شرح ثغرة Blind SQLi + Out-Of-Band SQLi | PortSwigger](https://www.youtube.com/watch?v=Yj71iAGPOzw) (24 مارس 2025)
  - [Bug Bounty for Beginners: HackerOne Tutorial | L 37](https://www.youtube.com/watch?v=X7Zib1zn24s) (15 ديسمبر 2024)
  - [Burp Suite Full Course | Lesson 7](https://www.youtube.com/watch?v=MFanMkTGJSo) (10 يونيو 2024)
- **نقاط القوة والقصور:** أقوى مزيج عربي بين التنظيم والتطبيق والعودة للنشاط في أواخر 2026؛ لكن لا تغطي `API Security` كمسار مستقل، ودرس `SQLMap` الأخير يركز على الأتمتة.

### 2. [Rootforce Security](https://www.youtube.com/@rootforcesec) — `24/35`
- **الدور:** `Lab Walkthrough & Commercial Preview` (Web + API).
- **اللغة:** **عربي أصلي (`ar-orig` مؤكد)**.
- **دروس ممثلة:**
  - [تعلّم اختراق تطبيقات الويب | Bug Bounty (TryHackMe nahamstore)](https://www.youtube.com/watch?v=95zTpnie5Us) (28 سبتمبر 2026 — `1:41:55`)
  - [ثغرات الويب الجزء الثاني | SQL Injection Boolean-Based](https://www.youtube.com/watch?v=ciV95NSHZKU) (24 نوفمبر 2026)
  - [تعلم اختراق الـ OWASP TOP 10 - Part 2 | API](https://www.youtube.com/watch?v=o3m8tuwwJoQ) (3 مايو 2026 — `14:10`)
  - [تعلم اختراق الـ OWASP TOP 10 - Part 1 | API](https://www.youtube.com/watch?v=7bcfLb-wmMA) (15 أبريل 2026 — `16:23` — غرفة [`owaspapisecuritytop105w`](https://tryhackme.com/room/owaspapisecuritytop105w))
- **نقاط القوة والقصور:** أنشط قناة عربية تقنية في 2026 (`4` في 3م، `10` في 12م)؛ لكن يوتيوب يمثل معاينات لدورات مدفوعة على [rootforce.pw](http://rootforce.pw/) / `rootforceacademy.com` ويخلط الويب مع `CTF/Windows/Linux`.

### 3. [Mohamed Sayed - محمد سيد](https://www.youtube.com/@MohamedSayed_flex0geek) — `24/35`
- **الدور:** `Curriculum / Archive` (أعمق تأسيس عربي مؤرشَف للويب + درس `APIs & JWT`).
- **اللغة:** **عربي مصري أصلي (`ar-orig` مؤكد)**.
- **قائمة التشغيل:** [Web Application Security Course (Arabic)](https://www.youtube.com/playlist?list=PLsB1gqjeUAh_99a9LbVbxg-nBV79o0kW3) (`36` فيديو).
- **المستودع العملي:** [flex0geek/Web-PenTesting-Course-Files](https://github.com/flex0geek/Web-PenTesting-Course-Files).
- **دروس ممثلة:** [1. Introduction](https://www.youtube.com/watch?v=n8Gx4dYJFG4) · [3. IDOR (Labs)](https://www.youtube.com/watch?v=zSTNyuDeIZw) · [31. SSRF (Explain & Labs)](https://www.youtube.com/watch?v=g7RKLpnxLM8) · [32. APIs & JWT](https://www.youtube.com/watch?v=2oxotsPCcWg).
- **القصور:** لا توجد تحديثات ويب/API في آخر 12 شهراً (تحوّلت الرفعات الأخيرة إلى `Binary Exploitation` وتدوينات شخصية).

### 4. [DR. Process](https://www.youtube.com/@DrProcess) — `23/35`
- **الدور:** `Lab Walkthrough` (`PortSwigger` + `WebSockets`).
- **قائمة التشغيل:** [أكاديمية portswigger لتطبيقات اختبار فحص تطبيقات الويب](https://www.youtube.com/playlist?list=PLYL-ouEwdyJJ0BUYB8cem2-SD7fnj3fnq) (`35` فيديو).
- **دروس ممثلة:** [الدرس الأول: SQLi WHERE clause](https://www.youtube.com/watch?v=QKa4PQ3DvvQ) (2023) · [الدرس الأول: التلاعب برسائل WebSocket](https://www.youtube.com/watch?v=96b9EeKWJgo) (28 أبريل 2025).
- **القصور:** رفعات 2026 تحوّلت لمواضيع خصوصية وشهادات (`Whonix`, `Tor`, `OSCP vs GPEN`).

### 5. [Khaled ibn Al-Walid](https://www.youtube.com/@khaledibnalwalid22) — `22/35`
- **الدور:** `Archive / Lab Walkthrough`.
- **قائمة التشغيل:** [دورة اختبار اختراق تطبيقات الويب](https://www.youtube.com/playlist?list=PLBbacta63jciTygwsow0qBxzqBS8WhEHB) (`36` فيديو — انتهت في ديسمبر 2023؛ أحدث فيديوهين في مارس 2026 حول `LLM & AI Agent Attacks`).

### 6. [Raccoon راكون](https://www.youtube.com/@Raccoon-55) — `20/35`
- **الدور:** `Bug Bounty Field / Mentoring` (نشط جداً في 2026: `10` فيديوهات في 12م).
- **دروس ممثلة:**
  - [Live Hunting P.1](https://www.youtube.com/watch?v=o_vYrB9HwIA) (12 مايو 2026 — `64:42`)
  - [دليلك الكامل عشان تعمل ال Methodology بتاعتك في ال Bug Bounty](https://www.youtube.com/watch?v=vGPvUOFNFEo) (24 يونيو 2026 — `34:56`)
  - [ازاي تخرج من دائره ال Duplicates](https://www.youtube.com/watch?v=q1cN3SojwXs) (19 ديسمبر 2026)
  - [شرح ثغرة Broken Access Control](https://www.youtube.com/watch?v=aJ703hezMtQ) (1 يونيو 2024)
- **القصور:** أسلوب حواري/عفوي يركز على النصائح وبناء المنهجية مع ترويج لمجتمع `Exploit Club`، لا يغني عن الشرح التقني العميق.

### 7. قنوات عربية تكميلية أخرى
- **[سايبر عرب | Cyber 3rb](https://www.youtube.com/@Cyber3rb)** (`18/35`): توجيهات ومنهجية باونتي ممتازة ([Bug Bounty Playlist](https://www.youtube.com/playlist?list=PLT3xpfeVr-POmJOGUTmMcDbhdcsExe9Zo) · [IDOR](https://www.youtube.com/watch?v=iGReYyaFAIs) · [Recon](https://www.youtube.com/watch?v=KFXDXk5Ng9c) · [أول ثغرة](https://www.youtube.com/watch?v=sJjD0czW-Fo)).
- **[Anas Education](https://www.youtube.com/@Anas_Education)** (`18/35`): سلسلة تمهيدية نشطة بالدارجة المغربية والعربية ([PortSwigger بالعربية](https://www.youtube.com/watch?v=6YXcGjE-Y5w) · [WEB RECON #7](https://www.youtube.com/watch?v=eikJ3HoTEnY) · [OS Command Injection #8](https://www.youtube.com/watch?v=WECzK1vOtlw)).
- **[Appsec Academy | Mohamed Talaat](https://www.youtube.com/@Appsec-academy)** (`16/35`): زاوية `AppSec / DevSecOps / Threat Modeling` ([Authentication Attacks Lab 1](https://www.youtube.com/watch?v=a-htjxMW95Y)).

---

## 4) أبرز القنوات الإنجليزية / الدولية

### 1. [Rana Khalil](https://www.youtube.com/@ranakhalilhacks) — `35/35` *(Web AppSec + WebSockets)*
- **ملاحظة رابط:** المعرّف القديم `@RanaKhalil101` يعيد `404`؛ استخدم `@ranakhalilhacks`.
- **دروس ممثلة:**
  - [WebSocket Vulnerabilities | Complete Guide](https://www.youtube.com/watch?v=sDR5jDkQEro) (30 ديسمبر 2026 — `46:34`)
  - [Lab #12 Bypassing access controls using email address parsing discrepancies](https://www.youtube.com/watch?v=Xg6X-RuLwks) (16 ديسمبر 2026)
  - [SQL Injection | Complete Guide](https://www.youtube.com/watch?v=1nJgupaUPEQ) (28 فبراير 2021)
- **ملاحظة المدفوع/المجاني:** يوتيوب مجاني وغني، ولديها أكاديمية مدفوعة منفصلة (`academy.ranakhalil.com`).

### 2. [AmrSec](https://www.youtube.com/@AmrSecOfficial) — `31/35` *(Web + API/Auth Deep-Dive)*
- **اللغة:** إنجليزي (الباحث المصري **عمرو السجاعي**؛ توجد **ترجمات عربية يدوية** على بعض الفيديوهات الطويلة مثل `Auth For Hackers` و`Hunting Websockets`).
- **قائمة API:** [API Hacking](https://www.youtube.com/playlist?list=PLgXqeJPHv0QVnT8yRAaUK-FL_egbByefG).
- **دروس ممثلة:**
  - [Resolved: The Antivirus Asked Me First](https://www.youtube.com/watch?v=YEFOAc43Tno) (25 ديسمبر 2026)
  - [Resolved: Perfect CORS, Zero Protection](https://www.youtube.com/watch?v=TnALrApXdkw) (25 نوفمبر 2026)
  - [Race Conditions Are Not Beginner Bugs](https://www.youtube.com/watch?v=ugBmwDFi33g) (10 نوفمبر 2026)
  - [Cache Poisoning | The Cache You Can't Purge](https://www.youtube.com/watch?v=WOeLT_KLnws) (15 سبتمبر 2026)
  - [Hunting Websockets](https://www.youtube.com/watch?v=UV4dO8uJjig) (15 يوليو 2026)
  - [Auth For Hackers](https://www.youtube.com/watch?v=csKveMxn8rA) (13 يونيو 2026 — `1:37:55`)
  - [GraphQL for Bug Bounty Hunters](https://www.youtube.com/watch?v=YMt-UVPE7UI) (24 نوفمبر 2025 — `44:40`)

### 3. [APIsec University](https://www.youtube.com/@apisecu) — `30/35` *(Dedicated API Security)*
- **الأكاديمية المجانية المنفصلة:** [apisecuniversity.com/courses](https://www.apisecuniversity.com/courses) (تشمل كورس `API Penetration Testing` بأكثر من 12 ساعة تدريب).
- **دروس ممثلة:**
  - [My First API Bug Bounty Bugs: GraphQL & Broken Access Control](https://www.youtube.com/watch?v=M3pyWVKIonw) (17 فبراير 2026)
  - [Live BOLA Hacking Demo](https://www.youtube.com/watch?v=gDXYV_Twu8U) (10 يونيو 2025)
  - [Hacking Mobile APIs](https://www.youtube.com/watch?v=X2xNzjbT7_M) (27 مايو 2025)
  - [The 7 deadly sins of API Security Testing with Dana Epp](https://www.youtube.com/watch?v=fSUP6HRMzh4) (28 مايو 2024)
- **ملاحظة:** رفعات أواخر 2026 (`APISEC|CON 2026`) تميل للندوات النقاشية و`GRC` و`AI agents` إلى جانب الأمن التطبيقي.

### 4. [PortSwigger](https://www.youtube.com/@PortSwiggerTV) — `28/35` & [Critical Thinking Podcast](https://www.youtube.com/@criticalthinkingpodcast) — `28/35`
- **PortSwigger:** [HTTP 1.1 Must Die! The Desync Endgame - James Kettle](https://www.youtube.com/watch?v=PUCyExOr3sE) · [HTTP Anomaly Rank](https://www.youtube.com/watch?v=z92GobdN40Y) · [GraphQL Introspection](https://www.youtube.com/watch?v=BZh9f-KzYFc). *(رفعات نوفمبر 2026 قصيرة لعروض `Burp AT`).*
- **Critical Thinking:** بث أسبوعي متواصل حتى ديسمبر 2026 (`Ep. 205`)، ومن حلقاته المهمة [Partial Auth & Hackbot GraphQL (Ep. 182)](https://www.youtube.com/watch?v=IESlRFjT0G8) و[Impossible XSS SOLVED (Ep. 183)](https://www.youtube.com/watch?v=s7AW4Nohhlc).

### 5. قنوات إنجليزية مساندة (`22–26/35`)
- **[The XSS Rat](https://www.youtube.com/@TheXSSRat)** (`26/35`): [Live OWASP API Top 10](https://www.youtube.com/watch?v=BGBuNP6utRs) · [Getters & Setters](https://www.youtube.com/watch?v=bJUQDCylPSA) · [SOAP vs REST](https://www.youtube.com/watch?v=uYlTmxVrjcI).
- **[Bug Bounty Reports Explained](https://www.youtube.com/@BugBountyReportsExplained)** (`26/35`): [GitHub API Token (\$25K)](https://www.youtube.com/watch?v=xbSCRbfMOr4) · [GraphQL API Case Study](https://www.youtube.com/watch?v=9tNUPpB1gto).
- **[YesWeHack](https://www.youtube.com/@yeswehack1337)** (`25/35`): [Cache Key Injection (DEF CON 2026)](https://www.youtube.com/watch?v=LWfzY6UEMU8).
- **[Intigriti](https://www.youtube.com/@intigriti)** (`25/35`): قوائم لابات [API Testing](https://www.youtube.com/playlist?list=PLmqenIp2RQcjZVDq-LawW6p6sQOabzeiD) و[GraphQL](https://www.youtube.com/playlist?list=PLmqenIp2RQcghd4gqULnzkZ7gdJqO7JHu) ([Exploiting an API Endpoint](https://www.youtube.com/watch?v=AxzpOVS23o8)). *(رفعات 2026 إعلانات فعاليات/منتجات قصيرة).*
- **[Lostsec](https://www.youtube.com/@lostsec_ftw)** (`25/35`): [SSRF Bypass via DNS Rebinding](https://www.youtube.com/watch?v=RVctt7ua2Cg) (26 ديسمبر 2026) · [XSS in Swagger UI](https://www.youtube.com/watch?v=FwaQ5z4EoDY).
- **[NahamSec](https://www.youtube.com/@NahamSec)** (`25/35`): [\$500K Finding SSRF Bugs](https://www.youtube.com/watch?v=VafuT3TivvA) (21 ديسمبر 2026) · [File Upload to Full DB](https://www.youtube.com/watch?v=jQL31Z7JYCE).
- **[InsiderPhD](https://www.youtube.com/@InsiderPhD)** (`25/35`): [Everything API Hacking](https://www.youtube.com/playlist?list=PLbyncTkpno5HqX1h2MnV6Qt4wvTb8Mpol) · [Finding Bugs Using APIs](https://www.youtube.com/watch?v=yCUQBc2rY9Y) · [New OWASP API Top 10](https://www.youtube.com/watch?v=sl1yqGhuVy4).
- **[LiveOverflow](https://www.youtube.com/@LiveOverflow)** (`25/35`): [Web Hacking Playlist (أرشيف)](https://www.youtube.com/playlist?list=PLhixgUqwRTjx2BmNF5-GddyqZcizwLLGP) · نشط جداً في 2026 لكنه يركز حالياً على `libheif` / أبحاث ثغرات عامة.
- **[Popo Hack](https://www.youtube.com/@popo_hack)** (`22/35`): حلول `PortSwigger` لـ [API Testing](https://www.youtube.com/watch?v=1eVnDnfAQuQ) و[GraphQL](https://www.youtube.com/watch?v=gX7olJ2sitM) (إنجليزي؛ متوقف منذ سبتمبر 2025).

---

## 5) قنوات مؤرشفة أو مرفوضة (أو خارج النطاق)

- **[Ebrahem Hegazy (Zigoo0)](https://www.youtube.com/@Zigoo0):** [كورس ويب عربي كلاسيكي (`48` فيديو)](https://www.youtube.com/playlist?list=PLv7cogHXoVhXvHPzIl1dWtBiYUAL8baHj) — أرشيف قديم (6–9 سنوات).
- **[Cyber Guy](https://www.youtube.com/@CyberGuy1):** كورس ويب قديم (2020–2021) — أرشيف.
- **[صحيح | S7ee7](https://www.youtube.com/@S7ee7):** قناة عامة (`10` فيديوهات فقط بلا قوائم تشغيل؛ آخرها يناير 2025 `Assembly`) — لا تُصنَّف كقناة متخصصة.
- **[SECstien](https://www.youtube.com/@secstien):** شركة تدريب تجارية عامة (`OSINT`, `Dark Web`) — مرفوضة.
- **[ARABSECLAB](https://www.youtube.com/@Arabseclab):** تركز على أجهزة شبكات (`FortiWeb`/`FortiGate`) — خارج النطاق.
- **[SYS TECH](https://www.youtube.com/@sys.tech.j):** محتوى أمن عام وأدوات (`Docker`, `Kali`, `OSINT`) — مرفوضة لهذا التخصص (`12/35`).
- **HackerEnv:** حساب يوتيوب المرتبط بالفيديو المفهرس (`-r5iDrLF4xU`) مغلق/محذوف (`terminated`).
- **[Hussein Nasser](https://www.youtube.com/@hnasr):** **خارج نطاق Bug Bounty** لكنه مرجع متميز كمتطلب مسبق لفهم الـ Backend و`HTTP/3` و`TLS` و`RFCs`.

---

## 6) المزيج الموصى به عملياً

### المسار الأول: **Web Application Security Bug Bounty**
1. **التأسيس بالعربية:** ابدأ بـ **[GenTiL Security](https://www.youtube.com/@gentil.security)** أو **[Mohamed Sayed](https://www.youtube.com/@MohamedSayed_flex0geek)** (+ ملفات GitHub)، واستعن بـ **[DR. Process](https://www.youtube.com/@DrProcess)** لحلول لابات `PortSwigger` و`WebSockets`.
2. **التطبيق الميداني والعربي النشط:** **[Rootforce Security](https://www.youtube.com/@rootforcesec)** (`nahamstore`) + **[Raccoon راكون](https://www.youtube.com/@Raccoon-55)** (`Live Hunting` & `Methodology`) + **[Cyber 3rb](https://www.youtube.com/@Cyber3rb)** (توجيه ومنهجية).
3. **إتقان المنهج والعمق العالمي (إنجليزي):** **[Rana Khalil](https://www.youtube.com/@ranakhalilhacks)** (اللابات والمفاهيم حتى `WebSockets`) ← **[AmrSec](https://www.youtube.com/@AmrSecOfficial)** (`Auth`, `Cache Poisoning`, `Race Conditions`, `DOM Clobbering`, `CORS`).
4. **المتابعة البحثية:** **[PortSwigger](https://www.youtube.com/@PortSwiggerTV)** (`James Kettle`) + **[Critical Thinking Podcast](https://www.youtube.com/@criticalthinkingpodcast)** أسبوعياً + **[Bug Bounty Reports Explained](https://www.youtube.com/@BugBountyReportsExplained)** لدراسة التقارير المنشورة.

### المسار الثاني: **API Security Bug Bounty**
1. **المقدمة العربية السريعة (تمهيد فقط):** **[Rootforce Security](https://www.youtube.com/@rootforcesec)** (`OWASP API Top 10` [Part 1](https://www.youtube.com/watch?v=7bcfLb-wmMA) و[Part 2](https://www.youtube.com/watch?v=o3m8tuwwJoQ)) + درس [APIs & JWT](https://www.youtube.com/watch?v=2oxotsPCcWg) عند **Mohamed Sayed**.
2. **التأسيس التخصصي (إنجليزي — لا بديل عربي حالياً):** منصة وقناة **[APIsec University](https://www.apisecuniversity.com/courses)** (`API Penetration Testing` المجاني) + قائمة **[InsiderPhD: Everything API Hacking](https://www.youtube.com/playlist?list=PLbyncTkpno5HqX1h2MnV6Qt4wvTb8Mpol)**.
3. **التطبيق المعملي المتخصص:** حلول **[Intigriti](https://www.youtube.com/playlist?list=PLmqenIp2RQcjZVDq-LawW6p6sQOabzeiD)** و**[Popo Hack](https://www.youtube.com/@popo_hack)** للابات `PortSwigger API Testing` و`GraphQL`.
4. **العمق المتقدم:** **[AmrSec](https://www.youtube.com/watch?v=YMt-UVPE7UI)** (`GraphQL` + `Auth For Hackers`) + **[The XSS Rat](https://www.youtube.com/@TheXSSRat)** (`Live OWASP API Top 10`) + تقارير **[Lostsec](https://www.youtube.com/watch?v=FwaQ5z4EoDY)** (`Swagger UI`).

---

## 7) المعامل والمصادر الرسمية المُتحقَّق منها

| المورد | التخصص | التكلفة / التشغيل | الوصف |
|---|---|---|---|
| [PortSwigger Web Security Academy](https://portswigger.net/web-security) | Web + API + GraphQL | مجاني (تفاعلي عبر المتصفح) | أفضل منصة معامل تفاعلية؛ تشمل مسار [API testing](https://portswigger.net/web-security/api-testing) ومسار [GraphQL](https://portswigger.net/web-security/graphql) و[ربطها بـ OWASP API Top 10](https://portswigger.net/web-security/api-testing/top-10-api-vulnerabilities). |
| [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/) | API | مجاني (مرجع معياري) | المرجع الأساسي لفئات ثغرات الـ API. |
| [OWASP WSTG](https://owasp.org/www-project-web-security-testing-guide/) | Web | مجاني (مرجع معياري) | دليل اختبار أمن تطبيقات الويب الشامل. |
| [APIsec University](https://www.apisecuniversity.com/courses) | API | مجاني (يتطلب حساباً) | دورات منظّمة تشمل `API Security Fundamentals` و`API Penetration Testing` (12+ ساعة). |
| [OWASP crAPI](https://github.com/OWASP/crAPI) | API | مجاني (`Docker` محلي) | تطبيق `microservices` واقعي يغطي مخاطر `OWASP API Top 10`. |
| [VAmPI](https://github.com/erev0s/VAmPI) | REST API | مجاني (`Docker` محلي) | API مبنية بـ `Flask` مع `OpenAPI/Swagger` ومفتاح تحويل بين الوضع المصاب والآمن. |
| [DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application) | GraphQL | مجاني (`Docker` / `Python`) | تطبيق مخصص لثغرات `GraphQL` (`Introspection`, `Batching`, `DoS`, `JWT`). |
| [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) | Web + REST API | مجاني (`Docker` / `Node.js`) | تطبيق حديث بواجهة `REST API` كثيفة وتحديات كود (`Find It / Fix It`). |

---

## 8) قيود البحث وملاحظات الدقة

- تمت مراجعة أحدث **10–12 فيديو** وقوائم التشغيل المرئية لكل قناة من القنوات الـ 28 عبر `yt-dlp` بتاريخ **30 ديسمبر 2026**؛ **ولم يُراجع كل فيديو في مكتبة كل قناة**.
- لا يُكتفى بالعناوين المحلية أو الترجمات المضافة عند التحقق من اللغة، خصوصاً مع تفعيل يوتيوب لميزة الدبلجة التلقائية (`Auto-dubbed`) وتعدد مفاتيح `-orig` على بعض الفيديوهات؛ تم الاعتماد على تقاطع `-orig`، الترجمات اليدوية، وعينات النصوص المباشرة.
- تم التفريق بوضوح بين **المحتوى المجاني على يوتيوب** وبين **الأكاديميات والدورات المدفوعة الخارجية** (`rootforceacademy.com`, `academy.ranakhalil.com`, `study.bugbountyexplained.com`, `hhub.io/AMRCAIDO`, `Exploit Club`, `CAPIE`).
