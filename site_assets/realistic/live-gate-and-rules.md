---
title: بوابة الهدف الحي والقواعد الست الصارمة
---

# :material-shield-check-outline: بوابة الهدف الحي + القواعد الست الصارمة

في الفيديو الملهم لهذا المسار، كانت عينة المالوير تعمل داخل `VM` معزولة على جهاز المحلل. أما في **Bug Bounty**، فالهدف الحي خادم شركة حقيقية — لذلك **لا تدخل أي اختبار فرضيات نشط على برنامج `VDP` أو `BBP` قبل اجتياز البوابة التالية بنسبة `100%`**.

---

## 1) بوابة الأمان التفاعلية قبل أي هدف حي

علّم كل شرط بعد إتقانه فعليًا (تُحفظ حالتك تلقائيًا داخل `websec_state_v2` مع إمكانية التصدير/الاستيراد):

<div class="rt-card rt-gate-card" id="rt-gate-app">
  <div class="rt-gate-head">
    <div class="rt-gate-title-row">
      <strong>تقدّم البوابة:</strong>
      <span class="rt-gate-counter" id="rt-gate-counter" dir="ltr">0 / 6</span>
    </div>
    <div class="rt-progress-track" aria-hidden="true">
      <div class="rt-progress-fill" id="rt-gate-progress" style="width: 0%"></div>
    </div>
  </div>

  <div class="rt-gate-list">
    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g1">
        <span class="rt-check-text">أتممت قراءة <strong>LSN-065</strong> (<code>Scope</code> و<code>ROE</code> و<code>Safe Harbor</code>) ووثّقت تاريخ قراءة سياسة البرنامج.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>تجاوز أصل مستبعد أو اختبار بلا <code>Safe Harbor</code> يلغي الحماية القانونية فورًا ويعرّضك لحظر الحساب والمساءلة.</p></details>
    </div>

    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g2">
        <span class="rt-check-text">أتممت قراءة <strong>LSN-073</strong> (<code>OPSEC</code>) وفصلت متصفح البحث وشهادة الـ <code>Proxy</code> عن متصفحي اليومي تمامًا.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>وضع شهادة <code>Proxy</code> في المتصفح الشخصي يفتح جلساتك الخاصة للاعتراض، وخلط الحسابات يسبب تسريب بيانات برامج سرية.</p></details>
    </div>

    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g3">
        <span class="rt-check-text">ضبطت قيود <strong>Target Scope</strong> داخل <code>Burp</code> أو <code>Caido</code> واستثنيت كل نطاق <code>Out-of-Scope</code> وطرف ثالث.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>أثناء التصفح الطبيعي يرسل المتصفح طلبات لخدمات طرف ثالث؛ قفل النطاق يمنع إرسال أي طلب اختبار عرضي لجهة غير مصرح بها.</p></details>
    </div>

    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g4">
        <span class="rt-check-text">أستعمل حسابات اختبار مملوكة لي فقط (<code>User A</code> / <code>User B</code>) وأتوقف فورًا إذا ظهرت بيانات مستخدم حقيقي.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>الإثبات المهني يقوم على <code>Minimum Viable Evidence</code> دون قراءة بيانات الغير أو إلحاق ضرر بسجلات حقيقية.</p></details>
    </div>

    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g5">
        <span class="rt-check-text">راجعتُ قائمة <code>Core Ineligible Findings</code> وأضفت الترويسة التعريفية المطلوبة في <code>ROE</code> إن وُجدت.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>يوفر عليك ساعات من البحث في فئات مستبعدة صراحةً ويمنع تقارير <code>N/A</code> التي تضرّ سمعة حسابك.</p></details>
    </div>

    <div class="rt-gate-item">
      <label class="rt-check">
        <input type="checkbox" data-gate="g6">
        <span class="rt-check-text">أتممتُ <strong>L1</strong> (عبر <code>Mystery Labs</code> أو <code>Juice Shop</code> بلاك-بوكس) وتحدي <a href="../websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.html">TeamDesk-Noisy</a> مع تقرير واحد على الأقل خالٍ من التضخيم.</span>
      </label>
      <details class="rt-why"><summary>لماذا هذا الشرط؟</summary><p>يضمن قدرتك على صياغة فرضية وتفريق الخلل الحقيقي عن الإنذار الكاذب قبل لمس خوادم إنتاج حقيقية.</p></details>
    </div>
  </div>

  <div class="rt-gate-status" id="rt-gate-status">🔒 غير مكتملة بعد (0 / 6): التزم في الأسابيع 2–3 برسم <code>Feature Map</code> والتصفّح السلبي والمختبرات المحلية فقط.</div>

  <div class="rt-gate-unlocked-card" id="rt-gate-unlocked-card" hidden>
    <h4>✅ ما تغيّر الآن بعد اجتياز البوابة (<bdi dir="ltr">6 / 6</bdi>)</h4>
    <ul>
      <li>أصبح بإمكانك الانتقال من التصفّح السلبي إلى <strong>اختبار فرضيات هادئ ومصرح به</strong> على برنامج <code>VDP</code> مختار (ركّز على شريحة واحدة من <a href="../websec-bb-course/07_reference/specializations-and-edge-cases.html">التخصصات الـ 12</a> مع <a href="../websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.html">Delta Recon</a> هادئ).</li>
      <li>في المصفوفة العمياء، فعّل خيار <strong>«هدف حي (VDP)»</strong> عند التسجيل في درج <code>R4</code> ليُحتسب تلقائيًا في المقياس الأسبوعي.</li>
      <li>أثناء صيدك للثغرات، راقب ميزات <a href="../websec-bb-course/06_modern-stack-2026/index.html">Stack 2026</a> (<code>RSC</code> / <code>Federation</code> / <code>SCIM</code> / <code>AI</code>) فهي الأقل ازدحامًا.</li>
    </ul>
    <a class="md-button md-button--primary" href="blind-matrix.html#b-L4-F01">انتقل مباشرةً إلى صفوف L4 الحية</a>
  </div>

  <div class="rt-actions-row">
    <button type="button" class="md-button" data-ux-export>تصدير الحالة (JSON)</button>
    <label class="md-button" for="ux-import-gate">استيراد الحالة</label>
    <input type="file" id="ux-import-gate" data-ux-import accept="application/json" hidden>
    <span class="rt-muted" data-ux-backup-status></span>
  </div>
