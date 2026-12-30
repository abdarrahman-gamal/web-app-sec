---
id: LSN-026
title: Clickjacking (UI Redressing) Root Cause, Realistic Impact, and Defenses
level: 1
module: MOD-03
prereqs: [LSN-003, LSN-024]
concepts: [clickjacking, cwe-1021, ui-redressing, frame-ancestors, x-frame-options, csp]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0021, SRC-0025, SRC-0036, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-026`: خطف النقرات (`Clickjacking` / `UI Redressing`)

بعد هذا الدرس ستستطيع تفسير كيف ينجح موقع خارجي في تضمين صفحة موثوقة داخل إطار (`iframe`) وخداع المستخدم للنقر على إجراء حساس، وتحديد **متى يُعد غياب `X-Frame-Options` ملاحظة حقيقية ومتى يكون `Informative`**، وتطبيق الدفاع المعياري الصحيح عبر **`CSP frame-ancestors`** و`X-Frame-Options`.

## الهدف التعليمي

`Clickjacking` من أكثر الملاحظات إساءةً في الاستخدام بين المبتدئين في `Bug Bounty`: إذ يُرسل البعض تقارير عن غياب رأس `X-Frame-Options` في صفحة "عن الشركة" أو "تسجيل الدخول" دون إثبات أي إجراء حساس. الهدف هنا هو بناء حكم مهني دقيق يعرف **الأثر الواقعي** و**الدفاع السليم**.

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-024](../L1-12_csrf/lesson.md).

## الشرح النظري

### 1. كيف يحدث `Clickjacking`؟ (`OWASP`, `SRC-0036`)

لأن سياسة `SOP` تسمح افتراضيًا بتضمين الصفحات داخل `<iframe>` عبر الأصول، يستطيع موقع خارجي وضع صفحة الموقع المستهدف داخل إطار شفاف أو مموّه فوق زر مغرٍ. عندها يظن المستخدم أنه ينقر على الزر الظاهر، بينما يقع النقر فعليًا داخل الإطار الموثوق بجلسة المستخدم المسجلة!

```mermaid
flowchart TD
    U["المستخدم الموثق"] --> P["صفحة خارجية بطبقة واجهة خادعة"]
    P --> F["iframe يحتوي صفحة إجراء حساس بالتطبيق الموثوق"]
    F --> C{"هل يرسل الخادم CSP frame-ancestors أو X-Frame-Options؟"}
    C -->|نعم: 'none' أو DENY| B["يرفض المتصفح تحميل الصفحة داخل الإطار"]
    C -->|لا| A["تنفَّذ النقرة ضمن جلسة الضحية دون علمه"]
```

### 2. مقارنة الدفاعات الثلاثة (`SRC-0036`)

| الآلية | مثال ترويسة | الحالة التوصية | ملاحظة مهمة |
|---|---|---|---|
| **`CSP frame-ancestors`** | `Content-Security-Policy: frame-ancestors 'none';` (أو `'self'`) | **المعيار الأساسي الأحدث والأفضل** | مرن ويدعم قائمة أصول متعددة ويحل محل `ALLOW-FROM` المهمل |
| **`X-Frame-Options`** | `X-Frame-Options: DENY` (أو `SAMEORIGIN`) | **مكمّل للتوافق مع المتصفحات القديمة** | لا يدعم قوائم أصول متعددة؛ يتجاوزها `frame-ancestors` بالمتصفحات الحديثة |
| **`Frame-Busting JS`** | شيفرة `JavaScript` لمنع التضمين | **دفاع ضعيف جدًا وحده** | يمكن تعطيلها عبر سمة `sandbox` على `<iframe>` |

> **تنبيه على `SameSite`:** إذا كانت كوكي الجلسة تحمل `SameSite=Lax` أو `Strict` فإن المتصفحات الحديثة لا ترسلها عادةً عند تحميل صفحة داخل `<iframe>` من موقع خارجي (`Third-Party Context`)، وهو ما يمنع كثيرًا من سيناريوهات `Clickjacking` المعتمدة على الجلسة عمليًا!

### 3. متى يكون `Clickjacking` خللًا حقيقيًا ومتى يُغلق `Informative`؟

| الحالة | التصنيف المتوقع في `Triage` |
|---|---|
| غياب `X-Frame-Options` على صفحة عامة بلا أي إجراء حساس | `Informative` / `N/A` (ملاحظة تحسين فقط) |
| غياب `frame-ancestors` مع كوكي `SameSite=Lax/Strict` (المستخدم يظهر غير مسجل داخل الإطار) | غالبًا `Informative` أو `Low` |
| إمكانية تضمين صفحة **إجراء حساس بنقرة واحدة** (مثل حذف حساب أو تأكيد صلاحية `OAuth`) بجلسة نشطة | `Low` إلى `Medium` (حسب الأثر والسياسة) |

### 3.1 مقارنة دقيقة: `X-Frame-Options` مقابل `CSP frame-ancestors`

| الحالة المطلوبة | `X-Frame-Options` | `CSP frame-ancestors` |
|---|---|---|
| منع التضمين في جميع الصفحات | `DENY` | `frame-ancestors 'none'` |
| السماح لنفس الأصل فقط | `SAMEORIGIN` | `frame-ancestors 'self'` |
| السماح لشريكين خارجيين محددين | غير مدعوم حديثًا (`ALLOW-FROM` مهمل) | `frame-ancestors https://p1.invalid https://p2.invalid` |
| السماح بالتضمين على مسار غير حساس فقط | يتطلب استثناء الرأس على ذلك المسار | يُضبط بدقة لكل مسار في الخادم |

