---
id: LAB-018
title: gRPC, Protobuf, and API Testing Practical Lab
level: 3
module: MOD-05
prereqs: [LSN-055]
concepts: [grpc, protobuf, reflection, api-testing, grpcurl]
labs: [LAB-018]
assessment: ASM-004
sources: [SRC-0015, SRC-0052, SRC-0063, SRC-0070]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-018` — اختبارات `gRPC` / `Protobuf` ومسار `API Testing`

## الأدوات المطلوبة
`grpcurl` · `Burp Repeater` · `Postman` (يدعم `gRPC Reflection`).

## المختبرات والمهام العملية
1. **[PortSwigger API Testing](https://portswigger.net/web-security/api-testing)** — حلّ مختبرات: *Exploiting an API endpoint using documentation*، *Finding and exploiting an unused API endpoint*، و*Exploiting a mass assignment vulnerability*.
2. **تجربة `gRPC Reflection` محلية:** شغّل خادم `gRPC` تجريبيًا محليًا، ثم اختبر:
   - `grpcurl -plaintext 127.0.0.1:50051 list` (استخراج الخدمات دون ملف `.proto`!).
   - التحقق من فرض `metadata` token داخل كل `Interceptor` و`Streaming RPC`.

## شرط النجاح (`Hunting-First`)
- **حل مختبرات `API Testing` الثلاثة فعليًا** (`Solved`) + حفظ مخرج `HTTP` خام يوضح `Mass Assignment` أو نقطة `API` غير موثقة.
