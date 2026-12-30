---
id: EX-038
title: Tiered Exercises for LSN-038 (GraphQL Intro)
level: 2
module: MOD-04
prereqs: [LSN-038]
concepts: [graphql, introspection, resolvers, depth-limit]
labs: [LAB-013]
assessment: ASM-003
sources: [SRC-0051, SRC-0071]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-038` (مدخل إلى أمن `GraphQL`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-10.md](../../../04_solutions/SOL-L2-10.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر 4 فروق أمنية أو تشغيلية بين `REST API` و`GraphQL` (نقطة النهاية، رموز الحالة، اكتشاف المخطط، وموضع فرض التفويض).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

عطّل فريق تطوير ميزة `Introspection` في `/graphql` وقال: "لم يعد أحد يعرف أسماء الحقول، لذلك لا حاجة لفحص الدور داخل `adminUsers Resolver`".
- **تلميح محدود:** فرّق بين الإخفاء (`Obscurity`) والتفويض (`AuthZ`).
- **المطلوب:** فنّد الادعاء واشرح كيف تبقى الفجوة قابلة للاكتشاف (عبر `JS` أو اقتراحات الأخطاء) واذكر الإصلاح الصحيح.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا قد تفشل حماية `Rate Limit` التي تسمح بـ "10 طلبات `HTTP` في الدقيقة" عندما تُطبَّق على نقطة `/graphql` تقبل `Aliases` أو `Batching`؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك مخطط `GraphQL` لخدمة فرق يتيح: `query { org(id) { members { email, role, apiToken } } }`، ويسمح بتنفيذ `Mutations` عبر `GET`.
1. حدد ثلاث فجوات تصميمية مختلفة في هذا المثال.
2. صمّم ضوابط دفاعية تغطي `Resolver AuthZ`، وقواعد `HTTP`، وتكلفة/عمق الاستعلام، وإخفاء اقتراحات الأخطاء.