كما يجدر التذكير أن التفاعل متعدد الخطوات (`Multi-Step Confirmation`)—مثل طلب إدخال كلمة المرور أو رمز تأكيد عند تغيير الإعدادات الحساسة—يقلل أثر `Clickjacking` جذريًا حتى لو ظهر خلل في رؤوس التضمين.

## كيف تعمل الميزة طبيعيًا؟

في تطبيق سليم، يرسل الخادم مع كل صفحة ويب حساسة (وخصوصًا لوحة الحساب، الصلاحيات، تأكيد `OAuth`، والدفع):
- `Content-Security-Policy: frame-ancestors 'none';`
- `X-Frame-Options: DENY`
وإذا احتاج التطبيق تضمين صفحة معينة داخل موقع شريك محدد، يُصرّح بذلك الأصل وحده عبر `frame-ancestors https://partner.example.invalid;`.

## موضع الخلل وسببه

1. غياب كل من `frame-ancestors` و`X-Frame-Options` على صفحات تحتوي أفعالًا حساسة.
2. وضع `frame-ancestors` في وسم `<meta>` داخل `HTML` (لا يدعم المتصفح توجيه `frame-ancestors` داخل `<meta>`؛ **يجب إرساله كرأس `HTTP`!**).
3. الاعتماد على `Frame-Busting JavaScript` فقط بدل رؤوس `HTTP`.

## سيناريو واقعي (مفاهيمي)

تطبيق محفظة يوفر زرًا واحدًا لتأكيد إلغاء ميزة الأمان (`2FA`) دون إعادة طلب كلمة المرور، مع كوكي `SameSite=None` لأغراض تكامل خارجي، ودون رأسي `frame-ancestors` أو `X-Frame-Options`. هنا يجتمع: (1) إجراء حساس بنقرة واحدة، (2) جلسة نشطة داخل `<iframe>`، و(3) غياب الحماية. الحل الجذري: إضافة `frame-ancestors 'none'` و`DENY` + اشتراط إعادة المصادقة للأفعال الحساسة.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- افحص رؤوس الاستجابة في `HTTP History` لصفحات **الإجراءات الحساسة فقط** (لا الصفحات الدعائية!).
- تحقق من ثلاث حقائق معًا قبل التفكير بالتبليغ: (1) غياب `frame-ancestors` و`X-Frame-Options`، (2) وجود إجراء حساس يتغير بنقرة/نقرتين، و(3) أن سمة `SameSite` لا تحجب الجلسة داخل `<iframe>` (`SameSite=None` أو حالة مشابهة).

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `Clickjacking` في `PortSwigger Academy` (`LAB-008`).
2. راجع رؤوس الاستجابة لمختبر محلي وتحقق من وضع `frame-ancestors` في رأس `HTTP` لا `<meta>`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-008` (`PortSwigger Academy — Clickjacking`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-14.md](../../../04_solutions/SOL-L1-14.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفحص الأثر الفعلي (`SameSite` + حساسية الإجراء) قبل التبليغ، وتختار `frame-ancestors` كدفاع رئيسي عبر رأس `HTTP`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن غياب `X-Frame-Options` في كل صفحة دون إجراء حساس | يُعدّ غالبًا `N/A`/`Informative` ويضعف سمعتك بالمنصة |
| وضع `frame-ancestors 'none'` داخل `<meta http-equiv="Content-Security-Policy">` | لا يعمل داخل `<meta>`؛ يجب إرساله كرأس استجابة `HTTP` |
| الاعتماد على `Frame-Busting JS` كحماية كافية | يمكن إبطاله عبر `iframe sandbox` |

## مصادر مرجعية محققة

- `SRC-0021`: [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0036`: [OWASP Clickjacking Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تمييز `Clickjacking` القابل للتبليغ عن ملاحظات `Informative`، (2) شرح دور `frame-ancestors` و`X-Frame-Options` و`SameSite`، (3) توضيح لمَ لا يعمل `frame-ancestors` في `<meta>`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
