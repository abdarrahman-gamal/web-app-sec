---
id: EX-030
title: Tiered Exercises for LSN-030 (Race Conditions)
level: 2
module: MOD-04
prereqs: [LSN-030]
concepts: [race-conditions, toctou, atomic-update, locking]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0072]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-030` (حالات التسابق)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-02.md](../../../04_solutions/SOL-L2-02.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد أين تقع نافذة `TOCTOU` في الدالة التالية:
1. قراءة `SELECT balance FROM wallets WHERE id = ?`
2. التحقق `if balance >= amount:`
3. تحديث `UPDATE wallets SET balance = balance - ? WHERE id = ?`

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

أضاف فريق تطوير متغير `threading.Lock()` داخل تطبيق `Flask` يعمل عبر 4 حاويات `Docker` خلف موازن أحمال لمنع استخدام بطاقة الهدية مرتين.
- **تلميح محدود:** فكّر أين يعيش كائن `threading.Lock()` عند وجود 4 عمليات منفصلة.
- **المطلوب:** لماذا يفشل هذا الحل؟ وما البديل الصحيح في طبقة قاعدة البيانات؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح الفرق بين **`Limit Overrun`** و**`Multi-Endpoint Race`** بمثال معماري نظيف لكل منهما، وبيّن دور **`Idempotency Key`** في واجهات الدفع.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

نظام دعوات يمنح 10 نقاط للعضو عند تفعيل كل `invite_code` جديد (مخصص للاستخدام مرة واحدة فقط لكل مدعو)، لكن عند المراجعة وجدت جدول `redemptions` بلا قيد `UNIQUE` وبدون `SELECT ... FOR UPDATE`.
1. ارسم `sequenceDiagram` يبيّن كيف يؤدي طلبان متوازيان لتجاوز الحد.
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Limit overrun race conditions`** في `PortSwigger` (`LAB-010`) باستخدام `Turbo Intruder` أو `Repeater → Send group in parallel`، التقط لقطة الاستجابات المتزامنة الخام، واكتب ملخص `Triage` من 6 أسطر يثبت الأثر *(كتابة إصلاح القيد الذري إضافة اختيارية +1)*.
