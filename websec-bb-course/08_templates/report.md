---
id: TPL-003
title: Bug Bounty Report Template
level: 5
module: TPL
prereqs: []
concepts: [templates, reporting, triage, cvss, remediation]
labs: []
assessment: ASM-006
sources: [SRC-0054, SRC-0056, SRC-0059, SRC-0060]
status: complete
verified: 2026-12-30
---

# قالب تقرير الثغرة القياسي (`08_templates/report.md`)

## تعليمات التعبئة

1. اكتب العنوان بصيغة مختصرة توضّح: **(نوع الخلل) في (المكوّن/الأصل) يؤدي إلى (الأثر الفعلي)**.
2. املأ قسم **الخطوات** بحيث يستطيع مهندس `Triage` لم يرَ التطبيق من قبل إعادة الإنتاج خلال دقائق، دون إغراق التقرير بمعلومات غير لازمة.
3. أرفق **أدلة منقحة** (`<TOKEN_REDACTED>`) ولا تُدرج أي بيانات حساسة لمستخدمين حقيقيين.
4. لا تضخّم الخطورة: استخدم `CVSS v4.0` أو `Bugcrowd VRT` وعلّق بصراحة على الشروط المسبقة (`Preconditions`) والقيود.
5. قدّم توصية إصلاح محددة ومعمارية، ثم أضف خطوة إعادة اختبار (`Retest`).

## القالب الفارغ

```markdown
# RPT-nn: [نوع الثغرة] في [المكوّن المتأثر] يؤدي إلى [الأثر الواقعي]

- **الأصل (`Asset / Scope`):** [النطاق أو المسار داخل النطاق]
- **التصنيف:** [CWE-___] | [OWASP Top 10 / API Top 10]
- **تقييم الخطورة المقترح:** [Critical/High/Medium/Low] — [متجه CVSS v4.0 أو تصنيف VRT مع التبرير]
- **الشروط المسبقة:** [مستوى الصلاحية، تفاعل المستخدم، إعداد خاص]

## 1. الملخص التنفيذي
[فقرة من 3–4 أسطر تشرح الخلل، سببه الجذري، وأثره على العمل بلغة واضحة لغير التقني والتقني.]

## 2. السبب الجذري (`Root Cause`)
[لماذا حدث الخلل؟ اذكر الضابط المفقود أو الافتراض الخاطئ في التصميم أو الكود.]

## 3. خطوات إعادة الإنتاج (آمنة وغير مُدمّرة)
1. أنشئ حسابي اختبار مملوكين لك (`user_a` و`user_b`).
2. [الخطوة الثانية بدقة.]
3. [النتيجة المتوقعة مقابل النتيجة الفعلية.]

## 4. الأدلة (منقحة)
[مقتطف طلب/استجابة منقح من الرموز والبيانات الحساسة.]

## 5. الأثر الواقعي (`Impact`)
[ما الذي يستطيع فاعل بنفس الشروط فعله فعلًا؟ وما الذي لا يستطيع فعله؟]

## 6. الإصلاح الموصى به (`Remediation`)
[ضابط تقني محدد + إشارة لموقع التنفيذ.]

## 7. طريقة التحقق من الإصلاح (`Retest`)
[كيف يتأكد الفريق بعد النشر من إغلاق الثغرة؟]

## 8. بيان السلامة والتنظيف
[أؤكد الاقتصار على حساباتي التجريبية وعدم لمس بيانات طرف ثالث وإزالة أي تغييرات مؤقتة.]
```

---

## أمثلة ردود `Triage` واقعية (محاكاة تعليمية لمطابقة معايير الفرز)

*(ملاحظة شفافية: هذه الردود **أمثلة محاكاة تعليمية** مبنية على ممارسات `HackerOne`/`Intigriti` الموثقة (`SRC-0059`, `SRC-0060`) حتى ترى شكل الحوار الحقيقي قبل إرسال أول تقرير.)*

| الحالة | نص رد `Triager` النموذجي | التصرف الصحيح منك |
|---|---|---|
| **`Triaged`** | "Thanks for the clear report! We reproduced the cross-tenant invoice leak using our two test orgs and escalated this to engineering. Reward eligibility will be determined once severity is finalized." | شكر مقتضب + جاهزية لأي سؤال أو `Retest`. لا تُلحّ على موعد المكافأة. |
| **`Needs More Info`** | "We tried swapping `invoice_id` between two accounts and received `403`. Could you share the exact raw HTTP request (redacted) and confirm which role was used?" | رد سريع خلال 24 ساعة بالطلبين الخامين (`Before/After`) ونوع الدور فقط. |
| **`Duplicate`** | "Thank you, this shares the same root cause as an earlier report (`#...`) where missing `org_id` filtering affected the billing controller." | لا تجادل بانفعال. اسأل بلطف فقط إن كان لديك **دليل مختلف** يثبت أن المسار يستخدم متحكّمًا/جذرًا آخر مستقلًا. |
| **`Informative`** | "We confirmed `X-Request-Id` and error wording differ between `OWNER_MISMATCH` and `NOT_FOUND`, but no private data is exposed. Closing as Informative." | لا تكرّر الإرسال. اسأل نفسك: هل يوجد مسار ثانٍ يربطه بأثر فعلي؟ إن لا، سجّله في `failure-log` وامضِ قدمًا. |
| **`Not Applicable (N/A)`** | "Missing `Content-Security-Policy` headers without a working XSS PoC are listed under Core Ineligible Findings. Closing as N/A." | اعتذر باختصار وحدّث قائمة الاستثناءات قبل تقريرك القادم لأن `N/A` يضر `Signal`! |

