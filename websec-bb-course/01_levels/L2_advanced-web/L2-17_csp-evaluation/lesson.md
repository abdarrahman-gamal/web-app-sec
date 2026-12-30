---
id: LSN-045
title: Content Security Policy (CSP) Evaluation and Hardening Concepts
level: 2
module: MOD-04
prereqs: [LSN-003, LSN-018, LSN-026]
concepts: [csp, script-src, nonce, strict-dynamic, unsafe-inline, jsonp, object-src, base-uri, frame-ancestors]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021, SRC-0025, SRC-0030, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-045`: تقييم `CSP` ومخاطر ضعف السياسة

بعد هذا الدرس ستستطيع قراءة وتقييم أي ترويسة **`Content-Security-Policy (CSP)`**، وتحديد الأخطاء التصميمية التي تُبطل فعاليتها (`'unsafe-inline'`, `'unsafe-eval'`, النطاقات الواسعة أو `JSONP`, غياب `object-src`/`base-uri`)، وتصميم **`CSP` حديثة قائمة على `nonce` و`strict-dynamic`** كطبقة دفاع ثانية قوية ضد `XSS`.

## الهدف التعليمي

`CSP` هي **شبكة الأمان (`Defense in Depth`)** التي تخبر المتصفح أي مصادر سكربتات وإطارات وموارد يُسمح بتحميلها وتنفيذها. لكن كثيرًا من المواقع تنشر `CSP` طويلة تبدو "محكمة" للوهلة الأولى بينما تحوي ثغرة تهيئة واحدة تُفرغها من مضمونها!

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-018](../../L1_core-web-vulns/L1-06_xss/lesson.md) و[LSN-026](../../L1_core-web-vulns/L1-14_clickjacking/lesson.md).

## الشرح النظري

### 1. أبرز التوجيهات (`Directives`) التي يراجعها المختص (`MDN`, `SRC-0021`)

| التوجيه | وظيفته الأمنية | الخطأ الشائع في التهيئة |
|---|---|---|
| **`default-src`** | القاعدة الاحتياطية لجميع الأنواع غير المحددة | تركها واسعة مثل `*` أو `https:` |
| **`script-src`** | أخطر توجيه: يتحكم بمصادر تنفيذ `JavaScript` | وجود `'unsafe-inline'` أو `'unsafe-eval'` أو `data:` أو `CDN` عام غير مقيد |
| **`object-src`** | يتحكم بعناصر `<object>`/`<embed>` | غيابه (فيورَث من `default-src`) بدل ضبطه على **`'none'`** |
| **`base-uri`** | يمنع تغيير `<base href="...">` لتوجيه الروابط النسبية | غيابه (فيُضبط على **`'none'`** أو **`'self'`**) |
| **`frame-ancestors`** | يمنع `Clickjacking` (`LSN-026`) | وضعه داخل `<meta>` بدل رأس `HTTP` |

```mermaid
flowchart TD
    P["تقييم ترويسة CSP"] --> Q1{"هل تحتوي script-src على unsafe-inline (بلا nonce) أو data:؟"}
    Q1 -->|نعم| W1["ضعف واضح أمام تنفيذ سكربت مضمّن"]
    Q1 -->|لا| Q2{"هل تسمح بنطاق CDN عام أو JSONP غير مقيد؟"}
    Q2 -->|نعم| W2["احتمال تحميل سكربت/حزمة مساعدة من نفس النطاق المسموح"]
    Q2 -->|لا| Q3{"هل object-src 'none' و base-uri 'none'/'self'؟"}
    Q3 -->|نعم| OK["سياسة CSP متينة كدفاع عمق (ليست بديلًا عن Encoding!)"]
    Q3 -->|لا| W3["تحتاج تشديد التوجيهات الثانوية"]
```

### 2. مقارنة: `CSP` القائمة على القوائم (`Allowlist`) مقابل `Nonce`

| المعيار | `Allowlist CSP` (نطاقات) | **`Nonce + strict-dynamic` (الحديثة)** |
|---|---|---|
| المبدأ | السماح لكل سكربت قادم من `https://cdn.example.invalid` | السماح فقط للسكربتات التي تحمل **`nonce` عشوائيًا** يُولّد لكل استجابة عبر `CSPRNG` |
| المتانة | تهتز بسهولة إذا استضاف النطاق المسموح مكتبات قديمة أو نقاط `JSONP` | **أعلى بكثير** وأبسط في الصيانة |
| شرط أساسي | حصر النطاقات بملفات ثابتة موثوقة فقط | **يجب أن يكون `nonce` جديدًا وعشوائيًا في كل طلب** (لا يُخزَّن في `Cache`!) |

