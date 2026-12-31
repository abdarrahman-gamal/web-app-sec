---
title: المسار الواقعي (90 يومًا) — لوحة التحكم والمركز الموحد
hide:
  - toc
---

# :material-compass-outline: المسار الواقعي: طبّق ← افشل ← اقرأ (دورة التأسيس الأولى: `90` يومًا)

> **توضيح صريح للتوقّعات:** عبارة **`90 يومًا`** هي **دورة التأسيس الأولى للوصول إلى الصيد الأعمى، وطلاقة الأدوات، وأول تقرير `VDP` مقبول — وليست وعدًا بدخل مالي خلال 90 يومًا.** راجع [اقتصاديات Bug Bounty](<../websec-bb-course/06_recon-and-bb/economics-and-bridge-path.md>) و[حسابات السوق والمنافسة](../websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.md).
>
> **القاعدة الحاكمة:** الكورس يملك إجابة على كل سؤال. مهمتك أن ترى **السؤال والهدف أولًا**، وتفشل فيه بصدق، وبعدها فقط تفتح الإجابة.

<div id="ux-resume-slot"></div>

<div class="ux-lost-banner is-realistic">
  <span class="ux-lost-text"><strong>هل أنت تائه؟ ابدأ بالمهام</strong> — خارطة الـ 90 يومًا المنفصلة للواقعي تقودك بلا حرق عناوين وبخطوة واحدة مفعّلة في كل مرة.</span>
  <button type="button" class="md-button md-button--primary" data-open-checklist="true">ابدأ مهام الواقعي ←</button>
</div>

<div class="grid cards" markdown>

-   :material-eye-off-outline:{ .lg .middle } **مركز الحالة: المصفوفة العمياء (`R2`)**

    ---

    `78` صفًا بحالة حيّة، عدّاد `x/3`، روابط دائمة `#b-...`، زر **`سجّل`** يفتح درج `R4`، واقتراح **`التالي`** آليًا.

    [:octicons-arrow-left-24: افتح المصفوفة العمياء](blind-matrix.md)

-   :material-shield-check-outline:{ .lg .middle } **بوابة الهدف الحي والقواعد الست**

    ---

    تقدّم جزئي مرئي (`x/6`) مع «لماذا هذا الشرط؟» وبطاقة «ما تغيّر الآن» عند الاجتياز.

    [:octicons-arrow-left-24: افتح البوابة والقواعد](live-gate-and-rules.md)

-   :material-notebook-edit-outline:{ .lg .middle } **سجل الفشل والفرضيات (`R4`)**

    ---

    يعرض كل محاولاتك المحفوظة حيًا، أو افتح الدرج المنزلق من أي صفحة دون مغادرة عملك.

    [:octicons-arrow-left-24: افتح سجل المحاولات](failure-log.md)

</div>

---

## :material-timer-outline: جلسة التركيز اليومية العابرة للصفحات (`45` + `10` + `5` دقيقة)

المؤقت الآن **ينجو من كل انتقال**: يظهر كشريط مصغّر ثابت أعلى الصفحة أثناء تصفحك المصفوفة أو الدرس، وبنهاية كل مرحلة ينفّذ إجراءها تلقائيًا:
- نهاية **`45د`** ← يفتح درج **`failure-log` (`R4`)** مُعبّأ مسبقًا بسطحك الحالي.
- نهاية **`10د`** ← يعرض لك رابط **الدرس الذي اصطدمت به**.
- نهاية **`5د`** ← يفتح بطاقة **إعادة الاشتقاق من الذاكرة** في اليوم التالي.

<div class="rt-card" id="rt-timer-app">
  <div class="rt-phase-tabs">
    <button type="button" class="rt-phase-btn is-active" data-phase="0">45د — على الهدف (بلا فيديو)</button>
    <button type="button" class="rt-phase-btn" data-phase="1">10د — failure-log</button>
    <button type="button" class="rt-phase-btn" data-phase="2">5د — الدرس على الاصطدام فقط</button>
  </div>
  <div class="rt-timer-display" id="rt-timer-display">45:00</div>
  <div class="rt-timer-label" id="rt-timer-label">المرحلة 1: اختبر الهدف وسجّل فرضياتك — لا تفتح أي درس أو فيديو الآن.</div>
  <div class="rt-timer-actions">
    <button type="button" class="md-button md-button--primary" id="rt-timer-start">بدء / استئناف</button>
    <button type="button" class="md-button" id="rt-timer-pause">إيقاف مؤقت</button>
    <button type="button" class="md-button" id="rt-timer-reset">إعادة ضبط</button>
    <button type="button" class="md-button" id="rt-timer-next">المرحلة التالية</button>
    <button type="button" class="md-button" data-open-r4="true">افتح درج السجل الآن (R4)</button>
  </div>
</div>

---

## :material-chart-bar: المقياس الأسبوعي (مشتق تلقائيًا من سجل الفشل)

لا حاجة لإدخال مزدوج بعد الآن: كل محاولة تحفظها في درج **`R4`** تحدّث هذه الأرقام الخمسة تلقائيًا. يمكنك فتح **«تصحيح يدوي»** فقط إن أردت تعديلًا استثنائيًا.

