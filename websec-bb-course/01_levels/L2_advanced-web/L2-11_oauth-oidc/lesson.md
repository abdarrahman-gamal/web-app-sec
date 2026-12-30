---
id: LSN-039
title: OAuth 2.0 and OpenID Connect (OIDC) Security (RFC 9700 BCP)
level: 2
module: MOD-04
prereqs: [LSN-014, LSN-015, LSN-027]
concepts: [oauth2, oidc, rfc6749, rfc9700, pkce, state-csrf, redirect-uri, account-linking]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0008, SRC-0009, SRC-0012, SRC-0025, SRC-0077]
status: complete
verified: 2026-12-30
---

# `LSN-039`: أمن `OAuth 2.0` و`OpenID Connect` (`OIDC`)

بعد هذا الدرس ستستطيع تتبع تدفق **`Authorization Code + PKCE`** (`RFC 9700`, `SRC-0009`) خطوةً بخطوة، وتفسير الفرق بين `OAuth 2.0` (تفويض) و`OIDC` (هوية)، وتحديد العيوب المعمارية الخمسة الأكثر خطورة (`redirect_uri`, غياب `state`, `Implicit Flow`, ربط الحساب دون تأكيد بريد، وغياب `PKCE`)، وتطبيق الدفاعات الرسمية.

## الهدف التعليمي

تدفقات "تسجيل الدخول عبر Google/GitHub" أو ربط تطبيقات الطرف الثالث أصبحت في قلب كل تطبيق ويب حديث. لأنها معمارية متعددة الأطراف (المتصفح + `Client` + `Authorization Server` + `Resource Server`)، فإن خطأً واحدًا في `redirect_uri` أو `state` أو ربط الحساب قد يؤدي إلى **`Account Takeover`** كامل.

## المتطلبات

- إتمام [LSN-014](../../L1_core-web-vulns/L1-02_authentication/lesson.md) و[LSN-015](../../L1_core-web-vulns/L1-03_sessions-and-jwt/lesson.md) و[LSN-027](../../L1_core-web-vulns/L1-15_open-redirect/lesson.md).

## الشرح النظري

### 1. الفرق بين `OAuth 2.0` و`OIDC` (`SRC-0008`, `SRC-0012`)

- **`OAuth 2.0` (`RFC 6749`):** إطار **تفويض (`Authorization`)** يمنح تطبيقًا طرفًا ثالثًا وصولًا محدودًا (`Scope`) إلى موارد عبر **`Access Token`**. لا يُثبت هوية المستخدم وحده!
- **`OpenID Connect (OIDC)`:** طبقة **مصادقة (`Authentication`)** مبنية فوق `OAuth 2.0` تضيف **`ID Token` (`JWT`)** يحمل مطالبات الهوية (`sub`, `email`, `iss`, `aud`, `nonce`).

```mermaid
sequenceDiagram
    participant U as متصفح المستخدم
    participant C as تطبيق العميل (Client)
    participant A as خادم الهوية (Authorization Server)
    U->>C: طلب تسجيل الدخول
    C-->>U: إعادة توجيه إلى A (code_challenge + state + redirect_uri)
    U->>A: المصادقة والموافقة
    A-->>U: 302 إلى redirect_uri الدقيق مع code + state
    U->>C: إرسال code + state (يتحقق C من تطابق state مع الجلسة!)
    C->>A: تبادل code + code_verifier (خادميًا عبر HTTPS)
    A-->>C: Access Token + ID Token (يتحقق C من التوقيع و iss/aud/nonce)
```

### 2. المخاطر الخمسة الأساسية وفق `RFC 9700` (`SRC-0009`, `SRC-0077`)

| المخاطرة | السبب الجذري (`Root Cause`) | الإصلاح الرسمي (`RFC 9700`) |
|---|---|---|
| **1. مطابقة متساهلة لـ `redirect_uri`** | فحص بادئة أو نطاق فرعي أو سماح بـ `Open Redirect` ضمن نفس النطاق | **مطابقة حرفية تامة (`Exact String Match`)** لكل `redirect_uri` مسجل مسبقًا |
| **2. غياب أو ضعف `state`** | عدم ربط رد التفويض بجلسة المتصفح (`OAuth Login CSRF`) | توليد `state` عشوائي (`CSPRNG`) مربوط بالجلسة والتحقق منه (`Fail-Closed`) |
| **3. غياب `PKCE`** | قابلية اعتراض `Authorization Code` وإعادة استخدامه في عميل آخر | فرض **`PKCE` (`S256`)** لجميع العملاء (العامين والخاصين) وفق `RFC 9700` |
| **4. استخدام `Implicit Grant`** | إرجاع `Access Token` مباشرة في `URL Fragment` بالمتصفح | **إيقاف `Implicit Flow`** والانتقال إلى `Authorization Code + PKCE` |
| **5. ربط حسابات خاطئ (`Account Linking`)** | دمج حساب `OAuth` بحساب محلي استنادًا لبريد غير مؤكد (`email_verified == false`) أو `email` بدل `sub` | التحقق من `email_verified === true` واستخدام **`(iss, sub)`** كمفتاح هوية فريد، وطلب إعادة مصادقة عند ربط حساب قائم |

