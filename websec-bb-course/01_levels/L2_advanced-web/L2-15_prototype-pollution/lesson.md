---
id: LSN-043
title: Prototype Pollution (Client-Side, Server-Side, Gadgets, and Safe Merging)
level: 2
module: MOD-04
prereqs: [LSN-007, LSN-018, LSN-042]
concepts: [prototype-pollution, javascript-prototypes, deep-merge, proto, constructor, gadgets, object-create-null]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0025, SRC-0031, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-043`: تلويث النموذج الأولي (`Prototype Pollution`)

بعد هذا الدرس ستستطيع تفسير كيف تعمل سلسلة الوراثة (`Prototype Chain`) في `JavaScript`، وتشخيص السبب الجذري لـ `Prototype Pollution` عند **دمج الكائنات أو نسخ المسارات العميقة (`Deep Merge`)**، وتمييز أثرها على `Client-Side` و`Server-Side` (مفهوم `Source` + **`Gadget`**)، وتطبيق الإصلاحات الحديثة (`Map`, `Object.create(null)`, قائمة بيضاء، وحظر مفاتيح `__proto__`/`constructor`/`prototype`).

## الهدف التعليمي

في `JavaScript` ترث جميع الكائنات العادية خصائصها من `Object.prototype`. إذا قبلت دالة دمج عميقة مفاتيح غير مفلترة قادمة من `URL` أو `JSON`، يمكن تعديل خاصية على `Object.prototype` بحيث **ترثها جميع الكائنات الأخرى في التطبيق**، ما يربك أي كود لاحق (`Gadget`) يعتمد على غياب تلك الخاصية!

## المتطلبات

- إتمام [LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md) و[LSN-018](../../L1_core-web-vulns/L1-06_xss/lesson.md) و[LSN-042](../L2-14_dom-clobbering/lesson.md).

## الشرح النظري

### 1. كيف تعمل `Prototype Chain`؟ (`PortSwigger`, `SRC-0063`)

عندما تقرأ خاصية غير موجودة مباشرة على كائن `obj.role`، يبحث محرك `JavaScript` تلقائيًا في النموذج الأولي الأب (`Object.prototype`). لذا تتطلب ثغرة `Prototype Pollution` دائمًا **عنصرين متلازمين**:
1. **`Source` / دالة دمج غير آمنة:** مثل `deepMerge(target, userObj)` أو محلل معاملات يكتب `obj[a][b] = val` دون تصفية المفاتيح المحجوزة (`__proto__`, `constructor`, `prototype`).
2. **`Gadget` (موضع استهلاك لاحق):** شيفرة أخرى في التطبيق أو إحدى المكتبات تقرأ خاصية اختيارية غير معرّفة (مثل `opts.transport_url` أو `user.isAdmin`) وتتصرف وفق قيمتها!

```mermaid
flowchart LR
    S["مدخل JSON أو Query غير مفلتر"] --> M["دالة Deep Merge / نسخ مسار غير آمنة"]
    M --> P["تعديل خاصية على Object.prototype"]
    P --> G["شيفرة لاحقة (Gadget) تقرأ خاصية لم تُعرّف على كائن عادي"]
    G --> I["تغيير سلوك خطير (XSS / تجاوز منطق / تعطل خدمة)"]
