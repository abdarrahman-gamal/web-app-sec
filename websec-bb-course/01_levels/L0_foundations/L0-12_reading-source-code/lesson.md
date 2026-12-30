---
id: LSN-012
title: Reading Source Code for Security (Source-to-Sink and Architecture Review)
level: 0
module: MOD-00
prereqs: [LSN-005, LSN-007, LSN-008, LSN-011]
concepts: [source-code-review, taint-tracking, source-to-sink, authz-review, config-review, threat-modeling]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0025, SRC-0026, SRC-0029]
status: complete
verified: 2026-12-30
---

# `LSN-012`: قراءة الكود المصدري للأمن وتتبّع `Source-to-Sink`

بعد هذا الدرس ستستطيع دخول أي مستودع ويب مفتوح المصدر (`Python`, `JavaScript`, أو قراءة أساسيات `C` عند تحليل مكتبات أو معالجات)، ورسم خريطة نقاط الدخول (`Routes/Endpoints`)، وتطبيق أسلوب **المراجعة الموجهة (`Source-to-Sink`)** للعثور على فجوات `AuthZ` والحقن والتهيئة دون الغرق في قراءة آلاف الأسطر غير المهمة.

## الهدف التعليمي

أقوى ميزة تنافسية تميز باحث الأمن المحترف عن مستخدمي الأدوات السطحيين هي القدرة على قراءة الكود. سواء عند البحث في المشاريع مفتوحة المصدر (`CAP-01`)، أو مراجعة حزم `JavaScript` في `Bug Bounty`، أو فحص هدف `CAP-02` المحلي، فإن قراءة الكود المصدري تختصر ساعات من التخمين وتجعلك تفهم السبب الجذري (`Root Cause`) مباشرةً.

## المتطلبات

- إتمام [LSN-005](../L0-05_linux-cli-minimum/lesson.md) و[LSN-007](../L0-07_javascript-for-testing/lesson.md) و[LSN-008](../L0-08_backend-and-databases/lesson.md) و[LSN-011](../L0-11_encoding-signing-randomness/lesson.md).
- معرفة أولية بقراءة `Python` و`C` (خلفية الدخول للكورس).

## الشرح النظري

### 1. استراتيجيتا مراجعة الكود: من الأعلى ومن الأسفل

| الاستراتيجية | كيف تبدأ؟ | ما الذي تكتشفه بأعلى كفاءة؟ |
|---|---|---|
| **من الأعلى للأسفل (`Top-Down`)** | ابدأ من ملفات `Routes` و`Middleware` وإعدادات المصادقة والتفويض | غياب `AuthN`/`AuthZ`، `BOLA`/`BFLA`، أخطاء منطق العمل، مسارات إدارية منسية |
| **من الأسفل للأعلى (`Bottom-Up / Sink-First`)** | ابحث بـ `grep` عن المصبات الحساسة (`Sinks`) ثم تتبع هل يصلها مدخل مستخدم | `SQLi`, `Command Injection`, `DOM XSS`, `XXE`, `Deserialization`, `Path Traversal` |

الجمع بين الطريقتين هو المعيار المهني: **لا يمكن لـ `grep` وحده اكتشاف غياب سطر تفويض (`BOLA`)!** الغياب لا يظهر بالبحث عن كلمة، بل بقراءة `Router` و`Controller` معًا.

```mermaid
flowchart LR
    M["استلام مستودع كود مصدري"] --> S1["1. قراءة README وملفات التهيئة و Dockerfile"]
    S1 --> S2["2. حصر نقاط الدخول (Routes / OpenAPI / Resolvers)"]
    S2 --> S3["3. مراجعة Top-Down: AuthN / AuthZ / Sessions"]
    S2 --> S4["4. مراجعة Bottom-Up: تتبع Source -> Sanitizer -> Sink"]
    S3 --> F["توثيق المرشحات في finding-note.md والتحقق محليًا فقط"]
    S4 --> F
```

### 2. جدول الكلمات الدلالية عند البحث الأولي (`Sink-First`)

