---
id: ASM-005
title: Level 4 Practical Gate Assessment (G-L4 - Advanced Research and Recon)
level: 4
module: MOD-06
prereqs: [LSN-056, LSN-057, LSN-058, LSN-059, LSN-060, LSN-061, LSN-062, LSN-063]
concepts: [gate-assessment, recon, js-analysis, diffing, chaining, safe-poc, rubric-0-18]
labs: [LAB-015, LAB-019]
assessment: ASM-005
sources: [SRC-0025, SRC-0026, SRC-0054, SRC-0056, SRC-0058, SRC-0059, SRC-0060, SRC-0065]
status: complete
verified: 2026-12-30
---

# بوابة المستوى الرابع (`G-L4` — `ASM-005`: البحث والاستطلاع المتقدم)

تُقيس هذه البوابة قدرتك على قيادة **دورة بحث واستطلاع كاملة على هدف جديد غير مألوف (`MeridianDocs`)** بدءًا من قراءة `Scope` وفرز الأصول، مرورًا بتحليل `JS` وتعدين المعاملات والمقارنة السلوكية، وانتهاءً ببناء سلسلة واقعية وتصميم `PoC` آمن وإصلاح جذري.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-005.md](../../04_solutions/SOL-ASM-005.md).

## السيناريو الجديد (`MeridianDocs`)

برنامج `VDP` يصرّح باختبار `*.meridiandocs.invalid`، ويستثني صراحةً `help.meridiandocs.invalid` و`cdn-vendor.meridiandocs.invalid` وأي ماسحات عالية السرعة. رصدت المعطيات التالية من مصادر سلبية وتحليل واجهة متصفحك:
1. قائمة أصول من `CT Logs`: `app.meridiandocs.invalid`، `api-legacy.meridiandocs.invalid`، `help.meridiandocs.invalid`، `billing.meridiandocs.invalid`، و`status.external-monitor.invalid`.
2. ملف `main.bundle.js` يحتوي على إشارة إلى مسار `/api/v1/workspaces/export` ومعامل اختياري `includeShared` ومفتاح ثابت ظاهريًا باسم `VITE_PUBLIC_SENTRY_DSN`.
3. عند مقارنة استجابتَي `GET /api/v1/workspaces/export?id=204`: لحساب `User B` غير المالك يرجع `200 OK` و`{"error":"not_owner","ts":"12:00"}`، ولمعرّف غير موجود `9999` يرجع `200 OK` و`{"error":"missing","ts":"12:01"}`. كما رُصد أن `exportController` يقرأ `workspaceId` من جسم طلب `POST` ولا يطبّق فحص العضوية إلا عندما يكون `format === "pdf"`.
4. وُجدت أيضًا ملاحظتان: ترويسة `X-Powered-By: Express` ونقطة عامة تعرض `workspace_uuid` عبر رابط مشاركة قصير.

## المهام المطلوبة

1. **فرز النطاق والأصول (`LSN-056`, `LSN-059`):**
   صنّف الأصول الخمسة إلى مقبول وأولوية عالية / مقبول ومنخفضة / مستبعد، مع تبرير كل قرار.
2. **تحليل `JS` وتعدين المعاملات (`LSN-057`, `LSN-058`):**
   أيُّ عنصر في `main.bundle.js` يُعَدّ إشارة بحث مهمة وأيُّه إنذار كاذب شائع؟ علّل إجابتك.
3. **المقارنة السلوكية وبناء السلسلة (`LSN-060`, `LSN-061`):**
   فرّق بين الضوضاء والفرق الأمني الدال، وابنِ سلسلة واقعية من الملاحظات المذكورة فقط (مع استبعاد ما لا يرتبط).
4. **تصميم `PoC` آمن وإصلاح معماري (`LSN-062`, `LSN-063`):**
   اكتب خطة تحقق غير مُدمّرة باستخدام حسابَي اختبار فقط، وحدد الإصلاح الجذري في `exportController` واختبار `Regression` المطلوب.
5. **سؤال نقلي — الفرز (`Triage`):**
   لماذا قد تُرفَض أو تُصنَّف ملاحظة `not_owner` مقابل `missing` كمعلوماتية في بعض البرامج، بينما يُقبَل غياب فحص العضوية حسب `format` كخلل عالي الأثر؟

**قرار الانتقال إلى `L5`:** لا تنتقل حتى تحقق `>= 14/18` في [progress-log.md](../../08_templates/progress-log.md)، وطبّق بعدها قوالب [الأتمتة الهادئة و`Delta Recon`](../../06_recon-and-bb/quiet-automation-and-delta-recon.md) (`RPS=1`) مع متابعة [وحدة `Stack 2026`](../../06_modern-stack-2026/README.md) في استطلاعك.
