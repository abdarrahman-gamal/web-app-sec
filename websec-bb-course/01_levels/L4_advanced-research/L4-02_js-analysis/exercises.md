---
id: EX-057
title: Tiered Exercises for LSN-057 (JavaScript Analysis)
level: 4
module: MOD-06
prereqs: [LSN-057]
concepts: [js-analysis, source-maps, secrets-triage, lazy-chunks]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-057` (تحليل ملفات `JavaScript`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L4-02.md](../../../04_solutions/SOL-L4-02.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر 4 فئات مختلفة من المعلومات المفيدة تستخرجها من حزم `JavaScript` المصغرة باستخدام بحث موجّه (`grep`/`Ctrl+Shift+F`).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

عثر باحث على ملف `app.js.map` عام في موقع `SPA` وعلى متغير `VITE_ANALYTICS_ID = "pub-1234"` داخله، فأرسل تقريرين `High` ("تسريب `Source Maps`" و"تسريب `API Key`").
- **تلميح محدود:** فرّق بين المعلومة الاستطلاعية/المفتاح العام والخلل الأمني الفعلي ذي الأثر.
- **المطلوب:** كيف يُقيّم كل تقرير في `Triage`؟ وما الذي يجب فعله بملف `.js.map` بدل الاكتفاء بالإبلاغ عنه؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ ملفات الـ **`Lazy-Loaded Chunks`** مهمةً جدًا في تطبيقات `React`/`Vue`/`Next.js` مقارنة بملف `main.js` وحده؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

من مقتطف `JS` منسّق:
```javascript
const api = "/api/v1/legacy-export";
const isAdmin = JSON.parse(sessionStorage.getItem("u") || "{}").role === "admin";
if (isAdmin) fetch(api, { method: "POST", body: JSON.stringify({ scope: "all" }) });
window.addEventListener("message", (e) => { el.innerHTML = e.data; });
```
استخرج **ثلاث فرضيات أمنية مختلفة** من هذا المقتطف، واشرح أيها يحتاج تحققًا على الخادم وأيها يقع بالكامل في المتصفح، مع ذكر قاعدة `OPSEC` لو احتوى الملف مفتاحًا سريًا حيًا.
