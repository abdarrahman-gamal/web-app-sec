---
id: LSN-027
title: Open Redirect Root Cause, Chaining Context, and Allowlist Remediation
level: 1
module: MOD-03
prereqs: [LSN-001, LSN-007]
concepts: [open-redirect, cwe-601, allowlist, oauth-chaining, parser-discrepancy]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0037, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-027`: إعادة التوجيه المفتوحة (`Open Redirect` — `CWE-601`)

بعد هذا الدرس ستستطيع تفسير كيف تنشأ ثغرة `Open Redirect` سواءً على جهة الخادم (`Location Header`) أو جهة العميل (`location.href`)، وتحديد متى تكون منخفضة الأثر وحدها ومتى تصبح خطيرة عند **ربطها بتدفقات أخرى** مثل `OAuth/OIDC` أو `SSRF`، وتصميم تحقق آمن يغلق أخطاء تحليل الروابط.

## الهدف التعليمي

كثيرًا ما يُغلق `Open Redirect` منفردًا بحالة `Informative` أو `Low` لأنه يتطلب تصيّدًا لا يضمن نجاحه وحده. لكن الباحث المحترف يعرف أن `Open Redirect` قطعة مهمة جدًا داخل السلاسل (`Chaining`)—خصوصًا مع `OAuth redirect_uri` أو فلاتر `SSRF`!

## المتطلبات

- إتمام [LSN-001](../../L0_foundations/L0-01_http-https/lesson.md) و[LSN-007](../../L0_foundations/L0-07_javascript-for-testing/lesson.md).

## الشرح النظري

### 1. أين تحدث `Open Redirect`؟ (`OWASP`, `SRC-0037`)

| الموقع | كيف تظهر؟ | مثال سليم مقابل معيب |
|---|---|---|
| **جهة الخادم (`Server-Side`)** | قيمة مدخل تُنسخ مباشرة إلى رأس `Location` في استجابة `302`/`301` | معيب: `return redirect(request.args.get("next"))` |
| **جهة العميل (`Client-Side`)** | `location.href` أو `location.assign()` من `URLSearchParams` | معيب: `location.href = q.get("returnTo")` (وقد يفتح مخطط غير `http/https`!) |

```mermaid
flowchart LR
    P["معامل next / returnTo / redirect"] --> V{"كيف يُفحَص الرابط؟"}
    V -->|"غياب فحص أو فحص startsWith('/') فقط"| BAD["خطر وجهة خارجية (//...) أو مخطط ضار"]
    V -->|"خريطة معرّفات ثابتة أو urlsplit صارم"| GOOD["مسار محلي آمن يبدأ بـ / واحدة فقط أو أصل في Allowlist"]
```

### 2. فخاخ التحقق الساذج التي يجب كشفها

| الفحص الساذج | لماذا يفشل معماريًا؟ |
|---|---|
| `url.startswith("/")` فقط | يسمح بالروابط النسبية للبروتوكول (`//other.invalid`) التي يفسرها المتصفح كوجهة خارجية! |
| `url.contains("trusted.invalid")` | يقبل نطاقًا خارجيًا يضم نفس النص الفرعي |
| تجاهل اختلاف **`\`** و**`/`** | قد يعالج الخادم `\` كحرف عادي بينما يطبّعها المتصفح إلى `/` كفاصل نطاق |
| قبول غير `http:` و`https:` | قد يسمح بمخطط روابط ضار في جهة العميل (`location.href`) |

### 3. الإصلاح المعماري الصحيح (`SRC-0037`)

أفضل حل هو **عدم قبول رابط كامل من العميل أصلًا**: استخدم معرّف صفحة (`page=dashboard`) ومابًّا ثابتًا (`REDIRECT_MAP`). وإذا احتجت مسارات نسبية ديناميكية:

```python
from urllib.parse import urlsplit

def safe_local_redirect(target: str) -> str:
    if not target or "\\" in target:
        return "/"
    parts = urlsplit(target)
    if parts.scheme or parts.netloc:
        return "/"
    if not target.startswith("/") or target.startswith("//"):
        return "/"
    return target
