---
title: المسار الواقعي (90 يومًا) — طبّق، افشل، ثم اقرأ
hide:
  - toc
---

# :material-compass-outline: المسار الواقعي (`90 يومًا`): طبّق ← افشل ← اقرأ

> **القاعدة الحاكمة:** الكورس يملك إجابة على كل سؤال. مهمتك أن ترى **السؤال والهدف أولًا**، وتفشل فيه بصدق، وبعدها فقط تفتح الإجابة.

قراءة الدروس متسلسلةً (`اقرأ ← طبّق`) تصنع **إحساسًا كاذبًا بالإتقان** كما تُثبت أبحاث التعلم النشط (`PNAS 2014` و`Harvard 2019` المشار إليهما في الفيديو الملهم لهذا المسار). في هذا الوضع، تتحول الدروس الـ `78` إلى **مرجع يُفتح عند الاصطدام فقط**، بينما يصبح الهدف العملي هو الامتحان الحقيقي.

<div class="grid cards" markdown>

-   :material-eye-off-outline:{ .lg .middle } **مصفوفة البدء العكسي (بلا حرق عناوين)**

    ---

    جميع الدروس الـ `78` بأكواد معمّاة؛ اضغط فقط على `اصطدمت — افتح الدرس` عند التعثّر.

    [:octicons-arrow-left-24: افتح المصفوفة العمياء](blind-matrix.md)

-   :material-shield-check-outline:{ .lg .middle } **بوابة الهدف الحي والقواعد الست**

    ---

    قائمة `Scope/OPSEC` تفاعلية قبل أي برنامج حي + قاعدة `10` دقائق قبل AI + قاعدة `3` محاولات.

    [:octicons-arrow-left-24: افتح البوابة والقواعد](live-gate-and-rules.md)

-   :material-notebook-edit-outline:{ .lg .middle } **سجل الفشل والفرضيات (`failure-log.md`)**

    ---

    قالب جاهز للنسخ أو التنزيل + مثال تطبيقي واقعي لتوثيق كل محاولة فاشلة أو ناجحة.

    [:octicons-arrow-left-24: افتح السجل والقالب](failure-log.md)

</div>

---

## :material-timer-outline: مؤقت الجلسة المقفل (`45` + `10` + `5` دقيقة)

ساعة واحدة مركّزة يوميًا، مقفولة وبلا فيديوهات داخلها.

<div class="rt-card" id="rt-timer-app">
  <div class="rt-phase-tabs">
    <button type="button" class="rt-phase-btn is-active" data-phase="target" data-mins="45">45د — على الهدف (بلا فيديو)</button>
    <button type="button" class="rt-phase-btn" data-phase="log" data-mins="10">10د — failure-log</button>
    <button type="button" class="rt-phase-btn" data-phase="lesson" data-mins="5">5د — الدرس على الاصطدام فقط</button>
  </div>
  <div class="rt-timer-display" id="rt-timer-display">45:00</div>
  <div class="rt-timer-label" id="rt-timer-label">المرحلة 1: اختبر الهدف وسجّل فرضياتك — لا تفتح أي درس أو فيديو الآن.</div>
  <div class="rt-timer-actions">
    <button type="button" class="md-button md-button--primary" id="rt-timer-start">بدء</button>
    <button type="button" class="md-button" id="rt-timer-pause">إيقاف مؤقت</button>
    <button type="button" class="md-button" id="rt-timer-reset">إعادة ضبط</button>
    <button type="button" class="md-button" id="rt-timer-next">المرحلة التالية</button>
  </div>
</div>

---

## :material-chart-bar: المقياس الأسبوعي الواقعي (يُحفظ على جهازك محليًا)

لا تقِس تقدمك بعدد الدروس التي قرأتها. قِسه بهذه الأرقام الخمسة (مخزّنة في `localStorage` داخل متصفحك فقط):

