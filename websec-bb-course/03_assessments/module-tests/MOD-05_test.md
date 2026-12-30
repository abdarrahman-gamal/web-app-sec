---
id: ASM-M05
title: Module Test for MOD-05 (API Security L3)
level: 3
module: MOD-05
prereqs: [LSN-049, LSN-050, LSN-051, LSN-052, LSN-053, LSN-054, LSN-055]
concepts: [module-test, api-security, bola, bfla, bopla, graphql, grpc]
labs: [LAB-013, LAB-016, LAB-017, LAB-018]
assessment: ASM-M05
sources: [SRC-0013, SRC-0014, SRC-0015, SRC-0027, SRC-0050, SRC-0051, SRC-0052]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-05`: أمن واجهات `API` (`ASM-M05`)

> **مقاومة الحفظ:** 60% أسئلة نقلية (3–5). الحلول في [SOL-ASM-M05.md](../../04_solutions/SOL-ASM-M05.md).

1. فرّق بدقة بين `BOLA` و`BFLA` و`BOPLA / Mass Assignment`.
2. ما الفرق بين تعطيل `Introspection` في `GraphQL` وبين تطبيق `AuthZ` داخل الـ `Resolvers`؟
3. **(نقلي)** لماذا يفشل حد المعدل المحفوظ داخل ذاكرة الحاوية عندما يُشغَّل التطبيق في 4 نسخ (`Pods`) خلف موزع أحمال؟
4. **(نقلي)** في خدمة `gRPC` تحتوي `Unary` و`Streaming RPCs`، ما الثغرة إذا ركّب الفريق معترض المصادقة على `Unary` فقط؟
5. **(نقلي)** لماذا يُعَدّ إبقاء مسار `/api/v1/` القديم نشطًا دون توثيق `OpenAPI` خطرًا تشغيليًا؟

**معيار الاجتياز:** `>= 4/5`.
