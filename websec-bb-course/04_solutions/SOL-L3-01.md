---
id: SOL-049
title: Isolated Solutions for LSN-049 Exercises and Self-Check
level: 3
module: SOL
prereqs: [LSN-049]
concepts: [solutions, rest, openapi]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0013, SRC-0027]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-049`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `servers`.
2. `components.schemas`.
3. `security` (أو غيابها على مستوى `paths`).

### المستوى 2 (`Limited Hints`)
يُغلق غالبًا بـ `Informative` أو `N/A` لأن توثيق الـ `API` العمومية مقصود لتسهيل التكامل. يتحول لمشكلة حقيقية فقط إذا كشف نقاطًا داخلية غير مقصودة أو بيئات `staging` غير محمية أو مسارات تفتقر لـ `AuthN`/`AuthZ`.

### المستوى 3 (`No Hints`)
رفض `additionalProperties` يمنع قبول حقول داخلية غير موثقة (`Mass Assignment / BOPLA`)؛ ورفض `Content-Type` غير المتوقعة يمنع تفعيل محللات غير مقصودة مثل `application/xml` (`XXE`).

### المستوى 4 (`Composite & Unfamiliar Target`)
1. **`API9:2023 — Improper Inventory Management`** (`Shadow / Legacy API`).
2. **خطة التحقق والمعالجة:** التحقق بحسابيك التجريبيين فقط (دون لمس بيانات آخرين) من وجود ضوابط `AuthN`/`AuthZ`/`Rate Limit` على `v1` مقارنةً بـ `v2`. المعالجة: إيقاف `v1` بعد فترة انتقال، ربط توليد مواصفة `OpenAPI` آليًا بالكود وببوابة `API` في `CI/CD`، وإضافة تدقيق دوري لجرد المسارات.

## حلول `self-check.md`

1. واجهات أو إصدارات قديمة أو غير موثقة تبقى نشطة دون تحديث ضوابط الأمان فيها.
2. `415 Unsupported Media Type`.
3. لأن كثيرًا من الشركات تنشره عمدًا للمطورين؛ الأثر الأمني يأتي مما خلفه من نقاط غير محمية أو أسرار مكشوفة.
4. يشير للحقول التي يملكها الخادم ولا يجوز للعميل تعديلها، فتصبح مرشحة لمراجعة `Mass Assignment` (`BOPLA`).
5. يمنع `Schema Drift` ويضمن أن كل مسار منشور موثق ومشمول بسياسات المصادقة والتفويض.
