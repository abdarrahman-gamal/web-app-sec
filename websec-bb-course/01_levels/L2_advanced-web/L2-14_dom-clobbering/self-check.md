---
id: CHK-042
title: Self-Check for LSN-042 (DOM Clobbering)
level: 2
module: MOD-04
prereqs: [LSN-042]
concepts: [dom-clobbering, self-check]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0032]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-042`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-14.md](../../../04_solutions/SOL-L2-14.md).

1. ما المقصود بـ `DOM Clobbering`؟
2. ما خيار `DOMPurify` المذكور في الدرس للتقليل من تضارب الأسماء؟
3. **(نقلي)** لماذا لا يكفي منع `<script>` وسمات الأحداث (`on*`) لإلغاء خطر `DOM Clobbering`؟
4. **(نقلي)** ما نوع الفحص البرمجي الإضافي في `JS` الذي يمنع قبول عنصر `DOM` ككائن إعدادات؟
5. **(نقلي)** لماذا يُعدّ استخدام `ES Modules` ومتغيرات `const` المحلية أفضل من `window.config`؟

**معيار الاجتياز:** `>= 4/5`.
