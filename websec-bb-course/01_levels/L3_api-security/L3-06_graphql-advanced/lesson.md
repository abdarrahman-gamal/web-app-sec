---
id: LSN-054
title: Advanced GraphQL Security (Aliases, Batching, Subscriptions, Persisted Queries, and Cost Analysis)
level: 3
module: MOD-05
prereqs: [LSN-038, LSN-051, LSN-052]
concepts: [graphql-advanced, aliases, batching, subscriptions, persisted-queries, query-cost, field-suggestions, graphql-csrf]
labs: [LAB-013]
assessment: ASM-004
sources: [SRC-0014, SRC-0027, SRC-0051, SRC-0068, SRC-0071]
status: complete
verified: 2026-12-30
---

# `LSN-054`: أمن `GraphQL` المتقدم (`Cost`, `Batching`, `Subscriptions`, `Persisted Queries`)

بعد هذا الدرس ستستطيع مراجعة النواحي المتقدمة في معمارية `GraphQL`: **تضخيم العمليات (`Aliases` و`Batching`)**، **اقتراحات الحقول (`Field Suggestions`)**، **اشتراكات الزمن الحقيقي (`Subscriptions`)**، و**الاستعلامات المحفوظة (`Persisted Queries`)**، وتصميم نموذج حماية متكامل ضد `API1`/`API4`/`API5`/`API8`.

## الهدف التعليمي

بعد تعلم أساسيات `GraphQL` في `LSN-038`، ينتقل مهندس أمن `API` إلى التفاصيل التي تفشل عندها الحمايات التقليدية: كيف تحسب تكلفة استعلام متداخل؟ كيف تتأكد أن `Subscriptions` (التي تعمل فوق `WebSockets`) محصّنة ضد `CSWSH` و`BOLA`؟ ولماذا يُعَدّ الانتقال إلى `Persisted Queries` أفضل دفاع لعملائك الرسميين؟

## المتطلبات

- إتمام [LSN-038](../../L2_advanced-web/L2-10_graphql-intro/lesson.md) و[LSN-051](../L3-03_bola-and-bfla/lesson.md) و[LSN-052](../L3-04_rate-limiting-resources/lesson.md).

## الشرح النظري

### 1. أربع آليات متقدمة تستحق المراجعة (`SRC-0014`, `SRC-0051`, `SRC-0071`)

| الآلية | الوصف المعماري | الخطر الأمني إذا لم تُضبط | الضابط الصحيح |
|---|---|---|---|
| **`Aliases` & `Batching`** | دمج عدة استعلامات أو نسخ متعددة داخل طلب `HTTP` واحد | تجاوز `Rate Limit` المبني على عدد طلبات `HTTP` فقط (`API4:2023`) | تحديد حد أقصى لعدد الـ `Aliases`/العمليات في الطلب + حساب التكلفة الكلية (`Query Cost`) |
| **`Field Suggestions`** | رسائل خطأ تقول: "Did you mean `internalToken`?" | إعادة كشف المخطط حتى مع تعطيل **`Introspection`** | تعطيل الاقتراحات وتوحيد رسائل الخطأ في الإنتاج |
| **`Subscriptions`** | تدفق حي للبيانات فوق `WebSockets` غالبًا | **`CSWSH`** و**`BOLA`** (الاشتراك في قناة مستخدم آخر) وغياب الإغلاق عند `Logout` | تطبيق كامل ضوابط `LSN-037` (`Origin`, `AuthZ` لكل اشتراك، إبطال عند الخروج) |
| **`Persisted Queries` / `Allowlist`** | يرسل العميل معرّف استعلام مسجّل مسبقًا (`hash`) لا نص استعلام حر | غيابها يبقي الخادم مضطرًا لتحليل أي استعلام معقد يرسله العميل | تفعيل `Allowlist` للاستعلامات المسموحة في تطبيقات الويب/الجوال الرسمية |

```mermaid
flowchart LR
    Q["طلب GraphQL وارد"] --> PQ{"هل هو في قائمة Persisted Queries؟"}
    PQ -->|لا| REJ["رفض فوري (أفضل وضع للإنتاج المغلق)"]
    PQ -->|نعم أو API عامة| COST["تحليل AST: العمق + عدد Aliases + التكلفة (Query Cost)"]
    COST -->|"تجاوز السقف"| R429["رفض قبل التنفيذ!"]
    COST -->|مقبول| EXEC["تنفيذ Resolvers مع AuthZ لكل كائن وحقل"]
```

### 2. مقارنة: `Depth Limit` وحده مقابل **`Query Cost Analysis`**

| المعيار | حد العمق فقط (`Depth Limit`) | تحليل التكلفة (`Query Cost Analysis`) |
|---|---|---|
| ما الذي يقيسه؟ | عدد مستويات التداخل فقط (مثال: `depth <= 5`) | **التكلفة الفعلية** لكل حقل وعلاقة مضروبة بحجم القائمة (`first: 100`) |
| نقطة ضعفه / قوته | لا يمنع استعلامًا مسطحًا يكرّر حقلًا مكلفًا 50 مرة بـ `Aliases` | يوقف الاستعلامات المسطّحة المكلفة والمتداخلة قبل وصولها لقاعدة البيانات |

