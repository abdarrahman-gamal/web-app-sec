---
id: CAP-02-SPEC
title: RelayDesk Bespoke Target Architecture and Code-Review Specification
level: 6
module: MOD-08
prereqs: [LSN-077]
concepts: [cap-02, architecture-review, multi-family-audit, defensive-verification]
labs: [LAB-019]
assessment: ASM-007
sources: [SRC-0025, SRC-0026, SRC-0027]
status: complete
verified: 2026-12-30
---

# مواصفة الهدف غير المألوف: منصة `RelayDesk` (`CAP-02`)

`RelayDesk` منصة افتراضية لإدارة تذاكر الدعم والفواتير والتكاملات لعدة شركات (`Multi-Tenant SaaS`). ادرس التصميم والمقتطفات التالية لاستخراج **≥ 10 عيوب معمارية من عائلات مختلفة**، واكتب لكل عيب: نوع العيب، الموضع، السبب الجذري، خطة تحقق آمنة غير مُدمّرة، الإصلاح المعماري، واختبار `Retest`.

> لا تفتح [SOL-ASM-007.md](../../04_solutions/SOL-ASM-007.md) حتى تنتهي من كتابة ملاحظاتك الكاملة.

## الأدوار والصلاحيات المعلنة
- `Visitor`: غير مسجل (الوصول لصفحات المساعدة العامة وتسجيل الدخول فقط).
- `Member`: موظف في شركة `Tenant A` (الوصول لتذاكر ومرفقات شركته فقط، دون صلاحية الفوترة أو إدارة الأعضاء).
- `Admin`: مدير `Tenant A` (إدارة أعضاء شركته وفواتيرها فقط — ممنوع الوصول لبيانات `Tenant B`).

## المكونات والمسارات تحت المراجعة (`Review Surface`)

1. **`GET /api/v2/invoices/{invoice_id}`**
   يتحقق الوسيط من وجود جلسة صالحة (`requireAuth`)، ثم ينفّذ الاستعلام `Invoice.findById(req.params.invoice_id)` ويعيد الكائن كاملًا بما يشمل `billing_secret_ref`.
2. **`PATCH /api/v2/users/me`**
   يمرّر جسم الطلب مباشرةً إلى `User.update(session.userId, req.body)` لتحديث الاسم والبريد، دون قائمة سماح للحقول (`DTO`).
3. **`POST /api/auth/login` و`JWT`**
   يُوقَّع الرمز بمفتاح ثابت بسيط مضمّن في ملف الإعداد العام، ولا يُتحقق من مطابقة خوارزمية التوقيع الصريحة (`Allowlist`) عند القراءة.
4. **`POST /api/v2/credits/apply`**
   يخصم قسيمة لمرة واحدة بالترتيب التالي: يقرأ `coupon.used == false`، ثم ينتظر تحديث رصيد العميل عبر خدمة خارجية، ثم يضبط `coupon.used = true` دون قفل معاملة (`Transaction/Lock`).
5. **`GET /api/v2/search?q=...`**
   يبني استعلام بحث عن التذاكر بدمج قيمة `q` مباشرةً داخل سلسلة استعلام قاعدة البيانات بدل المعلمات المرتبطة (`Parameterized Query`).
6. **`GET /api/v2/attachments/download?file=...`**
   يدمج اسم الملف مباشرة مع مجلد التخزين `/srv/uploads/` دون تطبيع المسار أو التحقق من بقائه داخل المجلد المسموح (`Canonicalization`).
7. **`POST /api/v2/webhooks/test`**
   يجلب رابط `target_url` المرسل من العميل عبر الخادم مباشرةً لمعاينة الاستجابة دون قائمة سماح للمضيفين أو حظر عناوين الشبكة الداخلية.
8. **تهيئة `CORS` و`Session Cookie`**
   يعكس الخادم أي قيمة في ترويسة `Origin` داخل `Access-Control-Allow-Origin` مع `Access-Control-Allow-Credentials: true`، وتصدر الكعكة بلا خاصيتي `SameSite` أو `HttpOnly`.
9. **التخزين المؤقت (`CDN / Reverse Proxy`)**
   يُخزَّن المسار `/api/v2/profile` مؤقتًا في طبقة مشتركة بناءً على امتداد وهمي مضاف للمسار، لأن قاعدة الكاش تعتمد على نمط المسار فقط وتتجاهل ترويسة `Cache-Control: private` ومفتاح الجلسة.
10. **تصدير التقارير (`POST /api/v2/exports/csv`) و`OTP`**
    لا يوجد حد معدل مركزي (`Redis / Distributed Rate Limit`) على كل من توليد التقارير الثقيلة والتحقق من رمز `OTP`، وتُعتمد ترويسة `X-Forwarded-For` الواردة من العميل كمفتاح وحيد للعداد المحلي.
11. **مسار قديم غير موثّق (`POST /api/v1/invites/accept`)**
    ظهرت إشارته في حزمة `JavaScript` الأمامية؛ لا يفرض التحقق من أن البريد المقبول يطابق `org_id` الموقّع عليه ولا يتحقق من صلاحية الدور.
12. **مراقب عرض الرسائل (`postMessage` في صفحة التكامل)**
    تستمع الصفحة لحدث `message` وتُدرج النص الوارد داخل `innerHTML` دون التحقق من `event.origin`.

## مخرجاتك المطلوبة قبل مقارنة الحل
1. جدول تغطية يربط كل مكوّن من المكوّنات الـ 12 بالعائلة الأمنية العليا (`OWASP Web/API`).
2. 6 تقارير احترافية (أو تجميع كامل لجميع العيوب في ملف واحد منظّم) بصيغة [report.md](../../08_templates/report.md) لتغذية ملف `Portfolio`.
3. تحديد عيبَين مرتبطَين يشكلان **سلسلة واقعية**، واستبعاد ملاحظة خلفية منخفضة لا تستحق التضخيم.
