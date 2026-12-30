---
id: ASM-M04
title: Module Test for MOD-04 (Advanced Web Vulnerabilities L2)
level: 2
module: MOD-04
prereqs: [LSN-029, LSN-030, LSN-031, LSN-032, LSN-033, LSN-034, LSN-035, LSN-036, LSN-037, LSN-038, LSN-039, LSN-040, LSN-041, LSN-042, LSN-043, LSN-044, LSN-045, LSN-046, LSN-047, LSN-048]
concepts: [module-test, advanced-web, race-conditions, cache, oauth, csp, postmessage]
labs: [LAB-009, LAB-010, LAB-011, LAB-012, LAB-014]
assessment: ASM-M04
sources: [SRC-0009, SRC-0021, SRC-0022, SRC-0072, SRC-0073, SRC-0074]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-04`: ثغرات الويب المتقدمة (`ASM-M04`)

> **مقاومة الحفظ:** 60% أسئلة نقلية (3–5). الحلول في [SOL-ASM-M04.md](../../04_solutions/SOL-ASM-M04.md).

1. ما الفرق العملي بين `Web Cache Poisoning` و`Web Cache Deception`؟
2. اذكر ضابطين أساسيين لحماية تدفق `OAuth 2.0 Authorization Code` وفق `RFC 9700`.
3. **(نقلي)** لماذا لا تحمي زيادة المهلة الزمنية (`sleep`) من `Race Conditions` في العمليات المالية، وما الإصلاح الذري الصحيح؟
4. **(نقلي)** صفحة تعتمد `CSP` صارمة لكنها تستضيف نطاق `CDN` يحتوي مكتبات رفع ملفات عامة؛ لماذا قد تضعف حماية `CSP`؟
5. **(نقلي)** في معالج `window.addEventListener("message", ...)`, ما الخطأ إذا استخدم المطور `event.origin.includes("example.com")`؟

**معيار الاجتياز:** `>= 4/5`.