</div>

---

## 2) القواعد الست الصارمة للمسار الواقعي

### القاعدة 1 — `10` دقائق قبل الـ AI (+ حظر `OPSEC` صارم)
- قبل سؤال أي نموذج ذكاء اصطناعي، اقضِ **`10` دقائق كاملة** في الفحص وتجريب فرضيتك بنفسك.
- عند السؤال، قدّم **فرضية محددة** لا طلبًا مبهمًا مثل «ساعدني». مثال سليم:
  > «اختبرت مسار تصدير محلي بمتغير واحد (`format=csv`)؛ أعاد `200` بنفس حجم الجسم لكن تغيّرت ترويسة `Content-Type`. فرضيتي أنها تعود لنفس الدالة دون تصفية حقل. ما الفرضية المضادة التي يجب أن أختبرها أولًا؟»
- **تحذير `OPSEC` إلزامي:** **يُمنع منعًا باتًا** لصق طلبات خام، ترويسات `Cookie/Bearer`، كود خاص، أو أي بيانات مستخدمين من برنامج `VDP`/`BBP` داخل أي أداة AI خارجية (`LSN-073`).

### القاعدة 2 — لا مختبر جديد قبل تقرير أو ملاحظة على السابق
- حتى لو فشلت في حل اللاب أو اصطدمت بجدار، اضغط زر **`سجّل`** في المصفوفة أو افتح درج **`سجل الفشل (R4)`** لتدوين ما جرّبته ورد الفعل والفرضية القادمة.

