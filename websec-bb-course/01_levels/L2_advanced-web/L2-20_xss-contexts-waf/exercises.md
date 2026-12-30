---
id: EX-048
title: Tiered Exercises for LSN-048 (XSS Contexts and WAF Concepts)
level: 2
module: MOD-04
prereqs: [LSN-048]
concepts: [xss-contexts, waf-concepts, output-encoding]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0030]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-048` (سياقات `XSS` ومفاهيم `WAF`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-20.md](../../../04_solutions/SOL-L2-20.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اختر الدفاع الأساسي الدقيق لكل سياق:
1. `<p>{user}</p>`
2. `<input type="text" value="{user}">`
3. `<a href="{user}">Link</a>`
4. `<script>const name = "{user}";</script>`
5. `<div style="color:{user}">Hi</div>`

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

في عملية `Retest` لثغرة `DOM-based XSS` تعتمد على `location.hash`، أبلغك الفريق: "أضفنا قاعدة جديدة في `WAF` تحظر كلمة `script`".
- **تلميح محدود:** تذكّر مسار `Fragment` (`#`) وهل يصل للخادم أو الـ `WAF` أصلًا.
- **المطلوب:** لماذا هذا الإصلاح عديم الجدوى تمامًا؟ وما قرار `Retest` الصحيح؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اذكر 4 أسباب معمارية تفسر لماذا يُعَدّ الـ `WAF` طبقة **`Virtual Patching` مؤقتة** وليس إصلاحًا جذريًا لثغرات التطبيق.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

صمّم استراتيجية حماية متكاملة لصفحة لوحة تحكم تقبل اسم المستخدم من قاعدة البيانات، وتعرضه داخل نص، وداخل كود `JavaScript` يمرّر البيانات للواجهة، وتسمح برابط موقع شخصي. وضّح: الترميز السياقي، `data-*`/`JSON`، فحص بروتوكول الرابط، `CSP nonce`، ودور `WAF`.
