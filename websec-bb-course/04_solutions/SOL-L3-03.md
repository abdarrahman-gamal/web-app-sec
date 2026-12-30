---
id: SOL-051
title: Isolated Solutions for LSN-051 Exercises and Self-Check
level: 3
module: SOL
prereqs: [LSN-051]
concepts: [solutions, bola, bfla]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-051`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `BFLA` (`API5:2023`).
2. `BOLA` (`API1:2023`).
3. `BOPLA` (`API3:2023`).

### المستوى 2 (`Limited Hints`)
1. **`BOLA` جماعية:** غياب شرط `AND owner_id = ?` في جملة `DELETE` مما يتيح حذف ملاحظات مستخدمين آخرين!
2. **خلل موارد/تحقق:** غياب حد أقصى لطول `ids` وفحص كونها أعدادًا صحيحة.
- **النسخة الآمنة:**

```python
ids = [int(x) for x in request.json.get("ids", [])][:50]
if not ids:
    return {"error": "empty"}, 400
placeholders = ",".join("?" for _ in ids)
cur = db.execute(f"DELETE FROM notes WHERE owner_id = ? AND id IN ({placeholders})", [current_user.id, *ids])
return {"deleted": cur.rowcount}
```

### المستوى 3 (`No Hints`)
لأن المطورين يضيفون مسارات وطرقًا جديدة أسبوعيًا؛ المراجعة اليدوية الواحدة تلتقط لحظة واحدة فقط، بينما اختبارات `(Role × Method × Object)` في `CI/CD` تفشل فورًا إذا أُضيف مسار جديد بلا شرط تفويض (`Regression Prevention`).

### المستوى 4 (`Composite & Unfamiliar Target`)
- `GET /api/employees/{id}`: `Employee` (سجله فقط `200`، غيره `403/404`)؛ `Manager` (فريقه فقط)؛ `HR_Admin` (الجميع وفق `Response DTO`).
- `PUT /api/employees/{id}/salary`: `Employee`/`Manager` (`403 Forbidden` — `BFLA`)؛ `HR_Admin` (`200` مع `Request DTO` وسجل تدقيق).
- `POST /api/reports/export`: اشتراط دور مسموح + التحقق من نطاق البيانات داخل التقرير (`BOLA`/`Cross-Tenant`).

## حلول `self-check.md`

1. `BOLA`: وصول لكائن/سجل لا يملكه المستخدم؛ `BFLA`: تنفيذ وظيفة/طريقة تتجاوز مستوى دوره.
2. رفض جميع الطلبات تلقائيًا ما لم يوجد قرار تفويض صريح يسمح بالدور والمورد.
3. لأن المطور قد ينسى تمرير `owner_id` لكل عنصر داخل المصفوفة المرسلة في المسار الجماعي.
4. لأن كثيرًا من الأخطاء تقع عند حماية `GET` ونسيان التحقق في `PUT`/`PATCH`/`DELETE`.
5. اختبارات تكامل آلية لمصفوفة `(Role × Method × Object)` تعمل في `CI/CD` عند كل تحديث.
