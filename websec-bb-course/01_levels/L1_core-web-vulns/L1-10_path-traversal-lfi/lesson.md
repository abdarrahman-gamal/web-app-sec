---
id: LSN-022
title: Path Traversal and Local File Inclusion (Canonicalization and Safe Storage)
level: 1
module: MOD-02
prereqs: [LSN-005, LSN-012]
concepts: [path-traversal, lfi, cwe-22, canonicalization, commonpath, uuid-mapping]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0063, SRC-0079]
status: complete
verified: 2026-12-30
---

# `LSN-022`: تخطي المسارات (`Path Traversal` و`LFI` — `CWE-22`)

بعد هذا الدرس ستستطيع شرح كيفية عمل نظام المسارات النسبية والمطلقة، وتحديد الفرق بين `Path Traversal` (قراءة أو كتابة خارج المجلد) و`LFI` (تضمين ملف محلي في التنفيذ)، وفهم لماذا تفشل المرشحات النصية البسيطة، وتطبيق **التصميم المرجعي الآمن (خريطة معرّفات `UUID` + `Canonicalization` + `commonpath`)**.

## الهدف التعليمي

تتعامل أغلب تطبيقات الويب مع الملفات: صور المنتجات، فواتير `PDF`، مرفقات التذاكر، أو ملفات اللغة (`en.json`). عندما يبني الخادم مسار نظام الملفات مباشرةً من اسم يرسله المستخدم، قد يتجاوز القارئ حدود المجلد المخصص ليصل إلى ملفات إعدادات أو أسرار غير مصرح بقراءتها.

## المتطلبات

- إتمام [LSN-005](../../L0_foundations/L0-05_linux-cli-minimum/lesson.md) و[LSN-012](../../L0_foundations/L0-12_reading-source-code/lesson.md).

## الشرح النظري

### 1. كيف يتشكل الخطر؟ (`PortSwigger`, `SRC-0079`)