### 3. أمن الرفع والملفات والمتغيرات في `GraphQL`

- بعض خوادم `GraphQL` تدعم مواصفة `multipart` لرفع الملفات داخل `Mutations`؛ وتحتاج **نفس** ضوابط `LSN-023` بالكامل (`Allowlist`, حجم, `UUID`, `nosniff`, عزل نطاق التقديم).
- انتبه لملف `Variables` (`variables: {...}`): قد يمرّر العميل معاملات غير متوقعة أو أعدادًا سالبة أو `limit=100000` داخل `arguments` إن لم تفرض قيود نطاق وقيم قصوى داخل الـ `Resolver`!
- **ضبط `CSRF`:** اقصر `Mutations` على `POST application/json` وتحقق من `Origin`/`Sec-Fetch-Site` عند الاعتماد على `Cookies`.

## كيف تعمل الميزة طبيعيًا؟

في بنية `GraphQL` إنتاجية متينة (`SRC-0051`): يرفق العميل الرسمي معرّف استعلام محفوظ (`Persisted Query ID`)، يعطّل الخادم `Introspection` و`Field Suggestions`، يحسب تكلفة الـ `AST` ويقيّد `Aliases` و`Pagination` داخل كل حقل علائقي، ويفرض فحص `AuthZ` في طبقة الخدمات لكل `Query`/`Mutation`/`Subscription`.

## موضع الخلل وسببه

1. تعطيل `Introspection` فقط وترك `Field Suggestions` و`GraphiQL`/`Playground` مفتوحين.
2. تطبيق `Rate Limiting` عند البوابة بعدد طلبات `HTTP` فقط دون فحص `Aliases`/`Batching`.
3. نسيان تأمين `Subscriptions` على مسار `WebSocket` المنفصل عن `POST /graphql`.
4. استخدام `Depth Limit` دون `Cost Analysis` ودون حد لحجم `Pagination` في الحقول المتداخلة (`members(first: 10000)`).

## سيناريو واقعي (مفاهيمي)

منصة تعاون تحمي `POST /graphql` بتعطيل `Introspection` وحد عمق 4 وحد معدل 20 طلبًا في الدقيقة. لكنها تركت **`Subscriptions`** فوق `wss://app.invalid/graphql-ws` دون تحقق `Origin` وبلا فحص عضوية عند الاشتراك بـ `projectUpdated(projectId)`, كما قبلت `Aliases` متعددة داخل طلب واحد. هذا مثال كلاسيكي يثبت ضرورة مراجعة **كل طبقات `GraphQL` الأربع** لا نقطة `POST` فقط.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- في مختبر **`DVGA`** (`LAB-013`) أو **`PortSwigger GraphQL`** (`SRC-0071`): راجع إعدادات `Introspection` و`Field Suggestions` و`Batching` و`Subscriptions` بأسلوب غير مُدمّر.
- **ضابط سلامة:** يُحظر إرسال استعلامات عميقة أو مجمّعة ضخمة ضد خادم إنتاج حي لاختبار `DoS`؛ يكفي فحص قبول `Batching`/حجم صغير جدًا (`2` عملية) عند سماح `ROE` أو المراجعة المعمارية.

## خطوات التطبيق العملية والاستعلامات الخام (`InQL` + `Batching` + `Federation` + `WebSocket`)

1. حلّ مختبرات **`PortSwigger GraphQL`** المحددة في `SRC-0071`: *Finding a hidden GraphQL endpoint* ← *Accidental exposure of private GraphQL fields* ← *Bypassing GraphQL brute force protections*.
2. **أربعة طلبات `GraphQL` خام للفحص العملي في `Burp Repeater` (تستخدم `InQL` لتوليد القوالب تلقائيًا):**

```http
# 1) Array Batching (إرسال عدة استعلامات/عمليات داخل مصفوفة JSON واحدة!):
POST /graphql HTTP/1.1
Host: LAB_HOST.web-security-academy.net
Content-Type: application/json

[
  {"query":"mutation{login(input:{username:\"carlos\",password:\"p1\"}){success token}}"},
  {"query":"mutation{login(input:{username:\"carlos\",password:\"p2\"}){success token}}"}
]
```

```graphql
# 2) Alias Batching (يعمل حتى عند تعطيل Array Batching!):
mutation {
  a1: login(input:{username:"carlos", password:"p1"}) { success }
  a2: login(input:{username:"carlos", password:"p2"}) { success }
}

# 3) استكشاف Field Suggestions (عند تعطيل Introspection):
query {
  user(id: 1) {
    passwor
    secret_toke
  }
}
```

```json
// 4) فحص Subscription فوق WebSocket (في Burp WebSockets history/Repeater — graphql-transport-ws):
{"id":"1","type":"subscribe","payload":{"query":"subscription { messageAdded(roomId: \"ROOM_OF_B\") { body sender } }"}}
```

