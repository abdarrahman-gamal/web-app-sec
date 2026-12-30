/* Interactive RTL Spotlight Product Tour for MkDocs Material (zero dependencies).
 * Works across ALL pages, adapts to Realistic Track mode, supports multi-page chaining,
 * mobile fallback selectors, keyboard navigation (RTL arrows + Escape), and light/dark themes.
 */
(function () {
  "use strict";

  const KEYS = {
    mode: "websec_track_mode",
    homeDone: "websec_tour_home_v1_done",
    realisticDone: "websec_tour_realistic_v1_done",
    generalDone: "websec_tour_general_v1_done",
    chain: "websec_tour_chain_v1",
  };

  let active = null; // { tourKey, doneKey, steps, idx, badge, nextChain }
  let pendingStartTimer = null;
  let rafId = null;

  function safeGet(store, key) {
    try {
      return store.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSet(store, key, val) {
    try {
      store.setItem(key, val);
    } catch (_) {}
  }

  function safeRemove(store, key) {
    try {
      store.removeItem(key);
    } catch (_) {}
  }

  function siteBaseUrl() {
    const p = window.location.pathname;
    if (p.includes("/realistic/")) return window.location.origin + p.split("/realistic/")[0] + "/";
    if (p.includes("/websec-bb-course/")) return window.location.origin + p.split("/websec-bb-course/")[0] + "/";
    const idx = p.lastIndexOf("/");
    return window.location.origin + (idx >= 0 ? p.slice(0, idx + 1) : "/");
  }

  function isRealisticMode() {
    return window.location.pathname.includes("/realistic/") || safeGet(localStorage, KEYS.mode) === "realistic";
  }

  function detectPageType() {
    const p = window.location.pathname;
    if (p.includes("/realistic/blind-matrix")) return "realistic_blind";
    if (p.includes("/realistic/live-gate-and-rules")) return "realistic_gate";
    if (p.includes("/realistic/failure-log")) return "realistic_log";
    if (p.includes("/realistic/")) return "realistic_index";
    if (p.includes("/04_solutions/")) return "solutions";
    if (p.endsWith("/exercises.html") || p.endsWith("/self-check.html")) return "exercises";
    if (p.endsWith("/lesson.html")) return "lesson";
    if (p.includes("youtube-guide")) return "youtube";
    if (p.includes("/02_labs/")) return "labs";
    if (p.includes("/03_assessments/")) return "assessments";
    if (p.includes("/05_capstones/")) return "capstones";
    if (p.includes("/websec-bb-course/")) return "course_doc";
    return "home";
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" && r.width > 4 && r.height > 4;
  }

  function resolveTarget(target) {
    if (!target) return null;
    const list = Array.isArray(target) ? target : [target];
    for (let i = 0; i < list.length; i += 1) {
      const candidates = document.querySelectorAll(list[i]);
      for (let j = 0; j < candidates.length; j += 1) {
        if (isVisible(candidates[j])) return candidates[j];
      }
    }
    return null;
  }

  function isFixedOrSticky(el) {
    let cur = el;
    while (cur && cur !== document.body) {
      const pos = window.getComputedStyle(cur).position;
      if (pos === "fixed" || pos === "sticky") return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function buildTour(pageType) {
    const base = siteBaseUrl();
    const realistic = isRealisticMode();
    const searchSel = [".md-search__form", 'label[for="__search"]', ".md-search"];
    const tabsSel = [".md-tabs", 'label[for="__drawer"]', ".md-header"];
    const paletteSel = ['form.md-header__option[data-md-component="palette"]', ".md-header__option"];
    const tocSel = [".md-sidebar--secondary .md-nav", ".md-sidebar--secondary"];
    const sidebarSel = [".md-sidebar--primary", 'label[for="__drawer"]'];

    if (pageType === "home") {
      return {
        tourKey: "home",
        doneKey: KEYS.homeDone,
        badge: "جولة البداية",
        nextChain: {
          label: "أكمل بجولة المسار الواقعي",
          chainKey: "realistic_index",
          url: base + "realistic/index.html",
        },
        steps: [
          {
            target: null,
            title: "مرحبًا بك في كورس أمن تطبيقات الويب و Bug Bounty",
            body:
              "هذه جولة سريعة (60 ثانية) ترشدك لأهم أدوات الموقع. هنا يوجد مساران للدراسة: " +
              "<strong>المسار المنهجي</strong> (L0 إلى L6 بالترتيب)، و<strong>المسار الواقعي (90 يومًا)</strong> (طبّق ← افشل ← اقرأ). " +
              "المختبرات المحلية تعمل على Docker في جهازك فقط.",
          },
          {
            target: searchSel,
            title: "بحث فوري عربي وإنجليزي (بدون حرق الحلول)",
            body:
              "ابحث عن أي مصطلح أو أمر أو درس فورًا. لاحظ أن مجلد <code>04_solutions/</code> " +
              "<strong>مستبعد عمدًا من البحث</strong> حتى لا تظهر لك الإجابة قبل المحاولة.",
          },
          {
            target: tabsSel,
            title: "خريطة الأقسام الرئيسية",
            body:
              "من هنا تنتقل بين: <strong>المسار الواقعي</strong>، <strong>المنهج (78 درسًا)</strong>، " +
              "<strong>المختبرات (20)</strong>، <strong>التقييمات والبوابات</strong>، <strong>مشاريع التخرج</strong>، و<strong>دليل يوتيوب</strong>.",
          },
          {
            target: paletteSel,
            title: "تبديل الوضع الفاتح والداكن",
            body: "بدّل المظهر في أي لحظة لراحة عينيك أثناء القراءة والتطبيق العملي.",
          },
          {
            target: "#rt-floating-toggle",
            title: "أهم زر في الموقع: التبديل بين المسارين",
            body:
              "هذا الزر العائم يرافقك في <strong>كل صفحة</strong> للتبديل الفوري بين «المسار المنهجي» و«المسار الواقعي». " +
              "وبجانبه زر <strong>؟</strong> لإعادة الجولة التفاعلية المخصَّصة لأي صفحة تقف فيها.",
          },
        ],
      };
    }

    if (pageType === "realistic_index") {
      return {
        tourKey: "realistic_index",
        doneKey: KEYS.realisticDone,
        badge: "جولة المسار الواقعي (1/4)",
        nextChain: {
          label: "التالي: المصفوفة العمياء",
          chainKey: "realistic_blind",
          url: base + "realistic/blind-matrix.html",
        },
        steps: [
          {
            target: null,
            title: "أهلًا بك في المسار الواقعي (طبّق ← افشل ← اقرأ)",
            body:
              "الهدف هنا كسر وهم الفهم الناتج عن القراءة المتسلسلة. تُقرأ نواة الأمان من <code>L5</code> أولًا، " +
              "ثم تصبح المختبرات هي الامتحان والدروس مرجعًا عند الاصطدام فقط.",
          },
          {
            target: "#rt-timer-app",
            title: "مؤقت الجلسة المقفل (45 + 10 + 5 دقيقة)",
            body:
              "ساعة تركيز يومية واحدة: <strong>45د على الهدف</strong> (بلا فيديوهات)، " +
              "<strong>10د لتوثيق سجل الفشل</strong>، و<strong>5د للدرس عند الاصطدام فقط</strong>.",
          },
          {
            target: "#rt-scorecard-app",
            title: "المقياس الأسبوعي الواقعي",
            body:
              "تُحفظ أرقامك محليًا داخل متصفحك. إذا ارتفعت الدروس المقروءة وبقيت الفرضيات والتقارير وإعادة الاشتقاق = 0، " +
              "سيظهر لك تنبيه صريح بأنك تتفرج لا تتدرب.",
          },
          {
            target: "#rt-tour-trigger",
            title: "زر ؟ لإعادة الجولة في أي صفحة",
            body:
              "في كل صفحة داخل الموقع (بما فيها الدروس والمختبرات) يمكنك الضغط على <strong>؟</strong> " +
              "لتشغيل جولة سياقية تراعي وضع المسار الواقعي.",
          },
        ],
      };
    }

    if (pageType === "realistic_blind") {
      return {
        tourKey: "realistic_blind",
        doneKey: KEYS.realisticDone,
        badge: "جولة المسار الواقعي (2/4)",
        nextChain: {
          label: "التالي: بوابة الهدف الحي",
          chainKey: "realistic_gate",
          url: base + "realistic/live-gate-and-rules.html",
        },
        steps: [
          {
            target: null,
            title: "مصفوفة البدء العكسي (78 درسًا بلا حرق عناوين)",
            body:
              "كل الدروس هنا بأكواد معمّاة حتى لا يفضح عنوان الدرس نوع الثغرة قبل أن تختبر فرضيتك بنفسك. " +
              "الاستثناء الوحيد هو <strong>نواة L5 المبكرة</strong> لحمايتك القانونية والعملية.",
          },
          {
            target: ".blind-spoiler",
            title: "افتح الدرس فقط عند الاصطدام",
            body:
              "بعد المحاولة الأولى والفشل الصادق وتوثيق الفرضية، اضغط على " +
              "<strong>??? اصطدمت — افتح الدرس</strong> للانتقال مباشرةً للدرس والتمارين (بعد إغلاق الجولة).",
          },
        ],
      };
    }

    if (pageType === "realistic_gate") {
      return {
        tourKey: "realistic_gate",
        doneKey: KEYS.realisticDone,
        badge: "جولة المسار الواقعي (3/4)",
        nextChain: {
          label: "التالي: سجل الفشل",
          chainKey: "realistic_log",
          url: base + "realistic/failure-log.html",
        },
        steps: [
          {
            target: "#rt-gate-app",
            title: "بوابة الأمان التفاعلية قبل أي هدف حي",
            body:
              "لا تبدأ أي اختبار نشط على برنامج <code>VDP</code> أو <code>BBP</code> حتى تكمل البنود الستة " +
              "(<code>Scope/ROE</code> + <code>OPSEC</code> + عزل المتصفح + اجتياز <code>L1</code>). " +
              "حالتك تُحفظ محليًا في متصفحك.",
          },
          {
            target: ".md-content__inner",
            title: "القواعد الست الصارمة",
            body:
              "أبرزها: <strong>10 دقائق قبل الـ AI</strong> (وممنوع لصق بيانات برامج خاصة)، " +
              "<strong>قاعدة 3 محاولات</strong>، و<strong>إعادة الاشتقاق من الذاكرة في اليوم التالي</strong>.",
          },
        ],
      };
    }

    if (pageType === "realistic_log") {
      return {
        tourKey: "realistic_log",
        doneKey: KEYS.realisticDone,
        badge: "جولة المسار الواقعي (4/4)",
        nextChain: null,
        steps: [
          {
            target: ".rt-actions-row",
            title: "نزّل أو انسخ قالب failure-log.md",
            body:
              "احتفظ بالملف محليًا خارج أي مستودع عام، واستخدمه خلال الـ 10 دقائق الأخيرة من كل جلسة لتسجيل " +
              "الفرضية والمتغير الوحيد ورد فعل النظام.",
          },
          {
            target: "#rt-floating-toggle",
            title: "انتهت جولة المسار الواقعي — ابدأ التطبيق الآن",
            body:
              "يمكنك التبديل في أي وقت بين المسارين من هذا الزر، أو إعادة أي جولة من زر <strong>؟</strong>. " +
              "ابدأ الآن بالأيام 1–3 أو افتح التقييم التشخيصي.",
          },
        ],
      };
    }

    if (pageType === "lesson") {
      const steps = [
        {
          target: null,
          title: realistic ? "أنت في وضع المسار الواقعي داخل درس" : "كيف تذاكر هذا الدرس بأعلى فائدة",
          body: realistic
            ? "تذكّر القاعدة: <strong>لا تقرأ الدرس كاملًا مقدمًا.</strong> اقفز لموضع الاصطدام فقط، ثم أغلقه وأعد اشتقاق السبب الجذري والإصلاح من الذاكرة غدًا."
            : "اقرأ الفهم المعماري والسبب الجذري والمخططات أولًا، ثم انتقل للتمارين دون فتح مجلد الحلول قبل المحاولة.",
        },
        {
          target: tocSel,
          title: realistic ? "فهرس العناوين: اقفز لموضع الاصطدام مباشرةً" : "فهرس عناوين الدرس",
          body: realistic
            ? "استخدم هذا الفهرس للقفز فورًا للقسم الذي اصطدمت به (مثل <code>موضع الخلل وسببه</code> أو <code>الأخطاء الشائعة</code>) دون تشتيت."
            : "يتنقل بك بسرعة بين الشرح النظري والمخططات وخطوات التطبيق والأخطاء الشائعة.",
        },
        {
          target: ".md-typeset pre",
          title: "نسخ الأوامر والمخططات",
          body: "كتل الأوامر والـ <code>Mermaid</code> معروضة باتجاه <code>LTR</code> مع زر نسخ جاهز؛ طبّق فقط داخل بيئة مصرح بها أو <code>127.0.0.1</code>.",
        },
        {
          target: searchSel,
          title: "بحث سريع (بدون كشف الحلول)",
          body: "ابحث عن أي مصطلح عربي أو إنجليزي؛ ملفات <code>04_solutions/</code> مستبعدة من نتائج البحث لحماية تدريبك.",
        },
        {
          target: "#rt-floating-toggle",
          title: realistic ? "ارجع للمسار الواقعي ومؤقت 45/10/5" : "جرّب الوضع العكسي (المسار الواقعي)",
          body: realistic
            ? "بعد 5 دقائق قراءة سريعة، اضغط هنا للعودة لخطة الـ 90 يومًا أو سجل الفشل."
            : "إذا شعرت أنك تقرأ أكثر مما تطبّق، اضغط هنا لتبديل الموقع إلى نظام <strong>طبّق ← افشل ← اقرأ</strong>.",
        },
      ];
      return {
        tourKey: "lesson",
        doneKey: KEYS.generalDone,
        badge: realistic ? "جولة درس (وضع واقعي)" : "جولة صفحة الدرس",
        nextChain: null,
        steps,
      };
    }

    if (pageType === "exercises") {
      return {
        tourKey: "exercises",
        doneKey: KEYS.generalDone,
        badge: realistic ? "جولة التمارين (وضع واقعي)" : "جولة صفحة التمارين",
        nextChain: null,
        steps: [
          {
            target: ".md-content__inner",
            title: "اكتب محاولتك أولًا قبل أي تلميح",
            body: realistic
              ? "اضبط مؤقت 45 دقيقة، واكتب فرضيتك في <code>failure-log.md</code>. قاعدة <strong>10 دقائق قبل الـ AI</strong> و<strong>ممنوع لصق بيانات برامج خاصة</strong>."
              : "التمارين متدرجة من الموجّه إلى المركّب غير المألوف. لا تفتح ملف الحلول في <code>04_solutions/</code> قبل تدوين إجابتك الكاملة.",
          },
          {
            target: "#rt-floating-toggle",
            title: "التبديل وإعادة الجولة",
            body: "استعمل الزر للعودة إلى المسار الواقعي (وسجل الفشل والمؤقت) أو اضغط <strong>؟</strong> لإعادة الجولة.",
          },
        ],
      };
    }

    if (pageType === "solutions") {
      return {
        tourKey: "solutions",
        doneKey: KEYS.generalDone,
        badge: "جولة الحلول المعزولة",
        nextChain: null,
        steps: [
          {
            target: ".md-content__inner",
            title: "قواعد استخدام الحلول المعزولة",
            body: realistic
              ? "تأكّد أنك كتبت محاولتك كاملة أولًا. بعد قراءة الحل، أغلقه تمامًا و<strong>أعد اشتقاق الخطوة الحاسمة والإصلاح من الذاكرة غدًا</strong>."
              : "قارن بين تبريرك والسبب الجذري هنا — ركّز على <strong>لماذا</strong> حدث الخلل وكيف يمنعه الإصلاح المعماري.",
          },
          {
            target: "#rt-floating-toggle",
            title: "تابع خطتك من هنا",
            body: "بدّل بين المسارين في أي وقت من الزر العائم بجانب أيقونة <strong>؟</strong>.",
          },
        ],
      };
    }

    if (pageType === "youtube") {
      return {
        tourKey: "youtube",
        doneKey: KEYS.generalDone,
        badge: "جولة دليل قنوات يوتيوب",
        nextChain: null,
        steps: [
          {
            target: ".md-content__inner",
            title: realistic ? "تحذير: لا تجعله فخ استهلاك!" : "دليل القنوات المتخصصة العربية والإنجليزية",
            body: realistic
              ? "في المسار الواقعي، هذا الدليل <strong>مؤجَّل حتى الأسبوع 8</strong>. استخدمه فقط كمرجع بعد تطبيقك العملي لا كبديل عن اللابات."
              : "تجد هنا تقييمًا موثقًا لـ 24 قناة عربية وإنجليزية مرتبة حسب العمق والتخصص والعمل العملي.",
          },
          {
            target: "#rt-floating-toggle",
            title: "ارجع للمسار العملي",
            body: "اضغط على <strong>المسار الواقعي</strong> لتنفيذ جلسة عملية مركّزة الآن.",
          },
        ],
      };
    }

    // General course doc / labs / assessments / capstones
    return {
      tourKey: "general",
      doneKey: KEYS.generalDone,
      badge: realistic ? "جولة سياقية (وضع واقعي)" : "جولة سياقية",
      nextChain: null,
      steps: [
        {
          target: sidebarSel,
          title: "القائمة الجانبية الكاملة",
          body: "تتيح لك التنقل السريع بين المستويات والمختبرات والتقييمات ومشاريع التخرج والحلول المعزولة.",
        },
        {
          target: searchSel,
          title: "بحث فوري (الحلول مستبعدة)",
          body: "ابحث بالعربية أو الإنجليزية عن أي درس أو مختبر أو مصطلح دون تسريب ملفات <code>04_solutions/</code>.",
        },
        {
          target: ".md-content__inner",
          title: realistic ? "مراعاة وضع المسار الواقعي" : "محتوى الصفحة الحالية",
          body: realistic
            ? "أنت في <strong>وضع المسار الواقعي</strong>: افتح هذا المرجع عند الحاجة فقط، ووثّق فرضياتك أو اختبر داخل بيئة محلية/مصرح بها."
            : "اقرأ المتطلبات والروابط المرجعية هنا؛ ويمكنك دائمًا التحول إلى المسار الواقعي للتطبيق العكسي.",
        },
        {
          target: "#rt-floating-toggle",
          title: "بدّل المسار أو أعد الجولة في أي وقت",
          body: "الزر العائم ينقلك بين المسار المنهجي والمسار الواقعي، وزر <strong>؟</strong> يعيد تشغيل الجولة المناسبة للصفحة الحالية.",
        },
      ],
    };
  }

  function ensureOverlay() {
    let root = document.getElementById("wt-root");
    if (root) return root;
    root = document.createElement("div");
    root.id = "wt-root";
    root.className = "wt-root";
    root.innerHTML =
      '<div class="wt-shield" id="wt-shield"></div>' +
      '<div class="wt-dim" id="wt-dim"></div>' +
      '<div class="wt-spotlight" id="wt-spotlight"></div>' +
      '<div class="wt-tooltip" id="wt-tooltip" role="dialog" aria-modal="false" aria-live="polite">' +
      '  <div class="wt-head">' +
      '    <div class="wt-badges"><span class="wt-badge" id="wt-badge"></span><span class="wt-step-count" id="wt-step-count"></span></div>' +
      '    <button type="button" class="wt-close" id="wt-close" aria-label="إغلاق الجولة">×</button>' +
      "  </div>" +
      '  <h3 class="wt-title" id="wt-title"></h3>' +
      '  <div class="wt-body" id="wt-body"></div>' +
      '  <div class="wt-dots" id="wt-dots"></div>' +
      '  <div class="wt-actions">' +
      '    <button type="button" class="wt-btn wt-btn-ghost" id="wt-skip">تخطّي</button>' +
      '    <div class="wt-nav-btns">' +
      '      <button type="button" class="wt-btn wt-btn-ghost" id="wt-prev">السابق</button>' +
      '      <button type="button" class="wt-btn wt-btn-primary" id="wt-next">التالي</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(root);

    document.getElementById("wt-close").onclick = () => closeTour(true);
    document.getElementById("wt-skip").onclick = () => closeTour(true);
    document.getElementById("wt-prev").onclick = () => moveStep(-1);
    document.getElementById("wt-next").onclick = () => {
      if (!active) return;
      if (active.idx < active.steps.length - 1) {
        moveStep(1);
      } else if (active.nextChain) {
        const ch = active.nextChain;
        safeSet(sessionStorage, KEYS.chain, ch.chainKey);
        closeTour(false);
        window.location.href = ch.url;
      } else {
        closeTour(true);
      }
    };

    window.addEventListener("resize", schedulePosition, { passive: true });
    window.addEventListener("scroll", schedulePosition, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return root;
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.key === "Escape") {
      closeTour(true);
    } else if (e.key === "ArrowLeft") {
      // RTL: left arrow moves forward
      e.preventDefault();
      if (active.idx < active.steps.length - 1) moveStep(1);
    } else if (e.key === "ArrowRight") {
      // RTL: right arrow moves backward
      e.preventDefault();
      if (active.idx > 0) moveStep(-1);
    }
  }

  function closeTour(markDone) {
    if (pendingStartTimer) {
      clearTimeout(pendingStartTimer);
      pendingStartTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (markDone && active && active.doneKey) {
      safeSet(localStorage, active.doneKey, "1");
    }
    if (markDone) {
      safeRemove(sessionStorage, KEYS.chain);
    }
    active = null;
    const root = document.getElementById("wt-root");
    if (root) root.classList.remove("is-open");
  }

  function schedulePosition() {
    if (!active || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      positionCurrent();
    });
  }

  function positionCurrent() {
    if (!active) return;
    const step = active.steps[active.idx];
    const dim = document.getElementById("wt-dim");
    const spot = document.getElementById("wt-spotlight");
    const tip = document.getElementById("wt-tooltip");
    if (!dim || !spot || !tip) return;

    const el = resolveTarget(step.target);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 8;

    // Reset tooltip size constraints before measuring
    tip.style.maxWidth = Math.min(360, vw - 24) + "px";

    if (!el) {
      spot.style.display = "none";
      dim.style.display = "block";
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      tip.style.top = Math.max(12, Math.round((vh - th) / 2)) + "px";
      tip.style.left = Math.max(12, Math.round((vw - tw) / 2)) + "px";
      return;
    }

    dim.style.display = "none";
    spot.style.display = "block";

    const rect = el.getBoundingClientRect();
    const sTop = Math.max(4, rect.top - pad);
    const sLeft = Math.max(4, rect.left - pad);
    const sWidth = Math.min(vw - sLeft - 4, rect.width + pad * 2);
    const sHeight = Math.min(vh - sTop - 4, rect.height + pad * 2);

    spot.style.top = sTop + "px";
    spot.style.left = sLeft + "px";
    spot.style.width = Math.max(24, sWidth) + "px";
    spot.style.height = Math.max(24, sHeight) + "px";

    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const gap = 14;

    // Prefer below, else above, else centered vertically clamped
    let top;
    if (sTop + sHeight + gap + th <= vh - 12) {
      top = sTop + sHeight + gap;
    } else if (sTop - gap - th >= 12) {
      top = sTop - gap - th;
    } else {
      top = Math.max(12, Math.min(vh - th - 12, (vh - th) / 2));
    }

    // Align horizontally toward target center, strictly clamped inside viewport
    let left = sLeft + sWidth / 2 - tw / 2;
    left = Math.max(12, Math.min(vw - tw - 12, left));

    tip.style.top = Math.round(top) + "px";
    tip.style.left = Math.round(left) + "px";
  }

  function renderStep() {
    if (!active) return;
    const step = active.steps[active.idx];
    const total = active.steps.length;

    document.getElementById("wt-badge").textContent = active.badge;
    document.getElementById("wt-step-count").textContent = active.idx + 1 + " / " + total;
    document.getElementById("wt-title").textContent = step.title;
    document.getElementById("wt-body").innerHTML = step.body;

    const dots = document.getElementById("wt-dots");
    dots.innerHTML = "";
    for (let i = 0; i < total; i += 1) {
      const d = document.createElement("span");
      d.className = "wt-dot" + (i === active.idx ? " is-active" : "");
      dots.appendChild(d);
    }

    const prevBtn = document.getElementById("wt-prev");
    const nextBtn = document.getElementById("wt-next");
    prevBtn.disabled = active.idx === 0;
    prevBtn.style.visibility = active.idx === 0 ? "hidden" : "visible";

    if (active.idx === total - 1) {
      nextBtn.textContent = active.nextChain ? active.nextChain.label : "إنهاء الجولة";
    } else {
      nextBtn.textContent = "التالي";
    }

    const el = resolveTarget(step.target);
    if (el && !isFixedOrSticky(el)) {
      try {
        el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      } catch (_) {}
      setTimeout(positionCurrent, 280);
    }
    positionCurrent();
  }

  function moveStep(delta) {
    if (!active) return;
    const nextIdx = active.idx + delta;
    if (nextIdx < 0 || nextIdx >= active.steps.length) return;
    active.idx = nextIdx;
    renderStep();
  }

  function startTourForCurrentPage(force) {
    const pageType = detectPageType();
    const cfg = buildTour(pageType);

    // Filter out steps whose explicit target selector is hidden/missing on this viewport
    const visibleSteps = cfg.steps.filter((s) => s.target === null || resolveTarget(s.target) !== null);
    if (visibleSteps.length === 0) return;

    if (!force && cfg.doneKey && safeGet(localStorage, cfg.doneKey) === "1") {
      return;
    }

    ensureOverlay();
    active = {
      tourKey: cfg.tourKey,
      doneKey: cfg.doneKey,
      badge: cfg.badge,
      nextChain: cfg.nextChain,
      steps: visibleSteps,
      idx: 0,
    };

    const root = document.getElementById("wt-root");
    root.classList.add("is-open");
    renderStep();
  }

  function onClickDelegate(e) {
    const trigger = e.target.closest("#rt-tour-trigger, .wt-start-tour");
    if (!trigger) return;
    e.preventDefault();
    closeTour(false);
    startTourForCurrentPage(true);
  }

  function bootTour() {
    // Close any open tour overlay from previous instant-navigation page
    if (active) {
      active = null;
      const root = document.getElementById("wt-root");
      if (root) root.classList.remove("is-open");
    }
    if (pendingStartTimer) {
      clearTimeout(pendingStartTimer);
      pendingStartTimer = null;
    }

    const pageType = detectPageType();
    const chained = safeGet(sessionStorage, KEYS.chain);
    if (chained && chained === pageType) {
      safeRemove(sessionStorage, KEYS.chain);
      pendingStartTimer = setTimeout(() => startTourForCurrentPage(true), 320);
      return;
    }

    // Auto-start Spotlight tour on first visit per context (Home, Realistic Track, General/Lesson)
    const cfg = buildTour(pageType);
    if (cfg.doneKey && safeGet(localStorage, cfg.doneKey) !== "1") {
      pendingStartTimer = setTimeout(() => startTourForCurrentPage(false), 450);
    }
  }

  document.addEventListener("click", onClickDelegate);

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(bootTour);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTour);
  } else {
    bootTour();
  }
})();
