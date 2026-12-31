---
id: EX-017
title: Hunting-First Exercises for LSN-017 (SQL Injection)
level: 1
module: MOD-02
prereqs: [LSN-017]
concepts: [sqli, union-attack, blind-sqli, raw-http, repeater]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0029, SRC-0063]
status: complete
verified: 2026-12-31
---

# تمارين الصيد للدرس `LSN-017` (`SQL Injection`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-05.md](../../../04_solutions/SOL-L1-05.md).

## المهمة 1 — استغلال فعلي داخل **`LAB-005`** (`PortSwigger`)
حلّ المختبرات الثلاثة فعليًا (`Solved`) واحفظ طلب واستجابة **`HTTP` الخام** لكل مختبر:
1. **`WHERE clause`:** أثبت استرجاع العناصر المخفية عبر `' OR 1=1--`.
2. **`Login bypass`:** تجاوز الدخول بحساب المسؤول عبر `administrator'--`.
3. **`UNION attack`:** حدّد عدد الأعمدة أولًا بـ `' ORDER BY 1--`, `2--`, `3--` أو `' UNION SELECT NULL,NULL--`.

## المهمة 2 — تشخيص أعمى (`Symptom → Hypothesis`)
اختبرت معامل `category` في متجر مختبري فأعاد التالي:
- `GET /filter?category=Gifts` → `200 OK` (14,200 بايت، 8 منتجات).
- `GET /filter?category=Gifts'` → **`500 Internal Server Error`** (980 بايت).
- `GET /filter?category=Gifts''` → `200 OK` (14,200 بايت، 8 منتجات).
1. ما الفرضية الأولى؟ وما الطلب التفاضلي التالي لإثبات `Boolean-Based` من دون الاعتماد على رسالة الخطأ؟
2. لاحقًا اكتشفت أن `ORDER BY` يقبل `?sort=price`. أي حمولة غير مدمّرة تختبر إن كان `sort` مدمجًا نصيًا؟

## المهمة 3 — `Second-Order SQLi` وتقرير `Triage`
افترض أنك سجّلت حساب اختبار باسم `probe'test` في مختبر محلي، لم يظهر خطأ عند التسجيل، لكن عند فتح صفحة «تصدير سجل النشاط» ظهر `500 SQL syntax error`.
- اكتب **ملخص تقرير من 4 أسطر** + **خطوات إعادة الإنتاج المرقمة** + **تقييم خطورة منطقي** *(ملاحظة بونص اختيارية: اقترح إصلاحًا بـ `Parameterized Query` وتحديد `ALLOWED_SORTS`)*.
