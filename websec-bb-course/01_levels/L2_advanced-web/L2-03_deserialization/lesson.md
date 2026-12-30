---
id: LSN-031
title: Insecure Deserialization Root Cause and Safe Data-Only Formats
level: 2
module: MOD-04
prereqs: [LSN-008, LSN-011, LSN-012]
concepts: [deserialization, cwe-502, pickle, yaml-safe-load, json-only, integrity-signing]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0023, SRC-0025, SRC-0044, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-031`: عدم التسلسل غير الآمن (`Insecure Deserialization` — `CWE-502`)

بعد هذا الدرس ستستطيع شرح الفرق الجوهري بين **صيغ البيانات البحتة (`JSON`)** و**آليات التسلسل الأصلية للكائنات (`Native Serialization`)**، ورصد الدوال الخطرة في مراجعة الكود (`pickle.loads`, `yaml.load`, `unserialize`, `ObjectInputStream`)، وفهم لماذا يُعَدّ توقيع البيانات أو التحويل إلى `JSON` مع مخطط صارم الدفاع الجذري الموثوق.

## الهدف التعليمي

تستعمل التطبيقات التسلسل (`Serialization`) لحفظ حالة جلسة أو تمرير كائنات عبر طابور مهام (`Redis`/كوكي/مراسلة). وتنشأ الثغرة حين يُعيد التطبيق **بناء كائن برمجي كامل** من بايتات غير موثوقة، مما يتيح تنفيذ دوال داخلية أثناء إعادة البناء نفسها حتى قبل وصول البيانات لمنطق التطبيق.

## المتطلبات

- إتمام [LSN-008](../../L0_foundations/L0-08_backend-and-databases/lesson.md) و[LSN-011](../../L0_foundations/L0-11_encoding-signing-randomness/lesson.md) و[LSN-012](../../L0_foundations/L0-12_reading-source-code/lesson.md).

## الشرح النظري

### 1. مقارنة الصيغ التسلسلية (`OWASP`, `SRC-0044`)

| الصيغة / الآلية | طبيعتها | مستوى الخطر مع مدخل غير موثوق | البديل الآمن |
|---|---|---|---|
| **`JSON` + `Schema Validation`** | صيغة بيانات بحتة (نصوص/أرقام/قوائم/قواميس) | **منخفض جدًا** (لا تعيد بناء أصناف أو تنفّذ دوال) | هو المعيار الموصى به دائمًا |
| **`YAML` غير الآمن (`yaml.load`)** | قد يدعم وسوم إنشاء كائنات لغة التشغيل | **مرتفع جدًا** مع `Loader` غير مقيد | استخدام **`yaml.safe_load()`** حصريًا |
| **`Python pickle` / `marshal`** | تسلسل أصلي يستدعي دوال إعادة بناء داخلية | **حرج** — غير آمن لأي مدخل غير موثوق | منع `pickle` للبيانات الخارجية والانتقال إلى `JSON` |
| **`Java ObjectInputStream`** / **`PHP unserialize`** | إعادة بناء كائنات وأصناف على مسار الفئات (`Gadget Chains`) | **حرج** عند غياب قوائم بيضاء صارمة أو `JSON` | `JSON` أو تصفية فئات صارمة (`Look-ahead Filtering`) |

```mermaid
flowchart LR
    D["بيانات غير موثوقة من الشبكة/كوكي/طابور"] --> P{"ما المحلل المستخدم؟"}
    P -->|"Native Deserializer (pickle / yaml.load / ObjectInputStream)"| BAD["إعادة بناء كائنات غير مقيدة -> تنفيذ دوال جانبية"]
    P -->|"Data-Only Format (JSON / yaml.safe_load + Schema)"| GOOD["بيانات خام فقط -> تحقق من المخطط والأنواع"]
```

### 2. لماذا لا يكفي التحقق "بعد" إعادة التسلسل؟

يفترض البعض أنه يمكن استدعاء `pickle.loads(data)` ثم التحقق `if isinstance(obj, UserProfile):`. **هذا خطأ معماري فادح!** لأن كثيرًا من السلوكيات الجانبية الخطرة تُنفّذ **أثناء** عملية `loads()` نفسها وقبل أن تعود النتيجة لشرط `isinstance`!

### 3. متى يُضاف `HMAC` ولماذا لا يغني وحده عن `JSON`؟

إذا كان هناك نظام داخلي قديم لا يمكنه استبدال صيغة كائن موقتًا، فإن التحقق من **توقيع `HMAC` بمفتاح سري محفوظ في الخادم** (`LSN-011`) قبل أي `deserialize` يمنع العميل من التلاعب بالبايتات. لكن إذا تسرّب المفتاح أو أمكن الوصول لمنتج الرسالة، يعود الخطر؛ لذا تظل التوصية الأولى في `OWASP` (`SRC-0044`): **استخدام صيغ بيانات فقط (`JSON`)** مع `Schema Validation`.

```python
# غير آمن:
# state = pickle.loads(base64.b64decode(cookie_val))