```

### 2. مقارنة **`Client-Side`** مقابل **`Server-Side` (`Node.js`)**

| البُعد | `Client-Side` (المتصفح) | `Server-Side` (`Node.js`) |
|---|---|---|
| أين تقع الكائنات المتأثرة؟ | ذاكرة تبويب المتصفح فقط | **ذاكرة عملية الخادم المشتركة بين كل المستخدمين!** |
| الأثر النموذجي عند توفر `Gadget` | `DOM XSS` أو تغيير سلوك الواجهة | تجاوز تفويض/تغيير إعدادات داخلية/أعطال (`DoS`) أو تصعيد أخطر |
| التحقق الآمن | مراقبة `Object.prototype` داخل `DevTools` على المختبر فقط | مراجعة الكود ومكتبات `npm` والاختبار بمختبرات معزولة فقط |

### 3. الدفاعات الخمسة الموثوقة

| الدفاع | كيف يزيل السبب الجذري؟ | مثال موجز |
|---|---|---|
| **1. استخدام `Map` أو `Object.create(null)`** | لا يملك نموذجًا أوليًا (`Prototype = null`) | `const dict = Object.create(null);` |
| **2. حظر المفاتيح الخطرة + `Object.hasOwn()`** | رفض `__proto__`, `constructor`, `prototype` عند أي تعيين ديناميكي | `const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);` |
| **3. قائمة بيضاء صريحة للحقول (`Schema / Allowlist`)** | الأفضل: لا تنسخ مفاتيح عشوائية أصلًا | استخدام `Zod`/`Ajv` لقبول الحقول المطلوبة فقط |
| **4. `Object.freeze(Object.prototype)`** | يمنع تعديل النموذج الأولي العالمي (مع الحذر من توافق المكتبات) | دفاع عمق إضافي |
| **5. تحديث المكتبات** | أغلب حالات التلوث تأتي من إصدارات قديمة من مكتبات الدمج (`merge`/`qs`/`lodash`) | `npm audit` ومراجعة التحديثات الأمنية |

```javascript
// نمط دمج آمن بقائمة مفاتيح مسموحة ومنع المفاتيح الخطرة
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function safeAssignKeys(target, source, allowedKeys) {
  for (const key of Object.keys(source)) {
    if (BLOCKED_KEYS.has(key) || !allowedKeys.has(key)) continue;
    if (Object.hasOwn(source, key)) {
      target[key] = source[key];
    }
  }
  return target;
}
```

## كيف تعمل الميزة طبيعيًا؟

يستقبل التطبيق كائن تفضيلات (`theme`, `lang`)، يمرّره على مخطط `Zod` يرفض أي مفتاح غير متوقع، وينسخ الحقلين صراحةً إلى كائن جديد `{ theme: data.theme, lang: data.lang }` دون أي دمج عميق عشوائي. كما يحرص فريق التطوير على التحقق من وجود المفاتيح الخاصة عبر `Object.hasOwn()` وتعيين القيم الافتراضية صراحةً بدل الاعتماد على قيم `undefined` في كائنات الإعدادات، وتحديث مكتبات `npm` دوريًا لتفادي أخطاء الدمج المعروفة.

## موضع الخلل وسببه

1. دوال `deepMerge` أو `setByPath` المكتوبة يدويًا دون تصفية `__proto__`/`constructor`/`prototype`.
2. استخدام إصدارات قديمة من مكتبات تحليل `Query String` أو دمج الكائنات.
3. الاعتماد على `for (const k in obj)` دون التحقق من `Object.hasOwn(obj, k)`.

## سيناريو واقعي (مفاهيمي)

تطبيق `Node.js` ينسخ إعدادات البحث عبر دالة دمج عميقة مخصصة، وفي مسار آخر يقرأ إعداد `isAdmin` من كائن `user` إن وُجد دون ضبط قيمة افتراضية صريحة. إذا تسربت خاصية عبر `Deep Merge` إلى `Object.prototype`، سيرثها الكائن `user` غير المكتمل (`Gadget`) فتنهار سياسة التحقق! **الدرس:** اجمع بين رفض الدمج غير الآمن وتعيين القيم الافتراضية صراحةً والتحقق عبر `Object.hasOwn()`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن `merge(`, `extend(`, `deepMerge`, `Object.assign`, وتعيين `target[k1][k2] = val`, وحقائب `package.json` القديمة.
- **في المختبرات (`LAB-014`):** تدرب داخل قسم `Prototype Pollution` في `PortSwigger Academy`؛ و**تجنب** تجربة تلوث `Server-Side` على خوادم إنتاج لأنها تغيّر حالة العملية المشتركة وقد تسقط الخدمة لكل المستخدمين!

## خطوات التطبيق العملية ومسارات الكشف (`LAB-014` — `PortSwigger`)

1. **مجسّات `Client-Side Prototype Pollution` القياسية في شريط العنوان (`URL`) و`DOM Invader`:**

```text
# 1) فحص التلوث عبر __proto__ أو constructor.prototype (جرّب الصيغ الثلاث):
https://LAB_HOST.web-security-academy.net/?__proto__[canary]=polluted
https://LAB_HOST.web-security-academy.net/?__proto__.canary=polluted
https://LAB_HOST.web-security-academy.net/?constructor[prototype][canary]=polluted

# 2) التحقق داخل Console المتصفح:
Object.prototype.canary   // إذا أعاد "polluted" فهناك Source مؤكد!

# 3) بعد اكتشاف Source، جرّب Gadget شهيرًا داخل المختبر مثل transport_url:
https://LAB_HOST.web-security-academy.net/?__proto__[transport_url]=data:,alert(1);
```

- **أسرع طريقة في الواقع:** افتح **`Burp Browser → DevTools → DOM Invader`** وفعّل **`Prototype Pollution`**. سيُحقن `canary` آليًا في `Query`/`Hash`/`JSON` ويُبرز أي **`Source`** ثم يتيح لك زر **`Scan for Gadgets`** لرصد `Gadget` جاهز (`transport_url`, `sequence`, `hitCallback`, `innerHTML`) وتوليد `PoC` فورًا داخل المختبر!

2. **مجسّات `Server-Side Prototype Pollution` غير المدمرة (داخل `LAB-014` فقط!):**

```http
# 1) اختبار تباين المسافات في استجابة JSON (json spaces reflection — Express.js):
POST /my-account/change-address HTTP/1.1
Host: LAB_HOST.web-security-academy.net
Content-Type: application/json

{"address_line_1":"test","__proto__":{"json spaces":10}}

# 2) اختبار تعديل رمز الحالة عند إثارة خطأ JSON مقصود (status reflection):
{"address_line_1":"test","__proto__":{"status":510}}

# 3) اختبار تجاوز CORS أو UTF-7/Charset أو exposeHeaders على استجابة لاحقة:
{"__proto__":{"exposedHeaders":["X-Probe-Test"]}}
```

*(قارن الاستجابة الخام قبل وبعد الحقن: إذا ظهرت 10 مسافات إضافية في تنسيق الـ `JSON` أو تغيّر `HTTP 400` إلى `510`، فأنت أثبتَّ تلوث `Object.prototype` على الخادم **دون إسقاط الخدمة أو تنفيذ `RCE`**! ثم توقف في البرامج الحية أو التزم بحدود `ROE`.)*

3. **تقارير `HackerOne` حقيقية لدراسة الأثر:** [HackerOne #986386](https://hackerone.com/reports/986386) (`Prototype Pollution` → أثر فعلي قابل للتحقق) · [Swiftype #998398](https://hackerone.com/reports/998398) (ربط `Source` بـ `Gadget` عملي).
4. **مزلقة `Triage`:** لا تحاول استخدام `shell`/`NODE_OPTIONS` (`RCE`) على برنامج إنتاج حي؛ فمجرّد كشف `status` أو `json spaces` أو `Content-Type` في `Node.js` (بإثبات قابل لإعادة الإنتاج دون التأثير على المستخدمين الآخرين) يكون آمنًا، وإذا أُتيح `Client-Side` فابحث دائمًا عن `Gadget` يعطي `XSS` أو تجاوزًا لا تكتفِ بتعديل `Object.prototype.foo`.
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) وفخاخ التجاوز:**
   - **تجاوز فلتر `__proto__` البسيط:** إذا حُذف النص `__proto__` **مرة واحدة** غير متكرر، اختبر `constructor[prototype][canary]=polluted` أو `__pro__proto__to__` (في حالات `replace` الساذج!).
   - **الـ `Gadgets` الجاهزة في مكتبات شهيرة:** في `Client-Side` لا تعتمد على `transport_url` فقط؛ راقب وجود `Google Tag Manager`, `Adobe DTM`, `jQuery`, `Lodash`, أو `DOMPurify` إصدار قديم، فكلها تحتوي `Gadgets` معروفة وموثّقة في **`DOM Invader`** ومستودع `client-side-prototype-pollution-gadgets`.
   - **في `Server-Side`:** افحص دائمًا نقاط **`PATCH`/`PUT` تحديث الملف الشخصي** و**`Express` query parsers** (`qs`), وانتبه إلى التنظيف: لا تترك خاصية تلوث `status` مفعّلة في خادم مشترك بعد إثبات الفحص إن لم تستعمل مسارًا معزولًا أو مختبرًا!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-014` (`PortSwigger Academy — Prototype Pollution`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-15.md](../../../04_solutions/SOL-L2-15.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر العلاقة بين `Source` و`Gadget`، وتميز `Client-Side` عن `Server-Side` ومخاطره التشغيلية، وتكتب دمجًا آمنًا يمنع `__proto__` و`constructor` و`prototype`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| تجربة `Server-Side Prototype Pollution` بعشوائية على خادم إنتاج | قد تعدّل `Object.prototype` المشترك وتسبب `DoS` لجميع المستخدمين! |
| حظر `__proto__` فقط ونسيان `constructor` و`prototype` | يمكن الوصول للنموذج الأولي عبر أكثر من مفتاح؛ استخدم `Allowlist` و`Map`/`create(null)` |
| اعتبار وجود `Prototype Pollution` وحده بلا `Gadget` ثغرة حرجة دائمًا | حدد الأثر الفعلي الواقعي (هل يوجد `Gadget` يؤثر على السرية/السلامة/التوفر؟) |

## مصادر مرجعية محققة

- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials) (قسم `Prototype pollution`).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبر **`DOM XSS via client-side prototype pollution`** ومختبر **`Privilege escalation via server-side prototype pollution`** أو **`Detecting server-side prototype pollution without polluted property reflection`** في [LAB-014](../../../02_labs/remote/LAB-014/brief.md) (`Solved`) مع حفظ طلب `JSON`/`URL` الخام، (2) استخدام `DOM Invader` لرصد `Source + Gadget`، (3) كتابة تقرير موجز يفرق بين تلوث بلا `Gadget` وتلوث بأثر *(كتابة `safeAssignKeys` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
