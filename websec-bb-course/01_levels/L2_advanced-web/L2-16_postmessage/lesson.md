---
id: LSN-044
title: window.postMessage Security (Origin Validation, targetOrigin, and Safe Sinks)
level: 2
module: MOD-04
prereqs: [LSN-003, LSN-007, LSN-018]
concepts: [postmessage, cross-origin-messaging, event-origin, target-origin, schema-validation, dom-xss]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0022, SRC-0025, SRC-0031, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-044`: أمن التواصل عبر `window.postMessage()`

بعد هذا الدرس ستستطيع مراجعة طرفَي التواصل في `postMessage` (**المرسِل `Sender`** و**المستقبِل `Receiver`**)، وتشخيص الأخطاء الثلاثة القاتلة (استخدام `"*"` في `targetOrigin` مع بيانات حساسة، غياب أو ضعف التحقق من `event.origin`، وتمرير `event.data` إلى `Sink` خطر)، وتطبيق ضوابط **`ASVS 5.0.0` (`3.5.5`)** (`SRC-0025`) و**`MDN`** (`SRC-0022`).

## الهدف التعليمي

تحتاج التطبيقات الحديثة غالبًا إلى تواصل بين نوافذ أو إطارات `iframe` من أصول مختلفة (مثل بوابات الدفع، ودردشة الدعم، أو أزرار `SSO`). وفّر المتصفح **`window.postMessage()`** كاستثناء منضبط لسياسة `SOP`؛ لكنه يتحول إلى ثغرة فورية (`DOM XSS` أو تسريب رموز أو `Action Trigger`) إذا أُهمل التحقق من الأصل أو المخطط.

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md) و[LSN-018](../../L1_core-web-vulns/L1-06_xss/lesson.md).

## الشرح النظري

### 1. تشريح `Sender` و`Receiver` (`MDN`, `SRC-0022`)

```mermaid
sequenceDiagram
    participant S as النافذة المرسِلة (Origin A)
    participant R as النافذة المستقبِلة (Origin B)
    S->>R: targetWindow.postMessage(payload, "https://origin-b.invalid")
    Note over S: خطأ شائع: تمرير "*" كـ targetOrigin مع بيانات سرية!
    Note over R: 1. تحقق صارم: event.origin === "https://origin-a.invalid"
    Note over R: 2. تحقق من البنية والنوع (Schema / typeof)
    Note over R: 3. معالجة آمنة بدون innerHTML أو eval أو location.href غير مفحوص
```

### 2. جدول الأخطاء الشائعة في طرفَي التواصل (`ASVS 5.0.0 §3.5.5`)

| الطرف | الخطأ المعماري | الأثر المحتمل | الإصلاح الصحيح |
|---|---|---|---|
| **المرسِل (`Sender`)** | تمرير `"*"` في معامل **`targetOrigin`** عند إرسال رموز أو بيانات حساسة | قد تقرأ نافذة غير مقصودة الرسالة إذا تغير `origin` النافذة الهدف | تحديد الأصل الكامل الدقيق (`"https://partner.example.invalid"`) |
| **المستقبِل (`Receiver`)** | **غياب** فحص `event.origin` كليًا | أي صفحة خارجية تفتح التطبيق في نافذة أو `iframe` تستطيع إرسال أوامر/بيانات | رفض الرسالة فورًا ما لم يطابق `event.origin` قائمة بيضاء (`Set.has`) |
| **المستقبِل (`Receiver`)** | فحص ضعيف باستخدام `includes()`, `indexOf()`, `endsWith()`, أو `Regex` غير مرساة | يقبل نطاقات غير تابعة للشركة تحتوي نفس النص الفرعي | **مطابقة حرفية تامة (`===`)** تشمل `scheme + host + port` |
| **المستقبِل (`Receiver`)** | تمرير `event.data` مباشرةً إلى `innerHTML` أو `eval` أو `location.href` | **`DOM-based XSS`** أو `Open Redirect` (`SRC-0031`) | `textContent` + تحقق بروتوكول `http:`/`https:` + `Schema` |

### 3. المثال المرجعي الآمن (`Receiver` و`Sender`)

```javascript
// المرسل الآمن
targetWindow.postMessage(
  { type: "UPDATE_BADGE", count: 3 },
  "https://portal.example.invalid"
);

// المستقبل الآمن (متوافق مع ASVS 5.0.0 البند 3.5.5)
const TRUSTED_ORIGINS = new Set(["https://widget.example.invalid"]);

