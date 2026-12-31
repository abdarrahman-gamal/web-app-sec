---
id: MOD-06
title: Level 4 - Advanced Research and Authorized Reconnaissance
level: 4
module: MOD-06
prereqs: [MOD-04, MOD-05]
concepts: [asset-discovery, js-analysis, parameter-mining, content-discovery, diffing, chaining, safe-poc, code-assisted-testing]
labs: [LAB-015, LAB-019]
assessment: ASM-005
sources: [SRC-0025, SRC-0026, SRC-0049, SRC-0054, SRC-0056, SRC-0058, SRC-0059, SRC-0060, SRC-0061, SRC-0062, SRC-0064, SRC-0065]
status: complete
verified: 2026-12-30
---

# المستوى الرابع (`L4`): البحث والاستطلاع المتقدم (`MOD-06`)

ينقلك هذا المستوى من فهم الثغرات الفردية إلى **منهجية الباحث المستقل**: كيف تكتشف الأصول داخل النطاق المصرح به، وتحلل حزم `JavaScript` والـ `Parameters` والمحتوى بهدوء، وتستخدم المقارنة السلوكية (`Response Diffing`)، وتبني سلاسل منطقية (`Chaining`) دون تضخيم، وتصمّم **`PoC` آمنًا وغير مُدمّر**، وتستفيد من الكود المصدري أو العقود المتاحة في الاختبار.

## دروس الوحدة (`LSN-056`–`LSN-063`)

| المعرّف | الدرس | المختبر | الحالة |
|---|---|---|---|
| `LSN-056` | [اكتشاف الأصول المصرح به (`Asset Discovery`)](L4-01_asset-discovery/lesson.md) | `LAB-015` | مكتمل |
| `LSN-057` | [تحليل ملفات `JavaScript`](L4-02_js-analysis/lesson.md) | `LAB-015` | مكتمل |
| `LSN-058` | [تعدين المعاملات (`Parameter Mining`)](L4-03_parameter-mining/lesson.md) | `LAB-015` | مكتمل |
| `LSN-059` | [اكتشاف المحتوى والمسارات (`Content Discovery`)](L4-04_content-discovery/lesson.md) | `LAB-015` | مكتمل |
| `LSN-060` | [المقارنة السلوكية (`Response Diffing`)](L4-05_response-diffing/lesson.md) | `LAB-019` | مكتمل |
| `LSN-061` | [ربط الثغرات وتقييم الأثر المركب (`Chaining`)](L4-06_chaining/lesson.md) | `LAB-019` | مكتمل |
| `LSN-062` | [تصميم `PoC` جديد آمن وغير مُدمّر](L4-07_safe-poc/lesson.md) | `LAB-019` | مكتمل |
| `LSN-063` | [الاختبار بمساعدة الكود (`Code-Assisted Testing`)](L4-08_code-assisted-testing/lesson.md) | `LAB-019` | مكتمل |

## بوابة الاجتياز (`G-L4`) ومحطة الأتمتة الهادئة

- **الاجتياز:** إكمال الدروس الثمانية واجتياز [بوابة `G-L4` (`ASM-005`)](../../03_assessments/gates/G-L4_ASM-005.md) بدرجة `>= 14/18` دون أي بُعد `< 2`.
- **محطة عملية مدمجة:** طبّق قوالب **[الأتمتة الهادئة و`Delta Recon` و`JS Diffing`](../../06_recon-and-bb/quiet-automation-and-delta-recon.md)** (`RPS=1`) مع [Playbook أدوات الصيد](../../07_reference/cheatsheets/hunting-toolkit-playbook.md) على هدف مصرح به أو `localhost` لاكتساب السبق الزمني دون إزعاج.
