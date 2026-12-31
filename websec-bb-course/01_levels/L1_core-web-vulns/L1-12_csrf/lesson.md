---
id: LSN-024
title: Cross-Site Request Forgery (CSRF) Root Cause and Defenses
level: 1
module: MOD-03
prereqs: [LSN-003, LSN-004, LSN-011]
concepts: [csrf, cwe-352, samesite, synchronizer-token, origin-check, custom-header]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0034, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-024`: تزوير الطلبات العابرة للمواقع (`CSRF` — `CWE-352`)

بعد هذا الدرس ستستطيع شرح لماذا يتيح المتصفح حدوث `CSRF` رغم وجود `Same-Origin Policy` و`HttpOnly`، وتمييز `CSRF` عن `XSS` بدقة، وتحديد الشروط المسبقة اللازمة لتحقق `CSRF`، وتصميم دفاع متعدد الطبقات (`Synchronizer Token`, `SameSite`, التحقق من `Origin/Sec-Fetch-Site`).

## الهدف التعليمي

تعتمد ثغرة `CSRF` على حقيقة بسيطة في تصميم الويب: **المتصفح يرفق `Cookies` الجلسة تلقائيًا بالطلبات الموجهة إلى نطاق معين، حتى لو نشأ الطلب من موقع آخر**. فهم هذه الآلية يجعلك تميّز بسرعة بين الأنظمة المحمية فعليًا وتلك التي تعتمد افتراضات خاطئة (مثل `HttpOnly` أو فحص `Referer` الاختياري).

## المتطلبات

- إتمام [LSN-003](../../L0_foundations/L0-03_browser-and-dom/lesson.md) و[LSN-004](../../L0_foundations/L0-04_cookies-and-sessions/lesson.md) و[LSN-011](../../L0_foundations/L0-11_encoding-signing-randomness/lesson.md).

## الشرح النظري

### 1. كيف تقع `CSRF`؟ (`OWASP`, `SRC-0034`)

تقع `CSRF` عندما تجتمع ثلاثة شروط معمارية في آنٍ واحد:
1. **فعل ذو أثر (`State-Changing Action`):** مثل تغيير البريد، أو كلمة المرور، أو إضافة صلاحية، أو إجراء تحويل.
2. **اعتماد المصادقة على إرسال تلقائي من المتصفح (`Cookies` أو `HTTP Basic Auth`):** وليس على رمز يضيفه كود `JS` يدويًا في رأس `Authorization`.
3. **غياب معلمة غير متوقعة أو ضابط تحقق من المصدر:** لا توجد `CSRF Token` مرتبطة بالجلسة، ولا `SameSite` كافية، ولا تحقق صارم من `Origin`/`Sec-Fetch-Site`.

```mermaid
sequenceDiagram
    participant U as متصفح المستخدم الموثّق
    participant X as صفحة موقع خارجي
    participant T as التطبيق المستهدف
    Note over U,T: المستخدم يملك Cookie جلسة فعالة
    U->>X: زيارة صفحة خارجية
    X-->>U: نموذج HTML موجّه تلقائيًا إلى T
    U->>T: طلب مغيّر للحالة (يرفق المتصفح Cookie تلقائيًا!)
    Note over T: إذا غاب CSRF Token و SameSite -> ينفذ الخادم الطلب
