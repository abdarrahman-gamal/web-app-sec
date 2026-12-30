---
id: CHK-022
title: Self-Check for LSN-022 (Path Traversal and LFI)
level: 1
module: MOD-02
prereqs: [LSN-022]
concepts: [path-traversal, self-check]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0079]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-022`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-10.md](../../../04_solutions/SOL-L1-10.md).

1. ما العيب الأساسي في دالة `target.startswith("/srv/files")` دون فاصل مجلد؟
2. ما الفرق بين `os.path.abspath()` و`os.path.realpath()`؟
3. **(نقلي)** ماذا تفعل `os.path.join("/srv/files", "/etc/hosts")` في `Python` ولماذا يُعَدّ ذلك فخًا شائعًا؟
4. **(نقلي)** لماذا لا يغني إصلاح `Path Traversal` عن التحقق من ملكية الملف (`AuthZ`)؟
5. **(نقلي)** ما الترويستان الموصى بهما عند إرجاع ملف مستخدم للتنزيل الآمن؟

**معيار الاجتياز:** `>= 4/5`.
