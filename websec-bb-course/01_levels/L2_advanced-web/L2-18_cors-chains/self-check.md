---
id: CHK-046
title: Self-Check for LSN-046 (CORS Trust Chains)
level: 2
module: MOD-04
prereqs: [LSN-046]
concepts: [cors-chains, self-check]
labs: [LAB-008]
assessment: ASM-003
sources: [SRC-0035]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-046`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-18.md](../../../04_solutions/SOL-L2-18.md).

1. لماذا يُعدّ الوثوق بـ `*.example.invalid` أوسع من اللازم في `CORS`؟
2. ما الفرق بين علاقة `promo.corp.invalid` و`api.corp.invalid` من منظور `Origin` ومنظور `Site`؟
3. **(نقلي)** لماذا يشكل قبول أصل `http://` غير مشفر داخل `CORS` خطرًا حتى لو كانت الـ `API` نفسها تعمل بـ `https://`؟
4. **(نقلي)** ما دور `Vary: Origin` عند عمل `api` خلف `CDN` مع قائمة بيضاء من عدة أصول؟
5. **(نقلي)** ما الشرط المطلوب لتصعيد "الثقة بنطاق فرعي" في `CORS` إلى خلل حرج فعلي؟

**معيار الاجتياز:** `>= 4/5`.
