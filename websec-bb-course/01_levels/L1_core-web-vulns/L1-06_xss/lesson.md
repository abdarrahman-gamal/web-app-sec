---
id: LSN-018
title: Cross-Site Scripting (Reflected, Stored, DOM-Based, and Safe Defenses)
level: 1
module: MOD-02
prereqs: [LSN-003, LSN-007, LSN-013]
concepts: [xss, cwe-79, reflected-xss, stored-xss, dom-xss, output-encoding, csp, sanitization]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0021, SRC-0023, SRC-0025, SRC-0030, SRC-0031, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-018`: ثغرات `Cross-Site Scripting` (`XSS` — `CWE-79`)

بعد هذا الدرس ستستطيع التمييز بدقة بين الأنواع الثلاثة (`Reflected`, `Stored`, `DOM-Based`)، وتحديد السياق الذي يُعرَض فيه المدخل (`HTML Body`, `Attribute`, `JavaScript`, `URL`, `CSS`)، وتوضيح لماذا يفشل التعقيم العشوائي مقارنةً بالترميز السياقي (`Context-Aware Output Encoding`) و`textContent` و`CSP` كطبقة دفاع ثانية.

## الهدف التعليمي

تقع ثغرة `XSS` عندما ينجح نص غير موثوق في أن يُفسَّر كشيفرة نشطة داخل متصفح الضحية، فتعمل تلك الشيفرة تحت **`Origin`** التطبيق الموثوق نفسه متجاوزةً حدود العزل الأساسية (`SOP`). فهم السياق والمسار (`Source → Sink`) يجعل اكتشافها وإصلاحها دقيقين وخاليين من الإنذارات الكاذبة.

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md).
- مراجعة مصطلحات `DOM`, `Origin`, `CSP`, `XSS` في [GLOSSARY.md](../../../GLOSSARY.md).

## الشرح النظري

### 1. الأنواع الثلاثة لثغرات `XSS` (`OWASP`, `SRC-0030`, `SRC-0031`)

| النوع | أين يُخزَّن أو يُعالَج المدخل؟ | الشروط المسبقة / الوصول | الأثر النموذجي |
|---|---|---|---|
| **`Reflected XSS`** | ينعكس مباشرةً من طلب `HTTP` إلى الاستجابة دون تخزين | يتطلب غالبًا تفاعل المستخدم (فتح رابط مخصص) | أقل سهولة بالوصول من المخزن، لكنه يظل مؤثرًا في سياق الجلسة |
| **`Stored XSS`** | يُخزَّن في قاعدة البيانات ثم يُعرَض لاحقًا لمستخدمين آخرين | لا يحتاج رابطًا خاصًا لكل ضحية؛ يصيب كل من يزور الصفحة | غالبًا أعلى خطورة خصوصًا لو طال لوحة `Admin` |
| **`DOM-Based XSS`** | يحدث بالكامل داخل المتصفح عبر `JavaScript` دون مرور بالخادم أحيانًا | قراءة من `Source` (مثل `location.hash` أو `postMessage`) لـ `Sink` خطر | قد يختفي تمامًا من استجابة `HTTP` الخام |

```mermaid
flowchart TD
    IN["بيانات غير موثوقة"] --> W{"أين حدث الخلل؟"}
    W -->|"استجابة الخادم الفورية"| REF["Reflected XSS"]
    W -->|"قاعدة بيانات الخادم ثم العرض لاحقًا"| STO["Stored XSS"]
    W -->|"داخل JS بالمتصفح (Source -> Sink)"| DOM["DOM-Based XSS"]
    REF --> FIX["الإصلاح الجذري: Output Encoding وفق السياق الدقيق + Auto-Escaping"]
    STO --> FIX
    DOM --> FIX2["الإصلاح الجذري: textContent + منع Sinks الخطرة + تنقية HTML إن لزم"]
```

### 2. السياق (`Output Context`) هو مفتاح الحماية

تؤكد ورقة `OWASP XSS Prevention` (`SRC-0030`) أن "الترميز العام الواحد" لا يصلح لكل السياقات. لاحظ اختلاف السياق:

| السياق | مثال مكان الإدراج | الدفاع الصحيح |
|---|---|---|
| نص داخل عنصر `HTML` | `<div>{value}</div>` | `HTML Entity Encoding` (أو `Auto-Escaping` و`textContent`) |
| قيمة سمة `HTML` | `<input value="{value}">` | `Attribute Encoding` مع وضع علامات اقتباس مزدوجة دومًا |
| داخل سمة رابط `URL` | `<a href="{value}">` | **التحقق من البروتوكول (`http:` أو `https:` فقط)** لمنع مخطط `javascript:` قبل أي ترميز |
| داخل `HTML` منسّق (محرر مقالات) | `<article>{rich_html}</article>` | مكتبة تنقية معروفة قائمة على `Allowlist` (مثل `DOMPurify`) لا `regex` منزلي |
| داخل `JavaScript` حي | `const name = ...;` | تجنب الدمج داخل `<script>`؛ مرّر البيانات عبر `JSON` أو خصائص `data-*` واقرأها بـ `textContent` |

### 3. تقييم الأثر الواقعي لـ `XSS` دون مبالغة

**قاعدة مهنية:** وجود `XSS` لا يعني دائمًا سرقة الكوكي النصية! إذا كانت الكوكي تحمل `HttpOnly` فلن تقرأها `JavaScript`؛ لكن يبقى الأثر خطيرًا لأن الشيفرة التي تعمل داخل نفس الـ `Origin` تستطيع **استدعاء `API` التطبيق نفسه نيابةً عن المستخدم** (تغيير إعدادات، قراءة بيانات ظاهرة، تنفيذ إجراءات). كما يجب التفريق بين:
- **`Self-XSS`:** لا يؤثر إلا على المستخدم نفسه عند لصق نص في حسابه الخاص دون مسار يوصله لغيره (غالبًا `Informative`/`N/A`).
- **`XSS` عابر للمستخدمين:** يؤثر على ضحية أخرى أو يمكّن تنفيذ إجراءات حساسة.

## كيف تعمل الميزة طبيعيًا؟

عندما يكتب مستخدم تعليقًا أو عبارة بحث، يتولى محرك القوالب (`Auto-Escaping`) أو الإطار (`React`/`Vue`) أو `element.textContent` تحويل الأحرف الخاصة (`<`, `>`, `"`, `'`, `&`) إلى كيانات نصية غير تنفيذية قبل الرسم. وفي الخلفية، تُرسَل ترويسة `Content-Security-Policy` صارمة كطبقة دفاع إضافية تقلّل الأثر لو ظهر خطأ برمجي (`SRC-0021`).

