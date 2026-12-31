---
id: CAP-03
title: Capstone 03 - Focused Authorized Live Program (1 Program, 2 Features, 30+ Hours)
level: 6
module: MOD-08
prereqs: [LSN-065, LSN-067, LSN-071, LSN-073, LSN-075, LSN-078]
concepts: [cap-03, live-program, vdp, deep-focus, triage-accepted, graduation]
labs: [LAB-020]
assessment: ASM-008
sources: [SRC-0057, SRC-0058, SRC-0059, SRC-0060]
status: complete
verified: 2026-12-31
---

# مشروع التخرج `CAP-03`: برنامج واحد، ميزتان عميقتان، `30+ ساعة`، وقبول خلل واحد حي

## القاعدة الذهبية لـ `CAP-03` (ضد التشتت)
لا تختبر 10 برامج ولا ترسم 8 تدفقات سطحية! الصيادون الذين يكسبون يفعلون العكس: **برنامج واحد مناسب (`VDP` أو `Bug Bounty` مصرح به)، ميزتان عميقتان (أو تدفقان مترابطان)، و`30+ ساعة` عمل مركّز وموثق** حتى أول قبول حقيقي.

## شرط التخرج الحاسم (بلا بوابة هروب!)
- **مطلوب:** **تقرير واحد حقيقي مقبول على الأقل (`Triaged` / `Resolved` / `Accepted`)** في برنامج حي مصرح به (`VDP` غير المدفوع مقبول تمامًا!).
- **`Negative Testing` = محطة في الطريق لا شهادة تخرج:** إذا أنهيت 30 ساعة دون قبول، فهذا ليس رسوبًا أخلاقيًا ولا يعني اختلاق ثغرات وهمية — بل تسجّل `Negative Testing` وتعيد التوجيه لميزتَين أعمق أو برنامج `VDP` أحدث (انظر [market-math-ai-and-private-programs.md](../../06_recon-and-bb/market-math-ai-and-private-programs.md)) وتبقى في مرحلة `CAP-03` حتى يقبل `Triager` حقيقي أول خلل لك.

## حزمة التسليم الإلزامية (`CAP-03 Evidence Pack`)
1. **ورقة اختيار البرنامج:** تعبئة [program-selection-matrix.md](../../06_recon-and-bb/program-selection-matrix.md) (`>= 14/18` و`Tech Fit >= 2` + `Safe Harbor` + ملاءمته لشريحة تخصصك المختارة من [specializations-and-edge-cases.md](../../07_reference/specializations-and-edge-cases.md)).
2. **ورقة `Scope` و`ROE` و`OPSEC`:** الأصول المسموحة/المستبعدة بتاريخ اليوم، الترويسة التعريفية، وحسابات الاختبار (`User A`, `User B`, `Member/Admin` إن أتاح البرنامج).
3. **خريطة عميقة لميزتَين فقط (`2 Deep Features`):** كل مسار، طريقة `HTTP`, دور مسموح/ممنوع، `API v1/v2`، ملف `JS` مرتبط، وسلوك الكاش/السباق/الـ `Webhooks`.
4. **سجل الساعات (`30+ ساعة` فعلية)** داخل [budget-tracker.md](../../08_templates/budget-tracker.md) مع تقسيم الوقت بين الاستطلاع/الفحص/التقارير.
5. **أول تقرير حي مقبول (`Triaged`/`Resolved`/`Accepted`)** بصيغة [report.md](../../08_templates/report.md) منقّحًا 100% (لا تنشر أي تفاصيل خاصة قبل إذن البرنامج!).
6. **ملف الأعمال النهائي (`Portfolio`):** **6 تقارير** منقحة (منها **≥ 4** من مختبرات/برامج حيّة مثبتة بدليل `HTTP` خام، و**≥ 1** حي مقبول) + 3 مدخلات في [methodology-loop.md](../../08_templates/methodology-loop.md) + 4 مراجعات أقران موثّقة لمختبرات محلية فقط.

## التقييم والحلول المرجعية
- انتقل إلى [ASM-008](../../03_assessments/practical/ASM-008_cap-03-graduation.md) لتقييم حزمتك عبر [RUBRIC-PRACTICAL-01.md](../../03_assessments/rubrics/RUBRIC-PRACTICAL-01.md).
- دليل التحقق المعزول: [SOL-ASM-008.md](../../04_solutions/SOL-ASM-008.md).
