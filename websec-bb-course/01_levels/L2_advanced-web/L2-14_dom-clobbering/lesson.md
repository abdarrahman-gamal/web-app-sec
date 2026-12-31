---
id: LSN-042
title: DOM Clobbering (HTML Injection Overshadowing JS Globals and Defenses)
level: 2
module: MOD-04
prereqs: [LSN-003, LSN-007, LSN-018]
concepts: [dom-clobbering, named-access, html-sanitization, id-name-collision, shadow-dom]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0025, SRC-0031, SRC-0032, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-042`: إرباك متغيرات الـ `DOM` (`DOM Clobbering`)

بعد هذا الدرس ستستطيع تفسير كيف يمكن لعناصر **`HTML` خام غير تنفيذية** (لا تحتوي `<script>` أصلًا!) أن تُطغى على متغيرات عالمية أو خصائص `window`/`document` عبر سمات **`id`** و**`name`**، وتحديد الشيفرة المعرّضة لهذا النمط، وتطبيق دفاعات **`OWASP DOM Clobbering Prevention`** (`SRC-0032`).

## الهدف التعليمي

يفترض كثيرون أن منع `<script>` وسمات الأحداث (`on*`) يجعل إدراج `HTML` آمنًا كليًا. لكن المتصفح يملك سلوكًا تاريخيًا اسمه **`Named Access on Window`**: أي عنصر يحمل `id="config"` يصبح قابلًا للوصول كمتغير عالمي `window.config`! وهذا ما قد يربك تطبيق `JavaScript` يعتمد على قيم احتياطية مثل `window.config || {}`.

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md) و[LSN-018](../../L1_core-web-vulns/L1-06_xss/lesson.md).

## الشرح النظري

### 1. كيف يحدث `DOM Clobbering`؟ (`OWASP`, `SRC-0032`)

عندما يعرض تطبيق محتوى `HTML` منقًى جزئيًا (يسمح بوسوم تنسيق مثل `<a>` أو `<form>` مع إبقاء سمات `id`/`name`)، ثم يحتوي كود `JavaScript` على نمط يعتمد على **متغير عالمي غير معرّف مسبقًا أو على خاصية `document`**:
```javascript
// نمط هش: إذا لم يُعرّف globalConfig مسبقًا، سيعيد المتصفح عنصر HTML يحمل id="globalConfig"!
const cfg = window.globalConfig || { apiUrl: "/api" };
```
بوجود عنصر `HTML` يحمل ذلك `id` أو `name`، يتحول `cfg` من كائن إعدادات إلى عنصر `DOM`، مما قد يغيّر سلوك التطبيق أو يعطل ضابطًا أمنيًا أو يوجه عملية تحميل مورد (`script.src` مثلًا) لقيمة يتحكم بها مدخل `HTML`!

```mermaid
flowchart LR
    H["HTML من المستخدم يسمح بـ id / name"] --> W["آلية المتصفح: Named Access on window/document"]
    W --> JS["شيفرة JS تقرأ window.obj أو document.obj غير المعرّف"]
    JS --> R["إرباك المنطق / تغيير مرجع URL / تعطيل منقّي HTML!"]
