---
id: CHK-053
title: Self-Check for LSN-053 (API Authentication Schemes)
level: 3
module: MOD-05
prereqs: [LSN-053]
concepts: [api-auth, self-check]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0041, SRC-0048]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-053`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L3-05.md](../../../04_solutions/SOL-L3-05.md).

1. لماذا يُفضّل نقل مفتاح `API` في رأس `Authorization` لا داخل `Query String`؟
2. ما فائدة وضع بادئة مميزة مثل `sk_live_` في بداية المفاتيح السرية؟
3. **(نقلي)** إذا استخدمت شركتان `mTLS` بين خادمين، فلماذا يظل التحقق من `AuthZ` داخل التطبيق مطلوبًا؟
4. **(نقلي)** ما الفرق بين إيجاد مفتاح `public` مقيد بـ `Origin` ومفتاح `secret` غير مقيد؟
5. **(نقلي)** ما التصرف الصحيح لو عثرت على مفتاح سري حي لبرنامج `Bug Bounty` في مستودع عام؟

**معيار الاجتياز:** `>= 4/5`.
