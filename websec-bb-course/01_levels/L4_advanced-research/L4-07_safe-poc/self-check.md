---
id: CHK-062
title: Self-Check for LSN-062 (Safe and Non-Destructive PoC)
level: 4
module: MOD-06
prereqs: [LSN-062]
concepts: [safe-poc, self-check]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0057, SRC-0059]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-062`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L4-07.md](../../../04_solutions/SOL-L4-07.md).

1. ما معنى قاعدة `Minimum Viable Evidence` في إثبات الثغرات؟
2. لماذا يجب اختبار `IDOR/BOLA` على حسابَي اختبار مملوكَين للباحث فقط؟
3. **(نقلي)** ماذا تفعل فورًا إذا ظهرت لك بيانات عميل حقيقي بالصدفة أثناء التحقق؟
4. **(نقلي)** لماذا قد يؤدي تجاوز خطوة `Cleanup` بعد تجربة تغيير إعداد في حسابك إلى تشويه نتائج الفرز أو تلوث الاختبار؟
5. **(نقلي)** ما الخطر إذا أرفقت طلب `HTTP` خامًا من `Proxy` دون مراجعة ترويسات `Cookie` و`Authorization`؟

**معيار الاجتياز:** `>= 4/5`.
