---
id: SOL-020
title: Isolated Solutions for LSN-020 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-020]
concepts: [solutions, command-injection]
labs: [LAB-006]
assessment: ASM-002
sources: [SRC-0043]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-020`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. استخدام مكتبة أصلية باللغة (الأقوى — يزيل سطح أوامر النظام تمامًا).
2. `subprocess.run(..., shell=False)` مع `Allowlist` و`--` (يمنع تفسير الـ `Shell` ويحدّ الخيارات).
3. التشغيل بـ `non-root` داخل حاوية معزولة (دفاع عمق يقلل الأثر ولا يمنع الخلل نفسه).
4. حظر `;` فقط (الأضعف — قائمة سوداء هشة تتجاهل باقي الرموز والمشغلات).

### المستوى 2 (`Limited Hints`)
رغم `shell=False`، يظل الخطر **`Argument Injection`** (تمرير قيمة تبدأ بـ `-` تفسرها الأداة كخيار تحكم) إضافة لخطر **`Path Traversal`** إذا سمح `filename` بالتنقل خارج المجلد. **الإصلاح:** التحقق بقائمة بيضاء أو `UUID`، فرض مسار مطلق ضمن `BASE_DIR` عبر `realpath`/`commonpath`، وإضافة `--` قبل الوسائط.

### المستوى 3 (`No Hints`)
التحقق في `JavaScript` بالمتصفح يمكن تجاوزه كليًا بإرسال طلب `HTTP` مباشر للخادم عبر `Proxy` أو `curl`. لذا لا يوفر أي حماية لـ `child_process.exec()` الذي يعمل على الخادم.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. الموضع **أ** `False Positive` (لا يوجد مدخل مستخدم أصلًا، مصفوفة ثابتة، و`shell=False`). الموضع **ب** خلل حقيقي (`os.system` مع دمج نصي لمدخل غير موثوق).
2. **الإصلاح:** استبدال `os.system` بمكتبة ضغط أصلية (`zipfile`/`tarfile` بحذر من `Zip Slip`) أو `subprocess.run(["/usr/bin/archive-tool", "--out", safe_path, "--", safe_folder], shell=False)` مع `Allowlist` لـ `out_name` وتشغيل الحاوية كمستخدم `non-root`.
3. **`Retest`:** التحقق في الكود وفي اختبار الوحدة من رفض أي قيمة تحوي رموزًا غير مسموحة أو تبدأ بـ `-`، وبقاء الوظيفة الشرعية سليمة بأسماء مطابقة لـ `Allowlist`.

## حلول `self-check.md`

1. تمرير مدخل غير موثوق إلى مفسّر أوامر (`Shell`) مما يسمح بتفسير الرموز الخاصة كأوامر إضافية.
2. `exec()` يشغّل الأوامر عبر `Shell` نصيًا؛ بينما `execFile` يستدعي الملف التنفيذي مباشرة بمصفوفة معاملات دون `Shell`.
3. تمرير معاملات تبدأ بـ `-` أو `--` تفسرها الأداة نفسها كخيارات تحكم رغم غياب الـ `Shell`.
4. لأنه يُلغي طبقة مفسّر الأوامر والأدوات الخارجية بالكامل من مسار تنفيذ البيانات.
5. كدفاع عمق (`Defense in Depth`) لتقليل الضرر المحتمل (`Blast Radius`) لو ظهرت ثغرة مستقبلية في الكود أو إحدى المكتبات.
