---
id: LSN-003
title: Browser Internals, DOM, Same-Origin Policy (SOP), and Web Storage
level: 0
module: MOD-00
prereqs: [LSN-001, LSN-002]
concepts: [browser, dom, sop, origin, web-storage, rendering, cross-origin]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0018, SRC-0021, SRC-0022]
status: complete
verified: 2026-12-30
---

# `LSN-003`: المتصفح والـ `DOM` وسياسة `Same-Origin Policy` والتخزين

بعد هذا الدرس ستستطيع شرح كيفية تحويل المتصفح لنص `HTML` إلى شجرة `DOM`، وتحديد ما إذا كان رابطان ينتميان إلى نفس الـ `Origin` أم لا، وتمييز ما تمنعه سياسة `Same-Origin Policy (SOP)` وما لا تمنعه، ومقارنة مخاطر `localStorage` و`sessionStorage` و`Cookies`.

## الهدف التعليمي

المتصفح ليس مجرد برنامج لعرض الصفحات؛ إنه **بيئة تنفيذ (`Runtime`) أمنية** تشغّل أكوادًا غير موثوقة من آلاف المواقع في نفس اللحظة. فهم حدود العزل داخل المتصفح—وخاصة `DOM` و`SOP`—هو الشرط المسبق الأساسي لفهم `XSS` و`CSRF` و`CORS` و`Clickjacking` و`postMessage` و`DOM Clobbering`.

## المتطلبات

- إتمام [LSN-001](../L0-01_http-https/lesson.md) و[LSN-002](../L0-02_web-architecture/lesson.md).
- مراجعة مصطلحات `DOM` و`Origin` و`Same-Origin Policy` في [GLOSSARY.md](../../../GLOSSARY.md).

## الشرح النظري

### 1. كيف يبني المتصفح الصفحة وشجرة `DOM`؟

عندما يستقبل المتصفح استجابة `HTML`، تمر بثلاث مراحل مفاهيمية:
1. **التحليل (`Parsing`):** يقرأ المتصفح النص ويحوّل الوسوم (`<html>`, `<body>`, `<div>`, `<input>`) إلى عقد مترابطة تشكل شجرة **`DOM` (`Document Object Model`)**.
2. **معالجة الأنماط والسكربتات (`CSSOM` و`JavaScript`):** قد يعدّل كود `JavaScript` هذه الشجرة حيًّا بعد تحميل الصفحة (مثل إضافة عناصر أو تغيير نصوص أو قراءة مدخلات المستخدم).
3. **العرض (`Rendering`):** يجمع المتصفح `DOM` و`CSSOM` لرسم الصفحة للمستخدم.

الفرق الحاسم أمنيًا هو بين **مصدر الصفحة الخام (`View Source`)** وما يظهر في **شجرة الـ `DOM` الحية (`DevTools -> Elements`)**. في تطبيقات `SPA` قد يكون ملف `HTML` الخام شبه فارغ، بينما تُبنى كل الواجهة وتُنشأ ثغرات `DOM-based XSS` داخل المتصفح فقط.

```mermaid
flowchart LR
    H["استجابة HTML الخام"] --> P["HTML Parser"]
    P --> D["شجرة DOM الحية"]
    JS["تنفيذ JavaScript"] --> D
    D --> R["عرض الصفحة (Rendering)"]
    U["إدخال المستخدم / URL Hash"] --> JS
    JS --> S["Sink حساس مثل innerHTML أو textContent"]
```

### 2. تعريف الـ `Origin` وسياسة `Same-Origin Policy` (حقيقة موثقة — `MDN`, `SRC-0018`)

يتكوّن الـ **`Origin`** (الأصل الأمني) من **ثلاثي متطابق تمامًا**:
- **`Scheme` (البروتوكول):** `http` مقابل `https`.
- **`Host` (النطاق):** `app.example.invalid` مقابل `admin.example.invalid`.
- **`Port` (المنفذ):** `443` مقابل `8443` (المنفذ الافتراضي لـ `https` هو `443` ولـ `http` هو `80`).

| الرابط الأول | الرابط الثاني | هل هما `Same-Origin`؟ | السبب |
|---|---|---|---|
| `https://app.example.invalid/a` | `https://app.example.invalid/b` | نعم | تطابق الثلاثي (`https`, `app.example.invalid`, `443`) |
| `http://app.example.invalid/` | `https://app.example.invalid/` | لا | اختلاف `Scheme` |
| `https://app.example.invalid/` | `https://api.example.invalid/` | لا | اختلاف `Host` (نطاق فرعي مختلف) |
| `https://app.example.invalid/` | `https://app.example.invalid:8443/` | لا | اختلاف `Port` |
| `https://app.example.invalid/dir1/` | `https://app.example.invalid/dir2/` | نعم | المسار (`Path`) ليس جزءًا من الـ `Origin` |

