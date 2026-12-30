---
id: SOL-056
title: Isolated Solutions for LSN-056 Exercises and Self-Check
level: 4
module: SOL
prereqs: [LSN-056]
concepts: [solutions, asset-discovery]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0058]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-056`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `api-v2.acme.invalid` ← مقبول وأولوية عالية.
2. `support.acme.invalid` ← مستبعد (مزود خارجي مستثنى).
3. `blog-static.acme.invalid` ← مقبول وأولوية منخفضة.
4. `app.acquired-company.invalid` ← مستبعد (نطاق مختلف غير مذكور صراحةً في `Scope`).
5. `careers.acme.invalid` ← مستبعد (مذكور صراحةً في الاستثناءات).

### المستوى 2 (`Limited Hints`)
المشكلتان: التراكم الكمي بلا فهم (`Recon Paralysis`) والعمل دون فرز `Scope`/`Out-of-Scope`. خطة اليوم الواحد: استبعاد كل ما هو خارج النطاق والطرف الثالث، ثم اختيار أصلين غنيين بالميزات فقط، وفتح متصفح الاختبار والـ `Proxy` لرسم `Feature Map` وأدوار الحسابات وتنفيذ اختبار تفويض يدوي هادئ.

### المستوى 3 (`No Hints`)
لأن التطبيقات الحديثة تضيف صراحةً النطاقات الخلفية التي تتصل بها داخل `CSP connect-src` أو داخل إعدادات `OpenAPI`/`JavaScript`؛ فتُكشَف بأسمائها الدقيقة (مثل `partners-api-eu`) حتى لو لم ترد أبدًا في أي قاموس كلمات تخميني.

### المستوى 4 (`Composite & Unfamiliar Target`)
- `portal.finlab.invalid` (مقبول — عالية: تطبيق مستخدمين وأدوار).
- `pay-webhook.finlab.invalid` (مقبول — عالية: سطح `API`/`HMAC`/`SSRF`).
- `old-admin.finlab.invalid` (مقبول — عالية جدًا: إرث قديم قد يفتقر لضوابط `API9`).
- `docs.finlab.invalid` (مقبول — منخفضة: قراءة فقط لفهم مسارات `API`).
- `status.vendor-saas.invalid` (مستبعد: طرف ثالث خارج `*.finlab.invalid`).
- `dev.finlab.invalid` (مستبعد: مستثنى صراحةً بالسياسة).

## حلول `self-check.md`

1. النطاق المفرد يقصر الفحص على ذلك الأصل وحده؛ `*.example.com` يشمل النطاقات الفرعية عدا المستثنيات المعلنة.
2. `Certificate Transparency Logs`، وتوثيق المطورين/رؤوس `CSP`/ملفات `JS`، وسجلات `DNS` العامة.
3. لأن التصريح القانوني (`Safe Harbor`) يشمل فقط الأصول المدرجة صراحةً في `Scope`.
4. خطر فحص أنظمة غير مصرح بها أو أطراف ثالثة ما يعرّض الباحث للحظر والمساءلة.
5. لأن الأصل الغني يضم منطق أعمال وأدوارًا وواجهات `API` ذات احتمالية أعلى لثغرات مؤثرة وتنافس أقل (`Duplicate` أقل).