window.addEventListener("message", (event) => {
  if (!TRUSTED_ORIGINS.has(event.origin)) return;
  if (!event.data || typeof event.data !== "object") return;
  if (event.data.type !== "UPDATE_BADGE" || !Number.isInteger(event.data.count)) return;
  document.getElementById("badge").textContent = String(event.data.count);
});
```

### 3.1 قائمة فحص مقارنة بين الطرفين (`Sender` مقابل `Receiver`)

| بند المراجعة | الطرف المعني | الحكم المطلوب |
|---|---|---|
| هل يرسل بيانات حساسة أو رموز مصادقة؟ | `Sender` | يجب استخدام `targetOrigin` دقيق وحرفي لا `"*"` أبدًا |
| هل يطابق `event.origin` قائمة بيضاء حرفية؟ | `Receiver` | إلزامي باستخدام `===` أو `Set.has()` ورفض `"null"` |
| هل يُفحص نوع وبنية `event.data`؟ | `Receiver` | التحقق من كل حقل (`typeof`, `Number.isInteger`, `new URL`) |
| هل يُستخدم `Sink` آمن؟ | `Receiver` | منع `innerHTML`/`eval`/`location.href` غير المقيد واستعمال `textContent` |

### 3.2 الفرق بين `event.origin` و`event.source`

يتحقق `event.origin` من **الأصل الذي أُرسلت منه الرسالة** (وهو الضابط الأساسي في `ASVS 3.5.5`). أما `event.source` فيشير إلى مرجع النافذة المرسِلة (مثل `window.opener` أو إطار محدد) ويُستخدم عند الحاجة إلى **رد موجه لنفس الإطار فقط** أو التأكد أن الرسالة قادمة فعلًا من الـ `iframe` المدمج لا من نافذة أخرى تشارك الأصل نفسه.

## كيف تعمل الميزة طبيعيًا؟

عند تضمين أداة دعم فني من `https://support.example.invalid` داخل `https://app.example.invalid`، تتبادل النافذتان رسائل `JSON` محددة المخطط مع التحقق الصارم من `event.origin` في المستقبل وتحديد `targetOrigin` الدقيق في المرسل، دون قبول رسائل من `null` أو أصول مجهولة.

## موضع الخلل وسببه

1. نسخ أمثلة من الإنترنت تستخدم `postMessage(data, "*")` و`addEventListener("message", fn)` بلا شرط `event.origin`.
2. الظن أن `"trusted.invalid"` داخل `event.origin.includes(...)` كافٍ.
3. نسيان أن `event.data` قد يأتيك كـ `string` أو `object` غير متوقع، ما يسبب أخطاء أو وصولًا لمسارات `Sink` غير مفحوصة.

## سيناريو واقعي (مفاهيمي)

تطبيق `SPA` يضم مستمعًا لـ `postMessage` يُستخدم لاستلام إشارة إغلاق نافذة `OAuth` وإعادة توجيه المستخدم عبر `location.href = event.data.redirectUrl`. غاب عن المستمع فحص `event.origin` وفحص بروتوكول `redirectUrl`. النتيجة: أي نافذة خارجية تملك مرجعًا للتطبيق قد تدفعه لإعادة توجيه أو تنفيذ في سياق المتصفح! إضافة `TRUSTED_ORIGINS.has(event.origin)` والتحقق من المسار يغلقان الثغرة تمامًا.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- في `DevTools -> Sources` على مختبرك المحلي (`LAB-014`) ابحث عن: `addEventListener("message"`, `window.onmessage`, `.postMessage(`.
- افحص كل مستمع بالترتيب: (1) هل يتحقق من `event.origin`؟ (2) هل المطابقة حرفية تامة؟ (3) هل يتحقق من نوع ومخطط `event.data`؟ (4) أين يذهب `event.data`؟ (5) إذا كان `targetOrigin` يساوي `"*"` فهل الرسالة حساسة حقًا؟

## خطوات التطبيق العملية وكود الـ `PoC` الخام (`LAB-014` — `PortSwigger`)

1. **قالب `Exploit Server` لاختبار `DOM XSS via web messages` داخل المختبر:**

```html
<!-- افتحه كصفحة خارجية (Cross-Origin) لإرسال رسالة إلى iframe الهدف: -->
<iframe
  src="https://LAB_HOST.web-security-academy.net/"
  onload="this.contentWindow.postMessage('<img src=1 onerror=alert(1)>', '*')">
</iframe>

<!-- حالة أخرى: عندما يتوقع المستمع JSON.parse(event.data) وحقل type = load-channel: -->
<iframe
  src="https://LAB_HOST.web-security-academy.net/"
  onload="this.contentWindow.postMessage(JSON.stringify({type:'load-channel',url:'javascript:alert(1)'}), '*')">
</iframe>
```

2. **مصفوفة تجاوز فحوص `event.origin` الضعيفة في الواقع:**

| الكود الهش في التطبيق | نطاق الاستغلال الذي يمر من الفحص |
|---|---|
| `e.origin.indexOf("target.com") > -1` | `https://target.com.evil.invalid` أو `https://evil.invalid/?target.com` |
| `e.origin.endsWith("target.com")` | `https://evil-target.com` (غياب النقطة البادئة `".target.com"`) |
| `e.origin.match(/target\.com/)` | `https://targetXcom.evil.invalid` أو `https://target.com.evil.invalid` |
| `e.origin === "null"` مسموح | إرسال الرسالة من `<iframe sandbox="allow-scripts" srcdoc="...">` |

