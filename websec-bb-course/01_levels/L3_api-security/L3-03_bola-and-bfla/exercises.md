---
id: EX-051
title: Tiered Exercises for LSN-051 (BOLA and BFLA)
level: 3
module: MOD-05
prereqs: [LSN-051]
concepts: [bola, bfla, api1, api5, authorization-matrix]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027, SRC-0038, SRC-0039]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-051` (`BOLA` و`BFLA`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-03.md](../../../04_solutions/SOL-L3-03.md).

## المستوى 1 — تمرين موجّه (`Guided`)

صنّف الحالات إلى (`BOLA` / `BFLA` / `BOPLA`):
1. مستخدم عادي ينفذ `DELETE /api/admin/cache`.
2. مستخدم `A` يصدّر فاتورة مستخدم `B` عبر `POST /api/invoices/bulk-export`.
3. مستخدم `A` يعدّل حقل `is_verified` داخل ملفه الشخصي الخاص.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر للمقتطف التالي:

```python
@app.post("/api/v1/notes/bulk-delete")
@login_required
def bulk_delete():
    ids = request.json.get("ids", [])
    db.execute("DELETE FROM notes WHERE id IN (" + ",".join("?" for _ in ids) + ")", ids)
    return {"deleted": len(ids)}
```

- **تلميح محدود:** تحقق من ملكية **كل** سجل قبل الحذف ومن كون `ids` قائمة محدودة الحجم وأعداد صحيحة.
- **المطلوب:** حدد الخلل الأساسي (`BOLA`) والخلل الإضافي في الموارد، واكتب النسخة الآمنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ **اختبارات التكامل الآلية (`Integration Tests`) لمصفوفة `(Role × Method × Object)`** داخل `CI/CD` أهم من مراجعة يدوية واحدة عند الإطلاق؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق `API` لإدارة موارد بشرية يضم أدوار: `Employee`, `Manager`, `HR_Admin`. المسارات: `GET /api/employees/{id}`، `PUT /api/employees/{id}/salary`، و`POST /api/reports/export`.
1. ابنِ مصفوفة تفويض `(Role × Method × Object)` واكتب **3 طلبات اختبار خام** (`Create/Attach`, `Bulk Array`, `Nested Org/Item`) بين حسابين تجريبيين.
2. **المهمة العملية (`Hunting-First`):** اضبط **`Autorize`** مع **`Enforcement Detector`** على `VAmPI`/`crAPI` (أو تطبيق محلي من `Builder Labs`) وأثبت ثغرة `BOLA`/`BFLA` واحدة بطلبي `user_a`/`user_b` الخامين + ملخص `Triage` موجز *(ضوابط التصميم إضافة اختيارية +1)*.