### 3. مقارنة **`state`** مقابل **`nonce`** في `OIDC`

| المعلمة | الهدف الرئيسي | أين تُتحقَّق؟ |
|---|---|---|
| **`state`** | حماية عميل `OAuth` من `CSRF` (ربط الاستجابة بطلب البدء) | عند عودة `redirect_uri` قبل تبادل `code` |
| **`nonce`** | حماية `ID Token` من هجمات إعادة التشغيل (`Replay`) في `OIDC` | داخل حمولة `ID Token` الموقَّع بعد التحقق منه |

## كيف تعمل الميزة طبيعيًا؟

يبدأ `Client` التدفق بتوليد `state` و`code_verifier` (وتجزئته `code_challenge`) و`nonce`، ويخزنها مرتبطة بجلسة المتصفح. يعود خادم الهوية **حصريًا** إلى `redirect_uri` مسجل بمطابقة تامة، مع نفس `state`. يتأكد العميل من تطابق `state`، ثم يتبادل `code` مع `code_verifier` خادميًا، ويتحقق من `ID Token` (`RS256`, `iss`, `aud`, `exp`, `nonce`, `email_verified`).

## موضع الخلل وسببه

1. اعتماد مطابقة بادئة (`startsWith`) لـ `redirect_uri` ما يمكّن دمجها مع `Open Redirect` (`LSN-027`).
2. نسيان إرسال أو فحص `state` عند ربط حساب خارجي (`Link Google Account`) مما يربط حساب المهاجم بحساب الضحية (`Account Linking CSRF`).
3. الثقة بادّعاء `email` القادم من مزود خارجي دون التحقق من `email_verified: true`.

## سيناريو واقعي (مفاهيمي)

سمح تطبيق `SaaS` لمستخدميه بربط حساب خارجي عبر `OAuth` لتسجيل الدخول لاحقًا. عند ربط الحساب، لم يتحقق الخادم من `state` ولم يتحقق أن البريد الإلكتروني القادم من المزود الآخر مؤكّد (`email_verified`). النتيجة: فجوة تصميمية تمكّن من ربط هوية غير موثقة أو إثارة `Login CSRF` لإدخال الضحية إلى حساب مختلف. التشديد وفق `RFC 9700` يغلق كلا المسارين.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- التقط كامل خطوات `OAuth`/`OIDC` في `HTTP History` على حسابك التجريبي فقط (`LAB-012` أو `PortSwigger`).
- راجع المعاملات التالية في الطلبات: `response_type` (هل يظهر `token` القديم؟)، `redirect_uri`، `state`، `code_challenge` (`PKCE`)، و`scope`.
- تحقق من مطابقة `redirect_uri` حرفيًا على بيئة التدريب (لا ترسل رموز تفويض إلى نطاقات غير مملوكة لك!).

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `OAuth 2.0` على `PortSwigger Academy` (`LAB-012`).
2. ارسم مخططًا لتطبيق `OAuth` مصرح لك بدراسته وحدد مواضع التحقق من: `Exact redirect_uri` و`state` و`PKCE` و`nonce` و`email_verified`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-012` (`PortSwigger Academy — OAuth 2.0`, `SRC-0063`, `SRC-0077`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-11.md](../../../04_solutions/SOL-L2-11.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفرق بين `OAuth` و`OIDC`، وتراجع `state`/`PKCE`/`redirect_uri`/`nonce`/`email_verified` معًا، وتربط أخطاء `Open Redirect` (`LSN-027`) بـ `redirect_uri`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الظن أن `OAuth 2.0` وحده بروتوكول مصادقة كامل | `OAuth` تفويض؛ المصادقة القياسية هي `OIDC` (`ID Token`) |
| إهمال `state` في ميزة "ربط حساب اجتماعي" (`Link Account`) | خطأ أخطر من `Login CSRF` لأنه قد يُمكّن ربط حساب طرف آخر بحساب الضحية |
| قبول `email` من المزود كمفتاح هوية وحيد دون `sub` أو `email_verified` | المفتاح الثابت هو `(iss, sub)` مع اشتراط `email_verified === true` عند المطابقة بالبريد |

## مصادر مرجعية محققة

- `SRC-0008`: [RFC 6749 — OAuth 2.0](https://www.rfc-editor.org/rfc/rfc6749).
- `SRC-0009`: [RFC 9700 — OAuth 2.0 Security BCP (BCP 240)](https://www.rfc-editor.org/info/rfc9700).
- `SRC-0012`: [OpenID Connect Core 1.0 Specs](https://openid.net/developers/specs).
- `SRC-0077`: [PortSwigger OAuth 2.0 Vulnerabilities](https://portswigger.net/web-security/oauth).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) رسم تدفق `Authorization Code + PKCE` مع `state` و`nonce`، (2) سرد توصيات `RFC 9700` الخمس الرئيسية، (3) تشخيص عيب `redirect_uri` و`Account Linking`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
