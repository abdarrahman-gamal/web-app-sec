---
id: LSN-050
title: Mass Assignment and Broken Object Property Level Authorization (BOPLA)
level: 3
module: MOD-05
prereqs: [LSN-008, LSN-016, LSN-049]
concepts: [mass-assignment, bopla, api3, cwe-915, excessive-data-exposure, dto, allowlist]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0027, SRC-0049, SRC-0050, SRC-0066, SRC-0070]
status: complete
verified: 2026-12-30
---

# `LSN-050`: `Mass Assignment` و`BOPLA` (`OWASP API3:2023`)

بعد هذا الدرس ستستطيع شرح جانبي ثغرة **`BOPLA`** (**`Broken Object Property Level Authorization` — `API3:2023`**): تسريب الخصائص عند القراءة (**`Excessive Data Exposure`**) وتعديل الخصائص غير المسموحة عند الكتابة (**`Mass Assignment` / `CWE-915`**)، وتشخيص الأنماط المعيبة في `JSON APIs` (`Express`, `Flask`, `Spring`, `Rails`)، وتصميم طبقة `DTO` صريحة تعزل نموذج قاعدة البيانات عن العميل.

## الهدف التعليمي

في `OWASP API Top 10 (2023)` (`SRC-0027`)، دمجت `OWASP` كلًا من `Excessive Data Exposure` و`Mass Assignment` في فئة واحدة (`API3:2023`) لأنهما ينبعان من نفس الخطأ المعماري: **التعامل مع كامل كائن قاعدة البيانات كعقد مباشر مع العميل دون التحكم الدقيق بكل خاصية (`Property-Level AuthZ`)**.

## المتطلبات

- إتمام [LSN-008](../../L0_foundations/L0-08_backend-and-databases/lesson.md) و[LSN-016](../../L1_core-web-vulns/L1-04_access-control-idor/lesson.md) و[LSN-049](../L3-01_rest-and-openapi/lesson.md).

## الشرح النظري

### 1. الوجهان المعماريان لثغرة **`BOPLA` (`API3:2023`)**

```mermaid
flowchart LR
    DB["نموذج قاعدة البيانات (id, email, role, is_verified, password_hash, balance)"] --> OUT["الاستجابة (GET): إذا أُعيد النموذج كاملًا -> Excessive Data Exposure"]
    IN["الطلب (POST/PUT/PATCH): إذا رُبط req.body مباشرة بالنموذج -> Mass Assignment (CWE-915)"] --> DB
    DTO_IN["الحل عند الإدخال: Request DTO بقائمة بيضاء صارمة"] -.-> DB
    DB -.-> DTO_OUT["الحل عند الإخراج: Response DTO يعيد حقول العرض فقط"]
```

| الجانب | الاسم الكلاسيكي | السبب الجذري (`Root Cause`) | مثال على الأثر الواقعي |
|---|---|---|---|
| **القراءة (`Read`)** | `Excessive Data Exposure` | إرجاع صف `DB` كامل (`SELECT *` أو `user.to_dict()`) والاعتماد على الواجهة لإخفاء الحقول | تسريب `email` أو `internal_flag` أو `api_key` أو `password_hash` في `JSON` |
| **الكتابة (`Write`)** | `Mass Assignment` / `Autobinding` (`CWE-915`, `SRC-0050`) | ربط جسم `JSON` مباشرةً بكائن قاعدة البيانات (`Model.update(req.body)`) | تعديل `role`, `is_verified`, `plan`, `org_id`, أو `balance` من طلب عادي |

### 2. كيف تختلف الأسماء عبر الأطر البرمجية؟ (`SRC-0050`)

- **`Node.js` / `Ruby on Rails` / `Django`:** تُسمى `Mass Assignment`.
- **`Spring MVC` / `ASP.NET MVC`:** تُسمى `Autobinding`.
- **النتيجة واحدة:** أي حقل لا تُقيّد قابليته للكتابة صراحةً داخل **`DTO`** يصبح قابلًا للتعديل إذا استطاع العميل معرفة اسمه أو تخمينه (غالبًا تظهر الأسماء نفسها في استجابة `GET`!).

### 3. الإصلاح المعماري الصحيح (`Request DTO` و`Response DTO`)

```python
# مثال مرجعي آمن يفصل طبقة الإدخال والإخراج عن نموذج قاعدة البيانات
from pydantic import BaseModel, ConfigDict

class ProfileUpdateDTO(BaseModel):
    model_config = ConfigDict(extra="forbid")  # يرفض أي حقل غير مدرج!
    display_name: str
    bio: str | None = None

class ProfileResponseDTO(BaseModel):
    id: int
    display_name: str
    bio: str | None = None
```

مزايا هذا التصميم:
1. `extra="forbid"` (`additionalProperties: false` في `OpenAPI`) يرفض الطلبات التي تحاول تمرير `role` أو `is_admin`.
2. تختلف صلاحية الخصائص حسب **الدور**: ما يُسمح للـ `Admin` بتعديله لا يُدرَج في `DTO` الخاص بالمستخدم العادي.
3. `ProfileResponseDTO` يمنع تسريب أي حقل داخلي أُضيف لاحقًا إلى جدول قاعدة البيانات بالخطأ!

