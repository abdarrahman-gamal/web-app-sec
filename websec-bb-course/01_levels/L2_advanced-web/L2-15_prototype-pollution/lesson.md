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

## خطوات التطبيق العملية

1. أكمل الدروس المفاهيمية في `PortSwigger Academy` لقسم `Prototype Pollution` (`SRC-0063`).
2. راجع الدالة المعطاة في [exercises.md](exercises.md) وصحّحها باستخدام `BLOCKED_KEYS` و`allowedKeys`.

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

تُعد متقنًا لهذا الدرس إذا استطعت: (1) شرح `Prototype Chain` وعلاقة `Source + Gadget`، (2) مقارنة `Client-Side` و`Server-Side` ومخاطر الأخير على الإنتاج، (3) كتابة دالة `safeAssignKeys`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