<div class="rt-card" id="rt-scorecard-app">
  <div class="rt-score-grid">
    <div class="rt-score-item">
      <div class="rt-score-title">فرضيات مكتوبة</div>
      <div class="rt-score-controls">
        <button type="button" data-metric="hypotheses" data-delta="-1">−</button>
        <span id="rt-m-hypotheses">0</span>
        <button type="button" data-metric="hypotheses" data-delta="1">+</button>
      </div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">محاولات على هدف حي / مصرح به</div>
      <div class="rt-score-controls">
        <button type="button" data-metric="liveAttempts" data-delta="-1">−</button>
        <span id="rt-m-liveAttempts">0</span>
        <button type="button" data-metric="liveAttempts" data-delta="1">+</button>
      </div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">تقارير نظيفة (بلا N/A)</div>
      <div class="rt-score-controls">
        <button type="button" data-metric="cleanReports" data-delta="-1">−</button>
        <span id="rt-m-cleanReports">0</span>
        <button type="button" data-metric="cleanReports" data-delta="1">+</button>
      </div>
    </div>
    <div class="rt-score-item">
      <div class="rt-score-title">إعادة اشتقاق من الذاكرة (اليوم التالي)</div>
      <div class="rt-score-controls">
        <button type="button" data-metric="retrievals" data-delta="-1">−</button>
        <span id="rt-m-retrievals">0</span>
        <button type="button" data-metric="retrievals" data-delta="1">+</button>
      </div>
    </div>
    <div class="rt-score-item rt-score-watch">
      <div class="rt-score-title">دروس قرأتها عند الاصطدام</div>
      <div class="rt-score-controls">
        <button type="button" data-metric="lessonsRead" data-delta="-1">−</button>
        <span id="rt-m-lessonsRead">0</span>
        <button type="button" data-metric="lessonsRead" data-delta="1">+</button>
      </div>
    </div>
  </div>
  <div class="rt-score-alert" id="rt-score-alert" hidden></div>
  <div class="rt-score-footer">
    <small>تُحفظ القيم في متصفحك فقط ولا تُرسَل لأي خادم.</small>
    <button type="button" class="md-button" id="rt-score-reset">بدء أسبوع جديد (تصفير)</button>
  </div>
</div>

---

## خطة `90` يومًا المعدَّلة (تتضمن بوابة الأمان وتقسيم `L5`)