## موضع الخلل وسببه

1. تعطيل `Auto-Escaping` عمدًا (مثل `|safe` في `Jinja2` أو `dangerouslySetInnerHTML` في `React`).
2. استخدام `innerHTML` أو `outerHTML` أو `document.write` في `JS` مع مدخل خارجي (`SRC-0031`).
3. السماح بمخطط روابط غير مقيد في `href` أو `src` (مثل قبول غير `http:`/`https:`).
4. الاعتماد على `regex` بسيط لحذف كلمة `<script>` كحماية (ينهزم دائمًا أمام تنوع وسوم وسمات `HTML`).

## سيناريو واقعي (مفاهيمي)

منصة تذاكر دعم تسمح للعملاء بإرفاق "اسم مخصص للعرض". استخدم المطور `React` في كامل الموقع لكنه استعمل `dangerouslySetInnerHTML` لعرض هذا الاسم داخل لوحة موظف الدعم لتفعيل التنسيق العريض فقط. رغم أن `React` يحمي بقية الصفحات، خلق هذا الاستثناء الوحيد خطر `Stored XSS` ينفذ داخل سياق جلسة موظف الدعم. الحل الصحيح: إزالة `dangerouslySetInnerHTML` واستخدام مكونات `React` قياسية أو منقّي `HTML` صارم عند الضرورة.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- استخدم **سلسلة نصية غير تنفيذية وفريدة (`Canary`)** مثل `websec_probe_123` لتتعقب في أي سياق (`HTML`, `Attribute`, `JS`, `JSON`) تظهر القيمة داخل استجابة المختبر أو الـ `DOM`.
- في مراجعة الكود (`CAP-01`): ابحث عن `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `|safe`, `document.write`, وإسناد `href` من مدخل غير مفحوص.
- راجع ترويسة `Content-Security-Policy` لتحديد مدى متانة الدفاع الثانوي (هل تحوي `'unsafe-inline'`؟).
- **ضابط السلامة:** في مختبرك المحلي (`PortSwigger` أو `Juice Shop`) يمكنك متابعة المنهج التعليمي؛ أما في برامج الإنتاج المصرح بها فالتزم بإثبات آمن وغير مُدمّر دون سرقة جلسات مستخدمين آخرين أو تنفيذ إجراءات ضارة.

## خطوات التطبيق العملية

1. نفّذ المختبرات التمهيدية لـ `Reflected` و`Stored` و`DOM XSS` على `PortSwigger Academy` (`LAB-005`).
2. خذ 3 سياقات عرض مختلفة وحدد لها نوع الترميز/الدفاع الدقيق.
3. راجع ملفات `JS` محليًا باستخدام `grep` لرصد `innerHTML` ومقارنتها بمواضع `textContent`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-005` (`PortSwigger Academy — XSS`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-06.md](../../../04_solutions/SOL-L1-06.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تحدد نوع `XSS` وسياقه الدقيق، وتفسر الأثر الفعلي حتى بوجود `HttpOnly` دون ادعاء سرقة الكوكي، وتختار الإصلاح الجذري المناسب لكل سياق.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الإبلاغ عن `Self-XSS` كثغرة خطيرة دون مسار يؤثر على مستخدم آخر | يُغلق غالبًا `Informative`/`N/A` ما لم يُربط بتدفق يصيب مستخدمين آخرين |
| القول إن وجود `XSS` يمكّن قراءة الكوكي دائمًا | إذا كانت `HttpOnly` مفعلة، لا تُقرأ نصيًا؛ الأثر هو تنفيذ إجراءات وقراءة بيانات متاحة داخل `Origin` |
| استخدام `CSP` كحل وحيد بديل عن ترميز المخرجات | `CSP` دفاع ثانوي (`Defense in Depth`)؛ الأصل هو الترميز السياقي و`textContent` |
| الاعتماد على `HTML Entity Encoding` داخل سمة `href` لمنع `javascript:` | الترميز لا يمنع البروتوكول الضار داخل `href`؛ يلزم التحقق من `protocol` بقائمة بيضاء (`http:`, `https:`) |

## مصادر مرجعية محققة

- `SRC-0021`: [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- `SRC-0030`: [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
- `SRC-0031`: [OWASP DOM based XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) التمييز بين الأنواع الثلاثة `Reflected`/`Stored`/`DOM`، (2) اختيار الدفاع الدقيق لأربعة سياقات مختلفة منها `href` و`HTML` و`textContent`، (3) تقييم أثر `XSS` بصدق مع وجود `HttpOnly`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
