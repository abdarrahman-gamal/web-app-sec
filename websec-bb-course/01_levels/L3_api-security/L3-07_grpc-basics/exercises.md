---
id: EX-055
title: Tiered Exercises for LSN-055 (gRPC Security Basics)
level: 3
module: MOD-05
prereqs: [LSN-055]
concepts: [grpc, protobuf, reflection, interceptors, mtls]
labs: [LAB-018]
assessment: ASM-004
sources: [SRC-0015, SRC-0052]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-055` (أساسيات أمن `gRPC`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L3-07.md](../../../04_solutions/SOL-L3-07.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر 4 فروق رئيسية بين `REST` و`gRPC` (النقل، الصيغة، العقد/المخطط، وموضع الـ `Auth Interceptor`).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر لإعداد خادم `gRPC` وصفي التالي:
- يعمل على `add_insecure_port("0.0.0.0:50051")` داخل شبكة داخلية.
- يفعّل `Server Reflection`.
- يطبّق `AuthInterceptor` على `Unary` فقط دون `Streaming`.
- **تلميح محدود:** قارن `Unary` مقابل `Stream` وضوابط النقل والعقد.
- **المطلوب:** حدد 3 فجوات مستقلة مع الإصلاح الموصى به لكل منها.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

قال مطوّر: "نستخدم `Protobuf` الثنائي ذو الأنواع الصارمة (`string`, `int32`) لذلك لم يعد التطبيق معرضًا لـ `SQL Injection` ولا `BOLA`". فنّد هذا الادعاء بدقة.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة تفتح واجهة **`gRPC-Web`** للمتصفح عبر `Envoy Proxy` لاستدعاء `rpc ExportInvoices(repeated int64 ids)`. ضع قائمة تشديد من 5 بنود تغطي: `Envoy/CORS/CSRF`, `mTLS` الداخلي، حدود `repeated ids`, `Deadlines`, و`BOLA` على كل معرّف.
