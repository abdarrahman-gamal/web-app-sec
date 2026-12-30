---
id: EX-017
title: Tiered Exercises for LSN-017 (SQL Injection)
level: 1
module: MOD-02
prereqs: [LSN-017]
concepts: [sqli, cwe-89, parameterized-queries, allowlist]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0029]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-017` (`SQL Injection`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-05.md](../../../04_solutions/SOL-L1-05.md).

## المستوى 1 — تمرين موجّه (`Guided`)

قارن بين الفئات الأربع (`In-Band`, `Error-Based`, `Blind Boolean`, `Blind Time`) من حيث: كيف يميّز المحلّل وجود السلوك، وأي فئة تتطلب حذرًا إضافيًا في برامج الإنتاج حفاظًا على توفر الخدمة؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى دالة `Python` التالية:

```python
def search_notes(user_id, term, sort_dir):
    sql = f"SELECT id, title FROM notes WHERE owner_id = ? AND title LIKE '%{term}%' ORDER BY created_at {sort_dir}"
    return db.execute(sql, (user_id,)).fetchall()
```

- **تلميح محدود:** انتبه أن `user_id` معاملي بينما `term` و`sort_dir` مدمجان نصيًا.
- **المطلوب:** حدد موضعي الخلل المختلفين، وأعد كتابة الدالة بأسلوب آمن تمامًا.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح المقصود بـ **`Second-Order SQL Injection`** بمثال معماري نظيف (دون كتابة حمولات هجومية)، ووضّح لماذا قد تنجح عملية إدخال البيانات الأولى وتفشل الطبقة الثانية لاحقًا.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أبلغ مطوّر أن فريقه منع `SQL Injection` عبر: (1) تشغيل `WAF` يحظر كلمة `SELECT`، و(2) إضافة `escape_quotes()` على بعض الحقول فقط. أثناء مراجعتك للنظام، وجدت أيضًا أن حساب قاعدة البيانات للتطبيق يعمل بصلاحية `db_admin`.
1. قيّم كلًا من الإجراءين الدفاعيين المقترحين (لماذا هما غير كافيين جذريًا؟).
2. صمّم خطة إصلاح متعددة الطبقات متوافقة مع `OWASP SQLi Prevention` (`SRC-0029`).
3. اكتب فقرة توضح حدود الإثبات الآمن لو أُبلِغ عن خلل مماثل في برنامج `Bug Bounty`.
