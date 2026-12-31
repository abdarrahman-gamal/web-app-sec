---
id: MOD-07
title: Level 5 - Bug Bounty Operations and Professional Practice
level: 5
module: MOD-07
prereqs: [MOD-06]
concepts: [platforms, scope, roe, vdp, program-selection, duplicates, triage, severity, reporting, economics, opsec, methodology-loop]
labs: [LAB-020]
assessment: ASM-006
sources: [SRC-0026, SRC-0054, SRC-0055, SRC-0056, SRC-0057, SRC-0058, SRC-0059, SRC-0060]
status: complete
verified: 2026-12-30
---

# المستوى الخامس (`L5`): عمليات `Bug Bounty` والعمل المهني (`MOD-07`)

يُحوّل هذا المستوى مهارتك التقنية من مختبرات التدريب إلى **ممارسة مهنية مستدامة ومسؤولة**: اختيار البرامج بدقة، قراءة `Scope` و`ROE`، إدارة التكرار والتواصل مع `Triage`، تقدير الخطورة بموضوعية، كتابة تقارير قابلة للقبول، حماية خصوصيتك (`OPSEC`)، وبناء حلقة تحسين مستمرة مع توقعات مالية واقعية.

## دروس الوحدة (`LSN-064`–`LSN-075`)

| المعرّف | الدرس | الملف التشغيلي المرتبط | الحالة |
|---|---|---|---|
| `LSN-064` | [المنصات ونماذج البرامج](L5-01_platforms-and-models/lesson.md) | `06_recon-and-bb/` | مكتمل |
| `LSN-065` | [قراءة `Scope` و`ROE`](L5-02_scope-and-roe/lesson.md) | `scope-roe-and-safety.md` | مكتمل |
| `LSN-066` | [برامج `VDP` ومسار الجسر](L5-03_vdp-and-bridge-path/lesson.md) | `economics-and-bridge-path.md` | مكتمل |
| `LSN-067` | [مصفوفة اختيار البرامج](L5-04_program-selection-matrix/lesson.md) | `program-selection-matrix.md` | مكتمل |
| `LSN-068` | [إدارة التكرار والمكررات](L5-05_duplicate-management/lesson.md) | `triage-duplicate-reporting.md` | مكتمل |
| `LSN-069` | [عملية `Triage` والتواصل المهني](L5-06_triage-and-communication/lesson.md) | `triage-duplicate-reporting.md` | مكتمل |
| `LSN-070` | [الأثر والخطورة (`CVSS v4.0` و`VRT`)](L5-07_impact-and-severity/lesson.md) | `triage-duplicate-reporting.md` | مكتمل |
| `LSN-071` | [كتابة تقارير قابلة للقبول](L5-08_acceptable-reporting/lesson.md) | `report.md` | مكتمل |
| `LSN-072` | [اقتصاديات `Bug Bounty` الواقعية](L5-09_realistic-economics/lesson.md) | `economics-and-bridge-path.md` | مكتمل |
| `LSN-073` | [`OPSEC` وحماية البيانات](L5-10_opsec-and-data-protection/lesson.md) | `opsec-and-methodology-loop.md` | مكتمل |
| `LSN-074` | [دليل أول مكافأة](L5-11_first-bounty-guide/lesson.md) | `budget-tracker.md` | مكتمل |
| `LSN-075` | [حلقة تحسين المنهجية](L5-12_methodology-loop/lesson.md) | `methodology-loop.md` | مكتمل |

## بوابة الاجتياز (`G-L5`) والمراجع التشغيلية المضافة

- **الاجتياز:** إكمال الدروس الاثني عشر واجتياز [بوابة `G-L5` (`ASM-006`)](../../03_assessments/gates/G-L5_ASM-006.md) بدرجة `>= 14/18` دون أي بُعد `< 2`.
- **إلزامي قبل دخول `CAP-03`:**
  1. [حسابات السوق والتنافس و«الأدوات الآلية / الـ `AI`» وخارطة الدعوات الخاصة](../../06_recon-and-bb/market-math-ai-and-private-programs.md).
  2. [حلقة التغذية الراجعة البشرية: مجتمعات `Bug Bounty` الموثوقة](../../06_recon-and-bb/communities-and-peer-review.md) (ابدأ طلب مراجعة أقران لتقارير مختبراتك المحلية).
  3. [مكتبة أنماط التقارير المفصح عنها (`54` تقريرًا حقيقيًا)](../../07_reference/disclosed-reports-library.md).
