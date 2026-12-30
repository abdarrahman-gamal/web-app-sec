---
id: SOL-008
title: Isolated Solutions for LSN-008 Exercises and Self-Check
level: 0
module: SOL
prereqs: [LSN-008]
concepts: [solutions, backend, sql, orm]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0029, SRC-0050]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-008`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
الترتيب: `Middleware` ← `Router` ← `Controller` ← `ORM` ← `Database` ← `JSON Serializer`.
- عند `Controller`: هل المدخلات مطابقة للمخطط (`DTO`) وهل يملك المستخدم الحالي صلاحية التعديل (`AuthZ`)؟
- عند `ORM/Database`: هل الاستعلام معاملي ومقيّد بملكية المستخدم الحالي (`owner_id`) دون دمج نصي خام؟

### المستوى 2 (`Limited Hints`)
1. **`Mass Assignment / BOPLA` (`CWE-915`):** تمرير كل مفاتيح `data` عبر `setattr()` يسمح بتعديل خصائص غير مقصودة مثل `role` أو `is_admin` أو `email_verified`.
2. **تسريب بيانات محتمل (`Response Serialization`):** قد تُرجع `user.to_dict()` حقولًا داخلية حساسة لم يُقصد كشفها.
- **الإصلاح:**

```python
ALLOWED_FIELDS = {"display_name", "bio"}
for field in ALLOWED_FIELDS:
    if field in data and isinstance(data[field], str):
        setattr(user, field, data[field][:200])
db.session.commit()
return jsonify({"id": user.id, "display_name": user.display_name, "bio": user.bio})
```

### المستوى 3 (`No Hints`)
1. الـ `ORM` يعالج فصل البنية عن القيم ضد `SQLi`، لكنه لا يعرف **من يملك السجل**؛ لذا تظل اختبارات `Access Control` (`BOLA`/`BFLA`) ضرورية لضمان شرط الملكية والدور.
2. علامات المعاملات (`?`) مصممة لقيم البيانات (`Values`) لا للمعرّفات البنيوية مثل أسماء الأعمدة أو اتجاه الفرز (`ASC`/`DESC`)؛ لذلك يجب تقييد `ORDER BY` بقائمة بيضاء صريحة (`Allowlist`) في الكود.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. **ثلاث مخاطر محتملة:** (أ) حقن في `sort` إذا دُمج مباشرةً داخل `ORDER BY`، (ب) `IDOR/BOLA` في `id` لأن `Middleware` تتحقق من `AuthN` فقط لا من ملكية المستند، و(ج) تسريب بيانات زائدة (`Excessive Data Exposure`) بسبب إرجاع `SELECT *`.
2. الطبقات: `sort` عند `Query`/`ORM`، و`id` عند `Controller`/`Query`، و`SELECT *` عند `Serializer`.
3. **التصميم الآمن:**

```python
ALLOWED_SORTS = {"created_at": "created_at", "title": "title"}
sort_col = ALLOWED_SORTS.get(request.args.get("sort"), "created_at")
row = db.execute(
    f"SELECT id, title, created_at FROM documents WHERE id = ? AND owner_id = ? ORDER BY {sort_col}",
    (doc_id, current_user.id),
).fetchone()
```

## حلول `self-check.md`

1. `SQL` تعتمد جداول وصفوفًا وأعمدة ومخططًا صارمًا؛ بينما `NoSQL` المستندية تخزن مستندات مرنة بصيغة `JSON/BSON` وتستعلم بكائنات وعوامل.
2. ربط مدخلات العميل مباشرة بحقول الكائن الداخلي أو قاعدة البيانات دون قائمة بيضاء صريحة (`DTO / Allowlist`).
3. لأن الاستعلام المعاملي يمنع تغيير بنية الاستعلام، لكنه ينفذ الطلب كما هو إن غاب شرط `owner_id` في منطق التفويض.
4. قائمة بيضاء صريحة لأسماء الأعمدة واتجاه الفرز؛ لأن `?` تمرر القيم لا أسماء المعرّفات البنيوية.
5. لأن كل الحقول المعادة في استجابة `HTTP` تصل للعميل فعلًا ويمكن قراءتها عبر `Proxy` أو `DevTools` بغض النظر عما تخفيه الواجهة.