```

### 2. مقارنة دفاعات `DOM Clobbering` (`SRC-0032`)

| الدفاع | كيف يمنع المشكلة؟ | ملاحظة تطبيقية |
|---|---|---|
| **1. ضبط المنقّي (`DOMPurify`) لمنع `id`/`name` أو بادئتها** | يزيل سمات `id`/`name` من `HTML` غير الموثوق أو يضيف بادئة مثل `user-content-` (`SANITIZE_NAMED_PROPS`) | ضروري جدًا عند قبول `HTML` منسّق |
| **2. تهيئة المتغيرات المحلية صراحةً (`const`/`let`) وعدم الاعتماد على `window.*`** | يمنع سقوط الكود إلى `DOM Named Access` عند غياب التهيئة | أسلوب برمجي سليم يحسّن الوضوح والأمان |
| **3. التحقق من النوع (`Type Check`) قبل الاستخدام** | مثل `if (cfg && !(cfg instanceof HTMLElement))` | يمنع قبول عنصر `DOM` بدل كائن إعدادات عادي |
| **4. تجنّب `DOM` كمصدر تهيئة + `Object.freeze`** | يجعل كائن الإعدادات غير قابل للاستبدال أو التغيير | يحصّن الكائنات الحرجة بالواجهة |
| **5. `CSP` صارمة** | تحدّ الأثر حتى لو جرى التلاعب بمسار تحميل سكربت | طبقة دفاع ثانية (`Defense in Depth`) |

### 3. علاقة `DOM Clobbering` بالمكتبات والـ `Sanitizers`

تظهر أخطر حالات `DOM Clobbering` أحيانًا عند **إرباك منطق منقّي `HTML` نفسه** (عبر إدراج عناصر `<form>` تحتوي حقولًا تحمل أسماء خصائص `DOM` مثل `nodeName` أو `parentNode`) مما يشوش شجرة الفحص. لهذا السبب تشدد التوصيات على **إبقاء `DOMPurify` محدّثة** وتفعيل إعداد `SANITIZE_NAMED_PROPS: true`.

### 3.1 خطوات مراجعة سريعة لشيفرة `JavaScript` ضد `DOM Clobbering`

1. ابحث عن كل مرجع غير معرّف محليًا على الكائنات العالمية (`window.x`, `document.y`).
2. راجع إن كان بإمكان أي عنصر `HTML` غير موثوق أن يحمل `id` أو `name` مطابقًا للاسم نفسه في نفس الصفحة.
3. تحقق من وجود فحص نوع صريح يرفض كائنات `Node`/`HTMLElement`/`HTMLCollection` قبل قراءة أي خصائص إعدادات منها.

## كيف تعمل الميزة طبيعيًا؟

يستخدم محرر المقالات `DOMPurify` مع خيار إزالة أو إضافة بادئة لـ `id`/`name`، ويخزن التطبيق إعداداته في وحدات `ES Modules` محلية باستخدام `const` دون قراءة `window.globalConfig` أو `document.someProp`.

## موضع الخلل وسببه

1. الإبقاء على سمات `id` و`name` بحرية داخل مخرجات `HTML` منسّق يكتبه المستخدم.
2. قراءة متغيرات عالمية أو خصائص `document` غير مهيّأة مسبقًا (`window.x || default`).
3. عدم التحقق من أن المتغير ليس `Element` أو `HTMLCollection` قبل التعامل معه.

## سيناريو واقعي (مفاهيمي)

سمح تطبيق ويكي بوسوم `HTML` منسّقة للمقالات ومرت عبر منقّي أزال `<script>` و`on*` لكنه أبقى `id` لتمكين روابط العناوين الداخلية! في الصفحة نفسها، اعتمدت مكتبة مساعدة على `window.config` لتحميل حزمة مساعدة ديناميكيًا إذا لم تُعرّف. النتيجة: قد يربك إدراج `HTML` قيمة `window.config` فيحوّلها لوجهة غير مقصودة. الإصلاح: إضافة بادئة تلقائية `heading-` لكل `id` يكتبه المستخدم، وتهيئة `config` داخل `Module` خاص لا على `window`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن قراءات مثل `window.<name> ||` و`document.<name>`، وتحقق مما إذا كان هناك أي `HTML` منقّى يسمح بسمات `id` أو `name` في نفس الصفحة.
- راجع إعدادات `DOMPurify` للتأكد من تفعيل `SANITIZE_NAMED_PROPS` (أو إزالة `id`/`name` غير الضرورية).

## خطوات التطبيق العملية والحمولات القياسية (`LAB-014` — `PortSwigger`)

1. **أنماط `DOM Clobbering` العملية لاختبارها داخل المختبر (`Exploiting DOM clobbering to enable XSS`):**

```html
<!-- 1) طغيان خاصية متداخلة (defaultAvatar.avatar) باستخدام وسمَي <a> متطابقَين في id (HTMLCollection) + name! -->
<a id="defaultAvatar"></a>
<a id="defaultAvatar" name="avatar" href="cid:&quot;onerror=alert(1)//"></a>

<!-- النتيجة في المتصفح: -->
<!-- window.defaultAvatar -> HTMLCollection(2) -->
<!-- window.defaultAvatar.avatar -> عنصر <a> الثاني -->
<!-- عند استدعاء .avatar كـ string -> تُفعَّل دالة toString() فترجع قيمة href كاملة! -->
```

لاحظ الحيلة المعمارية: `cid:` بروتوكول مسموح في كثير من فلاتر `DOMPurify` القديمة لأنه لا يُشبه `javascript:`، لكن المتصفح لا يرمّز علامة `"` في `href` عند التحويل النصي باستخدام `toString()` (بينما `https:` أو `http:` قد يرمّزها `URL parser` فيُفسد الحيلة!).

2. **تجاوز فلتر السمات في مختبر `Clobbering DOM attributes to bypass HTML filters`:**