| العائلة | أنماط مفيدة في `Python` / `Node.js` / `C` | ما الذي تتحقق منه فور العثور عليها؟ |
|---|---|---|
| `SQLi` | `execute(`, `f"SELECT`, `raw(`, `sequelize.query` | هل تُمرَّر القيم كمعاملات منفصلة أم بالدمج النصي؟ |
| `OS Command` | `os.system`, `subprocess.`, `shell=True`, `exec(` | هل يصلها مدخل خارجي؟ وهل يوجد `shell=True`؟ |
| `Templates / SSTI` | `render_template_string`, `Template(`, `ejs.render` | هل مدخل المستخدم داخل **نص القالب** أم قيمة معطاة له؟ |
| `Files / Traversal` | `open(`, `send_file`, `path.join`, `fs.readFile` | هل جرى التحقق من `Canonical Path` وحصره داخل المجلد المسموح؟ |
| `XML / XXE` | `xml.etree`, `lxml`, `DocumentBuilder` | هل عُطِّلت `DTD` والكيانات الخارجية؟ |
| `Deserialization` | `pickle.loads`, `yaml.load`, `unserialize` | هل يُستخدم محلل آمن (`yaml.safe_load` / `JSON`) أم محلل كائنات خطير؟ |
| `Client DOM` | `innerHTML`, `dangerouslySetInnerHTML`, `postMessage` | هل يُستخدم `textContent` وتطابق `===` للـ `origin`؟ |
| `Crypto / Secrets` | `random.`, `Math.random`, `md5`, `SECRET_KEY =` | هل المصدر `CSPRNG`؟ وهل توجد أسرار مدمجة؟ |
| `C` Memory Safety (إدراك أولي) | `strcpy`, `sprintf`, `gets` | تُذكر هنا كإشارة إلى أن دوال `C` غير المقيدة بالطول تُسبب تجاوز الذاكرة في المكتبات المحلية (خارج عمق الويب الأساسي) |

### 3. نموذج التتبع (`Taint Tracking`: `Source → Transform → Sink`)

عند مراجعة أي دالة مشبوهة، اسأل أربعة أسئلة ثابتة:
1. **ما الـ `Source`؟** هل يتحكم فيه المستخدم (`query`, `body`, `headers`, `cookies`, `path`, `uploaded filename`, `webhook`)؟
2. **هل توجد أي تحويلات أو فحوصات؟** مثل تحويل لعدد صحيح `int()`, قائمة بيضاء `Allowlist`, تعقيم `Sanitizer`, أو استعلام معاملي.
3. **هل الفحص قابل للالتفاف أو ناقص؟** (مثال: فحص الامتداد بدل النوع والمكان، أو فحص `includes()` بدل مطابقة `===`).
4. **هل يصل إلى `Sink` حساس، وما السياق الفعلي؟** (مثال: إذا كان `DEBUG=True` معطلًا في الإنتاج أو الدالة لا يُستدعى مسارها أبدًا، فهو ليس خللًا قابلًا للتحقق بل تحسين دفاعي).

### 4. مثال تطبيقي كامل (مراجعة دالة واحدة)

```python
@app.get("/api/files/download")
def download_file():
    name = request.args.get("name", "")
    user = require_auth()
    base = "/srv/uploads"
    full_path = os.path.join(base, name)
    return send_file(full_path)
```

- **`Top-Down` (`AuthZ`):** توجد `require_auth()`، لكن **لا يوجد أي تحقق من أن `user` يملك الملف المطلوب** (`IDOR/BOLA`).
- **`Bottom-Up` (`Path`):** `Source` هو `name`، و`Sink` هو `send_file(full_path)`. دالة `os.path.join` لا تمنع تجاوز المجلد الأساسي إذا بدأ `name` بـ `/` أو تضمن `../`! **الحل الجذري:** استخدام معرّف عشوائي (`UUID`) مرتبط بسجل ملكية في قاعدة البيانات، والتحقق من أن المسار المطلق المطبَّع (`os.path.realpath`) يبدأ ببادئة مجلد الرفع الآمن (`commonpath`).

## كيف تعمل الميزة طبيعيًا؟

في المراجعة المهنية المنظمة لمستودع تطبيق ويب، يبدأ المراجع بقراءة `requirements.txt` / `package.json` لفهم الأطر وإصداراتها، ثم ملف التهيئة المركزي، ثم يضع جدولًا لكل `Route` ويضيف أمام كل مسار أربعة أعمدة: **`AuthN?` | `AuthZ/Owner?` | `Input Validation?` | `Sensitive Sink?`**. هذا الجدول يكشف الفجوات المنطقية فورًا.

## موضع الخلل وسببه

تُخفي الأكواد الكبيرة العيوب عادةً في ثلاثة مواضع:
1. **المسارات الثانوية والاستثناءات:** مسار تصدير أو بحث أو `webhook` كُتب بسرعة خارج `Middleware` الرئيسية.
2. **التغييرات الحديثة أو الكود المنسوخ:** دالة قديمة أُعيد استخدامها في سياق جديد دون نفس قيود السياق الأول.
3. **الفرق بين التطوير والإنتاج:** تفعيل `debug` أو مفاتيح افتراضية في `config.py` أو `docker-compose.yml`.

