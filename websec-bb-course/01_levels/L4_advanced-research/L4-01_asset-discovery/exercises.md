---
id: EX-056
title: Tiered Exercises for LSN-056 (Asset Discovery)
level: 4
module: MOD-06
prereqs: [LSN-056]
concepts: [asset-discovery, scope, passive-recon, prioritization]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0026, SRC-0058]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-056` (اكتشاف الأصول المصرح به)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L4-01.md](../../../04_solutions/SOL-L4-01.md).

## المستوى 1 — تمرين موجّه (`Guided`)

برنامج يسمح بالنطاق `*.acme.invalid` ويستثني `support.acme.invalid` (مزود خارجي) و`careers.acme.invalid`. صنّف الأصول التالية إلى (`مقبول وأولوية عالية` / `مقبول وأولوية منخفضة` / `مستبعد`):
1. `api-v2.acme.invalid`
2. `support.acme.invalid`
3. `blog-static.acme.invalid`
4. `app.acquired-company.invalid`
5. `careers.acme.invalid`

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

قضى متعلّم أسبوعين يجمع 5000 نطاق فرعي من مصادر مختلفة دون فتح متصفح الفحص أو تصفية الاستثناءات، ولم يرسل ملاحظة واحدة.
- **تلميح محدود:** فكّر في مفهوم `Recon Paralysis` وقاعدة عمق الفهم.
- **المطلوب:** حدد مشكلتين منهجيتين واقترح خطة يوم عمل واحدة لتحويل هذا السلوك لبحث مثمر وآمن.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

كيف تساعدك ترويسة `Content-Security-Policy` (مثل `connect-src`) وملفات `OpenAPI` في اكتشاف أصول ونطاقات `API` قد لا تظهر في استعلامات `DNS` التخمينية؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك قائمة خام من 6 نتائج مأخوذة من `CT Logs` لبرنامج يقبل `*.finlab.invalid` فقط ويمنع الماسحات عالية السرعة: `portal.finlab.invalid`، `pay-webhook.finlab.invalid`، `docs.finlab.invalid`، `status.vendor-saas.invalid`، `old-admin.finlab.invalid`، و`dev.finlab.invalid` (مذكور كاستثناء في السياسة). صمّم جدول `Asset Inventory` كاملًا يوضح قرار القبول، الأولوية، مبرر القرار، والخطوة التالية الآمنة لكل أصل.
