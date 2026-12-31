---
id: LSN-040
title: SAML 2.0 SSO Security (XML Signatures, Assertions, and Hardening)
level: 2
module: MOD-04
prereqs: [LSN-011, LSN-032, LSN-039]
concepts: [saml, sso, xml-signature, xsw, assertion-validation, audience, replay, xxe]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0025, SRC-0032, SRC-0045, SRC-0047]
status: complete
verified: 2026-12-30
---

# `LSN-040`: أمن `SAML 2.0` للدخول الموحد (`SSO`)

بعد هذا الدرس ستستطيع شرح بنية تدفق **`SAML 2.0 Web Browser SSO`** بين موفّر الهوية (`IdP`) وموفّر الخدمة (`SP`)، وتمييز الفجوات المعمارية الشائعة (`XML Signature Wrapping`, غياب التحقق من `Audience`/`Recipient`/`NotOnOrAfter`, `XXE`, وعدم استخدام `InResponseTo`)، وتطبيق توصيات **`OWASP SAML Security`** (`SRC-0047`).

## الهدف التعليمي

تعتمد معظم الشركات والمؤسسات الكبرى على `SAML 2.0` في الدخول الموحد (`SSO`)، وهو معيار مبني بالكامل على **`XML` الموقَّع رقميًا**. تعقيد `XML` يجعل الأخطاء الصغيرة في مكتبات التحقق أو تهيئة `SP` قادرةً على منح دخول لحساب مؤسسي كامل إذا لم تُراعَ الضوابط القياسية بدقة.

## المتطلبات

- إتمام [LSN-011](../../L0_foundations/L0-11_encoding-signing-randomness/lesson.md) و[LSN-032](../L2-04_xxe/lesson.md) و[LSN-039](../L2-11_oauth-oidc/lesson.md).

## الشرح النظري

### 1. كيف يعمل `SAML SSO` طبيعيًا؟ (`OWASP`, `SRC-0047`)

يتألف النظام من طرفين:
- **`IdP` (`Identity Provider`):** مثل نظام الهوية المؤسسي الذي يصادق المستخدم ويصدر `SAML Response / Assertion` موقعة رقميًا بصيغة `XML`.
- **`SP` (`Service Provider`):** تطبيق الويب الذي يتحقق من صحة توقيع `XML` ومطالبات الهوية ثم يُنشئ جلسة محلية.

```mermaid
sequenceDiagram
    participant U as المتصفح
    participant SP as موفر الخدمة (SP)
    participant IdP as موفر الهوية (IdP)
    U->>SP: محاولة دخول عبر SSO
    SP-->>U: Redirect + AuthnRequest (مع ID فريد)
    U->>IdP: مصادقة المستخدم في المؤسسة
    IdP-->>U: POST يحوي SAMLResponse (XML مرمّز Base64 وموقّع)
    U->>SP: تسليم SAMLResponse لنقطة ACS
    Note over SP: يتحقق من: XXE off + التوقيع + Audience + Recipient + الزمن + Replay
    SP-->>U: إصدار جلسة محلية مدوَّرة (HttpOnly/Secure)
```

### 2. الأخطار المعمارية الستة في `SAML 2.0` (`SRC-0047`)

| الفجوة الأمنية | السبب الجذري (`Root Cause`) | الإصلاح الرسمي |
|---|---|---|
| **1. غياب التحقق الصارم من التوقيع** | قبول `Assertion` أو `Response` غير موقّع أو التحقق من مفتاح يأتي داخل المستند نفسه! | إلزام التوقيع الرقمي وتثبيت شهادة `IdP` **محليًا** في إعدادات `SP` (لا تثق بالمفتاح المرفق في الرسالة) |
| **2. التفاف توقيع `XML` (`XSW`)** | اختلاف العنصر الذي فحصته مكتبة التوقيع عن العنصر الذي قرأته شيفرة التطبيق لاستخراج `NameID` | التحقق من أن `Reference URI` في التوقيع يطابق تمامًا معرّف الـ `Assertion` المستخدم في المصادقة، واستعمال مكتبة `SAML` حديثة مدعومة |
| **3. `XXE` داخل محلل `SAML`** | معالجة `XML` بمحلل يسمح بـ `DTD` أو الكيانات الخارجية (`SRC-0045`) | تعطيل `DTD` و`External Entities` و`XInclude` بالكامل |
| **4. غياب `Audience` / `Recipient` / `Destination`** | قبول `Assertion` موجهة لتطبيق `SP` آخر يشترك بنفس `IdP` | التحقق الصارم من مطابقة `Audience`, `Recipient`, `Destination` لهذا الـ `SP` وحده |
| **5. غياب التحقق الزمني أو منع إعادة التشغيل (`Replay`)** | إهمال `NotBefore`, `NotOnOrAfter`, وحفظ `Assertion ID` | رفض الرسائل منتهية الصلاحية وتخزين معرّفات الـ `Assertions` المستخدمة حتى انتهاء صلاحيتها |
| **6. قبول تعليقات `XML` تغيّر `NameID`** | تباين معالجة تعليقات `XML` بين أداة التوقيع ومستخرج النص (مثال: `Canonicalization`) | تحديث مكتبات `SAML` وقراءة النص المطبَّع بالطريقة الموحدة التي يوصي بها المعيار |

