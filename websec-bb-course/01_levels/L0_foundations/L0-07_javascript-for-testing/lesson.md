---
id: LSN-007
title: JavaScript Fundamentals for Security Testing and Bundle Reading
level: 0
module: MOD-00
prereqs: [LSN-003, LSN-004]
concepts: [javascript, async-await, fetch, json, dom-events, source-sink, minified-js]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0018, SRC-0022, SRC-0031]
status: complete
verified: 2026-12-30
---

# `LSN-007`: `JavaScript` لأغراض الفحص الأمني وقراءة الحزم

بعد هذا الدرس ستستطيع قراءة شيفرة `JavaScript` المستخدمة في واجهات الويب الحديثة (`SPA`)، وفهم الكائنات و`JSON` و`Promises`/`async-await` و`fetch` والأحداث (`Events`)، وتتبع مسار البيانات من **المصادر (`Sources`)** إلى **المصبات الحساسة (`Sinks`)**، وتحديد نقاط النهاية (`API Endpoints`) المخفية داخل حزم `JavaScript` المصغرة (`Minified Bundles`).

## الهدف التعليمي

لا تحتاج إلى أن تصبح مطور واجهات محترفًا لبناء تطبيقات كاملة، لكن معظم تطبيقات الويب الحديثة تعتمد على `JavaScript` لإدارة كل التفاعل مع `API` ومعالجة بيانات المستخدم داخل المتصفح. إتقان **قراءة** `JavaScript` يمنحك ميزة حاسمة في فهم `DOM-based XSS` و`postMessage` و`Prototype Pollution` واستخراج خريطة `API` ضمن `L4`.

## المتطلبات

- إتمام [LSN-003](../L0-03_browser-and-dom/lesson.md) و[LSN-004](../L0-04_cookies-and-sessions/lesson.md).
- معرفة أساسية جدًا بمتغيرات `Python` أو `C` وحلقاتها وشروطها.

## الشرح النظري

### 1. الأساسيات التي تتكرر في كل ملف واجهة

مقارنة سريعة بين `Python` (التي تعرف أساسياتها) و`JavaScript`:

| المفهوم | في `Python` | في `JavaScript` | ملاحظة عند القراءة الأمنية |
|---|---|---|---|
| تعريف متغير | `x = 5` | `const`, `let`, `var` | `var` نطاقه أوسع وقد يربك القراءة أو يرفع متغيرًا إلى `window` |
| الدوال المختصرة | `lambda a: a + 1` | `(a) => a + 1` | شائعة جدًا في `callbacks` ومعالجات الأحداث و`fetch` |
| القواميس / الكائنات | `{"role": "user"}` | `{ role: "user" }` | تُحوَّل عبر `JSON.parse()` و`JSON.stringify()` |
| استدعاء `API` | `requests.get(url)` | `fetch(url, options)` | ابحث عن `fetch`, `axios`, `XMLHttpRequest` لرصد نقاط النهاية |
| التزامن | `async def` / `await` | `Promise` / `async` / `await` | يفسر تسلسل الطلبات داخل `SPA` |

### 2. تتبع `Sources` و`Sinks` في المتصفح (`OWASP DOM XSS`, `SRC-0031`)

لفهم أي خطر في `JavaScript` من جهة العميل، لا تبحث عن كلمات عشوائية بل ارسم **تدفق البيانات**:

```mermaid
flowchart LR
    SRC["Sources (غير موثوقة)"] --> FLOW["معالجة / تحويل / دمج نصي"]
    FLOW --> SINK["Sinks (حساسة)"]
    S1["location.search / location.hash"] --> SRC
    S2["event.data (من postMessage)"] --> SRC
    S3["استجابة API / localStorage"] --> SRC
    SINK --> K1["innerHTML / outerHTML / document.write"]
    SINK --> K2["eval / new Function / setTimeout(string)"]
    SINK --> K3["location.href / window.open"]
```

| الفئة | أمثلة شائعة | الخطر المحتمل عند غياب الضابط |
|---|---|---|
| `HTML Sinks` | `innerHTML`, `outerHTML`, `insertAdjacentHTML` | `DOM-based XSS` إذا أُدرج نص غير مرمّز أو غير معقَّم |
| `Safe Text Sinks` | `textContent`, `innerText` | آمنة عادةً عند عرض نصوص خام داخل عناصر نصية |
| `JS Execution Sinks` | `eval()`, `new Function()` | تنفيذ شيفرة مباشرةً إن تحكم مدخل خارجي بالمحتوى |
| `Navigation Sinks` | `location.href = input`, `window.open(input)` | `Open Redirect` أو مخطط روابط خطير مثل `javascript:` إذا لم يُقيَّد البروتوكول بـ `http:`/`https:` |

