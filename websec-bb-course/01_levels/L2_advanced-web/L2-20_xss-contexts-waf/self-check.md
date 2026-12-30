---
id: CHK-048
title: Self-Check for LSN-048 (XSS Contexts and WAF Concepts)
level: 2
module: MOD-04
prereqs: [LSN-048]
concepts: [xss-contexts, waf-concepts, self-check]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0030]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-048`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-20.md](../../../04_solutions/SOL-L2-20.md).

1. ما الأفضل عند تمرير بيانات إلى `JavaScript` بالواجهة بدل دمجها داخل وسم `<script>`؟
2. متى يُعدّ استخدام `WAF` خطوة مفيدة ومهنية؟
3. **(نقلي)** لماذا لا يرى الـ `WAF` إطلاقًا ثغرة `DOM XSS` النابعة من `location.hash`؟
4. **(نقلي)** لماذا قد يظل `XSS` ممكنًا في سياق `JavaScript` حتى لو حظر الـ `WAF` وسم `<script>`؟
5. **(نقلي)** ما الفرق بين "الإصلاح الجذري" و`Virtual Patching` عند كتابة قرار `Retest`؟

**معيار الاجتياز:** `>= 4/5`.