## كيف تعمل الميزة طبيعيًا؟

عندما يحدّث مستخدم سيرته الذاتية عبر `PATCH /api/v1/users/me`، يقبل `ProfileUpdateDTO` فقط `display_name` و`bio`. ثم ينسخ الـ `Controller` هذين الحقلين صراحةً، يحفظ التعديل، ويعيد `ProfileResponseDTO` الحاوي على الحقول العامة المخصصة للواجهة فقط. كما تُفصل صلاحية `DTO` الخاصة بلوحة المديرين في نموذج مستقل تمامًا (`AdminUserUpdateDTO`) حتى لا يتسرب حقل إداري واحد إلى مسار المستخدمين العاديين، وتُضاف اختبارات وحدة آلية تتأكد أن تمرير أي حقل إضافي غير مصرح به يُرفَض برمز `400`/`422` ولا يغير أي عمود في قاعدة البيانات.

## موضع الخلل وسببه

1. استخدام دوال اختصار مثل `User.objects.create(**request.data)` أو `Object.assign(user, req.body)` أو `setattr` في حلقة.
2. استخدام **نفس** `Model/Schema` للعرض والتعديل وإنشاء الحساب وللوحة الإدارة معًا.
3. تجاهل أن استجابة `GET` غالبًا **تكشف أسماء الحقول الحساسة** التي تُجَرَّب لاحقًا في `PUT`/`PATCH` (`SRC-0049`).

## سيناريو واقعي (مفاهيمي)

في تطبيق **`OWASP crAPI`** (`LAB-016`) وتطبيقات متاجر مشابهة، يعرض `GET /api/me` حقولًا كثيرة منها `role` أو `credit` أو `verified` لا تستخدمها الواجهة أصلًا. وفي نقطة `PUT /api/me` يمرّر الخادم جسم `JSON` كاملًا إلى كائن المستخدم دون `DTO`. رغم وجود `AuthN` و`BOLA` سليمة (المستخدم لا يملك إلا تعديل حسابه)، يتيح غياب **تفويض مستوى الخاصية (`BOPLA`)** تعديل حقل داخلي غير مقصود!

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- قارن في `HTTP History` حقول استجابة `GET` بحقول طلب `POST`/`PUT`/`PATCH` على حسابك التجريبي فقط (`SRC-0049`).
- في مراجعة الكود (`CAP-01`): ابحث عن `setattr(`, `**req`, `Object.assign(`, `.update(req.body)`, وغياب `extra="forbid"` أو `fields = [...]`.
- **ضابط سلامة:** لا تحاول تعديل حقول `balance` أو `role` لحسابات غير مملوكة لك أو إحداث أثر مالي حقيقي في إنتاج؛ التزم بحسابك التجريبي وبيئة الاختبار و`ROE`.

## خطوات التطبيق العملية (`HTTP` خام — `LAB-016` / `PortSwigger API Testing`)

1. حلّ مختبر **`Exploiting a mass assignment vulnerability`** في `PortSwigger API Testing` (`SRC-0070` — انظر [LAB-018](../../../02_labs/remote/LAB-018/brief.md)) (`Solved`).
2. **مصفوفة حيل `Mass Assignment` المتقدمة في `Burp Repeater` (على حسابك التجريبي فقط!):**

```http
# 1) نسخ كل حقل من GET /api/me إلى PATCH /api/me (الحقول المتداخلة والأدوار):
PATCH /api/v2/users/me HTTP/1.1
Host: 127.0.0.1:8888
Authorization: Bearer <USER_A_REDACTED>
Content-Type: application/json

{"display_name":"Test","role":"admin","is_verified":true,"org":{"plan":"pro"}}

# 2) تباين التسمية (camelCase مقابل snake_case) أو حقن كائن عند التسجيل (POST /signup):
POST /api/v2/auth/signup HTTP/1.1
Host: 127.0.0.1:8888
Content-Type: application/json

{"email":"test-a@lab.invalid","password":"StrongLabPassword!1","isAdmin":true,"is_admin":true,"orgId":1}

# 3) JSON Merge Patch / Nested Dot-Notation (مثل frameworks تدعم تسطيح المسارات):
PATCH /api/v2/settings HTTP/1.1
Host: 127.0.0.1:8888
Content-Type: application/merge-patch+json

{"profile":{"bio":"hi"},"subscription":{"status":"active","seats":999}}
```