3. **سطحان حديثان عاليا العائد (`2026`):**
   - **`GraphQL Federation` / `Subgraphs`:** عند دمج عدة خدمات خلف `Apollo Router`/`Gateway`، جرّب الوصول إلى عنوان `Subgraph` داخلي أو استعلام حقول `@key`/`_entities` غير المقصودة للعامة ([06_modern-stack-2026](../../../06_modern-stack-2026/README.md)).
   - **`Persisted Queries` (`APQ`):** إذا كان الخادم يقبل **`sha256Hash`** فقط من العميل الرسمي، اختبر هل يقبل **استعلامًا حرًا** عند إرسال الحقلين معًا أو عند حذف `extensions.persistedQuery`! كثير من عمليات النشر تفعّل `APQ` للتسريع فقط دون إغلاق الاستعلامات الحرة (`Allowlist`).
   - **استخراج الحقول بالـ `Clairvoyance`:** عند تعطيل `Introspection` وبقاء `Did you mean ...?`، يمكن لأداة `Clairvoyance` (داخل `Scope` المصرح به فقط!) إعادة بناء جزء كبير من المخطط بهدوء.
4. **تقارير `HackerOne` حقيقية:** [Nuri #862835](https://hackerone.com/reports/862835) (`Introspection` مفتوحة عبر `WebSocket`) · [HackerOne #489146](https://hackerone.com/reports/489146) · [HackerOne #1618347](https://hackerone.com/reports/1618347). لاحظ أن **`Array/Alias Batching` وحده** على استعلام قراءة عام قد يُغلق `Informative`؛ القيمة الحقيقية تظهر عند كسر حد `OTP`/`Login`/`Coupon` أو تسريب حقل خاص عبر `Resolver` متداخل!
5. **قائمة الصيّاد السريعة (`60-Second Checklist`) لـ `GraphQL` المتقدم:**
   - **تحويل `REST` إلى `GraphQL` بالذاكرة:** إذا أُغلق `BOLA` في `REST /api/v2/invoices/{id}`، ابحث في `/graphql` عن `node(id)` أو `invoice(id)` أو `invoices(filter: ...)` لأن كثيرًا من الأخطاء تنجو في طبقة `Resolver` الموازية!
   - **فحص `APQ` و`Batching` بلطف:** أرسل عمليتين فقط (`a1` و`a2`) لا `500`! إن قَبِل الخادم `a1` و`a2` ونفّذهما معًا رغم وجود `429` على طلبين منفصلين، فالثغرة مثبتة بأقل ضجيج!
   - **فحص `Multipart Upload` داخل `Mutation`:** إذا أُتيح رفع صور/مستندات عبر `GraphQL`، اختبر نفس حيل `LSN-023` (`SVG` / امتداد مزدوج / `Content-Type`) لأن فلاتر الحافة لا تفحص دائمًا حقل `operations` + `map` في طلب `multipart`!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-013` (`DVGA`, `SRC-0068` — محلي عبر `Docker`، `manual_pull_required` وفق `GAP-001`) مع `PortSwigger GraphQL` (`SRC-0071` — متاح مجانًا عن بُعد).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-06.md](../../../04_solutions/SOL-L3-06.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تشرح `Aliases`/`Batching`، و`Field Suggestions`، و`Subscriptions`، وتفضّل `Persisted Queries` + `Query Cost` على `Depth Limit` وحده.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `Depth Limit` وحده يمنع استنزاف موارد `GraphQL` | الاستعلام المسطح بـ `Aliases` أو `first: 10000` يتجاوزه؛ يلزم `Query Cost` + سقف `Pagination` |
| نسيان فحص `GraphQL Subscriptions` لأنها في مسار `WebSocket` آخر | تحتاج فحص `Origin` و`AuthZ` لكل اشتراك وإبطال عند `Logout` |
| التبليغ عن `Field Suggestions` وحدها كـ `High` | غالبًا `Informative`؛ تُقيّم حسب ما تكشفه من عمليات غير محمية خلفها |

## مصادر مرجعية محققة

- `SRC-0014`: [GraphQL Specification (September 2026)](https://spec.graphql.org/September2026).
- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/).
- `SRC-0051`: [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet).
- `SRC-0068`: [DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application).
- `SRC-0071`: [PortSwigger GraphQL Vulnerabilities](https://portswigger.net/web-security/graphql).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبر **`Bypassing GraphQL brute force protections`** و**`private GraphQL fields`** في `PortSwigger GraphQL` (`SRC-0071`) (`Solved`) وحفظ طلبات `Batching`/`Aliases` الخام، (2) فحص `Field Suggestions` و`Subscriptions` (`graphql-transport-ws`) و`Persisted Queries` (`APQ` bypass) و`Federation`, (3) كتابة تقرير موجز يتجنب تضخيم `Introspection`/`Batching` وحدها بلا أثر *(نموذج `Query Cost` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
