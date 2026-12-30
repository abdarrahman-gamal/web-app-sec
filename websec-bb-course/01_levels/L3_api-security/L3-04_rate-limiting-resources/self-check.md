---
id: CHK-052
title: Self-Check for LSN-052 (Rate Limiting and Resource Consumption)
level: 3
module: MOD-05
prereqs: [LSN-052]
concepts: [rate-limiting, api4, self-check]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-052`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L3-04.md](../../../04_solutions/SOL-L3-04.md).

1. ما الفرق بين حماية `Rate Limit` بالـ `IP` فقط وحمايتها بـ `Account ID` + `IP`؟
2. ما رمز الاستجابة الصحيح عند تجاوز حد المعدل؟
3. **(نقلي)** لماذا تفشل العدادات المحفوظة في متغير ذاكرة داخل التطبيق (`counter = {}`) في بيئة متعددة الحاويات؟
4. **(نقلي)** كيف يفتح غياب سقف أعلى لمعامل `limit` خطر `API4:2023`؟
5. **(نقلي)** لماذا يجب تجنّب إرسال عشرات رسائل `SMS` أو طلبات ثقيلة لإثبات غياب `Rate Limit` في الإنتاج؟

**معيار الاجتياز:** `>= 4/5`.