```

### 2. مقارنة دقيقة: `CSRF` مقابل `XSS`

| المعيار | `CSRF` (`CWE-352`) | `XSS` (`CWE-79`) |
|---|---|---|
| أين تقع الثقة المخروقة؟ | ثقة **الموقع** بالطلبات الآتية من متصفح المستخدم | ثقة **المتصفح** بالمحتوى القادم من الموقع |
| القدرة على **قراءة** الاستجابة | **لا** (تمنعها `SOP`) | **نعم** (تعمل الشيفرة داخل نفس الـ `Origin`) |
| هل يمنعها `HttpOnly`؟ | لا | يحد من قراءة الكوكي فقط لا من تنفيذ الطلبات |
| هل يتطلب وجود `Cookie` تلقائية؟ | نعم عادةً | لا (تقرأ `localStorage` وتستدعي `API` مباشرة) |

### 3. مقارنة دفاعات `CSRF` الشائعة (`SRC-0034`)

| الدفاع | كيف يعمل؟ | نقاط القوة | القيود / مواضع الفشل الشائعة |
|---|---|---|---|
| **`Synchronizer Token` (مرتبط بالجلسة)** | رمز عشوائي (`CSPRNG`) يُصدره الخادم لكل جلسة ويتحقق منه في كل طلب مغيّر للحالة | دفاع قوي ومعتمد عالميًا | يفشل إذا كان الرمز ثابتًا، أو غير مربوط بجلسة المستخدم، أو اختياريًا عند حذفه، أو يُرسل بـ `GET` |
| **`SameSite=Lax/Strict`** | يمنع المتصفح من إرسال الكوكي في طلبات عابرة للموقع (`Site`) | طبقة دفاع قوية بالمتصفحات الحديثة | `Lax` لا تحمي `GET` المغيرة للحالة، و`SameSite` لا تفصل بين النطاقات الفرعية (`Same-Site`) |
| **التحقق من `Origin` و`Sec-Fetch-Site`** | يرفض الطلبات العابرة للأصول في الخادم | مفيد جدًا كدفاع عمق | فحص `Referer` وحده باستخدام `includes()` أو تخطيه عند غياب الرأس يضعف الحماية |
| **رأس مخصص مع `JSON API`** (`X-CSRF-Token` / `Authorization: Bearer`) | لا يستطيع نموذج `HTML` عادي إضافة رأس مخصص عابر للأصل بدون `CORS Preflight` | فعّال في `SPA` بشرط صحة `CORS` | ينهار تمامًا إذا كانت تهيئة `CORS` متساهلة وتسمح بأي `Origin` |

## كيف تعمل الميزة طبيعيًا؟

في تطبيق ويب تقليدي سليم، تحمل الكوكي `__Host-sid; Secure; HttpOnly; SameSite=Lax; Path=/`، وكل عملية مغيّرة للحالة تُنفَّذ عبر `POST`/`PUT`/`DELETE` وتتضمن رمز `CSRF` عشوائيًا مرتبطًا بجلسة المستخدم نفسها، مع رفض أي طلب يغيب عنه الرمز أو يختلف عن الجلسة أو يحمل رأس `Origin` غير مطابق لنطاق التطبيق.

## موضع الخلل وسببه

1. **التحقق من وجود الرمز لا من ملكيته:** التأكد أن `csrf_token` موجود في قاعدة الرموز فقط دون مطابقته مع جلسة المستخدم الحالية (`Cross-Session Token`).
2. **قبول `GET` لتغيير الحالة:** ما يُسقط حماية `SameSite=Lax`.
3. **تخطّي فحص الرمز إذا حُذف المعامل أو تغير `Content-Type`:** مثال: خادم يتحقق من `CSRF` في طلب `application/x-www-form-urlencoded` وينسى الفحص إذا أُرسل الطلب كـ `application/json` أو `text/plain`!
4. **أخطاء فحص `Referer`:** استخدام `referer.includes("app.invalid")` بدل مطابقة `origin === "https://app.invalid"`.

## سيناريو واقعي (مفاهيمي)

أتاح تطبيق تعديل إعدادات الإشعارات عبر `POST /settings/email` بمصادقة كوكي `SameSite=None` (بسبب تضمين أداة دعم) مع رمز `CSRF`. لكن المطور كتب شرطًا: `if "csrf_token" in request.form: verify_token(...)`. عندما يُرسل الطلب بدون الحقل `csrf_token` إطلاقًا، يتخطى الكود التحقق بالكامل ويُنفّذ التغيير! (وفي `Bug Bounty` تُعدّ `Login/Logout CSRF` غالبًا منخفضة الأثر أو مستبعدة حسب السياسة).

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- راجع في `HTTP History` كل طلب مغيّر للحالة (`POST`/`PUT`/`PATCH`/`DELETE` أو `GET` خطير) واسأل: هل المصادقة عبر كوكي تلقائية؟ وهل توجد `SameSite=Lax/Strict`؟ وهل يوجد رمز `CSRF`؟
- على حسابك التجريبي فقط داخل المختبر (`LAB-008`): اختبر حذف رمز `CSRF`، أو استبداله بقيمة من حسابك التجريبي الثاني (`A` مقابل `B`)، أو تغيير `Content-Type`، دون استهداف أي مستخدم آخر.

## خطوات التطبيق العملية

1. أكمل الدروس التمهيدية لقسم `CSRF` على `PortSwigger Web Security Academy` (`LAB-008`).
2. طبّق جدول التقييم: أي نقطة نهاية تستدعي `Action` حساس وتعتمد على كوكي، تحقق فيها من الشروط الثلاثة.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-008` (`PortSwigger Academy — CSRF`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-12.md](../../../04_solutions/SOL-L1-12.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تشرح لماذا لا تمنع `SOP` ولا `HttpOnly` ثغرة `CSRF`، وتكتشف الثغرات المنطقية في فحص الرمز (`Optional Token` / `Unbound Token`)، وتصمّم دفاعًا متعدد الطبقات.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الإبلاغ عن غياب `CSRF` في `API` تستخدم `Authorization: Bearer` يدويًا دون كوكي | لا يوجد إرسال تلقائي للمتصفح هنا، لذا ليست `CSRF` (`False Positive`) |
| تضخيم `Logout CSRF` أو `CSRF` على صفحة غير حساسة كـ `High` | غالبًا `Informative`/`Low` في معظم برامج `Bug Bounty` |
| قبول غياب `csrf_token` أو تغير `Method`/`Content-Type` كاستثناء | يجب أن يكون التحقق **إلزاميًا (`Fail-Closed`)** في كل مسار مغيّر للحالة |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](https://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0034`: [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) سرد الشروط الثلاثة لحدوث `CSRF`، (2) تمييز `CSRF` عن `XSS` في جدول، (3) تشخيص 3 أخطاء في التحقق من `CSRF Token` و`Referer` و`SameSite`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
