---
id: EX-012
title: Tiered Exercises for LSN-012 (Reading Source Code)
level: 0
module: MOD-00
prereqs: [LSN-012]
concepts: [source-code-review, top-down, bottom-up, source-sink, bfla]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0025, SRC-0026]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-012` (قراءة الكود المصدري للأمن)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L0-12.md](../../../04_solutions/SOL-L0-12.md).

## المستوى 1 — تمرين موجّه (`Guided`)

لكل من الحالات التالية، هل تبدأ مراجعتها بأسلوب **`Top-Down`** أم **`Bottom-Up`**؟ ولماذا؟
1. البحث عن مسار إداري نُسي فيه فحص الدور (`BFLA`).
2. التحقق مما إذا كان التطبيق يضم استدعاءات `yaml.load` أو `pickle.loads` غير آمنة.
3. اكتشاف ما إذا كان أحد المسارات يسمح بقراءة سجل مستخدم آخر (`BOLA`).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى مقتطف `Flask` التالي:

```python
@app.get("/api/admin/users")
@login_required
def list_users():
    return jsonify(db.get_all_users_public())

@app.get("/api/admin/audit-export")
@login_required
@require_role("admin")
def export_audit():
    fmt = request.args.get("fmt", "csv")
    return build_export(fmt)
```

- **تلميح محدود:** قارن المزخرفات (`Decorators`) على المسارين.
- **المطلوب:** سمّ الخلل الأمني، واشرح لماذا تفشل أداة `grep` السطحية في اكتشافه غالبًا، واكتب الإصلاح المحدد.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

راجع الدالة التالية واكتب: `Source`، `Sink`، هل هي ثغرة حقيقية أم `False Positive`؟ وعلّل قرارك بدقة:

```python
def run_health_check():
    # Static internal check invoked by cron only
    return subprocess.run(["/usr/bin/uptime"], shell=False, capture_output=True)
```

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك مقتطف من وحدة تحميل تقارير في تطبيق تجريبي جديد:

```python
@app.get("/api/reports/<report_name>")
@login_required
def get_report(report_name):
    target = os.path.join("/srv/reports", report_name)
    data = open(target, "r", encoding="utf-8").read()
    return render_template_string("<h1>Report</h1><pre>" + data + "</pre>")
```

1. أنشئ جدول مراجعة سريع للمخاطر الموجودة في هذا المقتطف (**≥ 3 مخاطر مستقلة** من عائلات مختلفة!).
2. حدد `Source` و`Sink` والسبب الجذري لكل خطر.
3. اكتب نسخة معمارية آمنة تعالج جميع المخاطر معًا.
