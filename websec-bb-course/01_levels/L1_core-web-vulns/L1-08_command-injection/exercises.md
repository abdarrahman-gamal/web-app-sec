---
id: EX-020
title: Tiered Exercises for LSN-020 (OS Command Injection)
level: 1
module: MOD-02
prereqs: [LSN-020]
concepts: [command-injection, cwe-78, shell-free, argument-injection]
labs: [LAB-006]
assessment: ASM-002
sources: [SRC-0043]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-020` (`OS Command Injection`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-08.md](../../../04_solutions/SOL-L1-08.md).

## المستوى 1 — تمرين موجّه (`Guided`)

رتّب الدفاعات التالية من **الأقوى** إلى **الأضعف** مع سطر تبرير لكل دفاع:
- حظر الرمز `;` فقط بقائمة سوداء.
- تجنب استدعاء أمر نظام واستخدام مكتبة أصلية في اللغة.
- تشغيل `subprocess.run(..., shell=False)` مع `Allowlist` و`--`.
- تشغيل التطبيق كمستخدم `non-root` داخل حاوية معزولة (كدفاع ثانوي).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى الدالة التالية:

```python
import subprocess

def export_pdf(filename: str):
    return subprocess.run(["/usr/bin/doc-export", filename], shell=False, capture_output=True)
```

- **تلميح محدود:** حتى مع `shell=False`، ماذا لو بدأ `filename` بـ `-` مثل خيار أداة؟
- **المطلوب:** حدد المخاطرة المتبقية (`Argument Injection` / مسار الملف) واكتب نسخة محسنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

وضّح لماذا قد يظن مطوّر أن وجود `regex` في `JavaScript` بالمتصفح يكفي لحماية استدعاء `child_process.exec()` في خادم `Node.js`، ولماذا ينهار هذا الافتراض تمامًا في التطبيق الفعلي.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أثناء مراجعة كود مصدري لتطبيق مفتوح المصدر (`CAP-01`)، وجدت موضعين:
- **الموضع أ:** `subprocess.run(["/usr/bin/date", "-u"], shell=False)` ضمن مسار `/health`.
- **الموضع ب:** `os.system(f"archive-tool --out {out_name} {folder}")` حيث يأتي `out_name` من معلمة طلب `POST`.
1. أي الموضعين `False Positive` وأيهما خلل حقيقي؟ برّر إجابتك.
2. اكتب إصلاحًا معماريًا شاملًا للموضع ب مع ضبط `Least Privilege` للحاوية.
3. ما خطوات `Retest` التي تتأكد من عدم بقاء أي تفسير للـ `Shell` أو خيارات الأداة؟
