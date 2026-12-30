---
id: EX-008
title: Tiered Exercises for LSN-008 (Backend and Databases)
level: 0
module: MOD-00
prereqs: [LSN-008]
concepts: [backend, orm, sql, nosql, mass-assignment, authorization]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0029, SRC-0050]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-008` (نماذج `Backend` وقواعد البيانات)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L0-08.md](../../../04_solutions/SOL-L0-08.md).

## المستوى 1 — تمرين موجّه (`Guided`)

رتّب الطبقات التالية في معالجة طلب `PATCH /api/profile`:
`Database` · `Router` · `Controller` · `Middleware` · `ORM` · `JSON Serializer`.

ثم اذكر سؤالًا أمنيًا واحدًا يُفحَص عند طبقة `Controller` وسؤالًا آخر عند طبقة `ORM/Database`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى الدالة التوضيحية التالية:

```python
@app.patch("/api/v1/account")
def update_account():
    user = require_auth()
    data = request.get_json()
    for field, value in data.items():
        setattr(user, field, value)
    db.session.commit()
    return jsonify(user.to_dict())
```

- **تلميح محدود:** انظر كيف يتعامل الكود مع مفاتيح `JSON` الواردة ومع استجابة `to_dict()`.
- **المطلوب:** حدد مشكلتين أمنيتين مستقلتين، واكتب السبب الجذري، ثم عدّل الدالة مفاهيميًا لإغلاقهما.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

طرح مطور السؤال التالي: "استبدلنا كل استعلامات `SQL` بمكتبة `ORM` مع استعلامات معاملية؛ فلماذا ما زلنا بحاجة لاختبارات `Access Control` وللقوائم البيضاء في `ORDER BY`؟" قدّم إجابة تقنية دقيقة من نقطتين واضحتين.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك نقطة نهاية جديدة: `GET /api/v2/documents?sort={col}&id={doc_id}` مبنية على `SQLite` خلف `Middleware` تتحقق من المصادقة (`AuthN`) فقط، وتعيد `SELECT *` للمستند مع بيانات مالكه.

1. ما الثغرات المحتملة الثلاث التي تستحق الفحص على هذه النقطة دون أي افتراضات مسبقة؟
2. لكل خطر، وضّح الطبقة التي يحدث فيها (`Middleware`/`Controller`/`Query`/`Serializer`) والسبب الجذري.
3. اكتب تصميمًا آمنًا للنقطة يشمل: `Allowlist` لـ `sort`، استعلامًا معامليًا، شرط ملكية، وتصفية حقول الاستجابة.