### 3. قراءة `fetch()` و`JSON` واكتشاف عقود `API`

تظهر استدعاءات الواجهات البرمجية عادةً بصيغة مشابهة لهذا المثال الآمن:

```javascript
async function updateProfile(data) {
  const res = await fetch("/api/v2/profile/update", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data)
  });
  return await res.json();
}
```

عند قراءة مثل هذه الدالة في مختبرك، تستخلص أربع حقائق فورية:
1. المسار المستهدف: `/api/v2/profile/update`.
2. الطريقة: `PATCH` (مرشحة لمراجعة `Mass Assignment` أو `BOLA`).
3. وجود `credentials: "include"`: المتصفح يُرفق `Cookies` تلقائيًا (راجع `CORS` و`CSRF`).
4. بنية `data`: أي الحقول ترسلها الواجهة وما الحقول الإضافية التي يحددها الخادم فقط؟

### 4. التعامل مع الكود المصغّر (`Minified Bundles`)

تدمج أدوات البناء الحديثة (مثل `Webpack` و`Vite`) مئات الملفات في ملف واحد طويل باسم مثل `main.a1b2c3.js` وتختصر أسماء المتغيرات إلى حرف واحد (`e`, `t`, `n`). **لا تحاول قراءة الملف سطرًا بسطر:**

```mermaid
flowchart TD
    M["حزمة JS مصغرة كبيرة"] --> F["تنسيق مقروء (DevTools Pretty-Print {})"]
    F --> S["بحث موجّه بالكلمات المفتاحية"]
    S --> S1["مسارات API: /api/ و graphql و /v1/ و /admin"]
    S --> S2["مصادر وأحداث: addEventListener('message') و location."]
    S --> S3["مصبات حساسة: innerHTML و dangerouslySetInnerHTML و postMessage"]
    S --> S4["توثيق ومفاتيح: تحقق من عدم وجود أسرار عامة بالخطأ"]
```

### 5. ملاحظة حول الأطر الحديثة (`React`, `Vue`, `Angular`)

تقوم الأطر الحديثة تلقائيًا بالترميز عند عرض النصوص بالطرق القياسية (مثل `{userText}` في `React`)؛ لكن الخطر يعود عند استخدام **مخارج الهروب (`Escape Hatches`)** مثل `dangerouslySetInnerHTML` أو `v-html` أو تمرير مدخل غير مفحوص إلى سمة `href`!

### 6. فخاخ شائعة في قراءة `JavaScript` أثناء مراجعة الواجهات

| النمط في `JavaScript` | لماذا يستحق التوقف والمراجعة؟ | السلوك الآمن المتوقع |
|---|---|---|
| `JSON.parse(userControlledText)` | ليس خطيرًا بحد ذاته كـ `eval`، لكن إذا دُمج الناتج في كائن داخلي عبر دالة دمج عميقة (`Deep Merge`) فقد يظهر خطر `Prototype Pollution` (`LSN-043`) | التحقق من المخطط ومنع مفاتيح `__proto__` و`constructor` و`prototype` |
| `Object.assign(target, parsedInput)` | قد يعدّل خصائص غير مقصودة على الكائن الهدف إذا كان الدمج غير مفلتر | إنشاء كائن جديد بقائمة مفاتيح مسموحة فقط (`Allowlist`) |
| `window.open(url)` دون `noopener` | إضافةً لفحص البروتوكول (`http:`/`https:`)، تُوصى عزل النافذة الجديدة | تمرير `noopener,noreferrer` والتحقق من `new URL(url).protocol` |

## كيف تعمل الميزة طبيعيًا؟

في تطبيق `SPA` سليم، يستمع الكود لأحداث المستخدم (مثل `submit` أو `click`)، يجمع البيانات، ويرسلها عبر `fetch()` مع التحقق من الاستجابة. يعرض النتائج عبر `textContent` أو قوالب الإطار الآمنة، وعند استقبال رسالة `window.addEventListener("message", handler)` يتحقق أولًا من `event.origin` بدقة تامة قبل قراءة `event.data`.

## موضع الخلل وسببه