مثال ترويسة حديثة:
```http
Content-Security-Policy: default-src 'none'; script-src 'nonce-<CSPRNG_PER_REQUEST>' 'strict-dynamic'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none';
```

### 3. تقييم `CSP` في `Bug Bounty` دون مبالغة

**تنبيه مهني مهم:** ضعف `CSP` (أو غيابها تمامًا!) **ليس ثغرة قابلة للتبليغ منفردةً في معظم برامج `Bug Bounty`!** هي **دفاع عمق**؛ تصبح جزءًا من التقرير فقط عند وجود ثغرة `XSS` فعلية لشرح لماذا لم تمنعها `CSP` وكيف يجب تشديدها ضمن `Remediation`.

## كيف تعمل الميزة طبيعيًا؟

يبدأ الفريق عادةً بنشر السياسة في وضع **`Content-Security-Policy-Report-Only`** مع نقطة تجميع تقارير، حتى يتأكد من عدم كسر وظائف الموقع الشرعية قبل التحويل للفرض الفعلي (`Enforcing`). وبعد التفعيل، تراقب فرق الأمان تنبيهات خرق السياسة لاكتشاف أي مكتبة خارجية غير متوقعة أو محاولة حقن فاشلة، وتراجع السياسة كلما أُضيفت خدمة طرف ثالث جديدة أو تغيّرت بنية الصفحات الثابتة مقابل الديناميكية.

## موضع الخلل وسببه

1. إضافة `'unsafe-inline'` لتفادي كسر سكربتات الصفحة القديمة دون ملاحظة أنها تلغي الحماية الأساسية من `XSS`.
2. نسيان أن المتصفحات الحديثة تتجاهل `'unsafe-inline'` **فقط** إذا وُجد `nonce` أو `hash` في نفس التوجيه!
3. إعادة استخدام نفس قيمة `nonce` في كل الطلبات أو تخزينها داخل `CDN Cache` ما يفقدها عشوائيتها تمامًا.

## سيناريو واقعي (مفاهيمي)

أضاف موقع بنكي `CSP` صارمة ظاهريًا تسمح بـ `script-src 'self' https://cdnjs.example.invalid`. رغم منع `'unsafe-inline'`, فقد منح الإذن الضمني لأي سكربت مستضاف على `CDN` عام يضم عشرات المكتبات القديمة، إضافة إلى غياب `base-uri 'none'`. في مراجعة أمنية، يُوصى بالتحول إلى `nonce` عشوائي لكل طلب مع `'strict-dynamic'` و`base-uri 'none'` و`object-src 'none'`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- راجع رأس `Content-Security-Policy` و`Content-Security-Policy-Report-Only` في `HTTP History`.
- تحقق من أربع نقاط: (1) `'unsafe-inline'`/`'unsafe-eval'`/`data:`, (2) هل تتغير قيمة `nonce` مع كل تحديث للصفحة؟، (3) وجود `object-src 'none'` و`base-uri`, و(4) وجود `frame-ancestors`.

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `CSP` في `PortSwigger Academy` (`LAB-014`).
2. خذ ترويسة `CSP` افتراضية في [exercises.md](exercises.md) وقيّم ثغراتها ثم أعد كتابتها بأسلوب `nonce + strict-dynamic`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-014` (`PortSwigger Academy — Content Security Policy`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-17.md](../../../04_solutions/SOL-L2-17.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر ضعف `Allowlist` وقوة `Nonce` العشوائي المتجدد، وتلتزم بعدم التبليغ عن غياب/ضعف `CSP` وحدها بلا `XSS`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن غياب `CSP` وحده كثغرة `Medium`/`High` | غالبًا `Informative`/`N/A`؛ `CSP` دفاع عمق وليست ثغرة قائمة بذاتها |
| تخزين صفحة تحوي `nonce` داخل `CDN Cache` | يصبح `nonce` ثابتًا ومعروفًا للجميع؛ يجب توليده لكل استجابة أو إلغاء التخزين العام |
| نسيان `object-src 'none'` و`base-uri 'none'` | يترك مسارات إضافية لتضمين كائنات أو تغيير مسار الروابط النسبية |

## مصادر مرجعية محققة

- `SRC-0021`: [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0030`: [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) كشف 3 عيوب في ترويسة `CSP` ضعيفة، (2) كتابة ترويسة `nonce + strict-dynamic` كاملة مع `object-src`/`base-uri`/`frame-ancestors`، (3) تبرير عدم كفاية `CSP` كحل وحيد لـ `XSS`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
