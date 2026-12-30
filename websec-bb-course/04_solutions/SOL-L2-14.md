---
id: SOL-042
title: Isolated Solutions for LSN-042 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-042]
concepts: [solutions, dom-clobbering]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0032]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-042`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
`Named Access on Window`: سلوك متصفح يعرض عناصر `HTML` التي تحمل `id` أو `name` كخصائص على `window`/`document`. السمتان: **`id`** و**`name`**.

### المستوى 2 (`Limited Hints`)
إذا لم تكن `window.appSettings` معرّفة مسبقًا، سيتطابق الاسم مع أي عنصر `HTML` يحمل `id="appSettings"`.
- **تعديل `JS`:** استخدام متغير محلي مهيّأ داخل `ES Module` مع التحقق `!(cfg instanceof Element)` و`Object.freeze`.
- **تعديل المنقّي:** تفعيل `SANITIZE_NAMED_PROPS: true` أو إزالة/إضافة بادئة آمنة لـ `id`/`name`.

### المستوى 3 (`No Hints`)
وجود `id` في `HTML` وحده بلا متغير `JS` أو `Sink` يتأثر به لا يشكّل أي أثر أمني فعلي (`Informative`/`N/A`)؛ يجب إثبات مسار حقيقي يصل لأثر قابل للتكرار.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) إضافة بادئة إلزامية مثل `user-content-` لكل `id` مولّد من المستخدم (`SANITIZE_NAMED_PROPS`) لتفادي التصادم مع خصائص `window`/`document`، (2) إبقاء الإعدادات والمتغيرات الداخلية في نطاق `ES Modules` مع `const` وعدم الاعتماد على `window.*`، و(3) تطبيق `CSP` صارمة وإبقاء `DOMPurify` محدثة.

## حلول `self-check.md`

1. حقن عناصر `HTML` تحمل `id`/`name` للتداخل مع مراجع ومتغيرات `JavaScript` على `window`/`document`.
2. `SANITIZE_NAMED_PROPS` (إضافة بادئة آمنة أو إزالة الأسماء).
3. لأن `DOM Clobbering` يعتمد على `id`/`name` في وسوم عادية لا على `<script>`.
4. التحقق من النوع (`!(val instanceof Node)` / التحقق من الخصائص المتوقعة بدقة).
5. لأن المتغيرات المحلية لا تتأثر بـ `Named Access` على `window` ولا تكون عرضة للتغطية من عناصر `DOM`.
