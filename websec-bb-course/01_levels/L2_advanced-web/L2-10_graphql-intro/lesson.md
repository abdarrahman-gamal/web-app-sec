---
id: LSN-038
title: Introduction to GraphQL Security (Schema, Introspection, Resolvers, and AuthZ)
level: 2
module: MOD-04
prereqs: [LSN-008, LSN-016]
concepts: [graphql, schema, introspection, resolvers, batching, depth-limit, field-authz]
labs: [LAB-013]
assessment: ASM-003
sources: [SRC-0014, SRC-0025, SRC-0051, SRC-0068, SRC-0071]
status: complete
verified: 2026-12-30
---

# `LSN-038`: مدخل إلى أمن `GraphQL`

بعد هذا الدرس ستستطيع شرح الفروق الجوهرية بين `REST` و`GraphQL` (`Queries`, `Mutations`, `Subscriptions`, `Resolvers`)، وتحديد سبب خطورة `Introspection` **فقط** عند اقترانها بميزات أو حقول غير محمية، وفهم مخاطر غياب `AuthZ` على مستوى **`Resolver`** واستهلاك الموارد عبر الاستعلامات العميقة أو المجمّعة (`Batching`).

## الهدف التعليمي

يتيح `GraphQL` للعميل طلب الحقول التي يحتاجها فقط عبر نقطة نهاية واحدة غالبًا (`/graphql`). هذه المرونة ممتازة للمطورين، لكنها تغيّر تمامًا طريقة التفكير الأمني: لا تعود هناك عشرات مسارات `HTTP` واضحة، بل **مخطط (`Schema`) ودوال `Resolvers` تحتاج كل منها تفويضًا دقيقًا**. (وسيُعمّق هذا الموضوع في `LSN-054`).

## المتطلبات

- إتمام [LSN-008](../../L0_foundations/L0-08_backend-and-databases/lesson.md) و[LSN-016](../../L1_core-web-vulns/L1-04_access-control-idor/lesson.md).

## الشرح النظري

### 1. مقارنة معمارية: `REST` مقابل `GraphQL` (`SRC-0014`, `SRC-0051`)

| المعيار | `REST API` | `GraphQL` |
|---|---|---|
| نقاط النهاية | مسارات متعددة (`/api/users`, `/api/orders`) | نقطة نهاية واحدة غالبًا (`/graphql`) |
| طرق `HTTP` | دلالية (`GET`, `POST`, `PUT`, `DELETE`) | غالبًا `POST` للجميع (وأحيانًا `GET`) |
| رمز الحالة عند الخطأ | `401`, `403`, `404`, `500` | **كثيرًا ما يعود `200 OK` مع مفتاح `"errors"` داخل `JSON`!** |
| اكتشاف المخطط | `OpenAPI / Swagger` | **`Introspection`** (عند تفعيله) أو اقتراحات الأخطاء |
| موضع التفويض (`AuthZ`) | على مستوى المسار/`Controller` | على مستوى **كل `Resolver` وحقل حساس!** |

```mermaid
flowchart LR
    C["العميل يرسل Query / Mutation إلى /graphql"] --> E["محرك GraphQL"]
    E --> D{"هل فُرضت حدود العمق/التكلفة؟"}
    D -->|نعم| R["تشغيل Resolvers"]
    R --> A{"هل كل Resolver يفحص AuthZ والكائن؟"}
    A -->|نعم| OK["إرجاع الحقول المصرح بها فقط"]
    A -->|لا| LEAK["تسريب بيانات أو BOLA/BFLA عبر العلاقات المتداخلة!"]
```

### 2. المخاطر الخمسة الأولى في `GraphQL` (`SRC-0051`, `SRC-0071`)

| المخاطرة | السبب الجذري (`Root Cause`) | الإصلاح المعماري |
|---|---|---|
| **`BOLA` / `BFLA` في `Resolvers`** | الاعتماد على التحقق في نقطة `/graphql` فقط ونسيان التفويض داخل `Resolver` الفردي أو الحقول المتداخلة | نقل قرار التفويض إلى طبقة منطق الأعمال/الـ `Resolver` لكل كائن وحقل حساس |
| **كشف `Introspection` في الإنتاج** | ترك استعلام المخطط مفعلًا علنًا (ليس ثغرة حرجة وحده، لكنه يكشف خريطة الـ `API` الكاملة!) | تعطيل `Introspection` وإخفاء اقتراحات الحقول (`Field Suggestions`) في الإنتاج |
| **الاستعلامات العميقة والمجمعة (`Depth / Batching`)** | غياب حد للعمق (`Depth`) أو التعقيد (`Cost`) أو عدد العمليات المجمّعة (`Aliases/Batching`) | فرض حدود صارمة للعمق والتكلفة ومعدل الطلبات **لكل عملية داخل الطلب** لا لكل طلب `HTTP` فقط |
| **قبول `CSRF` عند دعم `GET` أو نماذج** | السماح بـ `Mutations` عبر `GET` أو `x-www-form-urlencoded` مع كوكيز | قصر `Mutations` على `POST application/json` مع حماية `CSRF`/`Origin` |
| **الحقن داخل `Resolvers`** | تمرير معاملات `GraphQL` إلى استعلام `SQL` نصي خام | استخدام نفس قواعد `Parameterized Queries` و`Allowlist` داخل كل `Resolver` |