### 3 تقارير حقيقية مفصح عنها للمراجعة السطرية
قبل إرسال تقريرك الأول، افتح واقرأ كاملةً (داخل [disclosed-reports-library.md](../07_reference/disclosed-reports-library.md)):
1. **[Shopify #2207248](https://hackerone.com/reports/2207248)** — مثال ذهبي لـ `Cross-Tenant BOLA` في `GraphQL` الفواتير.
2. **[Expedia #1760213](https://hackerone.com/reports/1760213)** — مثال `Web Cache Poisoning` غير تقليدي عبر `Cookie` غير مفهرسة.
3. **[GitLab #632101](https://hackerone.com/reports/632101)** — مثال `SSRF` حقيقي بتجاوز الحماية عبر `DNS Rebinding`.

## مثال مكتمل (تقرير تدريبي على بيئة محلية)

```markdown
# RPT-01: غياب التحقق من ملكية الكائن (`BOLA/IDOR`) في مسار تحديث البريد يؤدي إلى تعديل حساب مستخدم آخر

- **الأصل (`Asset / Scope`):** `http://localhost:5000/users/v1/{username}/email` (مختبر تدريبي محلي معزول)
- **التصنيف:** `CWE-639` | `OWASP API1:2023 (BOLA)`
- **تقييم الخطورة المقترح:** High (مرجعيًا داخل بيئة التدريب؛ في برنامج حقيقي يعتمد التقدير على حساسية الحقل وتوفر آليات التحقق عند تغيير البريد)
- **الشروط المسبقة:** امتلاك حساب مصادق عليه ومعرفة `username` لحساب آخر داخل التطبيق.

## 1. الملخص التنفيذي
تتحقق نقطة النهاية `PUT /users/v1/{username}/email` من وجود رمز مصادقة صالح، لكنها لا تتحقق من أن المستخدم صاحب الرمز هو نفسه مالك `{username}` في المسار. يسمح ذلك لأي مستخدم مصادق عليه بتعديل البريد المرتبط بحساب اختباري آخر داخل المختبر.

## 2. السبب الجذري (`Root Cause`)
فشل طبقة التفويض (`Authorization`) في فرض مطابقة الهوية المستخرجة من الرمز (`token_subject`) مع المعرّف الوارد في المسار (`path_username`) قبل تنفيذ التحديث في قاعدة البيانات.

## 3. خطوات إعادة الإنتاج (آمنة وغير مُدمّرة)
1. أنشئ حسابي اختبار محليين: `user_a` و`user_b`.
2. سجّل الدخول بحساب `user_a` للحصول على رمز جلسة تجريبي.
3. أرسل طلب `PUT /users/v1/user_b/email` باستخدام رمز `user_a` ومع بريد تجريبي مملوك لك.
4. قارن النتيجة المتوقعة (`403 Forbidden`) بالنتيجة الفعلية (قبول التحديث).

## 4. الأدلة (منقحة)
```http
PUT /users/v1/user_b/email HTTP/1.1
Host: localhost:5000
Authorization: Bearer <TOKEN_USER_A_REDACTED>
Content-Type: application/json

{"email": "demo-check@example.invalid"}
```
الاستجابة الفعلية: تحديث السجل التجريبي لـ `user_b` دون رفض `403`.

## 5. الأثر الواقعي (`Impact`)
إذا كان البريد يُستخدم لاستعادة كلمة المرور أو تلقي الإشعارات، قد يؤدي الخلل إلى فقدان الحسابات (`Account Takeover`) عند اقترانه بغياب تأكيد البريد السابق. أما في غياب هذا الاستخدام فيبقى تعديلًا غير مصرح به لبيانات المستخدمين.

## 6. الإصلاح الموصى به (`Remediation`)
استخرج هوية المستخدم حصريًا من سياق الجلسة الموثق في الخادم (مثل `/users/v1/me/email`) أو افرض تحققًا صارمًا `if current_user.username != path_username: return 403` مع تسجيل محاولات الرفض وإضافة اختبارات وحدة للتفويض.

## 7. طريقة التحقق من الإصلاح (`Retest`)
أعد إرسال الطلب بالرمز `<TOKEN_USER_A>` ضد `user_b` وتأكد من إعادة `403 Forbidden` وبقاء البريد دون تغيير في قاعدة البيانات.

## 8. بيان السلامة والتنظيف
اقتصر الفحص على بيئة `Docker` محلية وحسابي اختبار مملوكين لي، وأُعيد ضبط المختبر بعد التوثيق.
```
