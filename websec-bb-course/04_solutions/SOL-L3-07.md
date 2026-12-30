---
id: SOL-055
title: Isolated Solutions for LSN-055 Exercises and Self-Check
level: 3
module: SOL
prereqs: [LSN-055]
concepts: [solutions, grpc]
labs: [LAB-018]
assessment: ASM-004
sources: [SRC-0015, SRC-0052]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-055`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
النقل: `HTTP/1.1..3` مقابل `HTTP/2`؛ الصيغة: `JSON` نصي مقابل `Protobuf` ثنائي؛ العقد: `OpenAPI` مقابل `.proto`/`Server Reflection`؛ التفويض: `Middleware`/`Controller` مقابل `Interceptors` (`Unary` و`Stream`) ومنطق كل `RPC`.

### المستوى 2 (`Limited Hints`)
1. `add_insecure_port` يعمل بلا تشفير (`Plaintext`) ومكشوف على `0.0.0.0`؛ **الإصلاح:** فرض `TLS`/`mTLS` وتقييد الواجهة الشبكية.
2. تفعيل `Server Reflection` يكشف عقد الخدمات في الإنتاج؛ **الإصلاح:** تعطيله خارج بيئة التطوير.
3. نسيان `Stream Interceptor` يترك نقاط البث بلا مصادقة/تفويض؛ **الإصلاح:** تطبيقه على كل من `Unary` و`Streaming` مع فحص `AuthZ` لكل رسالة.

### المستوى 3 (`No Hints`)
`Protobuf` مجرد تنسيق تسلسلي لا يفصل بين القيم والمنطق داخل استعلام `SQL` (فالحقل `string` يظل نصًا غير موثوق يحتاج `Parameterized Query`)، ولا يعرف من يملك السجل (فالحقل `int32 id` لا يمنع `BOLA` بدون فحص ملكية على الخادم).

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) تشديد `CORS` في `Envoy` و`SameSite`/`CSRF` إن استُخدمت الكوكيز في `gRPC-Web`، (2) فرض `mTLS` بين `Envoy` والخادم الخلفي، (3) فرض حد أقصى لطول مصفوفة `repeated ids` وحجم الرسالة، (4) تحديد `Deadline` صارم للعملية، و(5) التحقق من ملكية **كل** `id` داخل المصفوفة (`BOLA`) مع `Response DTO`.

## حلول `self-check.md`

1. `Server Reflection`.
2. منع استنزاف الذاكرة والمعالج (`API4:2023`) والطلبات المعلقة اللانهائية.
3. لأن `Protobuf` ترميز ثنائي قابل للعكس تمامًا بلا مفتاح سري؛ لا يوفر سرية ولا سلامة ولا مصادقة.
4. بقاء جميع نقاط البث (`Streaming RPCs`) دون تحقق مصادقة أو معدل أو تفويض.
5. تعود مخاطر المتصفح: `CORS`، و`Cookies`/`SameSite`، و`CSRF`، وتباين البوابة.
