---
id: CHK-002
title: Self-Check for LSN-002 (Web Architecture)
level: 0
module: MOD-00
prereqs: [LSN-002]
concepts: [web-architecture, trust-boundaries, self-check]
labs: [LAB-001]
assessment: ASM-001
sources: [SRC-0041]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-002`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية بنسبة 60%). الحلول في [SOL-L0-02.md](../../../04_solutions/SOL-L0-02.md).

1. ما الفرق العملي بين دور `CDN` ودور `API Gateway`؟
2. عرّف **حد الثقة (`Trust Boundary`)** واذكر مثالين في تطبيق ويب حديث.
3. **(نقلي)** لماذا لا يُنصح بالاعتماد على `WAF` وحده لمنع ثغرة مثل `BOLA` (قراءة فاتورة مستخدم آخر)؟
4. **(نقلي)** شركة تنقل نظامها من `Monolith` إلى 8 `Microservices`. هل تنخفض احتمالية أخطاء التفويض تلقائيًا أم قد تزيد؟ برر إجابتك.
5. **(نقلي)** وجدت استجابة `JSON` تحتوي بيانات حساب مستخدم وتحمل الرأس `Cache-Control: public, max-age=600`. ما الخطر المعماري عند وجود `CDN` أمام التطبيق؟

**معيار الاجتياز:** `>= 4/5`.
