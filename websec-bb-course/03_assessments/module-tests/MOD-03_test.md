---
id: ASM-M03
title: Module Test for MOD-03 (Browser Trust and SSRF)
level: 1
module: MOD-03
prereqs: [LSN-024, LSN-025, LSN-026, LSN-027, LSN-028]
concepts: [module-test, csrf, cors, clickjacking, open-redirect, ssrf]
labs: [LAB-008, LAB-009]
assessment: ASM-M03
sources: [SRC-0019, SRC-0033, SRC-0034, SRC-0035, SRC-0036, SRC-0037]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-03`: ثقة المتصفح والطلبات الخلفية (`ASM-M03`)

> **مقاومة الحفظ:** 60% أسئلة نقلية (3–5). الحلول في [SOL-ASM-M03.md](../../04_solutions/SOL-ASM-M03.md).

1. ما الفرق الجوهري بين `CSRF` و`CORS` من حيث اتجاه الخطر؟
2. ما الترويسة الحديثة الأفضل للحماية من `Clickjacking` مقارنة بـ `X-Frame-Options`؟
3. **(نقلي)** إذا سمح الخادم بـ `Access-Control-Allow-Origin: *` دون `Allow-Credentials: true` على نقطة بيانات عامة، هل يمثّل ذلك ثغرة؟ ولماذا؟
4. **(نقلي)** في ميزة استيراد صور من رابط، حظر المطور الكلمة `"localhost"` فقط؛ لماذا يفشل هذا الإصلاح معماريًا وما البديل الجذري ضد `SSRF`؟
5. **(نقلي)** لماذا قد تتحول ميزة `Open Redirect` (منخفضة وحدها) إلى خطر عالٍ عند اقترانها بتدفق هوية؟

**معيار الاجتياز:** `>= 4/5`.
