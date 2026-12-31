---
id: EX-054
title: Tiered Exercises for LSN-054 (Advanced GraphQL Security)
level: 3
module: MOD-05
prereqs: [LSN-054]
concepts: [graphql-advanced, aliases, batching, subscriptions, persisted-queries]
labs: [LAB-013]
assessment: ASM-004
sources: [SRC-0051, SRC-0071]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-054` (أمن `GraphQL` المتقدم)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-06.md](../../../04_solutions/SOL-L3-06.md).

## المستوى 1 — تمرين موجّه (`Guided`)

عرّف كلًا من المصطلحات التالية في سطر واحد: `Aliases` · `Batching` · `Field Suggestions` · `Persisted Queries`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

فريق `GraphQL` وضع `Depth Limit = 4` وأوقف `Introspection`، ثم أعلن الحصانة الكاملة ضد استهلاك الموارد (`API4:2023`) وكشف المخطط.
- **تلميح محدود:** فكّر في الاستعلامات المسطحة (`Aliases`), وحد `first/limit`, واقتراحات الأخطاء.
- **المطلوب:** حدد 3 فجوات بقيت مفتوحة واكتب الإصلاح لكل منها.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ `Persisted Queries` (`Allowlist`) مثالية لتطبيق ويب/جوال مملوك للشركة، ومتى لا تكون كافية وحدها (مثل `API` عامة للمطورين الخارجيين)؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة تداول تعليمية توفر `POST /graphql` مع `Subscriptions` فوق `wss://`، ورفع ملفات مستندات التحقق عبر `GraphQL Multipart Mutation`.
1. اكتب 3 حمولات استكشاف خام (`Array Batching`, `Alias Batching`, و`Subscription` JSON فوق `WebSocket` لمحاولة اشتراك بقناة `user_b`) واختبر إن كان `APQ` يقبل استعلامًا حرًا.
2. **المهمة العملية (`Hunting-First`):** باستخدام **`InQL`** حلّ مختبر **`Bypassing GraphQL brute force protections`** أو **`Accidental exposure of private GraphQL fields`** في `PortSwigger GraphQL` (`SRC-0071`) واحفظ الطلب الخام + ملخص `Triage` *(خطة `Query Cost` إضافة اختيارية +1)*.
