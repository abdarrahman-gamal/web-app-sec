---
id: EX-060
title: Tiered Exercises for LSN-060 (Behavioral Response Diffing)
level: 4
module: MOD-06
prereqs: [LSN-060]
concepts: [response-diffing, baseline, noise-normalization, authorization-comparison]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0026, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-060` (المقارنة السلوكية `Response Diffing`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L4-05.md](../../../04_solutions/SOL-L4-05.md).

## المستوى 1 — تمرين موجّه (`Guided`)

تُقارن استجابتين من مسار `GET /api/invoice/101`:
- استجابة (أ) لحساب `User A` (المالك): `200 OK`, `X-Request-Id: aaa-1`, `{"id":101,"ts":"10:00","total":40,"owner":"a"}`
- استجابة (ب) لحساب `User B` (غير المالك): `200 OK`, `X-Request-Id: bbb-2`, `{"error":"forbidden","ts":"10:01"}`
- استجابة (ج) لمعرّف غير موجود `999`: `200 OK`, `X-Request-Id: ccc-3`, `{"error":"not_found","ts":"10:02"}`

حدد ما يُعدّ ضوضاء ديناميكية، وما الذي يشكّل فرقًا أمنيًا ذا دلالة بين (ب) و(ج).

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

غيّر متعلّم في طلب `PATCH /api/profile` ثلاثة عناصر دفعةً واحدة (`display_name`, ترويسة `Accept`, ومعامل `?debug=1`) فحصل على رمز `500`.
- **تلميح محدود:** تذكّر قاعدة `Single-Variable Testing`.
- **المطلوب:** اشرح لماذا لا يثبت هذا التغيير وجود خلل محدد، واكتب تسلسل الخطوات الصحيح لعزل السبب الحقيقي.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

قدّم مثالين لحالتين يتطابق فيهما رمز الحالة وجسم `JSON` تقريبًا، لكن المقارنة الدقيقة لترويسات `HTTP` أو للحالة الدائمة (`State`) تكشف وجود فجوة أمنية حقيقية.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

في بيئة مختبر لنظام حجز، يُرجع طلب إلغاء حجز لمستخدم غير مالك رمز `403` برسالة `{"ok":false}`؛ لكن عند إرسال الطلب مع تغيير وحيد في ترويسة `X-Http-Method-Override` (أو تبديل `DELETE` إلى `POST` بنفس المسار)، ظل الرد `400 Bad Request`. صمّم خطة `Diffing` من 5 خطوات تشمل `Baseline`، التطبيع، التحقق من الحالة الدائمة، وقرار ما إذا كان هناك خلل فعلي أم إنذار كاذب.