# آمن: بيانات JSON بحتة + تحقق من النوع والمخطط + توقيع HMAC إذا كانت عند العميل
import json, hmac, hashlib

def load_verified_state(raw_json: bytes, sig: str, secret: bytes) -> dict:
    expected = hmac.new(secret, raw_json, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        raise ValueError("Invalid signature")
    obj = json.loads(raw_json.decode("utf-8"))
    if not isinstance(obj, dict) or set(obj.keys()) - {"theme", "lang"}:
        raise ValueError("Invalid schema")
    return obj
```

### 4. قائمة مراجعة سريعة عند اكتشاف بيانات متسلسلة

| السؤال | الإجابة المطلوبة لإثبات السلامة |
|---|---|
| هل الصيغة قابلة لاستبدالها بـ `JSON`؟ | نعم في الأغلب؛ تجنّب أي صيغة أصناف أصلية |
| هل جرى التحقق من `HMAC` أو `Signature` **قبل** التحليل؟ | شرط إلزامي عند تعذر الاستغناء المؤقت عن الصيغة القديمة |
| هل توجد حدود لحجم البيانات وعمق الكائنات؟ | تمنع استنزاف الذاكرة أو المعالج (`DoS`) |

## كيف تعمل الميزة طبيعيًا؟

عند حفظ تفضيلات المستخدم أو إرسال مهمة لطابور `Celery`/`Redis`، تُحوَّل الرسالة إلى **`JSON` صريح** يحوي معرّفات وقيمًا بسيطة فقط (`{"task":"send_email","order_id":42}`). يستقبلها العامل الخلفي، يتحقق من المخطط، ثم يجلب تفاصيل الطلب من قاعدة البيانات بنفسه.

## موضع الخلل وسببه

1. تخزين كائنات جلسة أو سلة تسوق بصيغة `pickle` أو `unserialize` أو `Java serialized` داخل كوكي أو حقل مخفي.
2. استدعاء `yaml.load(data)` في `Python` دون `SafeLoader`.
3. استخدام قوائم سوداء لأسماء الأصناف بدل الانتقال لـ `JSON` أو قائمة بيضاء صارمة.

## سيناريو واقعي (مفاهيمي)

أراد تطبيق تحليلات حفظ إعدادات لوحة الرسم في كوكي مرمّزة بـ `Base64` باستخدام `pickle` لتوفير وقت كتابة محوّل `JSON`. عند مراجعة الكود المصدري (`CAP-01`)، يُرصد استدعاء `pickle.loads` مباشرة على كوكي قادمة من العميل، وهو عيب معماري حرج (`CWE-502`) حتى لو لم يُسجّل أي خلل واضح في واجهة المستخدم.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث بـ `grep` عن `pickle.loads`, `yaml.load(`, `unserialize(`, `ObjectInputStream`, `readObject`, `BinaryFormatter`, `node-serialize`.
- **في الفحص الأسود (`Black-Box`):** لاحظ مؤشرات البايتات المرمزة في الكوكيز أو المعاملات (مع تجنب إرسال حمولات تنفيذ أوامر ضد خوادم الإنتاج!).

## خطوات التطبيق العملية

1. أكمل الدروس المفاهيمية والتمهيدية في قسم `Insecure Deserialization` بـ `PortSwigger Academy` (`LAB-010`).
2. راجع كود `Python` محلي وابحث عن `yaml.load` للتأكد من استبدالها بـ `yaml.safe_load`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-010` (`PortSwigger Academy — Deserialization`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-03.md](../../../04_solutions/SOL-L2-03.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر why `isinstance` بعد `loads` غير مجدية، وترصد دوال التسلسل الخطرة في الكود، وتستبدلها بـ `JSON + Schema (+ HMAC عند اللزوم)`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `Base64` قبل `pickle.loads` يخفي أو يحمي البيانات | `Base64` مجرد ترميز؛ لا يمنع التلاعب بالبايتات |
| الظن أن فحص `isinstance` بعد إعادة البناء يحمي التطبيق | قد تقع الآثار الجانبية أثناء `loads()` نفسها وقبل عودة الكائن |
| الإبلاغ عن استخدام `JSON.parse()` كثغرة `Deserialization RCE` | `JSON` صيغة بيانات بحتة لا تنفذ أصنافًا (خطرها المحتمل محدود بمنطق التطبيق أو `Prototype Pollution` عند الدمج) |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](http://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0044`: [OWASP Deserialization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) التمييز بين صيغ البيانات البحتة والتسلسل الأصلي للكائنات، (2) شرح فشل `isinstance` بعد `pickle.loads`، (3) استبدال `yaml.load`/`pickle` بتصميم آمن، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
