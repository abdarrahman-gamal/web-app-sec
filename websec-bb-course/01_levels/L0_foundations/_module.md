---
id: MOD-00
title: Level 0 - Foundations for Web Security and Bug Bounty
level: 0
module: MOD-00
prereqs: []
concepts: [http, web-architecture, dom, cookies, linux, networking, javascript, backend, workspace, proxy, encoding, source-code-review]
labs: [LAB-001, LAB-002, LAB-003]
assessment: ASM-001
sources: [SRC-0001, SRC-0002, SRC-0003, SRC-0005, SRC-0006, SRC-0018, SRC-0025, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# المستوى صفر (`L0`): الأساسيات اللازمة لأمن تطبيقات الويب (`MOD-00`)

لا يمكنك اكتشاف ثغرة موثوقة إذا كنت لا تفهم كيف يعمل النظام في حالته الطبيعية. يبني هذا المستوى الأساس المعماري الكامل لمتعلّم يمتلك خلفية أولية في `HTML` وأساسيات `Python` و`C` فقط، دون افتراض معرفة مسبقة ببروتوكول `HTTP` أو `Linux` أو `JavaScript` أو الشبكات أو أدوات الاعتراض.

## دروس الوحدة (`LSN-001`–`LSN-012`)

| المعرّف | الدرس | المختبر | الحالة الحالية |
|---|---|---|---|
| `LSN-001` | [`HTTP/HTTPS` ودلالات الطلب والاستجابة](L0-01_http-https/lesson.md) | `LAB-001` | مكتمل |
| `LSN-002` | [بنية تطبيقات الويب](L0-02_web-architecture/lesson.md) | `LAB-001` | مكتمل |
| `LSN-003` | [المتصفح و`DOM` و`SOP`](L0-03_browser-and-dom/lesson.md) | `LAB-002` | مكتمل |
| `LSN-004` | [`Cookies` و`Sessions`](L0-04_cookies-and-sessions/lesson.md) | `LAB-002` | مكتمل |
| `LSN-005` | [طرفية `Linux` بالحد الأدنى](L0-05_linux-cli-minimum/lesson.md) | `LAB-001` | مكتمل |
| `LSN-006` | [الشبكات بالحد الأدنى](L0-06_networking-minimum/lesson.md) | `LAB-001` | مكتمل |
| `LSN-007` | [`JavaScript` للاختبار](L0-07_javascript-for-testing/lesson.md) | `LAB-002` | مكتمل |
| `LSN-008` | [نماذج `Backend` وقواعد البيانات](L0-08_backend-and-databases/lesson.md) | `LAB-003` | مكتمل |
| `LSN-009` | [إعداد بيئة العمل المعزولة](L0-09_workspace-setup/lesson.md) | `LAB-001` | مكتمل |
| `LSN-010` | [`Burp Suite` و`Caido`](L0-10_burp-and-caido/lesson.md) | `LAB-003` | مكتمل |
| `LSN-011` | [الترميز والتوقيع والعشوائية](L0-11_encoding-signing-randomness/lesson.md) | `LAB-002` | مكتمل |
| `LSN-012` | [قراءة الكود المصدري للأمن](L0-12_reading-source-code/lesson.md) | `LAB-003` | مكتمل |

## بوابة الاجتياز (`G-L0`)

تُجتاز الوحدة بعد إكمال الدروس الاثني عشر واجتياز [بوابة `G-L0` (`ASM-001`)](../../03_assessments/gates/G-L0_ASM-001.md) بدرجة `>= 14/18` دون أي بُعد `< 2` وفق [RUBRIC-PRACTICAL-01.md](../../03_assessments/rubrics/RUBRIC-PRACTICAL-01.md).
