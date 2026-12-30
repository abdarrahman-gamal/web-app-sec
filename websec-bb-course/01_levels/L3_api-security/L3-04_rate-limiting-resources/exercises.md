---
id: EX-052
title: Tiered Exercises for LSN-052 (Rate Limiting and Resource Consumption)
level: 3
module: MOD-05
prereqs: [LSN-052]
concepts: [rate-limiting, api4, pagination, x-forwarded-for]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-052` (حدود المعدل واستهلاك الموارد)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-04.md](../../../04_solutions/SOL-L3-04.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر رمز الحالة القياسي عند تجاوز حد المعدل، والرأس المصاحب له، ثم اذكر 3 أمثلة لموارد غير "عدد الطلبات في الثانية" يشملها تصنيف `API4:2023`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر للمقتطف التالي:

```python
ip = request.headers.get("X-Forwarded-For", request.remote_addr)
if counter[ip] > 5:
    return {"error": "too many"}, 429
```

- **تلميح محدود:** ابحث عن **ثلاث** مشكلات (`X-Forwarded-For`, ذاكرة محلية, وغياب `Per-Account`).
- **المطلوب:** سمّ المشكلات الثلاث واكتب الإصلاح المعماري الصحيح.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُفضّل بنية `Cursor Pagination` مع سقف `limit <= 100` على قبول `?limit=100000`؟ وكيف تقرر متى يُبلَّغ عن غياب `Rate Limiting` في `Bug Bounty` ومتى يُتجاهل؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أطلقت شركة ميزة جديدة: `POST /api/v1/ai-summary` تستدعي نموذج لغة خارجي مدفوعًا وتسمح بإرسال ملف نصي ضخم، كما تملك نقطة `POST /api/v1/otp/verify`. صمّم سياسة `API4:2023` من 5 بنود تحمي الميزانية والتوفر والحسابات مع احترام `429 Retry-After` وضوابط السلامة عند الاختبار.
