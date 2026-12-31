---
id: DOC-001
title: Start Here - Web Application Security and Bug Bounty Course
level: 0
module: CORE
prereqs: []
concepts: [course-navigation, safety, learning-methodology]
labs: []
assessment: ASM-000
sources: [SRC-0001, SRC-0035, SRC-0036]
status: complete
verified: 2026-12-30
---

# ابدأ من هنا: دليل المتعلّم في كورس أمن تطبيقات الويب و Bug Bounty

مرحبًا بك في كورس **`websec-bb-course`** المبني وفق المواصفة **`SYS-SPEC-WEBSEC-BB-1.0`**. هذا الكورس مصمم للدراسة الذاتية الكاملة دون الحاجة إلى مدرس أو مساعد بعد التسليم، وينقلك من خلفية بسيطة في `HTML` وأساسيات `Python` و`C` إلى قدرة عملية مستقلة على فحص تطبيقات الويب وواجهات `API` ضمن برامج `Bug Bounty` المصرح بها فقط، مع فهم صريح للاقتصاد الواقعي، والمخاطر، وضوابط السلامة.

## تنبيه السلامة والتصريح قبل أي خطوة

- **الاستخدام المصرح به فقط:** يُمنع منعًا باتًا فحص أو اختبار أي موقع أو خادم أو واجهة `API` أو حساب لا تملكه أو لا يملك تصريحًا مكتوبًا وصريحًا يسمح بالاختبار (`Scope` و`ROE`).
- **نطاق التدريب:** كل التطبيقات والتمارين في هذا الكورس مخصصة لبيئتك المحلية المعزولة (`Docker` على `localhost`)، أو منصات التدريب المرخصة مثل `PortSwigger Web Security Academy` و`TryHackMe`، أو برامج `VDP` و`Bug Bounty` العامة التي تقبل التقارير بحسن نية.
- **الإثبات غير المُدمّر:** هدف إثبات الثغرة (`PoC`) هو إظهار وجود الخلل وأثره بالحد الأدنى الآمن، والتوقف فورًا عند ظهور بيانات شخصية حساسة (`PII`) أو أي خطر على توفر الخدمة (`Availability`).

## لمن صُمم هذا الكورس وماذا لا يفترض؟

لا يفترض هذا الكورس أنك تتقن الشبكات أو `Linux` أو `JavaScript` أو بروتوكول `HTTP` أو أدوات الاختبار مثل `Burp Suite` أو `Caido`. كل مفهوم جوهري يُبنى من الصفر في المستوى `L0` ويُعرّف في [GLOSSARY.md](GLOSSARY.md) عند أول ظهور.

## كيف تستخدم الكورس بفعالية؟

```mermaid
flowchart TD
    A["ابدأ بالتقييم التشخيصي ASM-000 (DIAG-01)"] --> B{"هل أتقنت بعض أساسيات L0؟"}
    B -->|لا| C["ادرس المستوى L0 بالترتيب LSN-001 إلى LSN-012"]
    B -->|نعم جزئيًا| D["راجع الدروس التي أخطأت فيها فقط وتجاوز المتقَن"]
    C --> E["نفّذ المختبر المحلي أو البعيد والتمارين المتدرجة"]
    D --> E
    E --> F["اجتز بوابة المستوى عبر التقييم العملي و Rubric 14/18"]
    F --> G["انتقل إلى L1 ثم L2 ثم L3 ثم L4 ثم L5"]
    G --> H["نفّذ المشاريع التخرجية CAP-01 و CAP-02 و CAP-03"]
    H --> I["تحقق من معيار التخرج في GRADUATION_STANDARD.md"]
```

## خطواتك الأولى الآن (أول 30 دقيقة)

1. اقرأ [COURSE_MAP.md](COURSE_MAP.md) لتكوين صورة ذهنية عن المستويات `L0` إلى `L6`.
2. اقرأ [GRADUATION_STANDARD.md](GRADUATION_STANDARD.md) لتفهم أن التخرج يعتمد على الأداء العملي الموثق لا على مجرد إنهاء القراءة.
3. احتفظ بملف [GLOSSARY.md](GLOSSARY.md) مفتوحًا للرجوع إلى أي مصطلح إنجليزي أثناء القراءة.
4. انسخ قالب متابعة التقدم من [progress-log.md](08_templates/progress-log.md) إلى مساحة ملاحظاتك الخاصة، وأنشئ ورقة تتبع زمني ومالي من [budget-tracker.md](08_templates/budget-tracker.md).
5. ابدأ بالاطلاع على [DIAG-01.md](03_assessments/diagnostic/DIAG-01.md) لتحديد نقطة انطلاقك الدقيقة في `L0`.
6. عند الوصول لكل مختبر محلي، راجع [registry.md](02_labs/registry.md) وتأكد من حالة تشغيل `Docker Desktop` على جهازك وفق [gap-register.md](09_qa/gap-register.md).

## خريطة الملفات الأساسية