<div class="rt-card" id="rt-scorecard-app">
  <div class="rt-score-grid">
    <div class="rt-score-item">
      <div class="rt-score-title">فرضيات مكتوبة</div>
      <div class="rt-score-val" id="rt-m-hypotheses">0</div>
      <div class="rt-score-src" id="rt-s-hypotheses">مشتق: 0</div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">محاولات حية (`VDP`)</div>
      <div class="rt-score-val" id="rt-m-liveAttempts">0</div>
      <div class="rt-score-src" id="rt-s-liveAttempts">مشتق: 0</div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">تقارير نظيفة (بلا N/A)</div>
      <div class="rt-score-val" id="rt-m-cleanReports">0</div>
      <div class="rt-score-src" id="rt-s-cleanReports">مشتق: 0</div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">إعادة اشتقاق من الذاكرة</div>
      <div class="rt-score-val" id="rt-m-retrievals">0</div>
      <div class="rt-score-src" id="rt-s-retrievals">مشتق: 0</div>
    </div>
    <div class="rt-score-item rt-score-watch">
      <div class="rt-score-title">دروس فتحتها عند الاصطدام</div>
      <div class="rt-score-val" id="rt-m-lessonsRead">0</div>
      <div class="rt-score-src" id="rt-s-lessonsRead">مشتق: 0</div>
    </div>
  </div>
  <div class="rt-score-alert" id="rt-score-alert" hidden></div>

  <details class="rt-manual-adjust">
    <summary>تصحيح يدوي استثنائي (للحالات الخاصة فقط)</summary>
    <div class="rt-adjust-grid">
      <div class="rt-adjust-row"><span>فرضيات مكتوبة</span><div><button type="button" data-metric="hypotheses" data-delta="-1">−</button><span id="rt-adj-hypotheses">0</span><button type="button" data-metric="hypotheses" data-delta="1">+</button></div></div>
      <div class="rt-adjust-row"><span>محاولات حية (VDP)</span><div><button type="button" data-metric="liveAttempts" data-delta="-1">−</button><span id="rt-adj-liveAttempts">0</span><button type="button" data-metric="liveAttempts" data-delta="1">+</button></div></div>
      <div class="rt-adjust-row"><span>تقارير نظيفة</span><div><button type="button" data-metric="cleanReports" data-delta="-1">−</button><span id="rt-adj-cleanReports">0</span><button type="button" data-metric="cleanReports" data-delta="1">+</button></div></div>
      <div class="rt-adjust-row"><span>إعادة اشتقاق</span><div><button type="button" data-metric="retrievals" data-delta="-1">−</button><span id="rt-adj-retrievals">0</span><button type="button" data-metric="retrievals" data-delta="1">+</button></div></div>
      <div class="rt-adjust-row"><span>دروس عند الاصطدام</span><div><button type="button" data-metric="lessonsRead" data-delta="-1">−</button><span id="rt-adj-lessonsRead">0</span><button type="button" data-metric="lessonsRead" data-delta="1">+</button></div></div>
    </div>
  </details>

  <div class="rt-score-footer">
    <small>تُحفظ الحالة داخل متصفحك فقط (`localStorage`). صدّر نسخة احتياطية دوريًا.</small>
    <div class="rt-footer-btns">
      <button type="button" class="md-button" data-ux-export>تصدير JSON</button>
      <label class="md-button" for="ux-import-hub">استيراد JSON</label>
      <input type="file" id="ux-import-hub" data-ux-import accept="application/json" hidden>
      <button type="button" class="md-button" id="rt-score-reset">بدء أسبوع جديد</button>
    </div>
  </div>
</div>

---

## محطات الصيد الحقيقي المدمجة داخل رحلتك (أين ومتى تفتح كل ركيزة؟) {: #rt-hunting-pillars }

<div class="grid cards" markdown>

-   **قبل/مع `L1` — الأدوات + تحدي الضوضاء**

    ---

    أدوات `Burp` (`Autorize`/`Intruder`/`Collaborator`) + تحدي **`TeamDesk-Noisy`** لفلترة `200 OK` والإنذارات الكاذبة قبل أي `VDP`.

    [:octicons-arrow-left-24: Playbook الأدوات](../websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md) · [:octicons-arrow-left-24: TeamDesk-Noisy](../websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.md)

-   **بعد `L1` / مع `L2` — عقلية الباني + التخصصات**

    ---

    ابنِ ميزة مصابة مصغّرة واكسرها (`4` مشاريع `Flask`)، ثم اختر شريحة واحدة من التخصصات الـ `12` بدل التشتت.

    [:octicons-arrow-left-24: مختبرات الباني](../websec-bb-course/02_labs/builder-labs/README.md) · [:octicons-arrow-left-24: التخصصات الـ 12](../websec-bb-course/07_reference/specializations-and-edge-cases.md)

