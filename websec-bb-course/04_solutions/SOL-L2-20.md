---
id: SOL-048
title: Isolated Solutions for LSN-048 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-048]
concepts: [solutions, xss-contexts, waf-concepts]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0030]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-048`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `HTML Entity Encoding` / `textContent`.
2. اقتباسات مزدوجة إلزامية + `Attribute Encoding`.
3. التحقق من البروتوكول (`http:`/`https:` فقط).
4. نقل البيانات إلى سمة `data-*` أو `JSON` مع `textContent` بدل الدمج داخل `<script>`.
5. قائمة بيضاء صارمة للقيم المسموحة (مثل نمط لون `#rrggbb`).

### المستوى 2 (`Limited Hints`)
الجزء `#fragment` لا يُرسل من المتصفح إلى الخادم ولا يمرّ عبر الـ `WAF` أصلًا! قرار `Retest`: **غير مُصلَح (`Fail`)**. يجب تعديل `JavaScript` في المتصفح لاستخدام `textContent` أو التنقية الآمنة.

### المستوى 3 (`No Hints`)
(1) غياب سياق الإخراج الفعلي لدى الـ `WAF`، (2) تباين المحللات (`Parser Differentials`)، (3) عدم رؤية `DOM-Based XSS`، و(4) خطر تجاوز الحافة نحو عنوان `Origin` المباشر إضافةً للإيجابيات الكاذبة.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) عرض الاسم عبر `textContent`/`Auto-Escaping`، (2) نقل البيانات إلى `data-user` أو `<script type="application/json">` وقراءتها بأمان بدل الدمج داخل `JS`، (3) فرض `http:`/`https:` على الرابط، (4) ترويسة `CSP nonce + strict-dynamic`، و(5) إبقاء `WAF` كطبقة رصد وتخفيف إضافية فقط.

## حلول `self-check.md`

1. تمريرها في سمة `data-*` أو كتلة `application/json` ثم قراءتها بأمان عبر `JSON.parse` و`textContent`.
2. كـ `Virtual Patching` مؤقت أثناء تجهيز الإصلاح الجذري، أو لرصد وإبطاء الهجمات الآلية الصاخبة.
3. لأن `location.hash` لا يُرسَل عبر طلب `HTTP` من المتصفح إلى الخادم/الـ `WAF`.
4. لأن الشيفرة تعمل أصلًا داخل سياق `JavaScript` فلا تحتاج لإدراج وسم `<script>` جديد.
5. الإصلاح الجذري يزيل سبب الخلل من الكود والتصميم؛ `Virtual Patching` يحجب بعض الأنماط على الحافة مؤقتًا دون إصلاح الكود.
