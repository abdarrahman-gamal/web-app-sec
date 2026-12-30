---
id: LSN-025
title: CORS Misconfigurations (Origin Reflection, Null, Credentials, and Safe Policy)
level: 1
module: MOD-03
prereqs: [LSN-003, LSN-004, LSN-024]
concepts: [cors, cwe-942, acao, acac, null-origin, vary-origin, preflight, regex-bypass]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0019, SRC-0020, SRC-0025, SRC-0035, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-025`: أخطاء تهيئة `CORS` (`Cross-Origin Resource Sharing`)

بعد هذا الدرس ستستطيع تفسير كيف تمنح رؤوس `CORS` (`Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, `Vary: Origin`) إذنًا مقصودًا لـ `SOP` بقراءة الاستجابة، وتمييز الأخطاء الحرجة عن التهيئات العادية غير الخطرة (مثل `*` على بيانات عامة!)، وتشخيص أخطاء `Regex` و`null Origin` وتصميم سياسة `CORS` آمنة تمامًا.

## الهدف التعليمي

يُعَدّ `CORS` أكثر موضوع يخطئ فيه المبتدئون عند التبليغ في `Bug Bounty`: كثيرون يرون `Access-Control-Allow-Origin: *` على واجهة عامة بلا مصادقة فيرسلون تقريرًا `High` يُغلق فورًا بـ `N/A`! فهم الفرق الدقيق بين **"البيانات العامة"** و**"عكس الأصل مع الاعتمادات (`Credentials`)"** يوفر وقتك ويحمي سمعتك.

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-004](../../L0_foundations/L0-04_cookies-and-sessions/lesson.md) و[LSN-024](../L1-12_csrf/lesson.md).

## الشرح النظري

### 1. كيف يعمل `CORS` طبيعيًا؟ (`MDN`, `OWASP`, `SRC-0019`, `SRC-0035`)

يُرسل المتصفح تلقائيًا رأس **`Origin`** مع الطلب العابر للأصل (مثل `Origin: https://portal.example.invalid`). وإذا قرر الخادم السماح لذلك الأصل بقراءة الاستجابة داخل المتصفح، يعيد:

```http
Access-Control-Allow-Origin: https://portal.example.invalid
Access-Control-Allow-Credentials: true
Vary: Origin
```

```mermaid
flowchart LR
    A["أصل خارجي يطلب API عبر fetch()"] --> B["المتصفح يضيف رأس Origin"]
    B --> C{"هل يطابق Origin قائمة الخادم البيضاء؟"}
    C -->|نعم| D["الخادم يعيد ACAO المطابق + Vary: Origin"]
    C -->|لا| E["لا يعيد ACAO -> تحجب SOP قراءة الاستجابة بالمتصفح"]
```

### 2. جدول التمييز المهني بين الإعدادات الصحيحة والخطرة

| التهيئة المرصودة | هل هي ثغرة؟ | التفسير والأثر الواقعي |
|---|---|---|
| `ACAO: *` **بدون** `ACAC: true` على بيانات عامة | **لا** (مقصود غالبًا) | المتصفح يمنع إرفاق `Cookies` مع `*`؛ مناسبة للملفات العامة والموارد المفتوحة |
| `ACAO: *` **مع** `ACAC: true` | لا يُفعَّل بالمتصفحات | تمنع مواصفة `Fetch` هذا الدمج؛ فلا يُعدّ تسريبًا عمليًا وحده |
| عكس **أي** `Origin` (`Reflection`) **مع** `ACAC: true` على مسار يحوي بيانات خاصة | **نعم — خلل خطير** | يمكّن أي موقع خارجي من قراءة بيانات المستخدم الخاصة عبر متصفحه (ما لم تمنع `SameSite` إرسال الكوكي!) |
| قبول **`Origin: null`** مع `ACAC: true` | **نعم — خطر محتمل** | يمكن أن ينبع `Origin: null` من إطار `iframe sandbox` أو سياقات أخرى معينة |
| ثقة مفرطة بـ `Regex` ضعيف (مثل `endsWith("example.invalid")`) | **نعم — خلل** | يقبل نطاقات غير تابعة للشركة تشترك في النهاية أو البادئة (`notexample.invalid`) |
| غياب `Vary: Origin` مع `ACAO` ديناميكي | **خطر `Cache`** | قد يخزّن `CDN` الاستجابة الخاصة بأصل واحد ويعيدها لأصل آخر (`SRC-0020`) |

### 3. علاقة `CORS` مع `SameSite` (نقطة يغفلها الكثيرون!)

إذا كان الخادم يعكس أي `Origin` مع `Access-Control-Allow-Credentials: true`، **تحقّق دائمًا من سمة `SameSite` للكوكي**! إذا كانت الكوكي `SameSite=Lax` أو `Strict` فإن المتصفح الحديث لن يرسلها في طلب `fetch` عابر للموقع أصلًا، مما يخفض الأثر العملي كثيرًا ما لم يوجد مسار بديل `Same-Site` أو مصادقة `Authorization: Basic` أو `SameSite=None`.

