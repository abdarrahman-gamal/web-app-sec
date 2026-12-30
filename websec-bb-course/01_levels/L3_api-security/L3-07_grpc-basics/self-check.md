---
id: CHK-055
title: Self-Check for LSN-055 (gRPC Security Basics)
level: 3
module: MOD-05
prereqs: [LSN-055]
concepts: [grpc, self-check]
labs: [LAB-018]
assessment: ASM-004
sources: [SRC-0015, SRC-0052]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-055`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L3-07.md](../../../04_solutions/SOL-L3-07.md).

1. ما المكافئ لـ `GraphQL Introspection` داخل `gRPC`؟
2. ما الغرض من ضبط **`Deadline`** و`max_receive_message_length` على خدمة `gRPC`؟
3. **(نقلي)** لماذا لا يُغني تنسيق `Protobuf` الثنائي عن فرض `TLS`/`mTLS`؟
4. **(نقلي)** ما الخطر عند تفعيل `Unary Interceptor` للمصادقة ونسيان `Stream Interceptor`؟
5. **(نقلي)** ما اعتبارات الويب التي تعود للظهور عند استخدام **`gRPC-Web`** من المتصفح؟

**معيار الاجتياز:** `>= 4/5`.
