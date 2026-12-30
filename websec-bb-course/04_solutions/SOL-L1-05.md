---
id: SOL-017
title: Isolated Solutions for LSN-017 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-017]
concepts: [solutions, sqli]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0029]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-017`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `In-Band`: تظهر البيانات أو أثرها مباشرةً في الاستجابة.
- `Error-Based`: تظهر رسائل خطأ من محرك قاعدة البيانات.
- `Blind Boolean`: يختلف سلوك الصفحة (`True`/`False`) دون عرض بيانات صريحة.
- `Blind Time`: يختلف زمن الاستجابة؛ وهي أكثر فئة تتطلب حذرًا في الإنتاج لأنها قد تُثقل قاعدة البيانات أو توحي بـ `DoS` إذا كُرّرت.

### المستوى 2 (`Limited Hints`)
1. `term` مدمج نصيًا داخل `LIKE '%{term}%'`.
2. `sort_dir` مدمج نصيًا داخل `ORDER BY created_at {sort_dir}`.
- **النسخة الآمنة:**

```python
def search_notes(user_id, term, sort_dir):
    direction = "DESC" if str(sort_dir).upper() == "DESC" else "ASC"
    sql = f"SELECT id, title FROM notes WHERE owner_id = ? AND title LIKE ? ORDER BY created_at {direction}"
    return db.execute(sql, (user_id, f"%{term}%")).fetchall()
```

### المستوى 3 (`No Hints`)
يحدث `Second-Order SQLi` عندما يُدخل المستخدم قيمةً تُحفَظ بأمان في قاعدة البيانات عبر استعلام معاملي أول (مثل اسم المستخدم أو عنوان تذكرة)، ثم تقوم وظيفة خلفية أو لوحة إدارة لاحقًا بقراءة تلك القيمة من القاعدة ودمجها نصيًا داخل استعلام ثانٍ دون معاملات، على افتراض خاطئ بأن "البيانات القادمة من قاعدة بياناتنا موثوقة".

### المستوى 4 (`Composite & Unfamiliar Target`)
1. حظر الكلمات بالـ `WAF` هش ولا يعالج الكود وقد يكسر مدخلات شرعية، كما أن `escape_quotes` الانتقائي يُنسى في حقول أخرى ولا يعالج السياقات غير النصية مثل الأرقام أو `ORDER BY`.
2. خطة الإصلاح: تحويل جميع الاستعلامات إلى `Parameterized Queries`، فرض `Allowlist` للأعمدة والاتجاهات، إخفاء أخطاء قاعدة البيانات المفصلة، وتقليص صلاحيات حساب `DB` من `db_admin` إلى أقل صلاحيات مطلوبة.
3. حدود الإثبات: لا يُسمح بسحب بيانات مستخدمين حقيقيين أو تنفيذ استعلامات تعديل/حذف أو أدوات استخراج جماعي؛ يُكتفى بأدنى إثبات قراءة غير مُدمّر والتوقف فورًا.

## حلول `self-check.md`

1. دمج بيانات غير موثوقة نصيًا داخل بنية استعلام `SQL` بدل فصلها كمعاملات.
2. `Prepared Statements / Parameterized Queries`.
3. لأن معاملات القيم (`?`) لا تصلح عادةً لأسماء الأعمدة أو الجداول أو اتجاه الفرز (`ASC`/`DESC`)، فتلزم قائمة بيضاء صريحة.
4. تقليل الأثر المحتمل (`Blast Radius`) ومنع الوصول لجداول أو عمليات إدارية أو ملفات لا يحتاجها التطبيق.
5. قد تستهلك الموارد وتؤثر على التوفر (`DoS`) أو تسحب بيانات طرف ثالث غير مصرح بها (`PII`).
