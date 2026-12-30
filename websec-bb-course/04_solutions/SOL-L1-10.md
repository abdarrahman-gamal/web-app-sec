---
id: SOL-022
title: Isolated Solutions for LSN-022 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-022]
concepts: [solutions, path-traversal]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0079]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-022`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `Path Traversal`: قراءة أو كتابة ملف خارج المجلد المسموح كبيانات. `LFI`: تضمين الملف داخل مفسّر اللغة أو القالب.
- `realpath()` تحلّ الروابط الرمزية (`Symlinks`) إلى المسار الحقيقي على القرص، بينما `abspath()` تعالج الصيغة النصية فقط دون حل `Symlinks`.

### المستوى 2 (`Limited Hints`)
1. `replace("../", "")` غير تكرارية وقابلة للالتفاف بنص مركّب.
2. `target.startswith("/srv/docs")` تقبل مجلدًا مجاورًا مثل `/srv/docs_private`.
3. استخدام `abspath` بدل `realpath` يغفل `Symlinks`، كما يغيب فحص `AuthZ` واستخدام `commonpath`.
- **النسخة الصحيحة:** استخدام `UUID` للبحث بقاعدة البيانات مع التحقق من الملكية + `os.path.realpath` + `os.path.commonpath([BASE_REAL, candidate]) == BASE_REAL`.

### المستوى 3 (`No Hints`)
لأنها تفصل **المدخل الخارجي** عن **نظام الملفات تمامًا**؛ فلا يلامس أي نص قادم من المستخدم مسار القرص أصلًا، ويتيح ذلك ربط كل ملف بصلاحيات مستخدمه بدقة.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. (أ) `Path Traversal` بسبب دمج `lang` مباشرةً؛ (ب) خطر تفسير المتصفح لنوع محتوى غير متوقع (`MIME Sniffing`) بسبب غياب `nosniff`.
2. تقييد `lang` بقائمة بيضاء `ALLOWED_LANGS = {"ar", "en"}` مع قيمة افتراضية عند الرفض، وإرسال `Content-Disposition: attachment` و`X-Content-Type-Options: nosniff` و`Content-Type` صريح.

## حلول `self-check.md`

1. يقبل أي مجلد مجاور يبدأ بنفس الاسم مثل `/srv/files_backup`.
2. `abspath` تطبع مسارًا مطلقًا نصيًا فقط؛ `realpath` تتبع الروابط الرمزية أيضًا للوصول للمسار الفعلي.
3. في `Python`، إذا بدأ المعامل الثاني بـ `/` فإن `os.path.join` تتجاهل المجلد الأساسي تمامًا وتُرجع `/etc/hosts`!
4. لأن مستخدمًا قد يطلب ملفًا صحيحًا داخل المجلد نفسه لكنه يخص مستخدمًا آخر (`IDOR`).
5. `Content-Disposition: attachment` و`X-Content-Type-Options: nosniff`.