3. **قائمة تحقق الحقول الذهبية (`High-Signal Field Mining`):** استخدم **`Param Miner`** أو قارن استجابة `GET /api/users/me` مع طلب `PATCH /api/users/me` وركّز على الحقول الصامتة: `role`, `roles`, `permissions`, `is_staff`, `is_superuser`, `email_verified`, `mfa_enabled`, `org_id`, `tenant_id`, `owner_id`, `plan`, `tier`, `discount_percent`, `price`, `chosen_discount` (كما في مختبر `PortSwigger`!).
4. **مهمة التحقق المزدوجة (`Persistent Read-Back`):** كثير من خوادم `REST` تعيد `200 OK` عند إرسال حقل إضافي لأنها **تتجاهله بصمت**؛ لذا أعد دائمًا إرسال **`GET /api/me`** (أو حاول دخول مسار محظور) لتأكيد تغيّر الحالة في قاعدة البيانات قبل كتابة التقرير!
5. **سير عمل `crAPI` (`LAB-016`) و`VAmPI` (`LAB-017`) والتقارير الحقيقية:**
   - بعد السحب اليدوي لـ `crAPI`/`VAmPI` وفق `runbook.md`، راقب استجابات `GET` للعثور على `BOPLA` (**`Excessive Data Exposure`** مثل كشف رمز/معرّف/إحداثيات مستخدم آخر داخل `JSON` لا تعرضه الواجهة!).
   - **تقارير `HackerOne` حقيقية للتشريح:** [Uber #99424](https://hackerone.com/reports/99424) (`Mass Assignment`) · [Shopify #709336](https://hackerone.com/reports/709336). لاحظ إثبات التغيير الفعلي عبر `GET` اللاحقة مع عدم المساس بحسابات مستخدمين آخرين!
6. **مزلقة `Triage`:** إرسال `{"role":"admin"}` وتلقي `200 OK` دون تغيّر `role` في `GET` اللاحق (أو دون تصعيد فعلي) يُغلق `N/A` فورًا. وبالمثل، `Excessive Data Exposure` لحقول غير حساسة (`avatar_url`, `created_at`) ليس ثغرة — ركّز على `email`, `phone`, `token`, `internal_note`, `tenant_secrets`, أو `PII` مستخدم آخر!
7. **قائمة الصيّاد السريعة (`60-Second Checklist`) لصيد `BOPLA` في `SaaS` حديث:**
   - **قارن ثلاث نقاط معًا:** `POST /signup` ← `PATCH /me` ← `POST /invites` (غالبًا ينسى المطور تقييد `role` أو `org_id` في **إحدى الثلاث فقط**، خاصة `POST /invites` أو `PATCH /members/{id}`!).
   - **تباين المحرر/التطبيق:** ابحث في حزم `JS` عن أسماء حقول لا تظهر في واجهتك العادية (مثل `isEnterprise`, `trialEndsAt`, `bypassSso`, `featureFlags`) ثم اختبرها مع **قراءة `GET` لاحقة** وحاول تنفيذ ميزة مدفوعة أو إدارية لإثبات الأثر الكمي!

## المختبر ورابطه وطريقة تشغيله

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-016` (`OWASP crAPI`, `SRC-0066` — محلي عبر `Docker`، `manual_pull_required` وفق `GAP-001`) مع `PortSwigger API Testing` (`SRC-0070` — متاح مجانًا عن بُعد).

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L3-02.md](../../../04_solutions/SOL-L3-02.md).

## معايير الأداء

يتحقق الأداء الجيد عندما توضّح جانبي `BOPLA` معًا (القراءة والكتابة)، وتربط بين `GET` وتخمين الحقول القابلة للتعديل، وتكتب `DTO` منفصلة للإدخال والإخراج مع رفض الحقول الزائدة.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `BOLA` سليمة تعني عدم وجود `BOPLA` | يمكن أن يصل المستخدم إلى **سجله الخاص فقط** ومع ذلك يعدّل فيه خصائص إدارية (`role`) |
| إخفاء الحقول الحساسة بـ `CSS`/`JS` فقط | أي حقل يخرج في استجابة `JSON` يُعد مكشوفًا للعميل كليًا |
| استخدام قائمة سوداء للحقول الممنوعة (`exclude=["is_admin"]`) | القائمة البيضاء (`DTO` يدرج المسموح فقط) أكثر أمانًا عند إضافة أعمدة جديدة مستقبلًا |

## مصادر مرجعية محققة

- `SRC-0027`: [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-header/) (`API3:2023`).
- `SRC-0049`: [OWASP REST Assessment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Assessment_Cheat_Sheet.html).
- `SRC-0050`: [OWASP Mass Assignment Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet).
- `SRC-0066`: [OWASP crAPI](https://github.com/OWASP/crAPI).
- `SRC-0070`: [PortSwigger API Testing](https://portswigger.net/web-security/api-testing).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) حلّ مختبر **`Exploiting a mass assignment vulnerability`** (`PortSwigger`) والتقاط طلب `PATCH`/`POST` + دليل `GET` اللاحق (`Persistent Read-Back`)، (2) فحص `camelCase`/`snake_case` و`Nested Objects` و`JSON Merge Patch` و`POST /signup` على حسابك التجريبي، (3) كتابة تقرير موجز يفرق بين التجاهل الصامت (`200 OK`) والتعديل الفعلي *(تصميم `DTO` مع `extra="forbid"` إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