### 3. مقارنة `SAML 2.0` مع `OIDC`

| المعيار | `SAML 2.0` | `OIDC` |
|---|---|---|
| صيغة الرسالة | `XML` معقّد (`XMLDSig`) | `JSON` / `JWT` (`JWS`) |
| سطح خطأ المحلّلات | أوسع (`XXE`, `XSW`, تعليقات `XML`) | أبسط نسبيًا (يتركز في `RFC 8725` و`RFC 9700`) |
| الاستخدام الشائع | أنظمة المؤسسات الكبرى (`Enterprise SSO`) | تطبيقات الويب الحديثة والجوال و`APIs` |

## كيف تعمل الميزة طبيعيًا؟

عند وصول `SAMLResponse` إلى مسار `ACS` (`Assertion Consumer Service`)، يتبع `SP` ترتيبًا صارمًا: (1) فحص `HTTPS` وحجم الرسالة، (2) تحليل `XML` بمحلل محصَّن ضد `XXE`، (3) التحقق من التوقيع باستخدام شهادة `IdP` المثبتة محليًا، (4) مطابقة `Assertion` الموقّعة بعينها مع العنصر الذي يُستخرج منه `NameID`، (5) فحص `Audience`, `Recipient`, `NotBefore`, `NotOnOrAfter`, `InResponseTo`, وعدم تكرار `ID`، ثم (6) تدوير جلسة التطبيق المحلية.

## موضع الخلل وسببه

1. كتابة محلل `SAML` يدويًا بدل استخدام مكتبة قياسية محدثة ومُراجعة.
2. الخلط بين توقيع `Response` وتوقيع `Assertion` أو عدم ربط العنصر الموقّع بالبيانات المقروءة.
3. قبول `SAMLResponse` دون `HTTPS` أو بدون التحقق من `Audience` بين عدة تطبيقات تابعة لنفس `IdP`.

## سيناريو واقعي (مفاهيمي)

شركة تستخدم `IdP` واحدًا لإدارة الدخول الموحد لتطبيقين: `wiki.corp.invalid` (أقل حساسية) و`finance.corp.invalid` (عالي الحساسية). بسبب غياب فحص `Audience` داخل إعدادات `finance`، قد يصبح `Assertion` صادرًا بصورة شرعية لـ `wiki` مقبولًا نظريًا في `finance` لأنه يحمل توقيع نفس `IdP` الصحيح! إضافة مطابقة `Audience` الصارمة وإبقاء شهادة `IdP` مثبتة محليًا يزيلان هذا الخطر.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن مكتبات `SAML` وإصداراتها وإعداداتها (`strict`, `wantAssertionsSigned`, `wantMessagesSigned`, `audience`, `rejectDeprecatedAlgorithm`).
- **في الفحص المصرح به:** افحص على حسابك التجريبي فقط (لا تحاول انتحال مستخدمين حقيقيين!) هل الرسالة تمر عبر `HTTPS`، وهل تحتوي `InResponseTo` و`NotOnOrAfter` و`Audience`، ولاحظ أي معلمة `RelayState` قد تسبب `Open Redirect` إن لم تُفحَص!

## خطوات التطبيق العملية وسير عمل **`SAML Raider`**

1. **إعداد الفحص في `Burp Suite`:** ثبّت إضافة **`SAML Raider`** من `BApp Store` (وتكملها إضافة `SAML Decoder` لقراءة الحمولات تلقائيًا). عند اعتراض `POST /acs` أو `/saml/login` الذي يحوي `SAMLResponse=...`:

```http
POST /acs HTTP/1.1
Host: sp.target.invalid
Content-Type: application/x-www-form-urlencoded

SAMLResponse=PHNhbWxwOlJlc3BvbnNlIC4uLg==&RelayState=https%3A%2F%2Fsp.target.invalid%2Fdashboard
```

