---
id: SOL-012
title: Isolated Solutions for LSN-012 Exercises and Self-Check
level: 0
module: SOL
prereqs: [LSN-012]
concepts: [solutions, source-code-review]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0025, SRC-0026]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-012`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. **`Top-Down`** — لأن الخلل يكمن في **غياب** ضابط `AuthZ` في تعريف المسار (`Router/Decorator`).
2. **`Bottom-Up`** — لأن الدالة نفسها (`yaml.load`/`pickle.loads`) نمط محدد يمكن العثور عليه بالبحث النصي ثم تتبع مصدر بياناته.
3. **`Top-Down`** — يتطلب قراءة منطق الملكية داخل `Controller` وشرط الاستعلام لكل مسار مورد.

### المستوى 2 (`Limited Hints`)
- **الخلل الأمني:** `BFLA` (`Broken Function Level Authorization` — `API5:2023` / `A01:2025`).
- **السبب:** المسار `/api/admin/users` يتحقق من تسجيل الدخول (`@login_required`) فقط دون `@require_role("admin")`، بينما مسار التصدير الإداري يطبّق الشرط. لا تستطيع `grep` السطحية اكتشاف **غياب** سطر من الكود.
- **الإصلاح:** إضافة `@require_role("admin")` إلى `/api/admin/users` واعتماد سياسة رفض افتراضي مركزية لكل بادئة `/api/admin/*` مع اختبارات وحدة للتفويض.

### المستوى 3 (`No Hints`)
- **الحكم:** **`False Positive`** (ليس ثغرة حقن أوامر).
- **التعليل:** لا يوجد `Source` خارجي يتحكم فيه المستخدم أصلًا؛ الأمر مصفوفة ثابتة `["/usr/bin/uptime"]` ومع `shell=False` وتُشغّل عبر مهمة نظام داخلية لا مدخلات خارجية فيها. الإبلاغ عنها لمجرد وجود كلمة `subprocess` سيكون إنذارًا كاذبًا.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. **ثلاث مخاطر مستقلة:**
   - **`Path Traversal / LFI`:** دمج `report_name` عبر `os.path.join` ثم `open()` بلا تطبيع أو تقييد مسار.
   - **`BOLA / Broken Access Control`:** `@login_required` فقط بلا تحقق أن المستخدم يملك ذلك التقرير.
   - **`SSTI` / `XSS`:** دمج محتوى الملف `data` مباشرةً داخل `render_template_string()`! إذا احتوى التقرير صياغة قالب أو وسوم `HTML` ستُفسَّر على الخادم أو المتصفح.
2. **المصادر والمصبات:** `report_name` ← `open(target)` و`data` ← `render_template_string(...)`.
3. **التصميم الآمن:**
   - تمرير معرّف تقرير (`report_id`) والتحقق من ملكيته في قاعدة البيانات (`WHERE id = ? AND owner_id = ?`).
   - استخدام مسار مطلق مخزّن بالخادم أو التحقق عبر `os.path.realpath` و`os.path.commonpath([BASE_DIR, resolved]) == BASE_DIR`.
   - استخدام قالب منفصل مع تفعيل `Auto-Escaping` وتمرير البيانات كمتغير (`render_template("report.html", body=data)`) بدل دمجها نصيًا.

## حلول `self-check.md`

1. `Top-Down` يبدأ من `Routes` و`Middleware` والصلاحيات لاكتشاف العيوب المنطقية وغياب الضوابط؛ `Bottom-Up` يبدأ بالبحث عن المصبات الحساسة (`Sinks`) ثم يتتبع وصول مدخلات غير موثوقة إليها.
2. `Path | AuthN | AuthZ | Sensitive Sinks`.
3. لأن `BOLA`/`BFLA` تنتجان غالبًا عن **غياب** شرط ملكية أو دور، وليس عن استدعاء دالة معينة يسهل البحث عنها بالكلمة.
4. لأن `os.path.join` تتجاهل المجلد الأساسي إذا بدأ المدخل بمسار مطلق (`/etc/...`) ولا تمنع التسلسل النسبي `../` دون تطبيع وتحقق `commonpath`.
5. عدم اختبارها على خوادم لا تملكها، وقراءة سياسة الإفصاح المسؤول (`SECURITY.md` أو `VDP`) للإبلاغ عنها بحسن نية عبر القناة الرسمية فقط.