## سيناريو واقعي (مفاهيمي)

عند مراجعة تطبيق مفتوح المصدر (`CAP-01`)، أمضى متعلّم ساعتين يبحث عن `SQLi` دون نتيجة لأن الفريق يستخدم `ORM` سليمًا. لكن عند التحول إلى مراجعة **`Top-Down`** لملف `routes.py`، لاحظ أن 19 نقطة نهاية تحمل المزخرف `@require_role("admin")` بينما النقطة العشرون `POST /api/admin/export-logs` نسيت ذلك المزخرف واكتفت بـ `@login_required`! تلك هي بالضبط قوة الجمع بين الأسلوبين (`BFLA`).

## طرق الاكتشاف (المصرح بها)

- استخدم `git clone` على مستودعات تدريبية أو مفتوحة المصدر مصرح بدراستها (مثل `Juice Shop`, `VAmPI`, أو هدف `CAP-01`).
- استخدم `grep -rn` لبناء خريطة المسارات والمصبات.
- **قاعدة صارمة:** إذا عثرت على خلل حقيقي في مشروع مفتوح المصدر حي، لا تختبره على خوادم لا تملكها؛ اتبع سياسة الإفصاح المسؤول (`SECURITY.md` أو `VDP`) فقط.

## خطوات التطبيق العملية

1. خذ مجلد مشروع ويب تعليمي صغير محليًا (أو ملفات كود تجريبية).
2. أنشئ جدول تدقيق بسيط للـ `Routes` بأربعة أعمدة: `Path | AuthN | AuthZ | Sensitive Sinks`.
3. طبّق 3 استعلامات `grep` من الجدول أعلاه، وتتبع كل نتيجة من `Source` حتى `Sink` مع استبعاد النتائج غير الحقيقية (`False Positives`).
4. وثّق أي خلل مؤكد باستخدام قالب [finding-note.md](../../../08_templates/finding-note.md).

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-003` (`OWASP Juice Shop`) لاحقًا عند تشغيل `Docker`، بالإضافة إلى `CAP-01` لمراجعة الكود المصدري المفتوح. يمكنك ممارسة المراجعة الساكنة فورًا على أي شيفرة `Python`/`JS` محلية دون `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L0-12.md](../../../04_solutions/SOL-L0-12.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تستخدم المراجعتين `Top-Down` و`Bottom-Up` معًا، وتميز `False Positives` عن الفجوات الحقيقية، وتكتشف **الأخطاء الناتجة عن غياب ضابط** (مثل `BFLA`/`BOLA`) لا فقط الكلمات الخطرة الظاهرة.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الاعتماد على البحث عن كلمات خطرة (`grep`) وحده | يفشل في اكتشاف **غياب** فحوصات التفويض (`IDOR`/`BOLA`/`BFLA`) |
| الإبلاغ عن كل ظهور لدالة مثل `eval` أو `subprocess` كثغرة | تحقق أولًا: هل يصلها مدخل مستخدم غير موثوق (`Source`)؟ وهل هي أصلًا مستدعاة في الإنتاج؟ |
| تجاهل ملفات التهيئة (`config`, `Dockerfile`, `.env.example`, `CORS`) | كثير من الأخطاء المعمارية (`Debug Mode`, `Permissive CORS`, `Weak Default Key`) تعيش في التهيئة لا في منطق الدوال |
| قراءة المشروع كاملًا من السطر 1 إلى النهاية | ابدأ بـ `Routes` و`Auth` و`Sinks` لتفهم الصورة الكبرى وتصل للثغرات بسرعة |

## مصادر مرجعية محققة

- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/) (قائمة المتطلبات المرجعية أثناء مراجعة الكود).
- `SRC-0026`: [OWASP WSTG](https://owasp.org/projects/web-security-testing-guide) (منهجية المراجعة والتحقق).
- `SRC-0029`: [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس—وتكون أنهيت محتوى المستوى التأسيسي **`L0`** بالكامل—إذا استطعت: (1) التمييز بين `Top-Down` و`Bottom-Up` مع مثال لكل منهما، (2) مراجعة ملف `Routes` جديد واكتشاف مسار يفتقر إلى `AuthZ` وآخر يضم `Sink` حساسًا مع تتبع `Source-to-Sink`، و(3) تحقيق `>= 4/5` في [self-check.md](self-check.md) ثم اجتياز بوابة `G-L0` (`ASM-001`).