عند دمج مجلد أساس (مثل `/srv/downloads`) مع قيمة يتحكم بها المستخدم:
- قد تحتوي القيمة على تسلسل تنقل نسبي للأعلى (`..`).
- قد تبدأ بمسار مطلق (مثل `/...`) فتتجاهل دالة `os.path.join` في `Python` المجلد الأساسي كليًا!
- قد تمر عبر طبقات ترميز متعددة أو اختلاف فواصل (`/` و`\`) أو روابط رمزية (`Symlinks`).

```mermaid
flowchart LR
    U["معلمة ملف غير موثوقة"] --> J["بناء المسار"]
    J --> BAD["غياب التطبيع/التحقق -> الخروج عن BASE_DIR"]
    J --> GOOD["1. مطابقة معرّف UUID من قاعدة البيانات\n2. realpath() للمسار الكامل\n3. التحقق عبر commonpath == BASE_DIR"]
```

### 2. الفرق بين `Path Traversal` و`LFI`

| المصطلح | ما الذي يفعله التطبيق المعيب؟ | الأثر النموذجي |
|---|---|---|
| **`Path Traversal` (`CWE-22`)** | يقرأ أو يكتب ملفًا خارج المجلد المسموح كبيانات | قراءة إعدادات/أسرار أو الكتابة فوق ملفات أخرى (`Arbitrary File Read/Write`) |
| **`LFI` (`Local File Inclusion`)** | يضمّن الملف المحلي داخل مفسّر اللغة أو القالب (مثل `include` في بعض اللغات) | قراءة ملفات وقد تتصاعد لتنفيذ شيفرة إن استُضيف محتوى قابل للتفسير |
| **خطر متقاطع مع `IDOR`** | حتى داخل `BASE_DIR` الصحيح، قد يقرأ مستخدم ملف مستخدم آخر | يتطلب ربط كل ملف بسجل ملكية (`owner_id`) في قاعدة البيانات |

### 3. لماذا تفشل المرشحات النصية البسيطة؟

- **حذف تسلسل `../` مرة واحدة غير تكراري:** قد يعيد التركيب الداخلي للنص إنتاج التسلسل نفسه بعد الحذف.
- **إغفال الترميز المزدوج أو اختلاف الفواصل** بين `Windows` و`Linux` أو بين `Proxy` وخادم التطبيق.
- **الاعتماد على `startswith(BASE_DIR)` دون فاصل مجلد:** خطأ كلاسيكي شهير! إذا كان `BASE_DIR = "/srv/files"`، فإن `"/srv/files_private/secret".startswith("/srv/files")` يعيد **`True` بالخطأ!** الحل هو `os.path.commonpath([base, target]) == base`.
- **إغفال الروابط الرمزية (`Symlinks`):** يجب استخدام `os.path.realpath()` لا `abspath()` فقط لتتبع المسار الفعلي على القرص.

### 3.1 تباين أنظمة التشغيل وطبقة الترميز (`Cross-Platform & Proxy Notes`)

تختلف قواعد أنظمة الملفات بين `Linux` (حساس لحالة الأحرف ويعتمد `/` فاصلًا) و`Windows` (قد يقبل `/` و`\` معًا وله أسماء أجهزة محجوزة). وإذا كان التطبيق يقف خلف `Reverse Proxy` أو `API Gateway`، فقد تفك إحدى الطبقات ترميز `URL` بينما لا تفعل الأخرى (`Parser Discrepancy`). لهذا فإن فرض `UUID` مع `realpath()` و`commonpath()` على الخادم الخلفي هو الحل الوحيد المقاوم لاختلاف البيئات وطبقات التوجيه.

### 4. النمط الدفاعي الذهبي

```python
import os

BASE_DIR = os.path.realpath("/srv/public_docs")

def resolve_safe_path(file_id: str, db_map: dict) -> str:
    # الأفضل: لا تأخذ اسم الملف من المستخدم أصلًا، خذ معرّفًا وابحث في قاعدة البيانات
    stored_name = db_map.get(file_id)
    if not stored_name:
        raise FileNotFoundError("Unknown file")
    candidate = os.path.realpath(os.path.join(BASE_DIR, os.path.basename(stored_name)))
    if os.path.commonpath([BASE_DIR, candidate]) != BASE_DIR:
        raise PermissionError("Path escapes base directory")
    return candidate
```

## كيف تعمل الميزة طبيعيًا؟

يرفع المستخدم ملفًا فيخزنه التطبيق باسم عشوائي (`UUID`) داخل مخزن معزول (`Object Storage` أو مجلد خارج `Web Root`) ويسجّل الاسم الأصلي والملكية في قاعدة البيانات. وعند التحميل (`GET /api/files/{file_id}`), يتحقق الخادم من ملكية `file_id`، يقرأ الاسم المخزن من قاعدة البيانات، يطبّعه بـ `realpath` و`commonpath`، ويرسله مع رأس `Content-Disposition: attachment` و`X-Content-Type-Options: nosniff`.

## موضع الخلل وسببه

1. تمرير اسم ملف مباشر من `Query` أو `Path` إلى `open()` أو `readFile()` أو `send_file()`.
2. نسيان اختلاف سلوك `os.path.join()` عند تمرير مسار مطلق يبدأ بـ `/`.
3. استخدام `startswith` بدل `commonpath` أو إغفال `Symlinks`.
4. غياب `AuthZ` على الملفات المخزنة حتى مع صحة المسار.

## سيناريو واقعي (مفاهيمي)

تطبيق موارد بشرية يقدم مسار تنزيل نماذج `GET /download?tpl=leave.pdf`، واستعمل المطور `startswith("/srv/tpl")` لحماية المجلد بعد `os.path.abspath`. لكن بجانبه يوجد مجلد خاص `/srv/tpl_hr_backups`. لأن النص الثاني يبدأ بنفس البادئة النصية للأول، انهار شرط الحماية رغم وجود "محاولة تحقق". استبدال `startswith` بـ `os.path.commonpath` وإبقاء قائمة بيضاء للمعرّفات يزيل الثغرة جذريًا.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن `open(`, `send_file`, `fs.readFile`, `path.join`, `include`, `startswith(` وتأكد من التطبيع والربط بقاعدة البيانات.
- **في المختبرات (`LAB-007`):** طبّق تمارين `PortSwigger Path Traversal` داخل المختبر المعزول.
- **ضابط سلامة:** لا تحاول قراءة ملفات مفاتيح خاصة أو بيانات عملاء أو تهيئة إنتاج حقيقية في برامج `Bug Bounty`؛ اتبع قواعد البرنامج (`ROE`) وتوقف فور ظهور مؤشر يثبت تجاوز الحدود.

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `Path Traversal` على `PortSwigger Academy` (`LAB-007`).
2. اختبر محليًا في `Python` الفارق بين `startswith("/srv/tpl")` و`os.path.commonpath` على مسار `/srv/tpl_secret/a.txt`.
3. أعد تصميم دالة التحميل غير الآمنة في [exercises.md](exercises.md).

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-007` (`PortSwigger Academy — Path Traversal`, `SRC-0063`, `SRC-0079`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-10.md](../../../04_solutions/SOL-L1-10.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسّر فشل `startswith` و`os.path.join` وتصمّم حماية قائمة على `UUID` و`realpath` و`commonpath` و`AuthZ`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الاعتماد على حذف `../` نصيًا كإصلاح | هش جدًا؛ استعمل `Allowlist` / `UUID` + `realpath` + `commonpath` |
| استخدام `target.startswith(BASE_DIR)` بدون فاصل مسار | يسمح بمسار مجاور يحمل نفس البادئة (`BASE_DIR_secret`)؛ استعمل `commonpath` |
| نسيان `AuthZ` لأن المسار آمن من `Traversal` | قد يظل الملف قابلًا للتنزيل من مستخدم آخر (`IDOR`) |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](https://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).
- `SRC-0079`: [PortSwigger File Path Traversal](https://portswigger.net/web-security/file-path-traversal).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) التمييز بين `Path Traversal` و`LFI`، (2) شرح فخ `startswith` وسلوك `os.path.join` مع المسار المطلق، (3) كتابة دالة `resolve_safe_path` سليمة، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