### القاعدة 3 — قاعدة `3` محاولات
- أي سطح أو ميزة استنفدت **`3` محاولات جادة ومختلفة** (ليس تكرار نفس المحاولة) تتحول تلقائيًا إلى حالة **`عالق`** في المصفوفة، ويقترح عليك الموقع **الدرس المطابق مباشرةً**.

### القاعدة 4 — الهدف الحي على مرحلتين (البدء المبكر الآمن)
- **الأسبوع 2–3 (بعد `LSN-065` و`LSN-073`):** استخدم برنامج `VDP` **بشكل سلبي فقط** — أنشئ حسابين طبيعيين، ارسم `Feature Map` لـ 8 ميزات، وحدّد الأدوار والـ `Trust Boundaries` دون أي اختبارات نشطة.
- **بعد اجتياز البوابة أعلاه (`6/6`):** ابدأ اختبار فرضيات التفويض ومنطق العمل بهدوء وبيدك فقط.

### القاعدة 5 — اختبار الصندوق الأسود الحقيقي + بناء `RelayDesk` الجزئي الاختياري
- في `CAP-02` ([spec-and-architecture.md](../websec-bb-course/05_capstones/CAP-02_bespoke-target/spec-and-architecture.md))، الوثيقة تذكر العيوب الـ `12` بالفعل؛ لذا اعتمد **`Juice Shop` و`crAPI` و`VAmPI` كاختبار أعمى حقيقي** دون فتح لوحة التحديات أو `OpenAPI`.
- اختياريًا (بعد الأسبوع 5)، نفّذ مشروعًا واحدًا على الأقل من **[مختبرات عقلية الباني](../websec-bb-course/02_labs/builder-labs/README.md)** أو ابنِ **ميزة واحدة فقط** من `RelayDesk` (مثل الفواتير + التصدير بلغة `Python/Flask` التي تعرف أساسياتها) ثم راجعها بعقلية المهاجم بعد أسبوع — دون إهدار أسابيع في بناء `Redis`/`CDN`/`JWT` كاملة.

### القاعدة 6 — ابدأ `Portfolio` الستة من الشهر الأول + إعادة الاشتقاق من الذاكرة
- لا تؤجّل التقارير إلى `L6`. اكتب تقريرًا واحدًا على الأقل كل أسبوع من المختبرات المحلية أو `Open Source` أو `VDP` (مع الالتزام التام بعدم نشر أي تقرير خاص علنًا بلا إذن مكتوب).
- **قاعدة اليوم التالي (`Retrieval Practice`):** بعد فتح حل `SOL-*` أو درس، **أغلقه تمامًا** وفي اليوم التالي أعد كتابة السبب الجذري والخطوة الحاسمة والإصلاح الجذري **من الذاكرة وحدها** وفعّل علامة «إعادة اشتقاق» في السجل.

---

## 3) مراجعة أسبوعية مع شريك أو مجتمع (بأمان)

توصية المسار الواقعي: راجع **تقريرًا واحدًا أسبوعيًا** مع شريك تعلّم أو مجتمع أمن تطبيقات محترم لتحصل على نقد خارجي يكسر انحيازك الشخصي (مطلوب **`4` مراجعات** قبل التخرج وفق `GRADUATION_STANDARD.md`). راجع القائمة الموصى بها وطريقة الصياغة الآمنة في **[دليل المجتمعات والتغذية الراجعة البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md)**.

- **ما يُسمح بمشاركته فقط:** تقارير مختبرات محلية (`Juice Shop`/`crAPI`/`VAmPI`)، مراجعات مشاريع مفتوحة المصدر، أو تقارير عامة مفصح عنها بإذن رسمي.
- **ما يُحظر مشاركته:** أي مسار أو طلب أو لقطة شاشة من برنامج `VDP`/`BBP` لم يُفصح عنه علنًا بعد.

[:material-eye-off-outline: التالي: مصفوفة البدء العكسي (R2)](blind-matrix.md){ .md-button .md-button--primary } [:material-notebook-edit-outline: فتح سجل الفشل (R4)](failure-log.md){ .md-button }