```html
<!-- استبدال خاصية form.attributes لإرباك حلقة حذف السمات في منقّي HTML بدائي: -->
<form id="x" tabindex="0" onfocus="print()"><input id="attributes"></form>
```

لأن `for (let i = 0; i < node.attributes.length; i++)` تقرأ `<input id="attributes">` بدل `NamedNodeMap`، فتنهار الحلقة (`attributes.length` = `undefined`) وتنجو سمة `onfocus` من الحذف!

3. **سير عمل الاكتشاف باستخدام `DOM Invader` في متصفح `Burp`:**
   - افتح **`Burp Browser → DevTools → DOM Invader`** وفعّل خيار **DOM Clobbering** أو **`Canary`** + تتبع `Sources/Sinks`.
   - ابحث في ملفات `JS` (`Sources` أو `Search` بالـ `DevTools`) عن الأنماط: `window.something ||`، `document.getElementById(...)` غير المسبوق بتحقق النوع، و`config.url` / `attributes.length` / `src = ...`.
   - اختبر إذا كان محرر المقالات أو التعليقات يُبقي سمات `id` أو `name` في الـ `HTML` الناتج دون بادئة (`user-content-`).
4. **تقرير `HackerOne` حقيقي لدراسة النمط:** [Slack #1077136](https://hackerone.com/reports/1077136) (استغلال `DOM Clobbering` في سلسلة حقيقية لإثبات أثر `XSS`/تعديل سلوك!). راجع كيف يربط الصيّاد عنصر `HTML` غير التنفيذي بـ `Sink` حقيقي في كود الصفحة دون الاكتفاء بالقول «أستطيع إدراج `id="foo"`».
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) في التطبيقات الحديثة:**
   - **أين ينجح `DOM Clobbering` فعلًا في `2026`؟** في محررات `Markdown` أو `Rich Text` أو `Email/Ticket Viewers` التي تمنع `<script>` و`on*` لكنها تبقي `id`/`name`، مع وجود **حزمة `Webpack/Vite` تُحمّل `chunks` ديناميكيًا** (`document.currentScript` أو `window.webpackJsonp`) أو مكتبات تحليلات/إعدادات تعتمد `window.cfg`.
   - **قاعدة `iframe` للوصول لعمق ثلاثي:** إذا احتجت طغيان خاصية من 3 مستويات (`a.b.c`)، استعمل `<iframe name="a" srcdoc="<a id=b><a id=b name=c href=cid:...>" ></iframe>` مع تأخير زمني طفيف حتى يُحمّل `srcdoc`.
   - **تجنّب الفحص السلبي الفارغ:** ابحث أولًا عن `Gadget` حقيقي في ملفات `JS` (`window.<name>`, `document.<name>`) ثم اختبر إمكانية إدراج `id` مطابق؛ هذا يختصر ساعات من المحاولة العمياء!

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-014` (تمارين `DOM` على `PortSwigger Academy`, `SRC-0063`، وتطبيق المتصفح المحلي الآمن). مجاني ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-14.md](../../../04_solutions/SOL-L2-14.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر لماذا يكون `HTML` الخالي من `<script>` قادرًا على التأثير في `JavaScript`، وتطبق `SANITIZE_NAMED_PROPS` والتهيئة المحلية الصريحة.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن منع `<script>` و`on*` يلغي جميع مخاطر حقن `HTML` | يبقى `DOM Clobbering` (و`Dangling Markup`) ممكنًا إن تُركت `id`/`name` |
| الإبلاغ عن إمكانية وضع `id="x"` وحدها كثغرة دون إثبات `Sink`/متغير متأثر | يجب تحديد متغير `JS` حقيقي يتأثر ويثبت أثرًا أمنيًا واقعيًا |

## مصادر مرجعية محققة

- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).
- `SRC-0032`: [OWASP DOM Clobbering Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_Clobbering_Prevention_Cheat_Sheet.html).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبري **`Exploiting DOM clobbering to enable XSS`** و**`Clobbering DOM attributes to bypass HTML filters`** في [LAB-014](../../../02_labs/remote/LAB-014/brief.md) (`Solved`) وحفظ الـ `HTML` الخام والـ `Sink` المتأثر، (2) تفسير خدعة `HTMLCollection + cid: + toString()` ولماذا تغلب `href="cid:"` على `https:`، (3) كتابة تقرير موجز يتجنب مصيدة «أدرجت `id` بلا `Sink`» *(ضوابط `SRC-0032` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