-   **مع `L3` و`L4` — `Stack 2026` + الأتمتة الهادئة**

    ---

    `Next.js/RSC`, `Federation`, `SCIM`, `Passkeys`, `AI/RAG/MCP` + سكربتات `Delta Recon` و`JS Diffing` بمعدل هادئ (`RPS=1`).

    [:octicons-arrow-left-24: وحدة Stack 2026](../websec-bb-course/06_modern-stack-2026/README.md) · [:octicons-arrow-left-24: الأتمتة الهادئة](../websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.md)

-   **مع `L5` و`CAP-03` — التقارير + المجتمعات**

    ---

    ادرس `54` تقريرًا مفصحًا عنه بعد كل محاولة فاشلة، واطلب نقدًا بشريًا أسبوعيًا (`4` مراجعات قبل التخرج — لمختبرات محلية فقط!).

    [:octicons-arrow-left-24: مكتبة التقارير](../websec-bb-course/07_reference/disclosed-reports-library.md) · [:octicons-arrow-left-24: المجتمعات البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md)

</div>

---

## خطة `90` يومًا المعدَّلة (تتضمن بوابة الأمان، الركائز المدمجة، وتقسيم `L5`)

| الأيام | المحتوى والتسلسل العكسي | النسبة | ضابط الأمان الحاسم |
|---|---|---|---|
| **1–3** | تحضير: سحب وتشغيل المختبرات المحلية (`LAB-003/013/016/017/019`)، متصفح `Burp/Caido` المعزول + [Playbook الأدوات](../websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md)، حساب `PortSwigger`، ونسخ `failure-log.md` | إعداد | قراءة نواة الأمان في `L5`: [LSN-065 (`L5-E01`)](../websec-bb-course/01_levels/L5_bb-operations/L5-02_scope-and-roe/lesson.md) و[LSN-073 (`L5-E03`)](../websec-bb-course/01_levels/L5_bb-operations/L5-10_opsec-and-data-protection/lesson.md) |
| **4–10** | [DIAG-01](../websec-bb-course/03_assessments/diagnostic/DIAG-01.md) ← `L0` بالعكس (`self-check` أولًا؛ اقرأ فقط ما تفشل فيه) + إكمال **نواة `L5` المبكرة** (`L5-E02` اختيار برنامج + `L5-E04` قالب التقرير) | 40% درس / 60% عملي | اختيار برنامج `VDP` واضح به `Safe Harbor` دون أي اختبار هجومي بعد |
| **11–35** | `L1` بالعكس عبر **`Mystery Labs`** في [PortSwigger Web Security Academy](https://portswigger.net/web-security/) + `Juice Shop` (`LAB-003`) **صندوقًا أسود** + تحدي [TeamDesk-Noisy](../websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.md) + محاولة وتقرير في `R4` ومقارنة مع [مكتبة التقارير](../websec-bb-course/07_reference/disclosed-reports-library.md) | 70% عملي | **الهدف الحي سلبي فقط (`Feature Map`)** حتى تجتاز [بوابة الهدف الحي](live-gate-and-rules.md) (`6/6`) |
| **36–60** | `L2` **عند الاصطدام فقط** (معمّقة بـ `HTTP` خام ومختبرات محددة) + `Juice Shop`/`crAPI`/`VAmPI` بلاك-بوكس + **مشروع من [مختبرات الباني](../websec-bb-course/02_labs/builder-labs/README.md)** أو ميزة واحدة من `RelayDesk` + اختيار شريحة من [التخصصات الـ 12](../websec-bb-course/07_reference/specializations-and-edge-cases.md) | 80% عملي | راجع [مكتبة التقارير](../websec-bb-course/07_reference/disclosed-reports-library.md) و[PortSwigger Research](https://portswigger.net/research) عند كل اصطدام |
| **61–80** | `L3` بلاك-بوكس على `crAPI` و`VAmPI` و`DVGA` + مراجعة [وحدة Stack 2026](../websec-bb-course/06_modern-stack-2026/README.md) + تنفيذ `L4` و[الأتمتة الهادئة وDelta Recon](../websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.md) مباشرةً على `VDP` مصرح به | 85% عملي | استبعاد أي أتمتة صاخبة أو خارج `ROE` (`RPS=1` للمراقبة الهادئة) |
| **81–90** | إكمال **نصف `L5` الثاني** (`L5-O01..O08`) + [حسابات السوق والـ AI](../websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.md) + مراجعة تقارير مختبرات محلية مع [المجتمعات البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md) + أول تقارير نظيفة على `VDP` | 60% عملي | يُفك الحظر عن [دليل قنوات يوتيوب](../youtube-guide.md) بعد الأسبوع الثامن فقط |

[:material-eye-off-outline: انتقل إلى المصفوفة العمياء (`R2`)](blind-matrix.md){ .md-button .md-button--primary } [:material-shield-check-outline: افحص بوابة الهدف الحي](live-gate-and-rules.md){ .md-button } [:material-help-circle-outline: جولة المسار الواقعي](#){ .md-button .wt-start-tour } [:material-book-open-variant: التبديل للمسار المنهجي](../websec-bb-course/00_START_HERE.md){ .md-button }
