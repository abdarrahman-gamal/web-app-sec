---
id: SOL-023
title: Isolated Solutions for LSN-023 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-023]
concepts: [solutions, file-upload]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0042, SRC-0080]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-023`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `Content-Type` وحده لا يضمن شيئًا لأن العميل يتحكم به بحرية.
2. `UUID`: يمنع `Path Traversal` عبر الاسم واستبدال الملفات، لكنه لا يمنع `Stored XSS` أو المحتوى الخبيث داخل الملف.
3. `nosniff`: يمنع تخمين نوع المحتوى (`MIME Sniffing`)، لكنه لا يمنع تقديم ملف ضار صريح النوع.
4. `Object Storage` بنطاق منفصل: يعزل `Origin` ويمنع التنفيذ الخادمي، لكنه يحتاج أيضًا لضبط أذونات القراءة (`AuthZ`) وعدم كشف الروابط الخاصة.

### المستوى 2 (`Limited Hints`)
ملف `SVG` هو مستند `XML` قادر على حمل عناصر نشطة يفسرها المتصفح. عند عرضه مباشرة من نفس `Origin` التطبيق (`app.example.invalid`)، يمكن أن يؤدي إلى **`Stored XSS`** (حتى مع `UUID` ومع تعطيل `PHP`). **الإصلاح:** تحويله لصورة نقطية آمنة (`PNG`/`WebP`) أو منعه، وتقديم أي ملفات مرفوعة من نطاق منفصل مع `Content-Disposition: attachment` و`nosniff` و`CSP sandbox`.

### المستوى 3 (`No Hints`)
**`Zip Slip`** يحدث عندما يحتوي أرشيف `ZIP`/`TAR` ملفًا ذا مسار نسبي يتجاوز مجلد الفك المستهدف فيكتب فوق ملفات خارج المجلد. **الضوابط:** (1) التحقق من المسار النهائي لكل عنصر داخل الأرشيف باستخدام `realpath` و`commonpath` قبل استخراجه (ورفض الروابط الرمزية)، و(2) فرض حدود قصوى لعدد الملفات والحجم الإجمالي بعد فك الضغط (`Decompression Bomb Guard`).

### المستوى 4 (`Composite & Unfamiliar Target`)
1. قائمة بيضاء للامتدادات (`pdf`, `png`, `jpg`) + حد حجم `5MB` + فحص `Magic Bytes` وبنية الملف الفعلية.
2. إعادة ترميز الصور لإزالة `EXIF`، وتمرير `PDF` عبر `CDR`/فحص أمني، وإعادة التسمية لـ `UUID` والتخزين خارج `Web Root` في `Object Storage` معزول.
3. التحقق من `AuthZ` (لا يرى الطالب واجب غيره)، وتقديم الملف من نطاق منفصل مع `Content-Disposition: attachment` و`X-Content-Type-Options: nosniff` و`CSP: default-src 'none'; sandbox`.

## حلول `self-check.md`

1. لأن الامتدادات البديلة وحيل التهيئة يصعب حصرها كلها، بينما القائمة البيضاء تسمح فقط بما يتطلبه العمل فعلًا.
2. إزالة تأثير اسم الملف غير الموثوق (`Path Traversal`، استبدال ملفات، أحرف خاصة).
3. لأن `SVG` مستند `XML` قد يحمل محتوى ينفذه المتصفح تحت نفس `Origin` التطبيق (`Stored XSS`).
4. تجريد الملفات من البيانات الوصفية (`EXIF`) والمحتوى النشط وإعادة بنائها كنسخ نظيفة.
5. فحص التفويض (`AuthZ`/ملكية المرفق) وترويسات التقديم الآمنة (`nosniff`, `attachment`, ونطاق عزل منفصل).
