---
id: LSN-035
title: Web Cache Deception (Path Mapping, Delimiters, Normalization, and Raw PoC)
level: 2
module: MOD-04
prereqs: [LSN-002, LSN-034]
concepts: [web-cache-deception, path-mapping, delimiter-discrepancy, path-normalization, exact-match-rules]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0001, SRC-0025, SRC-0063, SRC-0074]
status: complete
verified: 2026-12-31
---

# `LSN-035`: خداع التخزين المؤقت (`Web Cache Deception`)

بعد هذا الدرس ستستطيع **اختبار وإثبات `Web Cache Deception`** عبر استغلال تباين تحليل المسار والفواصل (**`/nonexistent.css`**, **`;`**, **`%2f`**, **`%2e%2e`**) بين **`CDN/Cache`** و**`Origin`**، والتقاط زوج `HTTP` خام يُثبت قراءة بيانات **حسابك التجريبي** من طلب ثانٍ **خالٍ من أي `Cookie`**.

## الهدف التعليمي

تختلف `Cache Deception` عن `Cache Poisoning`: هنا لا تحقن `XSS`، بل **تخدع قاعدة `CDN` لتظن أن صفحة الحساب الخاصة ملف ثابت** (مثل `.css` أو `/static/`). تُحوّل الثغرة إلى `Account Takeover` فورًا إذا احتوت الصفحة المسربة **رمز `CSRF` أو `API Key` أو رمز جلسة** (كما حدث في [Shopify #1271944](https://hackerone.com/reports/1271944) و[Expedia #1698316](https://hackerone.com/reports/1698316)).

---

## 1) زوج `HTTP` خام يثبت `Web Cache Deception` (على حسابك التجريبي فقط!)

### الطلب 1 — جلسة الضحية التجريبية (بحسابك `User A` مرفقًا `Cookie`)
```http
GET /my-account/check9421.css HTTP/1.1
Host: YOUR-LAB-ID.web-security-academy.net
Cookie: session=<USER_A_SESSION_REDACTED>
```
**الاستجابة 1:**
```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=30
X-Cache: miss

... <h1>Your Account</h1> <p>Your API Key is: <API_KEY_REDACTED></p> ...
```

### الطلب 2 — بدون أي `Cookie` أو مصادقة! (من `Repeater` نظيف أو متصفح خفي)
```http
GET /my-account/check9421.css HTTP/1.1
Host: YOUR-LAB-ID.web-security-academy.net
```
**الاستجابة 2:**
```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=30
Age: 4
X-Cache: hit

... <h1>Your Account</h1> <p>Your API Key is: <API_KEY_REDACTED></p> ...
```

```mermaid
sequenceDiagram
    participant U as حسابك التجريبي (بـ Cookie)
    participant C as CDN (يخزّن امتداد .css / بادئة /static)
    participant O as Origin (يتجاهل اللاحقة ويعرض /my-account)
    U->>C: GET /my-account/check9421.css (مع Cookie)
    C->>O: X-Cache: miss
    O-->>C: 200 OK (بيانات الحساب الخاصة!)
    Note over C: تُحفَظ في الكاش المشترك
    participant X as طلب نظيف (بلا Cookie!)
    X->>C: GET /my-account/check9421.css
    C-->>X: X-Cache: hit (نفس بيانات الحساب!)
```

---

## 2) أنماط الفحص المتدرّجة الأربعة (`LAB-011` + `Intruder` بقائمة فواصل!)

عندما يعيد `/my-account/test.css` خطأ `404`، لا تتوقف فورًا! جرّب أنماط تباين الفواصل والتطبيع التالية (اختر **مسارًا عشوائيًا جديدًا** في كل اختبار كي لا تتأثر بكاش سابق):

| النمط | أمثلة مسارات للاختبار اليدوي | متى تنجح؟ |
|---|---|---|
| **1. `Path Mapping`** | `/my-account/x123.css` · `/api/profile/a.js` | إطار `Backend` يطابق البادئة ويتجاهل اللاحقة الوهمية |
| **2. الفواصل (`Delimiters`)** | `/my-account;a.js` · `/my-account%3ba.css` · `/my-account%23a.css` · `/my-account%2fa.ico` | يرى `Origin` فاصلًا (`;`, `#`, `?` مرمّز) فينهي المسار عنده، بينما يقرأ الـ `Cache` الامتداد النهائي `.css`! |
| **3. تطبيع `Origin` (`Normalization`)** | `/static/..%2fmy-account` · `/resources/..%2f..%2fmy-account` | يرى الـ `Cache` بادئة `/static/` فيخزّنها، بينما يحلّ `Origin` تسلسل `%2f..%2f` ويعيد `/my-account`! |
| **4. قواعد `Exact-Match`** | `/my-account%2f..%2frobots.txt` · `/my-account;..%2ffavicon.ico` | قاعدة `CDN` تخزّن ملفات محددة مثل `robots.txt` أو `favicon.ico` حرفيًا بينما يعيد `Origin` `/my-account` |

**نصيحة `Burp Intruder`:** استخدم **`Sniper`** مع قائمة صغيرة من الفواصل والترميزات (`;`, `%3b`, `%23`, `%3f`, `%2f`, `%2e%2e%2f`, `.css`, `.js`, `.ico`, `.png`) على مسار ملفك الشخصي لملاحظة أي فرق بين `Origin` و`Cache` في **`Status`** و**`Content-Length`** و**`X-Cache`**!

---

## 3) كيف تميّز `Cache Deception` الحقيقية من الإنذار الكاذب؟ (قائمة الصيّاد)

كثير من التقارير المبتدئة تُغلق **`N/A`** بسبب الخلط بين كاش المتصفح المحلي والكاش المشترك (`CDN`) أو تخزين صفحة تسجيل دخول عامة! قبل كتابة التقرير، نفّذ هذا الفحص الرباعي حرفيًا:

1. **التأكّد من وجود بيانات خاصة فعلًا في الاستجابة المخزّنة:** لا يكفي رؤية `X-Cache: hit` على صفحة عامة أو `404`؛ يجب أن يحتوي الجسم المستعاد **بلا `Cookie`** على حقل فريد من **حسابك التجريبي** (مثل بريدك الاصطناعي أو `API Key` تجريبي أو `CSRF Token`).
2. **استخدام سلسلة عشوائية غير متكررة لكل تجربة:** مثل `/my-account/chk8291ab.css` — لأن تجربة نفس الاسم قد تعيد استجابة مخزّنة من محاولة سابقة أو من باحث آخر!
3. **التحقّق من فواصل كل إطار برمجي (`Framework Delimiter Matrix`):**
   - **`Spring / Java`:** يقبل `;` كـ matrix parameter (`/profile;x.css`) بينما قد لا يفعل الـ `CDN`.
   - **`Ruby on Rails / Flask / Express`:** قد يتجاهل الامتداد في مسارات ذات معرّفات اختيارية أو يقرأ `%2f` / `%2e%2e%2f` بعد التطبيع.
   - **`Nginx` أمام `Origin` مختلف التطبيع:** يفسّر `Proxy` المسار `/static/..%2fprofile` كبادئة ثابتة `/static/` إن لم يُطَبِّع `%2f` قبل مطابقة `location`، بينما يفكّه الخادم الخلفي ويعيد بيانات `/profile`!
4. **اختبار **نوعَي `Cache` حديثَين** لا يُلاحظهما المبتدئ:**
   - **قواعد امتداد لا تتحقق من `Content-Type`:** يعود `Content-Type: application/json` أو `text/html` مع رابط ينتهي بـ `.css` أو `.ico` ومع ذلك يُخزَّن!
   - **كاش طبقات `Next.js / Edge / Vercel`:** جرّب إضافة امتداد أو معرّف وهمي على مسارات `RSC` أو `API` الخاصة وتفقّد `x-nextjs-cache` و`CF-Cache-Status`.

### مثال عملي لاكتشاف الفاصل الذي يفهمه الـ `Origin` باستخدام `Burp Intruder`
1. ضع موضع `Sniper` بعد `/my-account`: `GET /my-account§;§test99.css HTTP/1.1`.
2. جرّب قائمة صغيرة من `15–20` رمزًا: `;`, `%3b`, `#`, `%23`, `?`, `%3f`, `/`, `%2f`, `\`, `%5c`, `!`, `$`, `%00`, `.`, `%2e`.
3. أي رمز يعيد **`200 OK` بمحتوى `/my-account`** بدل `404` هو فاصل يعترف به `Origin`! الآن أزل الـ `Cookie` في تبويب `Repeater` ثانٍ وأعد الإرسال: إن عاد `X-Cache: hit` ببياناتك الخاصة، فالثغرة **مؤكدة 100%**.

### تقارير `HackerOne` حقيقية للتشريح
- **[Shopify #1271944](https://hackerone.com/reports/1271944)** — تسريب بيانات شخصية ورموز `CSRF` (تحقّق دائمًا من وجود `CSRF token` داخل الصفحة المخزّنة لأنه يرفع التأثير من `Medium` إلى `High`).
- **[Algolia #1530066](https://hackerone.com/reports/1530066)** — تسريب بيانات مستخدم عبر `Web Cache Deception`.
- **[Expedia #1698316](https://hackerone.com/reports/1698316)** — تصعيد `Cache Deception` إلى `Account Takeover` كامل بسبب احتواء الاستجابة على رمز وصول حساس.

### أخطاء `Triage` الشائعة وضوابط السلامة
- **إرسال رابط `/profile/x.css` لمستخدم حقيقي:** **ممنوع!** يقتصر الإثبات على **حسابك التجريبي فقط** + طلب ثانٍ خالٍ من `Cookie` في `Repeater`.
- **تجاهل `Cache-Control: private`:** لا تظن أن وجود `private` أو `no-store` يمنع الثغرة؛ كثير من `CDNs` تُضبط لتجاوز ترويسات `Origin` (`proxy_ignore_headers Cache-Control`). افحص فعليًا عبر **`X-Cache: hit`**!
- **تفسير الأثر بأمانة:** إذا لم تحتوي الصفحة سوى الاسم العلني فقط، فالأثر منخفض؛ أما إذا حوت `PII` أو `API Key` أو `CSRF Token` أو `Session Token` فاذكر ذلك صراحةً في قسم `Impact` مع تنقيح القيمة (`<REDACTED>`).

---

## 4) خطوات التطبيق العملية (`LAB-011` — `PortSwigger`)
1. حلّ مختبر **`Exploiting path mapping for web cache deception`** (`Solved`).
2. حلّ مختبر **`Exploiting cache server normalization for web cache deception`** (`Solved`).
3. حلّ مختبر **`Exploiting exact-match cache rules for web cache deception`** (`Solved`).
4. التقط زوج الطلب/الاستجابة الخام (مع `Cookie` ثم **بلا `Cookie`**) وأثبت `X-Cache: miss → hit` على حسابك التجريبي فقط.
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) لصيد `Cache Deception` على أهداف `2026`:**
   - استهدف صفحات **ترجع `PII` أو `API Key` أو `CSRF Token` أو `OAuth Code`** (مثل `/profile`, `/settings`, `/account`, `/billing`, `/api/me`, `/my-tokens`).
   - ابدأ باللاحقات الكلاسيكية (`.css`, `.js`, `.ico`, `.png`, `/robots.txt`) مع معرّف عشوائي جديد كل مرة (`/chk9a2.css`)، ثم جرّب فواصل `Origin` (`;`, `%3b`, `%23`, `%3f`, `%2f..%2f`).
   - راقب **تغيّرين حاسمين** في الاستجابة الثانية (بدون `Cookie` من متصفح متخفٍّ أو `Repeater` نظيف!): (أ) تطابق `Content-Length` أو ظهور بريدك الاصطناعي حرفيًا، (ب) ظهور `X-Cache: HIT` أو `CF-Cache-Status: HIT` مع زيادة **`Age`**.
   - **تذكّر `Reverse Proxy Normalization`:** إن كان `/api/me/x.css` يرجع `404`، جرّب `/static/..%2fapi%2fme` أو `/%2e%2e/api/me` لاكتشاف قاعدة البادئة (`Prefix Cache Rule`)!
   - **حذر أخلاقي:** لا تشارك رابطًا مُخزَّنًا يحتوي بياناتك الحقيقية في أي محادثة عامة، ونقّح أي رمز في تقريرك قبل الإرسال!
   - **ترابط مع `Chaining` و`Stack 2026`:** اربط `Cache Deception` بقائمة `Delimiter` لخوادم `Cloudflare`/`Fastly`/`Varnish` أمام `Next.js` و`API Gateways`. إذا اكتشفت وجود `CSRF Token` أو `API Key` أو `OAuth Code` داخل الصفحة المخزّنة، يمكنك تصعيد الأثر من `Medium` (`Info Disclosure`) إلى **`High/Critical` (`Account Takeover`)** — وتذكّر دائمًا توثيق `PoC` على حسابك التجريبي الثاني فقط دون أي رابط مُرسَل لمستخدم حقيقي!

## التمارين
انتقل إلى [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-07.md](../../../04_solutions/SOL-L2-07.md).

## بونص الإصلاح (اختياري)
ضبط `Cache-Control: no-store, private` وإجبار الـ `CDN` على احترامها + توحيد تطبيع المسار وإرجاع `404` لللاحقات الوهمية.

## شرط الإتقان القابل للقياس (`Hunting-First`)
تُعد متقنًا عند: **(1)** حل مختبرين على الأقل من مختبرات `Web Cache Deception` الثلاثة (`Solved`)، **(2)** إثبات قراءة استجابة حسابك التجريبي **بلا `Cookie`** مع `X-Cache: hit`، و**(3)** تحقيق `>= 4/5` في [self-check.md](self-check.md).