### 2.1 لماذا يُعَدّ `GraphQL` مختلفًا في التوثيق والاختبار؟

يسمح `GraphQL` بإرجاع عدة أنواع مترابطة في استدعاء واحد (`Object Graph`)؛ لذا قد يمرّ الطلب الواحد عبر 5 `Resolvers` مختلفة. إذا فرض المطور فحص الصلاحية على أول `Resolver` فقط وأغفله على العلاقة الفرعية (`Nested Field`)، يحدث تسريب بيانات أفقي أو عمودي حتى دون وجود نقطة نهاية ثانية ظاهرة. كما يجدر التحقق من تفعيل **`Persisted Queries`** أو قوائم الاستعلام المسموحة متى كان العميل تطبيقًا رسميًا معروفًا لتقليل سطح الهجوم.

## كيف تعمل الميزة طبيعيًا؟

في خدمة `GraphQL` سليمة بالإنتاج: يُعطّل `Introspection` للعملاء العامين، وتُفرض حدود `Query Depth` و`Query Complexity`، ويُطبَّق فحص `AuthZ` موثوق داخل طبقة الخدمة التي تستدعيها الـ `Resolvers`، وتقتصر `Mutations` على `POST application/json`.

## موضع الخلل وسببه

1. نقل فكرة "حماية نقطة `/graphql` بـ `Middleware` مصادقة واحدة" دون فحص صلاحيات `Query` و`Mutation` الفردية أو العلاقات المتداخلة (`user -> invoices -> notes`).
2. تطبيق `Rate Limit` على عدد طلبات `HTTP` فقط، متجاهلًا أن طلبًا واحدًا قد يضم عدة عمليات عبر `Aliases` أو `Batching`!
3. تصديق أن غياب `Introspection` يخفي الثغرات (`Security by Obscurity`).

## سيناريو واقعي (مفاهيمي)

تطبيق `DVGA` (`LAB-013`) وتطبيقات حقيقية مشابهة تحمي استعلام `me` ليعيد بيانات المستخدم الحالي فقط، لكن استعلامًا آخر مثل `organization { users { apiKey } }` يستدعي `Resolver` للأعضاء لا يتحقق من دور `admin` ولا يصفّي حقل `apiKey`! النتيجة: يكشف مسار متداخل بيانات لا تظهر في الاستعلام الرئيسي.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- راقب في `HTTP History` وجود طلبات `/graphql` أو `query`/`operationName`.
- تذكّر قراءة مفتاح `"errors"` داخل استجابات `200 OK` (لا تعتمد على رمز `HTTP` وحده!).
- في مختبر **`DVGA`** (`LAB-013`) أو **`PortSwigger GraphQL`**، راجع كيف تُكشف العلاقات المتداخلة وكيف يفحص كل `Resolver` التفويض.
- **ضابط سلامة:** لا تختبر هجمات عمق/تجميع عالية التكلفة تُبطئ خادم الإنتاج (`DoS`)!

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `GraphQL` في `PortSwigger Academy` (`SRC-0071`).
2. عند تشغيل `Docker Desktop` لاحقًا، شغّل `DVGA` محليًا (`LAB-013`) واستعرض الفرق بين حماية `Introspection` وحماية `Resolvers`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-013` (`DVGA`, `SRC-0068` — محلي عبر `Docker`، حالته `blocked` مؤقتًا وفق `GAP-001`) مع `PortSwigger GraphQL` (`SRC-0071` — متاح مجانًا عن بُعد).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-10.md](../../../04_solutions/SOL-L2-10.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفحص التفويض على مستوى `Resolver` والحقول المتداخلة لا نقطة `/graphql` وحدها، ولا تضخّم `Introspection` منفردةً، وتحسب أثر `Aliases`/`Batching` على حدود المعدل.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن تفعيل `Introspection` وحده كثغرة `High` | غالبًا `Informative`/`Low`؛ الثغرة الفعلية هي غياب `AuthZ` أو كشف حقول حساسة خلفه |
| الظن أن `200 OK` يعني نجاح الاستعلام أو خلوّه من رفض | اقرأ دومًا جسم `JSON` للتمييز بين `"data"` و`"errors"` |
| تعطيل `Introspection` والظن أن ذلك يحمي من `BOLA` | لا يحمي؛ التفويض يجب أن يعيش في طبقة الخدمة و`Resolvers` |

## مصادر مرجعية محققة

- `SRC-0014`: [GraphQL Specification (September 2026)](https://spec.graphql.org/September2026).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0051`: [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet).
- `SRC-0068`: [DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application).
- `SRC-0071`: [PortSwigger GraphQL Vulnerabilities](https://portswigger.net/web-security/graphql).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) مقارنة `REST` و`GraphQL` في 4 أبعاد، (2) شرح لماذا يفشل `Rate Limit` على مستوى `HTTP` وحده أمام `Aliases`/`Batching`، (3) تقييم `Introspection` بصدق دون تضخيم، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