**ماذا تعني `Same-Origin Policy`؟**
تمنع `SOP` كود `JavaScript` القادم من أصل معين (`https://site-a.invalid`) من **قراءة** البيانات أو الـ `DOM` أو استجابات الشبكة الخاصة بأصل آخر (`https://site-b.invalid`). لكنها—وهنا يخطئ كثيرون—**لا تمنع دائمًا إرسال الطلبات أو تضمين الموارد**!

| العملية العابرة للأصول (`Cross-Origin`) | مسموحة افتراضيًا تحت `SOP`؟ | الملاحظة الأمنية |
|---|---|---|
| إرسال نموذج `HTML <form>` أو تحميل صورة `<img>` | **نعم (كتابة/إرسال فقط)** | هذا بالضبط ما يجعل هجمات `CSRF` ممكنة إن غابت الحماية |
| تضمين صفحة في `<iframe>` | **نعم (ما لم يمنع `X-Frame-Options` / `CSP frame-ancestors`)** | هذا ما يجعل `Clickjacking` ممكنًا |
| قراءة نص استجابة `fetch()` من أصل آخر | **لا** | لا تُسمَح القراءة إلا إذا وافق الخادم الآخر عبر رؤوس `CORS` |
| الوصول إلى `iframe.contentDocument` لأصل آخر | **لا** | التواصل الآمن يحتاج `window.postMessage()` مع فحص صارم لـ `event.origin` |

### 3. مقارنة آليات التخزين في المتصفح

```mermaid
flowchart TD
    ST["تخزين البيانات في المتصفح"] --> C["Cookies"]
    ST --> LS["localStorage"]
    ST --> SS["sessionStorage"]
    C --> C1["تُرسل تلقائيًا مع طلبات HTTP للنطاق"]
    C --> C2["قابلة للحماية من JS عبر HttpOnly"]
    LS --> LS1["تبقى بعد إغلاق التبويب / المتصفح"]
    LS --> LS2["متاحة دائمًا لـ JS (معرّضة لـ XSS)"]
    SS --> SS1["تُحذف عند إغلاق التبويب"]
    SS --> SS2["متاحة دائمًا لـ JS (معرّضة لـ XSS)"]
```

| الخاصية | `Cookies` | `localStorage` | `sessionStorage` |
|---|---|---|---|
| الإرسال التلقائي في طلبات `HTTP` | نعم | لا (يرسلها كود `JS` يدويًا) | لا |
| الحماية عبر `HttpOnly` من `JS` | نعم | لا | لا |
| التأثر المباشر بـ `CSRF` | نعم (بدون `SameSite`/`Token`) | لا (ما لم تُرفَق آليًا عبر خطأ تصميم) | لا |
| التأثر بـ `XSS` في نفس الـ `Origin` | يُحصر عند وجود `HttpOnly` (يبقى تنفيذ أفعال ممكنًا) | **مكشوف بالكامل** ويمكن قراءة الرمز مباشرة | **مكشوف بالكامل** داخل التبويب |
| العزل بين الأصول | وفق `Domain`/`Path` (أوسع أحيانًا من `Origin`) | صارم حسب `Origin` | صارم حسب `Origin` والتبويب |

## كيف تعمل الميزة طبيعيًا؟

عند فتح بريدك على تبويب، وموقع أخبار على تبويب آخر، يضمن المتصفح عبر `SOP` أن أي سكربت إعلاني أو محتوى في موقع الأخبار لا يستطيع فتح `DOM` تبويب بريدك أو قراءة استجابات واجهة بريدك. وإذا احتاج تطبيق دمج أصلين شرعيين (مثل `app.example.invalid` و`api.example.invalid`)، يُستخدم `CORS` للقراءة أو `postMessage` للتراسل بين النوافذ تحت ضوابط صريحة.

## موضع الخلل وسببه

1. **وضع رموز حساسة في `localStorage`:** إذا حدثت أي ثغرة `XSS` واحدة في نفس الـ `Origin`، يصبح رمز الجلسة قابلًا للقراءة فورًا لأن `localStorage` لا يدعم `HttpOnly`.
2. **الخلط بين `Path` و`Origin`:** استضافة تطبيقين بمستويي ثقة مختلفين تحت نفس النطاق (`example.invalid/app1` و`example.invalid/blog`) يجعلهما **نفس الـ `Origin`**؛ أي خلل `XSS` في المدونة يطال التطبيق الرئيسي. يوصي `ASVS 5.0.0` البند `3.5.4` (`SRC-0025`) باستضافة التطبيقات المنفصلة على أسماء مضيفين مختلفة.
3. **الكتابة غير الآمنة في شجرة `DOM`:** استخدام خواص تفسر النصوص كـ `HTML` أو كود (مثل `innerHTML` أو `outerHTML` أو `document.write`) مع مدخلات قادمة من `location.hash` أو `location.search` أو `postMessage`.
4. **إغفال أن `SOP` لا تحمي من الإرسال العابر:** قد يظن مطور أن المتصفح يمنع موقعًا آخر من إرسال طلب `POST` إلى موقعه، بينما الحقيقة أن `SOP` تمنع **قراءة الاستجابة** لا إرسال الطلب.