| الأيام | المحتوى والتسلسل العكسي | النسبة | ضابط الأمان الحاسم |
|---|---|---|---|
| **1–3** | تحضير: سحب وتشغيل المختبرات المحلية (`LAB-003/013/016/017/019`)، متصفح `Burp/Caido` المعزول، حساب `PortSwigger`، ونسخ `failure-log.md` | إعداد | قراءة نواة الأمان في `L5`: [LSN-065](../websec-bb-course/01_levels/L5_bb-operations/L5-02_scope-and-roe/lesson.md) و[LSN-073](../websec-bb-course/01_levels/L5_bb-operations/L5-10_opsec-and-data-protection/lesson.md) |
| **4–10** | [DIAG-01](../websec-bb-course/03_assessments/diagnostic/DIAG-01.md) ← `L0` بالعكس (`self-check` أولًا؛ اقرأ فقط ما تفشل فيه) + إكمال **نواة `L5` المبكرة** (`LSN-067` اختيار برنامج + `LSN-071` قالب التقرير) | 40% درس / 60% عملي | اختيار برنامج `VDP` واضح به `Safe Harbor` دون أي اختبار هجومي بعد |
| **11–35** | `L1` بالعكس عبر **`Mystery Labs`** في [PortSwigger Web Security Academy](https://portswigger.net/web-security/) + `Juice Shop` (`LAB-003`) **صندوقًا أسود** دون فتح لوحة النتائج + تقرير على كل محاولة | 70% عملي | **الهدف الحي هنا سلبي فقط (`Feature Map` وتصفّح طبيعي)** حتى تجتاز [بوابة الهدف الحي](live-gate-and-rules.md) و`L1` |
| **36–60** | `L2` **عند الاصطدام فقط** (دون فتح العناوين مسبقًا) + `Juice Shop`/`crAPI`/`VAmPI` بلاك-بوكس + **بناء جزئي اختياري** لميزة واحدة من `RelayDesk` (مثل الفواتير + التصدير فقط) + أول اختبار فرضيات هادئ ومصرح به على `VDP` | 80% عملي | راجع أبحاث [PortSwigger Research](https://portswigger.net/research) عندما يظهر درس `L2` مختصرًا (`900` كلمة) |
| **61–80** | `L3` بلاك-بوكس على `crAPI` و`VAmPI` و`DVGA` (دون قراءة `OpenAPI` أو قائمة التحديات مسبقًا) + تنفيذ `L4` مباشرة على `VDP` مصرح به | 85% عملي | استبعاد أي أتمتة صاخبة أو خارج `ROE` |
| **81–90** | إكمال **نصف `L5` الثاني** (`Duplicate`, `Triage`, `CVSS/VRT`, الاقتصاد الواقعي, `methodology-loop`) + `3` تقارير نهائية نظيفة على `VDP` (أو سجل `Negative Testing` صادق) + التقييم الحي | 60% عملي | يُفك الحظر عن [دليل قنوات يوتيوب](../youtube-guide.md) بعد الأسبوع الثامن فقط |

---

## تصنيف أصول الكورس في الوضع العكسي

| الأصل | الاستخدام الطبيعي | الاستخدام في المسار الواقعي |
|---|---|---|
| `DIAG-01` | اختبار تمهيدي | كما هو في الأسبوع `0` — أداة توجيه أساسية |
| `L0` (`12`) | قراءة متسلسلة | `self-check` أولًا؛ اقرأ فقط الدروس التي تفشل فيها |
| `L1` (`16`) | قراءة ثم مختبر | `Mystery Lab` / `Juice Shop` أعمى ← فشل ← درس ← إعادة ← تقرير |
| `L2` (`20`) | قراءة كاملة | **مرجع عند الاصطدام فقط** + التوسع نحو [PortSwigger Research](https://portswigger.net/research) |
| `L3` (`7`) | قراءة | `crAPI` و`VAmPI` و`DVGA` بلاك-بوكس، والدرس عند الحاجة فقط |
| `L4` (`8`) | قراءة | تنفيذ مباشر على `VDP` مصرح به لا على ورق |
| `L5` (`12`) | في النهاية | **مقسّمة:** `4` دروس أمان/تقرير في الأسبوع `1–2` + `8` دروس تشغيل في أيام `81–90` |
| `L6` / `RelayDesk` | قراءة الوثيقة | اختياري: ابنِ **ميزة واحدة فقط** لا الـ `12` مكوّنًا، واعتمد `Juice Shop`/`crAPI`/`VAmPI` كاختبار أعمى كامل |
| `SOL-*` | مراجعة | ممنوع قبل كتابة إجابة كاملة + **إعادة اشتقاق من الذاكرة في اليوم التالي** |
| `youtube-guide` | من أول يوم | **مؤجَّل حتى الأسبوع `8`** لتجنّب فخ الاستهلاك |
| `08_templates/` | عند التخرج | من الأسبوع الأول: `finding-note` و`progress-log` + [`failure-log`](failure-log.md) |

---

## ما تتخطاه مؤقتًا (بقرار واعٍ)

- [دليل قنوات يوتيوب](../youtube-guide.md) كاملًا حتى الأسبوع `8`.
- أي درس في `L2` لم تصطدم به فعليًا في مختبر أو برنامج مصرح به.
- قراءة وثائق `RFC` الكاملة قبل الاصطدام العملي بها.
- البدء في `L6` قبل إتمام تقاريرك الشهرية الأولى.
- قائمة التحديات (`Score Board`) في `Juice Shop` ومواصفات `OpenAPI` قبل انتهاء أول جلسة استكشاف بلاك-بوكس.

[:material-eye-off-outline: انتقل إلى مصفوفة البدء العكسي](blind-matrix.md){ .md-button .md-button--primary } [:material-shield-check-outline: افحص بوابة الهدف الحي](live-gate-and-rules.md){ .md-button } [:material-help-circle-outline: جولة المسار الواقعي](#){ .md-button .wt-start-tour } [:material-book-open-variant: التبديل للمسار المنهجي](../websec-bb-course/00_START_HERE.md){ .md-button }
