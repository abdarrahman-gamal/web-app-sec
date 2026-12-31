---
id: LSN-030
title: Race Conditions (HTTP/2 Single-Packet Attack, Turbo Intruder, Last-Byte Sync, and PoC)
level: 2
module: MOD-04
prereqs: [LSN-008, LSN-029]
concepts: [race-conditions, toctou, limit-overrun, single-packet-attack, turbo-intruder, last-byte-sync, burp-parallel]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0023, SRC-0025, SRC-0063, SRC-0072]
status: complete
verified: 2026-12-31
---

# `LSN-030`: حالات التسابق (`Race Conditions` / `TOCTOU`) — هجوم الحزمة الواحدة

بعد هذا الدرس ستستطيع **تنفيذ اختبارات التسابق الفعلية** داخل `LAB-010` باستخدام **`Burp Repeater: Send group in parallel (single-packet attack)`** و**`Turbo Intruder`** (أسلوب `HTTP/2 Single-Packet` و`last-byte sync` لـ `HTTP/1.1`)، وقياس **`Race Window`** بأدنى عدد طلبات آمن، وتوثيق دليل **`ms` متزامن** جاهز لـ `Triage` (كما في [IBB #55140](https://hackerone.com/reports/55140) و[HackerOne #488985](https://hackerone.com/reports/488985)).

## الهدف التعليمي

تظهر `Race Conditions` في كل ميزة تحمل قاعدة **«مرة واحدة فقط»** أو **«بحد أقصى `N`»**: تطبيق قسيمة خصم، استخدام `OAuth authorization code`، تأكيد بريد أو `OTP`, سحب رصيد، مطالبة بمكافأة، أو تجاوز `Rate Limit`. المشكلة في الاختبار القديم أن **تذبذب الشبكة (`Jitter`)** يُفسد التزامن؛ الحل الذي أحدث ثورة في `Bug Bounty` (بحث `James Kettle`) هو **`HTTP/2 Single-Packet Attack`** الذي يُوصل حتى 20–30 طلبًا في **نفس الملي ثانية!**

---

## 1) لماذا تفشل الطلبات المتتابعة وتنجح **`Single-Packet Attack`**؟

- **في الإرسال التقليدي:** حتى لو فتحت 10 خيوط (`threads`)، تصل الطلبات بفارق `20–150ms` بسبب الشبكة و`TCP`، فتكون نافذة `TOCTOU` قد أُغلقت بالفعل!
- **في `HTTP/2 Single-Packet Attack`:** يرسل `Burp` كامل جسم كل الطلبات **ما عدا آخر بايت** فوق نفس اتصال `HTTP/2`، ينتظر 100ms، ثم يطلق **البايت الأخير لجميع الطلبات داخل حزمة `TCP` واحدة** ← تصل كلها للخادم في اللحظة نفسها تقريبًا!
- **في `HTTP/1.1` (بديل):** يُستخدم **`last-byte sync`** (إبقاء 10–20 اتصال `TCP` مفتوحًا وإرسال آخر بايت متزامنًا).

```mermaid
sequenceDiagram
    participant B as Burp (Single-Packet / Turbo Intruder)
    participant S as Server (Check → Delay → Use)
    Note over B,S: إرسال 99% من 10 طلبات POST /coupons/apply وتأجيل البايت الأخير
    B->>S: إطلاق البايت الأخير للطلبات الـ 10 في حزمة TCP واحدة!
    S-->>B: طلب 1..N كلها تمرّ بشرط coupon.used == false قبل تحديث DB!
```

---

## 2) الطريقتان العمليتان للتنفيذ (`LAB-010`)

### الطريقة أ — الأسهل والأسرع (مجانية داخل `Burp Community` و`Pro`!)
1. التقط طلب `POST /cart/coupon` (أو طلب تأكيد `OTP`/تسجيل/استرداد) وأرسله إلى **`Repeater`**.
2. انسخ التبويب (`Duplicate tab`) **10–15 مرة** وضعها كلها في **`Tab Group`** واحد (`+` ← `Add to group`).
3. اختر السهم بجانب زر `Send` ← **`Send group in parallel (single-packet attack)`**.
4. راقب **`Timestamp`** و**`Status`** و**`Body`** — ثم افحص **الحالة الدائمة (`State`)**: هل انخفض السعر أو زاد الرصيد أكثر من مرة؟

*(في سباقات `Multi-Endpoint`: ضع تبويبًا لـ `POST /cart/checkout` وتبويبًا آخر لـ `POST /cart` داخل نفس الـ `Tab Group` واضغط `Send group in parallel`!)*

### الطريقة ب — **`Turbo Intruder`** (أكثر تحكمًا ودقةً وتوقيتًا بالمللي ثانية)
افتح الطلب ← كليك يمين ← `Extensions -> Turbo Intruder -> Send to turbo intruder` واستعمل القالب القياسي التالي (عدّله بقدر ما يسمح `ROE` فقط):

```python
# قالب Turbo Intruder قياسي لـ HTTP/2 Single-Packet Race (PortSwigger LAB-010)
def queueRequests(target, wordlists):
    engine = RequestEngine(
        endpoint=target.endpoint,
        concurrentConnections=1,
        engine=Engine.BURP2,
    )
    # 1) "Warm-up" اختياري أو إرسال 20 نسخة محجوزة على نفس البوابة 'race1'
    for i in range(20):
        engine.queue(target.req, gate='race1')
    # 2) إطلاق جميع الطلبات في حزمة واحدة متزامنة
    engine.openGate('race1')

def handleResponse(req, interesting):
    table.add(req)
```

*(لخوادم `HTTP/1.1` فقط: غيّر `engine=Engine.BURP` و`concurrentConnections=20` ليستخدم `last-byte sync`).*

---

## 3) الفئات الثلاث لسباقات الواقع (`SRC-0072`)

| الفئة | الوصف العملي | مثال حقيقي في الباونتي |
|---|---|---|
| **`Limit Overrun`** | تجاوز «مرة واحدة فقط» (كوبون/هدية/`OAuth code`) | **[IBB #55140](https://hackerone.com/reports/55140)** — توليد عدة `access/refresh tokens` من `authorization code` واحد |
| **`Multi-Endpoint Race`** | تداخل عمليتين على نفس المورد (`Checkout` + `Add Item`) | بدء الدفع بسلة رخيصة وإضافة عنصر غالٍ بالتزامن قبل التزام الطلب |
| **`Single-Endpoint Race`** | طلبان لنفس المسار بمعاملات مختلفة يتداخلان في حالة `Session` مشتركة | تغيير بريد إلكتروني عبر خطوة `POST /change-email` متزامنة لحسابين ثم تأكيد الرمز |
| **`Rate-Limit Race`** | إرسال 20 محاولة `OTP` قبل تحديث العدّاد الذري | تجاوز حد `5 محاولات/دقيقة` في مختبر `LAB-010` |

---

## 4) تشخيص أعطال السباق وأين تختفي `Race Conditions` في تطبيقات `2026`؟

لا يقتصر التسابق على كوبونات الخصم! عندما تفشل في أول محاولة داخل `LAB-010` أو برنامج `VDP`، راجع الحالات التالية قبل الاستنتاج أن الميزة محمية:

1. **التسابق المحمي في `Coupon` والمكشوف في `Invite/MFA/Email Change`:**
   - **دعوات الفرق (`Org Invites`):** إرسال 10 طلبات قبول دعوة أو إنشاء مقاعد مجانية في نفس اللحظة لتجاوز حد المقاعد (`Seat Limit Overrun`).
   - **رموز `OAuth` واستعادة كلمة المرور:** استهلاك `authorization_code` واحد أو `reset_token` متزامنًا (راجع تقرير **[IBB #55140](https://hackerone.com/reports/55140)** الذي أثبت توليد عدة `access/refresh tokens` من رمز واحد).
   - **تأكيد البريد الإلكتروني (`Single-Endpoint Collision`):** إرسال طلبَين متزامنَين لتغيير البريد في حساب واحد (`email=attacker@test.invalid` و`email=victim@target.invalid`) قد يجعل خيطًا يحفظ بريدًا بينما يرسل الخيط الآخر رابط التأكيد للبريد المختلف!
   - **رفع ملفات مؤقتة + تنفيذ أو فحص (`Upload-then-Validate`):** إن كان الخادم يحفظ الملف على القرص أولًا، ثم يفحصه، ثم يحذفه إن كان غير صالح — فتوجد نافذة زمنية صغيرة لطلب الملف أثناء وجوده.
2. **لماذا لم ينجح `Send group in parallel` في أول تجربة؟**
   - **تباين البروتوكول:** هل الهدف يتفاوض `HTTP/1.1` أم `HTTP/2`؟ في `HTTP/1.1` لا تتوفر حزمة واحدة حقيقية — بدّل إلى **`last-byte sync`** أو أضف **طلب `Warm-up`** (`GET /`) قبل المجموعة لفتح اتصال `TCP/TLS` دافئ!
   - **حالة `Session` التسلسلية (`Session Locking`):** في `PHP` الافتراضي و`Django/Rails` أحيانًا، تُقفل ملفات الجلسة تسلسليًا عند استخدام نفس `Cookie`؛ جرّب استخدام جلستَين منفصلتَين (حساب واحد بتسجيلَي دخول!) لمعرفة ما إذا كان القفل على مستوى الجلسة لا على مستوى قاعدة البيانات!
   - **اتصال مختلف (`Connection Pool`):** في `Turbo Intruder` تحقّق من `concurrentConnections=1` مع `Engine.BURP2` كي تصل الطلبات فعليًا على نفس الـ `stream`.
3. **بناء `PoC` هادئ غير ضارّ يقبله `Triage`:**
   - **في برامج الإنتاج:** **ممنوع** إرسال 200 طلب متوازٍ! ابدأ بـ `5–10` طلبات على **حسابك التجريبي وقسيمتك التجريبية فقط** إن سمح `ROE`، وتوقف فور إثبات التكرار مرتين (`2x`).
   - أرفق **مخرج `Turbo Intruder` أو `Repeater`** يُظهر تطابق **`Timestamp` بالمللي ثانية** (`±5ms`).
   - أرفق **لقطة قبل/بعد للحالة الدائمة** (الرصيد، أو عدد مرات تطبيق القسيمة، أو `2` رموز `OAuth` صالحة) مع تنقيح كل `Cookie`/`Bearer`.
   - **متى تُغلق `N/A`؟** إذا كانت النتيجة فقط خطأ `500` عابرًا أو تعارض `Deadlock` في قاعدة البيانات بلا تكرار عملية أو تجاوز حد! يجب إثبات **تلف/تكرار حالة الأعمال فعليًا**.

## 5) خريطة سريعة لقوالب `Turbo Intruder` حسب الموقف

| الموقف | الإعداد المناسب في `Turbo Intruder` | ماذا تراقب في النتيجة؟ |
|---|---|---|
| خادم `HTTP/2` (`Limit Overrun`) | `Engine.BURP2` + `concurrentConnections=1` + `gate='race1'` (`10–20` طلبًا) | استجابتان أو أكثر بنجاح `200/302` أو تكرار `DB row` |
| خادم `HTTP/1.1` فقط | `Engine.BURP` + `concurrentConnections=15` (`last-byte sync`) | تقارب `Time` في الجدول وتغيّر الحالة |
| سباق مسارَين (`Checkout` + `Add Item`) | إضافة طلبين مختلفين لنفس `gate='race1'` | فاتورة نهائية تحتوي العنصر المضاف بعد التحقق من السعر |

---

## 6) خطوات التطبيق العملية (`LAB-010` — `PortSwigger`)
1. افتح مختبر **`Limit overrun race conditions`** واستعمل **`Send group in parallel`** لتطبيق قسيمة الخصم عدة مرات وشراء السترة (`Solved`).
2. افتح مختبر **`Bypassing rate limits via race conditions`** على `PortSwigger` وطبّق `Turbo Intruder` (`gate='race1'`).
3. **قائمة الصيّاد السريعة (`60-Second Checklist`) على أي ميزة مالية أو حصص (`Quota`):**
   - ابحث عن أي فعل **يقرأ حالة ثم يكتبها** (`redeem`, `withdraw`, `vote`, `accept invite`, `claim trial`, `verify 2FA`, `change email`).
   - نفّذ `Predict → Probe → Prove`: خَمّن القيد (`1x/account`) ← أرسل طلبًا متسلسلًا واحدًا للتأكد من رفض الثاني (`already used`) ← أرسل `5–10` طلبات متزامنة بـ **`Send group in parallel`** في `Repeater` مع **طلب `Warm-up`** قبله!
   - إذا فشل التزامن مع نفس `Cookie`، جرّب جلستين منفصلتين لنفس الحساب (`Session Locking Bypass`) أو مسارَي `Web` + `Mobile` (`Multi-Endpoint Race`).
4. *(اختياري إضافي)* طبّق **`Builder Lab #2`** في [builder-labs/README.md](../../../02_labs/builder-labs/README.md) لتكتب النسخة المصابة بنفسك وتكسرها ثم تصلحها بـ `Atomic UPDATE` / `UNIQUE`.
5. **سلاسل `Race Condition` الأعلى عائدًا في `2026`:** راجع دمج التسابق مع **`OAuth Code Reuse`** (`LSN-039`, `#55140`)، ومع **`MFA/2FA Lockout Bypass`**، ومع **`API Rate Limiting`** (`LSN-052`)، ومع **تبديل خطة `SaaS` (`Downgrade + Usage`)** أو **`AI Credit Overrun`** — كلها أنماط لا ترصدها الأدوات الآلية وتصطادها يدويًا في دقائق بعد نمذجة `TOCTOU` الصحيح! كما احتفظ في تقريرك بلقطة مقارنة واضحة بين `Sequential = Blocked` و`Parallel = Succeeded x2` لتُنهي أي جدل لدى `Triage`.

## التمارين
انتقل إلى [exercises.md](exercises.md). الحلول المعزولة في [SOL-L2-02.md](../../../04_solutions/SOL-L2-02.md).

## بونص الإصلاح (اختياري)
- `UPDATE wallets SET balance_cents = balance_cents - :amt WHERE id = :id AND balance_cents >= :amt` مع التحقق من `rowcount == 1`.
- قيد `UNIQUE(user_id, coupon_id)` داخل `Transaction` أو `Idempotency-Key` (ولا تستخدم أقفال الذاكرة المحلية مع التوسع الأفقي!).

## شرط الإتقان القابل للقياس (`Hunting-First`)
تُعد متقنًا عند: **(1)** حل مختبر `Limit overrun` فعليًا بـ `Single-Packet Attack` (`Solved`)، **(2)** تشغيل قالب `Turbo Intruder` في `LAB-010`، **(3)** حفظ دليل يوضح التزامن بالمللي ثانية وتغيّر الحالة (`State`)، و**(4)** تحقيق `>= 4/5` في [self-check.md](self-check.md).