2. **مصفوفة اختبارات `SAML` القياسية على حسابك التجريبي فقط (لا تنتحل بريد موظف حقيقي أبدًا!):**
   - **إزالة التوقيع (`Signature Stripping`):** زر **`Remove Signatures`** في `SAML Raider` + تعديل `NameID` من `test1@your-domain.invalid` إلى `test2@your-domain.invalid` (حسابك التجريبي الثاني). إذا قَبِل `SP` الرسالة فالتوقيع غير إلزامي!
   - **توقيع ذاتي / استبدال `KeyInfo`:** إنشاء شهادة مزورة في تبويب **`SAML Raider Certificates`** وتوقيع الرسالة بها لاختبار هل يثق `SP` بالشهادة المرفقة داخل الرسالة بدل شهادة `IdP` المثبتة محليًا!
   - **`XML Signature Wrapping (XSW1–XSW8)`:** قائمة `XSW Attacks` في `SAML Raider` تولّد نسخًا قياسية تُبقي العنصر الموقّع سليمًا داخل المستند وتُدرج عنصر `Assertion` مزيفًا في موضع آخر (أول/آخر/ابن) لاختبار هل يتحقق الخادم من عنصر ويقرأ `NameID` من عنصر مختلف!
   - **حقن تعليق `XML` داخل `NameID` (مشهور في `CVE-2017-11427` وأمثاله):** اختبر بـ `test@your-domain.invalid<!--junk-->.attacker.invalid` أو العكس على بيئة محلية؛ بعض المحللات غير المطبَّعة تبتر القراءة عند أول تعليق!
   - **إعادة التشغيل (`Replay`) والتوقيت:** أعد إرسال نفس `SAMLResponse` الصالح في `Repeater` بعد دقيقتين ثم بعد تسجيل الخروج؛ تحقق إن كان `SP` يرفض `Assertion ID` المكرّر — راجع التقرير الحقيقي **`HackerOne #888930`** (`SAML Response Reuse` عبر عدم تتبّع `Assertion ID` المستهلك!).
   - **`XXE` و`RelayState`:** اختبر `<!DOCTYPE>` مع `Collaborator` (للتأكد من تعطيل الكيانات الخارجية في مكتبة الـ `XML`) وغيّر `RelayState=https://canary.oastify.com` لاختبار `Open Redirect` (أو `javascript:` في `SP` قديم).

3. **مزلقة `Triage`:** إزالة التوقيع أو `XSW` ضد حسابك الثاني غير الموجود فعليًا يعيد أحيانًا `User not found`؛ هذا وحده **لا يُثبت** الدخول لحساب قائم، بل التقط الفرق بين خطأ `Invalid Signature` وخطأ `User not found`، وإذا أكّد الحساب الثاني المملوك لك (`test2@your-domain.invalid`) تسجيل الدخول فعليًا فالدليل مكتمل وقاطع دون المساس بمستخدم حقيقي!

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-012` + مراجعة `SRC-0047` وتجربة `SAML Raider` على حسابين تجريبيين أو بيئة `IdP/SP` محلية. راجع كذلك تقرير **`HackerOne #888930`** (`SAML Response Reuse`) ونموذج `XSW1–XSW8` المدمج في `SAML Raider` لفهم تشريح الرسالة عمليًا.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-12.md](../../../04_solutions/SOL-L2-12.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تشرح `XSW` و`Audience` و`Replay` و`XXE` في سياق `SAML` دون كتابة محلل يدوي، وترصد `RelayState` كسطح محتمل لـ `Open Redirect`.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الثقة بمفتاح أو شهادة مرفقة داخل `KeyInfo` بالرسالة نفسها | يجب التحقق فقط باستخدام شهادة `IdP` المثبتة مسبقًا في تهيئة `SP` |
| نسيان فحص `RelayState` بعد إتمام `SSO` | قد يفتح باب `Open Redirect` إذا قُبل رابط خارجي غير مفحوص |
| كتابة منطق تحقق `XMLDSig` يدويًا | استخدم مكتبات `SAML` قياسية ومحدثة ومراجعة أمنيًا |

## مصادر مرجعية محققة

- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0045`: [OWASP XXE Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet).
- `SRC-0047`: [OWASP SAML Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SAML_Security_Cheat_Sheet).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس (`Hunting-First`) إذا استطعت: (1) تثبيت `SAML Raider` وتشريح `SAMLResponse` خام (`Response` مقابل `Assertion`, `Reference URI`, `NameID`, `Audience`, `RelayState`)، (2) سرد وتجربة خطوات `Signature Stripping` و`XSW1–XSW8` و`Comment Truncation` و`Replay` (`#888930`) على بيئة تجريبية أو حسابيك المملوكين فقط، (3) كتابة تقرير موجز يفرق بين `Invalid Signature` و`User not found` *(ضوابط `ACS` الخمسة إضافة اختيارية +1)*، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
