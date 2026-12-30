---
id: LSN-055
title: Basics of gRPC Security (HTTP/2, Protocol Buffers, Reflection, and Interceptors)
level: 3
module: MOD-05
prereqs: [LSN-001, LSN-049, LSN-051, LSN-053]
concepts: [grpc, protobuf, http2, server-reflection, interceptors, mtls, grpc-security, deadline]
labs: [LAB-018]
assessment: ASM-004
sources: [SRC-0003, SRC-0015, SRC-0027, SRC-0052]
status: complete
verified: 2026-12-30
---

# `LSN-055`: أساسيات أمن **`gRPC`** و**`Protocol Buffers`**

بعد هذا الدرس ستستطيع شرح بنية **`gRPC`** (فوق `HTTP/2` و`Protocol Buffers`)، ومقارنتها مع `REST` و`GraphQL`، وتحديد المخاطر الرئيسية وفق **`OWASP gRPC Security Cheat Sheet`** (`SRC-0052`) مثل `Server Reflection`، غياب `TLS/mTLS`، أخطاء `Interceptors` للتفويض، غياب `Deadlines`/حدود الحجم، والحقن داخل معالجات `RPC`، وتطبيق الضوابط الدفاعية الصحيحة.

## الهدف التعليمي

لا تقتصر الواجهات البرمجية الحديثة على `REST` و`GraphQL`؛ فمعظم اتصالات `Microservices` الداخلية وتطبيقات الأداء العالي تعتمد **`gRPC`** (`SRC-0015`). ولأن الرسائل ثنائية (`Protobuf`) لا `JSON` نصيًا، يظن البعض أن `gRPC` "مشفّرة ومحصنة تلقائيًا"! هذا الدرس يزيل هذا الوهم ويمنحك أساسًا صلبًا لقراءتها ومراجعتها أمنيًا.

## المتطلبات

- إتمام [LSN-001](../../L0_foundations/L0-01_http-https/lesson.md) و[LSN-049](../L3-01_rest-and-openapi/lesson.md) و[LSN-051](../L3-03_bola-and-bfla/lesson.md) و[LSN-053](../L3-05_api-auth-schemes/lesson.md).

## الشرح النظري

### 1. مقارنة معمارية بين `REST` و`GraphQL` و`gRPC` (`SRC-0015`, `SRC-0052`)

| المعيار | `REST` | `GraphQL` | **`gRPC`** |
|---|---|---|---|
| بروتوكول النقل | `HTTP/1.1`–`HTTP/3` | `HTTP` (+ `WebSocket` للاشتراكات) | **`HTTP/2`** (`RFC 9113`) |
| صيغة البيانات | `JSON` نصي غالبًا | `JSON` نصي | **`Protocol Buffers` ثنائي (`.proto`)** |
| العقد/المخطط | `OpenAPI / Swagger` | `GraphQL Schema` / `Introspection` | ملف **`.proto`** / **`Server Reflection`** |
| موضع `AuthN`/`AuthZ` | `Middleware` / `Controller` | `Resolvers` | **`Interceptors` + منطق الخدمة لكل `RPC`** |
| هل الصيغة الثنائية تعني أمانًا/سرية؟ | — | — | **لا!** `Protobuf` **ترميز تسلسلي** لا تشفير ولا حماية من `BOLA` |

```mermaid
flowchart LR
    C["عميل gRPC (Metadata: Authorization)"] -->|"HTTP/2 + TLS / mTLS"| INT["Server Interceptor (AuthN / Logging / Rate Limit / Max Size)"]
    INT --> RPC["دالة RPC (فحص AuthZ/BOLA + Deadline + Input Validation)"]
    RPC --> DB["خدمة داخلية / قاعدة بيانات"]
```

### 2. المخاطر الستة الأهم في `gRPC` (`OWASP`, `SRC-0052`)

| المخاطرة | السبب الجذري (`Root Cause`) | الإصلاح المعماري |
|---|---|---|
| **1. اتصال بلا تشفير (`Insecure Channel`)** | تشغيل `gRPC` بدون `TLS` داخل الشبكة على افتراض أنها آمنة | فرض **`TLS 1.3`** أو **`mTLS`** بين جميع الخدمات والعملاء |
| **2. تفعيل `Server Reflection` في الإنتاج** | كشف قائمة الخدمات و`Methods` وحقول `.proto` تلقائيًا للعموم (يشبه `Introspection`) | تعطيل `Server Reflection` في الإنتاج وحصرها بالبيئات المحلية |
| **3. غياب `AuthZ` في `RPC` أو `Interceptor`** | نسيان ربط `Auth Interceptor` أو الاكتفاء بالمصادقة دون فحص ملكية الكائن (`BOLA`/`BFLA`) | فرض `Deny by Default` في `Interceptor` وفحص ملكية السجل داخل كل `RPC` (`Unary` و`Streaming`!) |
| **4. تجاهل خصوصيات `Streaming`** | فحص المصادقة عند بدء `Stream` فقط وإغفال التفويض وحدود المدة والعدد | فرض `AuthZ` و`Idle Timeout` و`Max Messages` وحدود `Rate Limit` على البث |
| **5. غياب حدود حجم الرسالة والمهل (`Deadlines`)** | قبول رسائل ثنائية ضخمة أو طلبات معلقة بلا `Deadline` (`API4:2023`) | ضبط `max_receive_message_length` و`Deadline` صارم لكل `RPC` |
| **6. الثقة العمياء بـ `Protobuf` ضد الحقن** | افتراض أن "الأنواع الصارمة" (`string`, `int32`) تمنع `SQLi` أو `Command Injection` | `string` داخل `Protobuf` لا يزال نصًا غير موثوق؛ يلزم `Parameterized Queries` و`Allowlist` |