1. **استخدام `innerHTML` أو `dangerouslySetInnerHTML` مع `Source` غير موثوق:** مثل عرض رسالة خطأ أو اسم ملف أو قيمة من `URL` دون تعقيم (`Sanitization`) بمكتبة موثوقة أو دون استعمال `textContent`.
2. **معالج `postMessage` بلا فحص صارم لـ `event.origin`:** مما يسمح لأي نافذة خارجية بإرسال بيانات يثق بها التطبيق (`SRC-0022`).
3. **التحقق في `JavaScript` وحده:** الاعتماد على `if (user.isAdmin)` في الواجهة لإخفاء زر، بينما الخادم لا يتحقق من الدور.
4. **كشف إعدادات أو مفاتيح خاصة داخل `bundle.js`:** مثل نسيان مفاتيح خدمات خلفية أو مسارات داخلية حساسة في كود الواجهة العام (مع التمييز بين مفتاح عام مقصود كمعرّف خرائط، ومفتاح سري حقيقي).

## سيناريو واقعي (مفاهيمي)

تستخدم لوحة تحكم رابطًا بصيغة `/dashboard#tab=billing`، وتقرأ شيفرة الواجهة قيمة `location.hash` لكتابة عنوان القسم النشط عبر `titleEl.innerHTML = ...`. رغم أن الخادم لا يرى الجزء بعد `#` أصلًا (لأن `Fragment` لا يُرسل في طلب `HTTP`)، يحدث الخلل بالكامل داخل المتصفح. مراجعة `JavaScript` هي الطريقة الوحيدة لرصد مثل هذه المشكلات.

## طرق الاكتشاف (المصرح بها)

- افتح `DevTools -> Sources` على مختبرك المحلي، استخدم زر `{}` لتنسيق الملفات المصغرة (`Pretty Print`).
- ابحث داخل جميع ملفات `JS` (`Ctrl+Shift+F` في `DevTools`) عن: `/api/`, `fetch(`, `postMessage`, `addEventListener("message"`, `innerHTML`, `location.hash`, `dangerouslySetInnerHTML`.
- ضع نقطة توقف (`Breakpoint`) لتتبع القيمة فعليًا أثناء تشغيل حسابك التجريبي، بدل التخمين النظري فقط.

## خطوات التطبيق العملية

1. افتح `DevTools -> Console` على صفحة محلية فارغة وأنشئ كائنًا تجريبيًا وحوّله عبر `JSON.stringify` ثم أعده عبر `JSON.parse`.
2. اكتب دالة صغيرة تستدعي `fetch("http://127.0.0.1:8000/")` وتطبع `res.status` و`res.headers.get("content-type")`.
3. طبّق `grep -rnE "innerHTML|postMessage|location\.hash|fetch\("` على أي مشروع `HTML/JS` تدريبي محلي لفرز مواضع المراجعة.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-002` (راجع [registry.md](../../../02_labs/registry.md)). يمكنك تطبيق كل التمارين فورًا في متصفح الاختبار المعزول عبر `DevTools` على `127.0.0.1`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L0-07.md](../../../04_solutions/SOL-L0-07.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تستخلص نقطة النهاية والطريقة والرؤوس من دالة `fetch` مصغرة، وتميز `Sources` عن `Sinks` في مقتطف `JavaScript`، وتفسر لماذا تبقى `Fragment` (`#...`) غير مرئية للخادم.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن الخادم يرى الجزء `#fragment` في الرابط | المتصفح لا يرسل ما بعد `#` إلى الخادم؛ لذلك يقتصر اكتشافه على قراءة `JS` أو الفحص الحي بالمتصفح |
| الإبلاغ عن كل `API key` داخل `JS` كثغرة خطيرة | كثير من مفاتيح `Analytics`/الخرائط عامة بطبيعتها ومقيدة بالنطاق؛ تحقق من الأثر الفعلي والصلاحيات أولًا |
| الاعتماد على `innerHTML` عند عرض نص عادي | استعمل `textContent`، وإن احتجت `HTML` منسقًا فاستعمل مكتبة تنقية معروفة ومضبوطة |
| تجاهل فحص `event.origin` عند `postMessage` | استخدم مقارنة مطابقة تامة (`===`) مع أصل موثوق ولا تكتفِ بـ `includes()` |

## مصادر مرجعية محققة

- `SRC-0018`: [MDN — Same-origin policy](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy).
- `SRC-0022`: [MDN — Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) استخراج المسار والطريقة والرؤوس من مقتطف `fetch` غير مألوف، (2) تحديد `Source` و`Sink` في مقتطف `JavaScript` واقتراح الإصلاح الصحيح، (3) شرح خطوات فرز ملف `JS` مصغّر دون قراءته سطرًا بسطر، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
