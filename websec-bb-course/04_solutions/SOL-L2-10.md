---
id: SOL-038
title: Isolated Solutions for LSN-038 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-038]
concepts: [solutions, graphql]
labs: [LAB-013]
assessment: ASM-003
sources: [SRC-0051, SRC-0071]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-038`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
(1) نقطة نهاية واحدة مقابل مسارات متعددة، (2) `200 OK` مع `"errors"` مقابل رموز `4xx`/`5xx` صريحة، (3) `Introspection` مقابل `OpenAPI`، و(4) تفويض في كل `Resolver` وحقل مقابل `Controller`/مسار.

### المستوى 2 (`Limited Hints`)
تعطيل `Introspection` مجرد إخفاء (`Security by Obscurity`) ولا يحمي من `BFLA`؛ قد تظهر أسماء الحقول داخل حزم `JS` بالواجهة أو عبر رسائل `Field Suggestions` في الأخطاء. **الإصلاح:** فرض `AuthZ` في طبقة الأعمال/`Resolver` لكل عملية وحقل حساس.

### المستوى 3 (`No Hints`)
لأن طلب `HTTP` واحدًا إلى `/graphql` قد يضم عدة استعلامات أو محاولات فحص مجمعة باستخدام `Aliases` أو مصفوفة `Batching`، ما يضاعف عدد العمليات المنفذة فعليًا متجاوزًا حد الـ `HTTP`.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. (أ) كشف `apiToken` عبر علاقة متداخلة دون `Field AuthZ`، (ب) غياب التحقق من عضوية `org(id)` (`Cross-Tenant`)، و(ج) السماح بـ `Mutations` عبر `GET` (يفتح مخاطر `CSRF` والتخزين المؤقت).
2. **الضوابط:** فرض `AuthZ` على `org` وحقل `apiToken`، تعطيل `GET` للـ `Mutations` وحصرها بـ `POST application/json` مع حماية `CSRF`/`Origin`، فرض `Depth`/`Cost Limits` ومعدل لكل عملية، وتعطيل `Introspection` واقتراحات الحقول بالإنتاج.

## حلول `self-check.md`

1. لأن محرك `GraphQL` يعيد غالبًا `200 OK` حتى عند فشل التفويض أو الخطأ، ويكتب التفاصيل داخل `"errors"` في `JSON`.
2. حماية `/graphql` تفحص المصادقة العامة فقط؛ بينما حماية كل `Resolver` تفرض `BOLA`/`BFLA` لكل كائن وحقل.
3. وحده غالبًا `Informative`/`Low`؛ ويصعد عند كشف عمليات وحقول غير محمية أو أسرار خلفه.
4. مخاطر `CSRF` (مع `SameSite=Lax`) وتسجيل البيانات في السجلات والتخزين المؤقت.
5. لأنها تستهلك موارد الخادم وقاعدة البيانات (`DoS`) وتخالف `ROE`.
