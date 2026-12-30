---
id: EX-063
title: Tiered Exercises for LSN-063 (Code-Assisted Testing)
level: 4
module: MOD-06
prereqs: [LSN-063]
concepts: [code-assisted-testing, source-to-sink, false-positive-elimination]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0025, SRC-0026]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-063` (الاختبار بمساعدة الكود)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L4-08.md](../../../04_solutions/SOL-L4-08.md).

## المستوى 1 — تمرين موجّه (`Guided`)

افحص المقتطفات المفاهيمية التالية وحدد أيّها (`خلل مرجّح` / `سليم` / `يحتاج تحقق قابلية وصول`):
1. `router.get("/reports/:id", requireAuth, (req, res) => db.getReport(req.params.id))` (حيث `getReport` لا يستقبل `req.session.userId`).
2. `router.get("/notes/:id", requireAuth, (req, res) => db.getNoteForUser(req.params.id, req.session.userId))`.
3. دالة داخلية `formatLegacyXml(input)` بلا أي `Route` يستدعيها في المشروع حاليًا.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

وجد متعلّم أن ملف `settings.dev.json` يعطّل فحص `CSRF` ويفعّل وضع `debug: true`، فسارع بكتابة تقرير ثغرة حرجة دون قراءة `settings.prod.json` أو ملف `Dockerfile`.
- **تلميح محدود:** فرّق بين تهيئة التطوير وتهيئة الإنتاج (`Environment Parity`).
- **المطلوب:** اشرح الخطأ المنهجي واذكر ملفين آخرين يجب فحصهما قبل الحكم.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

كيف تفيدك قراءة ملفات الاختبارات الآلية (`Unit/Integration Tests`) في مشروع مفتوح المصدر في اكتشاف فجوات التفويض (`AuthZ`) المخفية؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك بنية وحدة تصدير فواتير مفتوحة المصدر مكونة من: (أ) `authMiddleware` يتحقق من صلاحية الجلسة فقط، (ب) `exportController` يقرأ `accountId` من `req.body` ويتحقق من مطابقته لملكية المستخدم فقط عند `format === "pdf"`، (ج) `storageHelper` يبني مسار الملف باستخدام `path.basename`، و(د) اختبار آلي واحد يختبر نجاح `PDF` للمالك نفسه فقط. استخرج الخلل الحقيقي، استبعد الإنذار الكاذب، واكتب إصلاحًا معماريًا واختبار `Regression` يمنع عودة الخلل.
