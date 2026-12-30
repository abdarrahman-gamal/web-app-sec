---
id: EX-022
title: Tiered Exercises for LSN-022 (Path Traversal and LFI)
level: 1
module: MOD-02
prereqs: [LSN-022]
concepts: [path-traversal, lfi, canonicalization, commonpath]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0079]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-022` (`Path Traversal` و`LFI`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-10.md](../../../04_solutions/SOL-L1-10.md).

## المستوى 1 — تمرين موجّه (`Guided`)

ما الفرق بين `Path Traversal` و`LFI`؟ ومتى يؤدي فحص `os.path.realpath` دورًا لا يغطيه `os.path.abspath`؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى دالة التحقق التالية:

```python
BASE = "/srv/docs"
def read_doc(name: str):
    cleaned = name.replace("../", "")
    target = os.path.abspath(os.path.join(BASE, cleaned))
    if not target.startswith(BASE):
        raise PermissionError()
    return open(target, "rb").read()
```

- **تلميح محدود:** ابحث عن **ثلاثة** أخطاء مستقلة (`replace` غير التكراري، `startswith`، وغياب `realpath`/`AuthZ`).
- **المطلوب:** سمّ الأخطاء الثلاثة، واكتب النسخة المعمارية الصحيحة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ فكرة "تخزين الملفات تحت معرّفات `UUID` واسترجاعها عبر خريطة قاعدة البيانات + `AuthZ`" أفضل جذريًا من أي محاولة لتصفية أسماء الملفات القادمة من المستخدم؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

نظام تصدير شهادات يتيح للمستخدم اختيار قالب لغة (`lang=ar`), ويقرأ `"/srv/lang/" + lang + ".html"` ثم يعرضها في استجابة تنزيل بدون `X-Content-Type-Options: nosniff`.
1. حدد جميع المخاطر المعمارية الموجودة (`Traversal`, `Content-Type`، وإلخ).
2. اقترح إصلاحًا يعتمد `Allowlist` صريحة للغات (`{"ar", "en"}`) وترويسات تنزيل آمنة.
