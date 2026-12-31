---
id: ASM-006
title: Level 5 Practical Gate Assessment (G-L5 - Bug Bounty Operations)
level: 5
module: MOD-07
prereqs: [LSN-064, LSN-065, LSN-066, LSN-067, LSN-068, LSN-069, LSN-070, LSN-071, LSN-072, LSN-073, LSN-074, LSN-075]
concepts: [gate-assessment, bb-operations, scope, triage, reporting, opsec, economics, rubric-0-18]
labs: [LAB-020]
assessment: ASM-006
sources: [SRC-0054, SRC-0055, SRC-0056, SRC-0057, SRC-0058, SRC-0059, SRC-0060]
status: complete
verified: 2026-12-30
---

# بوابة المستوى الخامس (`G-L5` — `ASM-006`: عمليات `Bug Bounty`)

تُقيس هذه البوابة جاهزيتك التشغيلية والمهنية لإدارة دورة عمل كاملة على **سيناريو برنامج جديد (`LedgerSuite VDP`)** قبل انتقالك لمشاريع التخرج `L6`.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-006.md](../../04_solutions/SOL-ASM-006.md).

## السيناريو الجديد (`LedgerSuite VDP`)

أمامك موقف متكامل يحتاج قرارات تشغيلية دقيقة:
1. **السياسة:** `In-Scope: *.ledgersuite.invalid` مع استثناء `support.ledgersuite.invalid` و`status.ledgersuite.invalid`. يطلب البرنامج ترويسة `X-BB-Handle` ويمنع الماسحات عالية السرعة والإفصاح العام دون موافقة مكتوبة. لا توجد مكافأة مالية (`VDP` عبر منصة منظمة مع `Safe Harbor`).
2. **الاكتشافات المبدئية (داخل بيئة حسابي اختبار `A` و`B`):**
   - مساران (`GET /api/v2/invoices/:id/pdf` و`GET /api/v2/invoices/:id/csv`) يشتركان في نفس دالة التحقق المعطلة `checkInvoiceAccess()` ما يتيح لحساب `B` قراءة فاتورة حساب `A`.
   - خلل مستقل آخر: `Self-XSS` يظهر فقط عند لصق نص في إعداد محلي غير مشارك مع أحد.
   - ترويسة `X-Powered-By` ظاهرة في صفحة المساعدة العامة.
3. **إدارة البيانات والتواصل:** أُغلق تقرير سابق لك على ميزة دخول في برنامج آخر بحالة `Duplicate`، وأظهر مجلد `Downloads` لديك ملف تصدير `Proxy` قديمًا ولقطات شاشة غير منقّحة. كما يخطّط زميلك لشراء أدوات بقيمة `500$` وترك عمله فور إنهاء `L5`.

## المهام المطلوبة

1. **قرار السياسة و`OPSEC` (`LSN-065`, `LSN-073`):**
   حدّد قواعد `Scope` والتصرف الآمن، وخطة التنظيف الفورية لمجلد `Downloads` والملفات الحساسة.
2. **قرار الدمج والتقدير الموضوعي (`LSN-068`, `LSN-070`):**
   كم تقريرًا تُرسل وماذا تستبعد؟ قيّم خطورة خلل الفواتير مقابل `Self-XSS` وترويسة `X-Powered-By` باستخدام المفاهيم العليا فقط (`CIA` وأولوية `VRT` التقريبية).
3. **صياغة مسودة تقرير مهني (`LSN-071`):**
   اكتب ملخصًا احترافيًا من 3 أسطر + عنوانًا دقيقًا + إصلاحًا معماريًا وخطوة `Retest` لخلل الفواتير.
4. **نصيحة اقتصادية + حلقة منهجية (`LSN-072`, `LSN-075`):**
   صحّح خطة زميلك الاقتصادية بـ 3 نقاط واقعية، وحوّل إغلاق `Duplicate` السابق إلى مدخل كامل في `methodology-loop.md`.

**قرار الانتقال إلى `L6`:** لا تنتقل حتى تحقق `>= 14/18` في [progress-log.md](../../08_templates/progress-log.md)، وتقرأ [حسابات السوق والـ AI والدعوات الخاصة](../../06_recon-and-bb/market-math-ai-and-private-programs.md)، وتجهّز خطة **مراجعات الأقران الأسبوعية (`4` مراجعات قبل التخرج)** عبر [المجتمعات الموثوقة](../../06_recon-and-bb/communities-and-peer-review.md).