3. **سير عمل الفحص عبر `DOM Invader` في `Burp Browser`:**
   - فعّل **`Web messages`** داخل `DOM Invader` + **`Spoof origin`** وتصفح التطبيق؛ سيعرض لك تلقائيًا **كل `message` listener** و**Trace Stack** للدالة المستقبلة، ويخبرك إن كانت القيمة تصل إلى `innerHTML` أو `eval` أو `location.href`!
   - ابحث يدويًا أيضًا عن `addEventListener("message"` في ملفات `JS` الكبيرة باستخدام **`DevTools → Global Search`**.
   - لا تنسَ الطرف الآخر (**`Sender`**): افتح صفحة `Exploit Server` تحوي مستمعًا يلتقط `window.addEventListener("message", e => console.log(e.data))` وافتح الهدف كـ `popup` (`window.open`) لمعرفة هل يُرسل لك رموزًا حساسة بـ `targetOrigin: "*"`!
4. **تقارير `HackerOne` حقيقية لدراسة الأثر:** [HackerOne #398054](https://hackerone.com/reports/398054) (سلسلة `postMessage` إلى أثر قابل للتنفيذ) · [Automattic #2371019](https://hackerone.com/reports/2371019) (استغلال مستمع `Web Message`). لاحظ كيف يُقدَّم ملف `HTML` مستقل يعمل بضغطة واحدة لإعادة الإنتاج!
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) وسلاسل `OAuth`/`Popup`:**
   - **راقب صفحات `OAuth Callback` وأدوات الدفع والدردشة (`Intercom`, `Zendesk`, `Stripe`):** هي أكثر الصفحات تسجيلًا لـ `message` listeners.
   - **اختبر حذف `X-Frame-Options` / `frame-ancestors`؟** إذا منعت الصفحة التضمين داخل `<iframe>` (بسبب `Clickjacking` headers)، فلا تستسلم! استخدم **`window.open("https://target.invalid/...")`** كـ `popup` واحتفظ بمرجع النافذة `let w = window.open(...)` ثم أرسل `w.postMessage(...)` بعد مهلة `setTimeout`!
   - **تسريب رمز `OAuth` عبر `Sender`:** بعض صفحات `/callback` ترسل `{access_token: "..."}` عبر `window.opener.postMessage(data, "*")`؛ هنا تفتح صفحة الضحية عبر `window.open` من نطاقك وتلتقط الرمز مباشرةً عند عودة الـ `IdP`!
   - **خدعة السلسلة (`postMessage` + `Redirect` + `DOM Sink`):** عندما تجد مستمعًا يعيد التحقق بـ `endsWith(".target.com")`، فتّش عن أي نطاق فرعي مصاب بـ `XSS` أو `Subdomain Takeover` أو `user-content` (`LSN-047`) لتمرير الأصل؛ أما إذا قبل المستمع `JSON` به حقل `action` فافحص جميع الحالات في `switch(data.action)` لأن كثيرًا منها يضم مسار `debug` أو `redirect` منسيًا لا يُستدعى في الواجهة العادية!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-014` (`PortSwigger Academy — DOM XSS using web messages`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-16.md](../../../04_solutions/SOL-L2-16.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تراجع طرفَي `Sender` و`Receiver`، وتكتشف أخطاء `"*"` و`includes()` وغياب فحص المخطط و`Sinks` الخطرة معًا.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن `targetOrigin: "*"` لرسالة غير حساسة (مثل تغيير ارتفاع `iframe`) | قيّم **حساسية البيانات** أولًا؛ إشعارات العرض العامة ليست ثغرة حرجة |
| قبول `event.origin === "null"` دون ضرورة | قد تنبع `null` من `iframe sandbox`؛ ارفضها في التدفقات الموثوقة |
| الاكتفاء بفحص `event.origin` وتمرير `event.data` مباشرةً إلى `innerHTML` | قد يُصاب الأصل الموثوق نفسه لاحقًا؛ طبّق `textContent` والتحقق من المخطط دائمًا (`Defense in Depth`) |

## مصادر مرجعية محققة

- `SRC-0022`: [MDN — Window.postMessage()](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/) (`3.5.5`).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبرين على الأقل من **`Web Messages`** في [LAB-014](../../../02_labs/remote/LAB-014/brief.md) (`Solved`) — أحدهما `JSON.parse` أو `JavaScript URL` — وحفظ كود `HTML PoC` الكامل، (2) رصد `event.origin` الضعيف عبر `DOM Invader` وتصنيف تجاوزات `indexOf`/`endsWith`/`null`، (3) كتابة تقرير موجز يتجنب التبليغ عن `"*"` غير الحساس *(كود `ASVS 3.5.5` الآمن إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
