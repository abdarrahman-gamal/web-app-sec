---
id: CHK-043
title: Self-Check for LSN-043 (Prototype Pollution)
level: 2
module: MOD-04
prereqs: [LSN-043]
concepts: [prototype-pollution, self-check]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-043`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-15.md](../../../04_solutions/SOL-L2-15.md).

1. ما العنصران المتلازمان لتحقيق أثر أمني فعلي من `Prototype Pollution`؟
2. كيف يحمي `Map` أو `Object.create(null)` من التلوث؟
3. **(نقلي)** لماذا لا يكفي حظر `__proto__` وحده في دالة `deepMerge`؟
4. **(نقلي)** ما الفرق بين أثر `Client-Side` و`Server-Side Prototype Pollution`؟
5. **(نقلي)** ما دور `Object.hasOwn(obj, key)` عند التحقق من وجود خاصية أمان مثل `isAdmin` على كائن؟

**معيار الاجتياز:** `>= 4/5`.