### 4. سياسة `CORS` الصحيحة (`SRC-0035`)

```python
ALLOWED_ORIGINS = {"https://app.example.invalid", "https://admin.example.invalid"}

def apply_cors(origin, response):
    if origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Vary"] = "Origin"
    return response
```

## كيف تعمل الميزة طبيعيًا؟

عندما يحتاج موقع `SPA` على `https://app.example.invalid` قراءة واجهة `https://api.example.invalid`، يتحقق الخادم عبر **مطابقة تامة (`Exact Match`)** من أن `Origin` موجود في قائمة `ALLOWED_ORIGINS`. وعند وجود طرق أو رؤوس مخصصة يرسل المتصفح أولًا طلب **`OPTIONS` (`Preflight`)** ليستأذن الخادم قبل إرسال الطلب الفعلي.

## موضع الخلل وسببه

1. **نسخ رأس `Origin` القادم من العميل مباشرة إلى `Access-Control-Allow-Origin`** دون قائمة بيضاء.
2. **استخدام `Regex` فضفاض** (`includes`, `startswith`, أو نسيان الهروب للنقطة `\.`).
3. **إضافة `null` لقائمة الأصول المسموحة** لأغراض تطوير محلية ونسيانها في الإنتاج.
4. **الوثوق الأعمى بجميع النطاقات الفرعية (`*.example.invalid`)** ما يعرّض التطبيق إذا أُصيب أي نطاق فرعي مهمل أو تسويقي بـ `XSS` (`LSN-046`).

## سيناريو واقعي (مفاهيمي)

سمح تطبيق `API` مالي بأي `Origin` ينتهي بـ `example.invalid` (دون النقطة `.` أو المطابقة الصارمة) مع `ACAC: true` وكوكي `SameSite=None`. عند المراجعة، يكفي اختبار إرسال `Origin: https://my-example.invalid` على حسابك التجريبي ومراقبة هل ينعكس داخل `Access-Control-Allow-Origin` مع بيانات حساسة في الاستجابة. الإصلاح: مطابقة تامة (`Exact Match`) لمجموعة الأصول الموثوقة فقط.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- ابحث في `HTTP History` على حسابك التجريبي عن الاستجابات التي تحمل بيانات خاصة، وجرّب في `Repeater`/`Replay` إضافة/تعديل رأس `Origin` (مثل `https://probe.invalid` و`null`).
- **لا تتوقف عند انعكاس الرأس فقط!** تحقق من ثلاثة شروط قبل اعتبارها ثغرة: (1) وجود `ACAC: true`، (2) احتواء الاستجابة على بيانات خاصة/حساسة، و(3) قدرة المتصفح فعلًا على إرسال الاعتماد عبر المواقع (فحص `SameSite`!).
- تذكّر أن `CORS` **ليست** جدار حماية على الخادم؛ الخادم ينفذ الطلب غالبًا، وإنما تتحكم `CORS` فقط بقدرة **المتصفح** على قراءة الاستجابة.

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `CORS` في `PortSwigger Academy` (`LAB-008`).
2. قارن استجابة ثلاث حالات في `Repeater`: `Origin` خارجي، `Origin: null`، وأصل موثوق.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-008` (`PortSwigger Academy — CORS`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-13.md](../../../04_solutions/SOL-L1-13.md).

## معايير الأداء

يتحقق الأداء الجيد عندما ترفض الإبلاغ عن `ACAO: *` للبيانات العامة، وتتحقق دومًا من `ACAC` و`SameSite` وحساسية البيانات، وتكتب دالة `CORS` بمطابقة تامة مع `Vary: Origin`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن `Access-Control-Allow-Origin: *` على موارد عامة | غالبًا `Informative`/`N/A` ولا يمكّن قراءة بيانات خاصة بكوكي |
| نسيان فحص `SameSite` قبل تضخيم أثر `CORS` | قد تمنع `SameSite=Lax/Strict` إرسال الكوكي أصلًا في المتصفح الحديث |
| الظن أن `CORS` تحمي من `curl` أو `Python` | `CORS` سياسة داخل المتصفح فقط، ولا تغني عن `AuthN`/`AuthZ` في الخادم |

## مصادر مرجعية محققة

- `SRC-0019`: [MDN — CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS).
- `SRC-0020`: [MDN — Access-Control-Allow-Origin](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin).
- `SRC-0035`: [OWASP CORS Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/CORS_Security_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تصنيف 4 تهيئات `CORS` مختلفة بدقة بين ثغرة وطبيعي، (2) شرح تأثير `SameSite` و`Vary: Origin`، (3) إصلاح فحص `Regex` ضعيف إلى مطابقة تامة (`Exact Match`)، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