### 3. ملاحظة على **`gRPC-Web`**

عند استدعاء `gRPC` من المتصفح، يُستعمل عادةً **`gRPC-Web`** خلف `Proxy` (مثل `Envoy`) يحوّله إلى `gRPC` خلفي. هذا يعيد إدخال اعتبارات المتصفح: **`CORS`**، و**`Cookies`/`SameSite`**، و**`CSRF`**، و**تباين التفسير عند البوابة**.

## كيف تعمل الميزة طبيعيًا؟

في بنية `gRPC` إنتاجية سليمة، يعرّف ملف `.proto` الخدمات والرسائل بوضوح مع عدم استخدام أرقام حقول مهملة أو تسريب حقول داخلية. يتصل العميل عبر `TLS`/`mTLS` مرفقًا برمز في `gRPC Metadata` (مثل `authorization`). يتحقق الـ `Server Interceptor` من الهوية وحدود المعدل وحجم الرسالة، ثم يفحص معالج `RPC` صلاحية الملكية (`BOLA`) والمدخلات ويستخدم `Parameterized Queries` مع مهلة `Deadline` قصيرة.

## موضع الخلل وسببه

1. الاعتقاد أن `Protobuf` الثنائي يخفي المنطق أو يمنع التعديل (`Encoding != Security`).
2. ترك `Server Reflection` و`Plaintext HTTP/2 (h2c)` مفعّلين بالإنتاج.
3. نسيان استثناءات `Interceptor` أو إهمال `AuthZ` على `Streaming RPCs`.
4. غياب التحقق من `string` و`repeated` (مصفوفات ضخمة) داخل الرسائل.

## سيناريو واقعي (مفاهيمي)

أطلقت شركة خدمة ملفات داخلية عبر `gRPC` مع `TLS`، ووضعت فحص الهوية داخل `Unary Interceptor` لكنها نسيت ربط نفس الضابط على `Stream Interceptor` الخاص بتنزيل التقارير الحية، كما تركت `Server Reflection` مفعّلة على منفذ مكشوف لـ `API Gateway`. **الدرس:** عند مراجعة `gRPC` راجع **نوعي الـ `Interceptors`** (`Unary` و`Stream`) معًا، وتحقق من حدود المصفوفات `repeated` وتعطيل `Reflection`.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث في ملفات `.proto` والـ `Server Setup` عن: `add_insecure_port`, `insecure`, `enable_reflection`, `UnaryInterceptor` دون `StreamInterceptor`, `max_receive_message_length`, والاستعلامات الخام التي تستخدم حقول `string` القادمة من `req`.
- **ملاحظة للأدوات:** يحتاج فحص `gRPC` في المختبرات المحلية أداة تفهم `Protobuf`/`HTTP/2` (مثل `grpcurl` مع ملف `.proto` أو دعم `gRPC` في `Burp Suite`). **ممنوع** استهداف منافذ `gRPC` خارج `Scope`.

## خطوات التطبيق العملية

1. راجع وثائق `gRPC` الرسمية (`SRC-0015`) وورقة `OWASP gRPC Security Cheat Sheet` (`SRC-0052`).
2. اقرأ ملف `.proto` بسيطًا في [exercises.md](exercises.md) واستخرج قائمة فحص من 5 بنود تغطي `TLS`, `Reflection`, `Interceptors`, `Bounds`, و`Parameterized Queries`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-018` (تمارين معمارية ومراجعة ملفات `.proto` وإعدادات `gRPC` وفق `SRC-0015` و`SRC-0052`). ستُستكمَل ملفات الـ `brief` الخاصة به في مرحلة `P5`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-07.md](../../../04_solutions/SOL-L3-07.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفرّق بين `REST` و`GraphQL` و`gRPC`، وتشخّص فشل `Protobuf` أمام `SQLi`/`BOLA`، وتفحص كلا من `Unary` و`Stream Interceptors`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `Protobuf` الثنائي يُغني عن `TLS` أو يمنع التلاعب | `Protobuf` مجرد تنسيق تسلسلي؛ يجب فرض `TLS`/`mTLS` والتحقق من `AuthN`/`AuthZ` |
| ربط `Unary Interceptor` فقط ونسيان `Stream Interceptor` | يترك جميع مسارات البث دون مصادقة أو حد معدل! |
| نسيان مخاطر `repeated` (قوائم ضخمة بلا سقف) | فرض حد أقصى لعدد العناصر وحجم الرسالة (`API4:2023`) |

## مصادر مرجعية محققة

- `SRC-0003`: [RFC 9113 — HTTP/2](https://www.rfc-editor.org/rfc/rfc9113).
- `SRC-0015`: [gRPC Official Documentation](https://grpc.io/docs/index.html).
- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/).
- `SRC-0052`: [OWASP gRPC Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/gRPC_Security_Cheat_Sheet).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) مقارنة `REST` و`GraphQL` و`gRPC` في 4 أبعاد، (2) تشخيص 4 أخطاء في إعداد خادم `gRPC` غير مألوف، (3) شرح فرق `Unary` عن `Stream Interceptor`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