```

### 3.1 متى يُسمح بإعادة توجيه خارجي وما ضوابطها؟

قد تحتاج بعض الأنظمة (مثل بوابات الدفع أو تسجيل الدخول الموحد `SSO`) إلى إعادة التوجيه لمضيف خارجي موثوق. عندئذٍ يجب تطبيق ثلاثة ضوابط متلازمة:
1. **قائمة بيضاء صريحة (`Exact Origin Allowlist`):** لا تقارن بنص جزئي (`includes`) ولا `endsWith` دون مطابقة كاملة لـ `scheme + host + port`.
2. **معرّف رمزي أو توقيع:** استبدال الرابط الحر بمعامل مثل `provider=stripe` يُسترجع مقابله من إعدادات الخادم، أو توقيع وجهة إعادة التوجيه بـ `HMAC` عند استحالة حصر المسارات.
3. **شاشة تنبيه وسيطة:** في مواقع المحتوى المجتمعي التي تسمح بروابط خارجية متنوعة، اعرض صفحة تنبيه صريحة توضح النطاق الخارجي قبل انتقال المستخدم (`Leaving Example.com`).

### 4. مقارنة التقييم المهني بين `Open Redirect` منفردة ومتسلسلة

| السياق | الأثر الواقعي | التقييم الشائع في `Triage` |
|---|---|---|
| إعادة توجيه على رابط عام دون أي تكامل هوية | تسهيل التصيد البصري فقط | غالبًا `Informative` أو `Low` (ويستثنيها كثير من البرامج) |
| إعادة توجيه داخل `origin` موثوق مدمجة مع `OAuth redirect_uri` ضعيف | قد تسرّب رمز تفويض أو `Access Token` | `Medium` إلى `High` حسب نوع التدفق والتأكيد |
| إعادة توجيه تُستخدم للالتفاف على فحص أولي لرابط `SSRF` | تمكّن الوصول إلى وجهة داخلية لم تُفحَص بعد إعادة التوجيه | يُقاس حسب أثر الـ `SSRF` الناتج |
| `Client-Side` عبر `location.href` بلا قيد بروتوكول | خطر تحويل أو تنفيذ ضمن المتصفح حسب السياق | قد تصعد إلى `XSS` إن قُبل مخطط تنفيذي غير `http/https` |

## كيف تعمل الميزة طبيعيًا؟

بعد تسجيل دخول المستخدم من صفحة `/billing`، يعود تلقائيًا إلى `/billing` باستخدام مسار محلي محفوظ ومفحوص بصرامة (`scheme == ""`, `netloc == ""`, يبدأ بـ `/` مفردة فقط وخالٍ من `\`).

## موضع الخلل وسببه

1. نسخ `next` أو `returnUrl` مباشرة إلى `redirect()` أو `location.href`.
2. فحوصات نصية بدائية (`startswith("/")` أو `includes("domain")`) دون استخدام محلل `URL` قياسي (`urlsplit` / `new URL()`).

## سيناريو واقعي (مفاهيمي)

سمح مسار تسجيل دخول بإعادة توجيه غير مقيدة في معامل `next`. لو قُدّمت وحدها، فقد يصنفها `Triage` كـ `Low` أو `Informative`. لكن في نفس التطبيق، كان خادم `OAuth` يقبل مطابقة بادئة متساهلة للرابط `redirect_uri` ضمن النطاق نفسه! ربط `Open Redirect` بـ `redirect_uri` يحوّلها من ملاحظة صغيرة إلى مسار تسرب رموز وصول أو مصادقة (`OAuth Code Leakage` — `LSN-039`).

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- ابحث في `HTTP History` وملفات `JS` عن معاملات: `next`, `return`, `returnTo`, `redirect`, `redirect_uri`, `continue`, `url`, `goto`.
- عند اختبار `Open Redirect` في مختبرك، استخدم **نطاقًا غير ضار ومحايدًا تمامًا مثل `https://example.invalid`** لا موقعًا حقيقيًا خارجيًا أو ضارًا!

## خطوات التطبيق العملية

1. اختبر دالة `safe_local_redirect` محليًا في `Python` ضد مسارات نسبية سليمة، وروابط `//example.invalid`، وروابط `\`, وتحقق أنها تقبل المحلي فقط.
2. راجع درس `OAuth` لاحقًا في `L2` لترى كيف تضاعف `Open Redirect` خطورة التدفقات المربوطة.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-008` (تمارين `OAuth` و`URL Redirection` ضمن `PortSwigger Academy`, `SRC-0063`). مجاني عن بُعد.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-15.md](../../../04_solutions/SOL-L1-15.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تفسر فشل `startswith("/")` و`includes()` وتكتشف متى تُعدّ `Open Redirect` خطيرة بالتسلسل مع `OAuth`/`SSRF`، دون تضخيمها منفردة.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| التبليغ عن `Open Redirect` منفردة كـ `High`/`Critical` | غالبًا `Low` أو `Informative` ما لم ترتبط بـ `OAuth` أو `SSRF` أو `XSS` |
| الاكتفاء بـ `startswith("/")` كحماية | يسمح بـ `//other.invalid` (رابط نسبي للبروتوكول)؛ استعمل `urlsplit` وتحقق من `netloc` و`\` |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](https://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0037`: [OWASP Unvalidated Redirects and Forwards Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) التمييز بين `Open Redirect` الخادمية والعميلية، (2) كتابة دالة `safe_local_redirect` تغلق فخاخ `//` و`\` و`netloc`، (3) توضيح متى تصبح خطيرة بالربط (`Chaining`)، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
