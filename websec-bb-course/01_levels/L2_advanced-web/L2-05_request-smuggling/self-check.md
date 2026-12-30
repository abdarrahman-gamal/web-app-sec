---
id: CHK-033
title: Self-Check for LSN-033 (HTTP Request Smuggling)
level: 2
module: MOD-04
prereqs: [LSN-033]
concepts: [request-smuggling, self-check]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-033`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L2-05.md](../../../04_solutions/SOL-L2-05.md).

1. ما الآليتان المستخدمتان لتحديد طول الجسم في `HTTP/1.1`؟
2. ما التصرف الصحيح من `Proxy` وفق `RFC 9112` عند استلام طلب يحوي `Content-Length` و`Transfer-Encoding` متعارضين؟
3. **(نقلي)** لماذا يقلّل `HTTP/2 End-to-End` مخاطر عدم التزامن مقارنة بالتحويل إلى `HTTP/1.1`؟
4. **(نقلي)** ما هو `TE.TE` مفاهيميًا؟
5. **(نقلي)** كيف توفّق بين رغبة التعلم على `Request Smuggling` واحترام `ROE` وسلامة الإنتاج؟

**معيار الاجتياز:** `>= 4/5`.