## سيناريو واقعي (مفاهيمي)

تضع شركة مدونتها الدعائية على `https://example.invalid/blog` وتطبيق العملاء الحساس على `https://example.invalid/dashboard`. لأنهما يشتركان في نفس الـ `Origin` (`https`, `example.invalid`, `443`)، فإنهما يشتركان أيضًا في `localStorage` وفي قدرة أي سكربت داخل المدونة على قراءة واستدعاء مسارات لوحة التحكم بنفس صلاحية المتصفح. نقل المدونة إلى نطاق مستقل (`blog.example.invalid` أو نطاق منفصل تمامًا) يبني جدار عزل `SOP` حقيقي.

## طرق الاكتشاف (المصرح بها)

- افتح `DevTools` في متصفحك المعزول وانتقل إلى تبويب `Application` لمراقبة `Cookies` و`localStorage` و`sessionStorage` على المختبر المحلي.
- راجع في تبويب `Sources`/`Elements` الفرق بين `View Page Source` والـ `DOM` الحي بعد تنفيذ `JavaScript`.
- ارصد أي تواصل عبر `iframe` أو `postMessage` أو استخدام لنطاقات فرعية متعددة أو تطبيقات مشتركة في نفس الـ `Origin`.
- افحص إن كانت رموز المصادقة (`JWT` أو `Session Tokens`) محفوظة في `localStorage` أم في كوكي `HttpOnly; Secure`.

## خطوات التطبيق العملية

1. شغّل صفحة `HTML` محلية على `http://127.0.0.1:8000` وافتحها في متصفح الاختبار.
2. افتح `DevTools -> Console` واطبع `window.origin`، ثم افتح نفس الصفحة على `http://localhost:8000` وقارن `window.origin` (هل `127.0.0.1` و`localhost` نفس الـ `Origin`؟ لا!).
3. جرّب داخل `Console` قراءة `document.querySelector` لفهم شجرة `DOM`، ولاحظ الفرق بين ضبط `el.textContent` و`el.innerHTML` مع نص يحتوي وسومًا غير تنفيذية مثل `<b>hi</b>`.
4. راقب ما يظهر في `DevTools -> Application -> Storage` عند إضافة مفتاح تجريبي في `localStorage` ثم إعادة فتح التبويب مقارنةً بـ `sessionStorage`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-002` (راجع [registry.md](../../../02_labs/registry.md)). يمكنك إجراء خطوات التطبيق فورًا باستخدام ملف `HTML` محلي بسيط مع خادم Python مربوط على `127.0.0.1` دون الحاجة إلى `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L0-03.md](../../../04_solutions/SOL-L0-03.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تميز بدقة بين روابط `Same-Origin` و`Cross-Origin`، وتشرح لماذا لا تمنع `SOP` هجمات `CSRF` و`Clickjacking`، وتبرر اختيار آلية التخزين المناسبة أمنيًا لكل حالة.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `127.0.0.1` و`localhost` نفس الـ `Origin` | مختلفان تمامًا لأن `Host` نص مختلف (`127.0.0.1 != localhost`) |
| الظن أن المسارات المختلفة `/app` و`/admin` لها `Origin` مختلف | المسار لا يدخل في تعريف `Origin`؛ العزل الفعلي يحتاج مضيفًا مختلفًا |
| الاعتقاد أن `SOP` تمنع `CSRF` | `SOP` تمنع قراءة الاستجابة العابرة، لا إرسال طلبات النماذج أو الصور |
| اعتبار `localStorage` أكثر أمانًا من `Cookies` لأنها لا تعاني من `CSRF` | `localStorage` تفقد حماية `HttpOnly` وتصبح مكشوفة بالكامل لأي `XSS` |
| الخلط بين `Origin` و`Site` | مفهوم `Site` (المستخدم في `SameSite`) أوسع من `Origin` ويشمل النطاقات الفرعية لنفس النطاق المسجّل |

## مصادر مرجعية محققة

- `SRC-0018`: [MDN — Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy) (المرجع الأساسي لعزل النوافذ والمستندات).
- `SRC-0022`: [MDN — Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage) (آلية التراسل المنضبطة عبر الأصول).
- `SRC-0021`: [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) (تقييد مصادر الموارد وتقليل مخاطر `DOM`).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تصنيف 5 أزواج من الروابط بدقة إلى `Same-Origin`/`Cross-Origin` مع ذكر السبب، (2) تفسير لماذا تسمح `SOP` بحدوث `CSRF` و`Clickjacking` وتمنع قراءة `fetch` العابر بدون `CORS`، (3) مقارنة `Cookies` و`localStorage` و`sessionStorage` أمنيًا، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
