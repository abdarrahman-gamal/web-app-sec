---
id: EX-049
title: Tiered Exercises for LSN-049 (REST and OpenAPI)
level: 3
module: MOD-05
prereqs: [LSN-049]
concepts: [rest, openapi, api9, schema-drift]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0013, SRC-0027, SRC-0048]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-049` (`REST` و`OpenAPI/Swagger`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-01.md](../../../04_solutions/SOL-L3-01.md).

## المستوى 1 — تمرين موجّه (`Guided`)

من الأقسام الخمسة الرئيسية في `OpenAPI` (`servers`, `paths`, `security`, `components.schemas`, `responses`)، حدد أي قسم يفيدك أكثر في كل من الحالات التالية:
1. اكتشاف بيئة `staging` متروكة في ملف المواصفة.
2. اكتشاف حقل `readOnly` قد يكون مرشحًا لفحص `BOPLA`.
3. اكتشاف نقطة نهاية نُسي تفعيل المصادقة عليها.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

وجد باحث صفحة `/swagger-ui` مفتوحة لـ `API` عامة مخصصة للمطورين الخارجيين، فأرسل تقريرًا بدرجة `High` دون اختبار أي مسار خلفها.
- **تلميح محدود:** فرّق بين نشر عقد `API` عمومي مقصود وبين وجود خلل أمني فعلي خلفه.
- **المطلوب:** كيف يُغلق هذا التقرير غالبًا في `Triage`؟ وما الأدلة الإضافية اللازمة لوجود مشكلة حقيقية (`API9:2023`)؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح لماذا يوصي دليل `OWASP REST Security` (`SRC-0048`) بفرض `additionalProperties: false` وقبول `Content-Type` محددة، وكيف يرتبط ذلك بمنع `Mass Assignment` و`XXE` معًا.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق يعلن عن `v2` موثقة بـ `OpenAPI` تتضمن `POST /api/v2/invoices` بمصادقة كاملة وتحديد معدل. عند مراجعة `JS` الواجهة وجدت إشارة لمسار `/api/v1/invoices/export` غير مذكور في ملف `OpenAPI`.
1. سمّ الخطر المعماري (`API9:2023`) واكتب طلبات الفحص الخام (`GET/POST/PATCH` + `X-HTTP-Method-Override` + تبديل `Content-Type`) بين حسابيك التجريبيين.
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Exploiting an API endpoint using documentation`** أو **`unused API endpoint`** في `PortSwigger API Testing` (`SRC-0070`) والتقط الطلبات الخام + ملخص `Triage` *(خطة منع `Schema Drift` إضافة اختيارية +1)*.
