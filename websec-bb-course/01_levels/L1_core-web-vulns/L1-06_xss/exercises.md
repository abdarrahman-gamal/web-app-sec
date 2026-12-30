---
id: EX-018
title: Tiered Exercises for LSN-018 (XSS)
level: 1
module: MOD-02
prereqs: [LSN-018]
concepts: [xss, output-encoding, dom-xss, csp, http-only]
labs: [LAB-005]
assessment: ASM-002
sources: [SRC-0030, SRC-0031]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-018` (`XSS`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-06.md](../../../04_solutions/SOL-L1-06.md).

## المستوى 1 — تمرين موجّه (`Guided`)

صنّف الحالات التالية (`Reflected`, `Stored`, `DOM-Based`) وحدد هل تقترب أكثر من `Self-XSS` أم خطر عابر للمستخدمين:
1. قيمة معامل بحث تُدرج خامًا في رد `HTTP` من الخادم.
2. نص سيرة ذاتية يُحفظ في قاعدة البيانات ويُعرض لكل زوار الملف الشخصي دون ترميز.
3. قراءة `location.hash` في المتصفح وإسنادها مباشرة إلى `innerHTML`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى المقتطف التالي الذي يستخدم إطارًا حديثًا:

```html
<a href="{{ user_website }}">{{ user_display_name }}</a>
```

بافتراض أن محرك القوالب يقوم بالـ `HTML Auto-Escaping` تلقائيًا.
- **تلميح محدود:** انتبه للفرق بين سياق النص وسياق مخطط الرابط (`Protocol`) داخل `href`.
- **المطلوب:** أي جزء يظل محفوفًا بالمخاطر رغم الـ `Auto-Escaping`؟ وما التحقق المحدد المطلوب لإصلاحه؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

كتب باحث في تقرير `XSS` داخل موقع يطبق `Set-Cookie: __Host-sid=...; HttpOnly; Secure; SameSite=Lax`: "الأثر: سرقة `document.cookie` فورًا". وضّح الخطأ التقني في صياغة الأثر، وكيف تعيد كتابة قسم `Impact` بصدق ودقة مهنية.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

نظام تدوين يدعم عرض مقالات بصيغة `HTML` منسّقة يكتبها المستخدمون، ويحاول المطور حمايتها باستخدام `regex` بسيط يحذف وسم `<script>` ويضيف رأس `CSP` يحتوي `'unsafe-inline'`.
1. اذكر ثلاث فجوات في هذه الحماية مجتمعةً.
2. صمّم معمارية دفاعية متكاملة من ثلاث طبقات (`Input/Sanitization`, `Context Rendering`, `Hardened CSP`).