| المسار | الدور | متى تفتحه؟ |
|---|---|---|
| [COURSE_MAP.md](COURSE_MAP.md) | خريطة المستويات والوحدات والترتيب الزمني المنطقي | في البداية وعند الانتقال بين المستويات |
| [GRADUATION_STANDARD.md](GRADUATION_STANDARD.md) | شروط التخرج ومعيار الـ `Rubric` والـ `Portfolio` | قبل بدء التقييمات وبوابة التخرج |
| [GLOSSARY.md](GLOSSARY.md) | قاموس عربي للمصطلحات التقنية الإنجليزية | أثناء قراءة أي درس أو مرجع |
| [02_labs/registry.md](02_labs/registry.md) | سجل جميع المختبرات المحلية والبعيدة | عند تطبيق أي درس عملي |
| [06_recon-and-bb/](06_recon-and-bb/program-selection-matrix.md) | أدلة العمل الواقعي واختيار البرامج والاقتصاد و`OPSEC` | أثناء `L4` و`L5` وقبل `CAP-03` |
| [07_reference/sources-index.md](07_reference/sources-index.md) | فهرس المصادر الرسمية المحققة والبدائل الداخلية | للتحقق والتعمق الإضافي |
| [08_templates/](08_templates/progress-log.md) | القوالب التشغيلية الستة مع أمثلة تعبئة | بشكل يومي أثناء التعلم والفحص |
| [09_qa/qa-log.md](09_qa/qa-log.md) | سجل الأدلة والفحوص الآلية | لمراجعة ما تم التحقق منه فعليًا |
| [07_reference/specializations-and-edge-cases.md](07_reference/specializations-and-edge-cases.md) | التخصصات الـ `12` وحالات الحافة | بعد `L2`/`L3` لاختيار شريحة واحدة عميقة قبل `CAP-03` |
| [06_modern-stack-2026/README.md](06_modern-stack-2026/README.md) | وحدة `Stack 2026` (`RSC`, `Federation`, `SCIM`, `Passkeys`, `AI/RAG/MCP`) | أثناء `L3` وقبل اختبار الأهداف الحديثة في `L4` |
| [02_labs/builder-labs/README.md](02_labs/builder-labs/README.md) | مختبرات عقلية الباني (`4` مشاريع `Build → Attack → Fix`) | أثناء `L1`/`L2` لترسيخ كيف تُبنى الثغرة وتُكسر |
| [07_reference/cheatsheets/hunting-toolkit-playbook.md](07_reference/cheatsheets/hunting-toolkit-playbook.md) | دليل أدوات الصيد (`Autorize`, `Turbo Intruder`, `Param Miner`, `Collaborator`, `subfinder → httpx → nuclei`) | منذ بداية `L1` طوال مسار المختبرات والصيد |
| [07_reference/disclosed-reports-library.md](07_reference/disclosed-reports-library.md) | مكتبة `54` تقريرًا حقيقيًا مفصحًا عنه | أثناء `L1`–`L5` لبناء مكتبة أنماط وتجنّب `N/A` |
| [06_recon-and-bb/communities-and-peer-review.md](06_recon-and-bb/communities-and-peer-review.md) | المجتمعات الموثوقة والتغذية الراجعة البشرية (`4` مراجعات قبل التخرج) | أثناء `L5` و`CAP-03` (لمختبرات محلية فقط!) |
| [06_recon-and-bb/quiet-automation-and-delta-recon.md](06_recon-and-bb/quiet-automation-and-delta-recon.md) | الأتمتة الهادئة و`Delta Recon` و`JS Diffing` | أثناء `L4` للسبق الزمني بمعدل `RPS=1` |
| [06_recon-and-bb/market-math-ai-and-private-programs.md](06_recon-and-bb/market-math-ai-and-private-programs.md) | حسابات السوق والتنافس و`AI` والدعوات الخاصة | أثناء `L5` وقبل الدخول في `CAP-03` |

## قاعدة ذهبية أثناء حل التمارين

لا تفتح مجلد `04_solutions/` قبل إنهاء محاولتك وتوثيق أسباب فرضيتك ونتيجة التحقق. الهدف ليس الحصول على علم أو رمز (`Flag`)، بل امتلاك القدرة على تفسير **السبب الجذري** (`Root Cause`)، و**شروط الحدوث** (`Preconditions`)، و**الأثر الواقعي** (`Impact`)، و**طريقة الإصلاح** (`Remediation`).

## توقعات صريحة حول المسار المهني والدخل

هذا الكورس لا يعد بدخل سريع أو مضمون. الأشهر الأولى في `Bug Bounty` غالبًا تكون بدخل صفر، ومعظم التقارير الأولى تُصنَّف كمكررة (`Duplicate`) أو معلوماتية (`Informative`). المسار العملي الموصى به في [economics-and-bridge-path.md](06_recon-and-bb/economics-and-bridge-path.md) هو: **بناء `Portfolio` موثق ← برامج `VDP` لبناء السمعة ← برامج مدفوعة ← أعمال `Pentest` أو استشارات مستقلة**.
