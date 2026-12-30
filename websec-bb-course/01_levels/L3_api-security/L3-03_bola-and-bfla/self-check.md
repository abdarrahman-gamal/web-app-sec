---
id: CHK-051
title: Self-Check for LSN-051 (BOLA and BFLA)
level: 3
module: MOD-05
prereqs: [LSN-051]
concepts: [bola, bfla, self-check]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-051`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L3-03.md](../../../04_solutions/SOL-L3-03.md).

1. ما الفرق الدقيق بين `BOLA` (`API1:2023`) و`BFLA` (`API5:2023`)؟
2. ما المقصود بمبدأ **`Deny by Default`** في تصميم `API AuthZ`؟
3. **(نقلي)** لماذا قد يظهر `BOLA` في نقطة `POST /bulk-export` رغم أن `GET /item/{id}` محمية تمامًا؟
4. **(نقلي)** لماذا يُنصح باختبار كل طرق `HTTP` (`GET`/`PUT`/`PATCH`/`DELETE`) لكل مسار لا `GET` وحدها؟
5. **(نقلي)** إذا أراد فريق منع ظهور `BOLA`/`BFLA` مجددًا في إصدارات مستقبلية، فما الاختبار الآلي المناسب؟

**معيار الاجتياز:** `>= 4/5`.
