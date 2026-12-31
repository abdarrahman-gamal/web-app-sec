---
id: EX-050
title: Tiered Exercises for LSN-050 (Mass Assignment and BOPLA)
level: 3
module: MOD-05
prereqs: [LSN-050]
concepts: [mass-assignment, bopla, api3, dto]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0027, SRC-0050]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-050` (`Mass Assignment` و`BOPLA`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-02.md](../../../04_solutions/SOL-L3-02.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد أي وجه من وجوه `API3:2023` (`Excessive Data Exposure` أم `Mass Assignment`) ينطبق على كل حالة:
1. `GET /api/users/me` يعيد `password_hash` و`internal_score` رغم أن الواجهة تعرض الاسم فقط.
2. `POST /api/register` يمرر كامل `req.body` إلى `User.create(req.body)`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

وضع مطور قائمة سوداء عند تحديث الحساب: `forbidden = {"is_admin", "password_hash"}` وحذفها من `req.body` قبل التحديث. بعد شهر أضاف الفريق عمودًا جديدًا اسمه `subscription_tier`.
- **تلميح محدود:** فكّر فيما يحدث مع القوائم السوداء عند تطور نموذج البيانات.
- **المطلوب:** اشرح الفجوة واكتب إصلاحًا باستخدام `DTO` قائمة بيضاء (`extra="forbid"`).

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

وضّح لماذا قد يظن مطور أن وجود فحص `owner_id == current_user.id` يحمي نقطة `PATCH /api/v1/users/me` من كل ثغرات التفويض، ثم برهن لماذا يظل خطر `BOPLA` قائمًا رغم سلامة `BOLA`.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق يضم نقطة `GET /api/v1/orgs/me/members` (ترجع قائمة أعضاء المنظمة بكامل أعمدة جدول `users`) ونقطة `PATCH /api/v1/orgs/me/members/{id}` لتعديل `job_title` فقط.
1. اكتب طلبَي `PATCH` خامين (`snake_case`/`camelCase` + كائن متداخل `org: {plan: "pro"}`) مع طلب `GET` لاحق للتحقق الدائم (`Persistent Read-Back`).
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Exploiting a mass assignment vulnerability`** في `PortSwigger API Testing` (`SRC-0070`) واحفظ الطلب قبل/بعد التعديل مع ملخص `Triage` موجز *(تصميم `Request/Response DTO` إضافة اختيارية +1)*.
