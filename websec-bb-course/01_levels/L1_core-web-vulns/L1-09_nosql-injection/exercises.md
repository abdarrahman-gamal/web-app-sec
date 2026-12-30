---
id: EX-021
title: Tiered Exercises for LSN-021 (NoSQL Injection)
level: 1
module: MOD-02
prereqs: [LSN-021]
concepts: [nosql-injection, type-confusion, schema-validation]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-021` (`NoSQL Injection`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-09.md](../../../04_solutions/SOL-L1-09.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر 3 فروق رئيسية بين `SQL Injection` و`NoSQL Injection` (صيغة الاستعلام، شكل المدخل الخطر، وأول دفاع معماري).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى دالة تسجيل الدخول التالية:

```javascript
app.post("/api/login", async (req, res) => {
  const user = await db.users.findOne({
    email: req.body.email,
    password: req.body.password
  });
  if (!user) return res.status(401).json({ ok: false });
  return res.json({ ok: true, uid: user._id });
});
```

- **تلميح محدود:** انظر لغياب التحقق من نوع القيم، ولموضع التحقق من كلمة المرور.
- **المطلوب:** حدد مشكلتين أمنيتين مستقلتين، وأعد كتابة الدالة بأسلوب آمن.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا لا تكفي إزالة علامات الاقتباس المفردة `'` من المدخلات لحماية تطبيق `Express + MongoDB` من `NoSQL Injection`؟ وضّح كيف يمكن لـ `Query String` أيضًا تمرير كائن بدل نص في بعض المحلّلات.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك نقطة بحث جديدة: `GET /api/products?category=...&maxPrice=...` تتصل بـ `MongoDB` وتقبل `filter` إضافيًا بصيغة `JSON` يتم تمريره مباشرة إلى `find(filter)` لمرونة الواجهة.
1. ما المخاطر المعمارية الناتجة عن تمرير `filter` حر من العميل إلى `find()`؟
2. صمّم عقد `DTO / Allowlist` يقبل فقط الحقول والأنواع والنطاقات المسموحة مع تعطيل `Server-Side JS`.
