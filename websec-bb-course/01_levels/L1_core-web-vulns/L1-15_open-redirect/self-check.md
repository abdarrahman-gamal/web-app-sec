---
id: CHK-027
title: Self-Check for LSN-027 (Open Redirect)
level: 1
module: MOD-03
prereqs: [LSN-027]
concepts: [open-redirect, self-check]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0037]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-027`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-15.md](../../../04_solutions/SOL-L1-15.md).

1. ما الفرق بين `Server-Side` و`Client-Side Open Redirect`؟
2. لماذا يُعدّ `REDIRECT_MAP` الثابت أفضل من تحليل نص `URL`؟
3. **(نقلي)** لماذا تفشل دالة `target.startswith("/")` وحدها في منع إعادة التوجيه الخارجية؟
4. **(نقلي)** ما الخطر الإضافي عند استخدام `Client-Side` عبر `location.href` مقارنة برأس `Location`؟
5. **(نقلي)** اذكر ميزتين/ثغرتين تزداد خطورتهما عند ربطهما بـ `Open Redirect`.

**معيار الاجتياز:** `>= 4/5`.
