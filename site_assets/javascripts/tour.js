/* Optional RTL Spotlight Tour (never auto-opens, zero overlap positioning).
 * Launched strictly via the floating `؟` button or `.wt-start-tour` buttons.
 */
(function () {
  "use strict";

  const KEYS = {
    mode: "websec_track_mode",
    chain: "websec_tour_chain_v2",
  };

  let active = null;
  let rafId = null;
  let syncTimers = [];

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
    if (window.WebSecState) return window.WebSecState.siteBaseUrl();
    const p = window.location.pathname;
    if (p.includes("/realistic/")) return window.location.origin + p.split("/realistic/")[0] + "/";
    if (p.includes("/websec-bb-course/")) return window.location.origin + p.split("/websec-bb-course/")[0] + "/";
    const idx = p.lastIndexOf("/");
    return window.location.origin + (idx >= 0 ? p.slice(0, idx + 1) : "/");
  }

  function isRealisticMode() {
    if (window.WebSecState) return window.WebSecState.getState().mode === "realistic";
    return window.location.pathname.includes("/realistic/") || safeGet(localStorage, KEYS.mode) === "realistic";
  }

  function detectPageType() {
    const p = window.location.pathname;
    if (p === "/" || p.endsWith("/index.html") && !p.includes("/realistic/") && !p.includes("/websec-bb-course/")) return "home";
    if (p.includes("/realistic/blind-matrix")) return "realistic_blind";
    if (p.includes("/realistic/live-gate-and-rules")) return "realistic_gate";
    if (p.includes("/realistic/failure-log")) return "realistic_log";
    if (p.includes("/realistic/")) return "realistic_index";
    if (p.includes("/03_assessments/gates/")) return "gate";
    if (p.includes("/04_solutions/")) return "solutions";
    if (p.endsWith("/exercises.html") || p.endsWith("/self-check.html")) return "exercises";
    if (p.endsWith("/lesson.html")) return "lesson";
    if (p.includes("youtube-guide")) return "youtube";
    return "general";
  }

  function isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" && r.width > 8 && r.height > 8;
  }

  function resolveTarget(target) {
    if (!target) return null;
    const list = Array.isArray(target) ? target : [target];
    for (let i = 0; i < list.length; i += 1) {
      const els = document.querySelectorAll(list[i]);
      for (let j = 0; j < els.length; j += 1) {
        if (isVisible(els[j])) return els[j];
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
    const paletteSel = ['form.md-header__option[data-md-component="palette"]', ".md-header__option"];

    if (pageType === "home") {
      return {
        badge: "جولة البداية (محدّثة)",
        nextChain: { label: "أكمل بجولة المسار الواقعي", chainKey: "realistic_index", url: base + "realistic/index.html" },
        steps: [
          {
            target: null,
            title: "مرحبًا بك في منصة web-app-sec (منهج الصيد الفعلي)",
            body: "هذه الجولة <strong>اختيارية تمامًا</strong> ولا تُفتح تلقائيًا. تحوّل الكورس إلى <strong>Hunting-First</strong>: طلبات <code>HTTP</code> خام، مختبرات محددة، <code>Rubric 0–18</code>، وتخرّج <code>CAP-03</code> يشترط قبول خلل حي واحد على الأقل.",
          },
          {
            target: "#ux-topbar",
            title: "شريط السياق + المؤقت + سؤال AI (10د)",
            body: "يُريك وضعك الحالي والمؤقت العابر للصفحات، وزر <strong>سؤال AI (10د)</strong> مع فحص <code>OPSEC</code> تلقائي قبل النسخ، ودرج <strong>سجل الفشل (R4)</strong> من أي صفحة.",
          },
          {
            target: ["#home-hunting-pillars + .grid.cards", "#hunting-first + .grid.cards"],
            title: "ركائز الصيد الجديدة المدمجة في المسارين",
            body: "تصل مباشرةً إلى <strong>التخصصات الـ 12</strong>، <strong>Stack 2026</strong> (<code>RSC</code>/<code>Federation</code>/<code>SCIM</code>/<code>AI</code>)، <strong>مختبرات الباني</strong> و<code>Playbook</code> الأدوات، <strong>مكتبة 54 تقريرًا</strong>، <strong>المجتمعات البشرية</strong>، و<strong>TeamDesk-Noisy</strong>.",
          },
          {
            target: searchSel,
            title: "بحث فوري (دون حرق الحلول)",
            body: "ابحث بالعربية أو الإنجليزية. مجلد <code>04_solutions/</code> مستبعد عمدًا من نتائج البحث لحماية تدريبك.",
          },
          {
            target: "#ux-checklist-trigger",
            title: "هل أنت تائه؟ ابدأ بالمهام (%)",
            body: "كبسولة <strong>المهام (%)</strong> تغطي الآن <strong>الموقع كاملًا</strong> في قائمتَين منفصلتَين 100%: <strong>المنهجي</strong> و<strong>الواقعي</strong> (كل الدروس + المختبرات <code>LAB-001..020</code> + مشاريع الباني الـ 4 + دفعات الـ 54 تقريرًا + 4 مراجعات أقران + التخرج). تظهر <strong>5 مهام فقط</strong>: #1 مفعّلة مع روابط التمارين وحقل دليل الإنجاز، و<strong>#2–#5 مقفلة رمادية</strong>.",
          },
          {
            target: "#rt-floating-toggle",
            title: "مبدّل الوضع مع حفظ موضعك",
            body: "يحفظ آخر صفحة وموضع تمرير ومحاولة عند التبديل بين المنهجي والواقعي، ويعيدك إليها فورًا — ويبدّل لون وقائمة زر <strong>المهام</strong> تلقائيًا.",
          },
        ],
      };
    }

    if (pageType === "realistic_index") {
      return {
        badge: "جولة الواقعي (1/4)",
        nextChain: { label: "التالي: المصفوفة العمياء", chainKey: "realistic_blind", url: base + "realistic/blind-matrix.html" },
        steps: [
          {
            target: "#rt-timer-app",
            title: "مؤقت 45/10/5 — دورة الـ 90 يومًا بوضوح",
            body: "<strong>90 يومًا</strong> هي دورة التأسيس للوصول للصيد الأعمى وأول <code>VDP</code> مقبول (وليست وعدًا بدخل). نهاية <strong>45د</strong> تفتح <code>R4</code> مُعبّأ تلقائيًا، و<strong>10د</strong> تعرض الدرس المصطدم به، و<strong>5د</strong> تفتح إعادة الاشتقاق.",
          },
          {
            target: "#rt-scorecard-app",
            title: "المقياس الأسبوعي المشتق تلقائيًا",
            body: "كل محاولة في <code>R4</code> تحدّث هذه العدّادات دون إدخال مزدوج. كما أن فتح الفحص الذاتي التشخيصي في <code>L0</code> يحدّث بطاقة الاستئناف دون زيادة عدّاد دروس الاصطدام.",
          },
          {
            target: "#rt-hunting-pillars + .grid.cards",
            title: "محطات الصيد الجديدة في موضعها بالرحلة",
            body: "<strong>L1:</strong> <code>Playbook</code> + <code>TeamDesk-Noisy</code> · <strong>L2:</strong> مختبرات الباني + التخصصات الـ 12 · <strong>L3/L4:</strong> <code>Stack 2026</code> + <code>Delta Recon</code> · <strong>L5/CAP-03:</strong> 54 تقريرًا + المجتمعات البشرية (4 مراجعات).",
          },
          {
            target: "#ux-checklist-trigger",
            title: "هل أنت تائه؟ ابدأ مهام الواقعي (%)",
            body: "قائمة <strong>الواقعي</strong> مستقلة 100% وتغطي كل مختبرات <code>LAB-001..020</code> ودفعات الـ 54 تقريرًا ومشاريع الباني الـ 4 و4 مراجعات أقران (بلا حرق عناوين!). <strong>#1 مفعّلة و#2–#5 مقفلة</strong> مع دليل إنجاز إلزامي في الخطوات الحاسمة.",
          },
        ],
      };
    }

    if (pageType === "realistic_blind") {
      return {
        badge: "جولة الواقعي (2/4)",
        nextChain: { label: "التالي: بوابة الهدف الحي", chainKey: "realistic_gate", url: base + "realistic/live-gate-and-rules.html" },
        steps: [
          {
            target: "#bm-toolbar",
            title: "تصفية وبحث سريعان بالرمز الموحد",
            body: "ابحث بـ <code>L1-B04</code> أو <code>LSN-016</code>، وصفِّ الصفوف حسب الحالة (لم يبدأ / محاولة / عالق / أُنجز) مع تصدير/استيراد JSON.",
          },
          {
            target: "tr.bm-row",
            title: "حالة لكل صف + حارس مرن + مسودة مشتركة",
            body: "كل صف له رابط دائم <code>#b-...</code> وعدّاد <code>x/3</code>. قبل فتح مختبر جديد دون ملاحظة يظهر <strong>حارس مرن</strong> (تذكير + تجاوز بالسبب)، ومسودة <code>R4</code> مشتركة لحماية ملاحظاتك.",
          },
          {
            target: "#ux-open-ai-helper",
            title: "قاعدة 10 دقائق قبل AI (+ OPSEC)",
            body: "إذا علقت عند <code>3/3</code> فهذا الزر ينسّق فرضيتك، ويذكّرك بقاعدة الـ 10 دقائق مع فحص <code>OPSEC</code> تلقائي لمنع تسريب بيانات البرامج الحية.",
          },
        ],
      };
    }

    if (pageType === "realistic_gate") {
      return {
        badge: "جولة الواقعي (3/4)",
        nextChain: { label: "التالي: سجل الفشل", chainKey: "realistic_log", url: base + "realistic/failure-log.html" },
        steps: [
          {
            target: ".rt-gate-head",
            title: "شريط التقدّم + تحذير مرن قبل VDP",
            body: "يعرض حالتك (<code>x / 6</code>) ويحفظها تلقائيًا. إن علّمت خيار <strong>«هدف حي (VDP)»</strong> في <code>R4</code> قبل <bdi dir=\"ltr\">6 / 6</bdi> يظهر تحذير مرن يسمح بالتسجيل ويذكّرك بالأمان.",
          },
          {
            target: ".rt-gate-list .rt-gate-item",
            title: "كل شرط + TeamDesk-Noisy + الانطلاق المركّز",
            body: "الشرط <code>g6</code> يشمل الآن <strong>TeamDesk-Noisy</strong> ضد الإنذارات الكاذبة. عند <bdi dir=\"ltr\"><strong>6 / 6</strong></bdi> تُفتح بطاقة الانتقال نحو شريحة تخصص واحدة مع <code>Stack 2026</code> و<code>Delta Recon</code>.",
          },
        ],
      };
    }

    if (pageType === "realistic_log") {
      return {
        badge: "جولة الواقعي (4/4)",
        nextChain: null,
        steps: [
          {
            target: ".rt-actions-row",
            title: "إضافة محاولة أو تصدير السجل",
            body: "اضغط <strong>أضف محاولة</strong> لفتح الدرج <code>R4</code> (بفحص <code>OPSEC</code> ومسودة مشتركة)، أو نزّل السجل كـ Markdown أو نسخة JSON كاملة.",
          },
          {
            target: ".rt-log-toolbar",
            title: "بحث وتصفية ومراجعات اليوم التالي",
            body: "صفِّ محاولاتك بين <strong>النشطة</strong> و<strong>تحتاج إعادة اشتقاق</strong> و<strong>المؤرشفة</strong>. عند وجود مراجعات مستحقة يظهر تنبيه أعلى السجل تلقائيًا.",
          },
          {
            target: "#rt-log-entries-app",
            title: "سجل يحمي النزاهة بلا حذف صامت",
            body: "يمكنك <strong>تعديل</strong> النص وتفعيل <strong>إعادة الاشتقاق</strong> على نفس المحاولة، أو الأرشفة مع سبب (لا حذف صامت لتصفير <code>3/3</code>). قارن محاولاتك العالقة بمكتبة <strong>54 تقريرًا</strong> والمجتمعات.",
          },
        ],
      };
    }

    if (pageType === "lesson") {
      return {
        badge: realistic ? "جولة الدرس (واقعي)" : "جولة الدرس (محدّثة)",
        nextChain: null,
        steps: [
          {
            target: "#ux-topbar",
            title: realistic ? "شريط السياق + AI (10د) + رجوع للمصفوفة" : "الموضع الحالي + المؤقت + AI (10د)",
            body: realistic
              ? "يُريك رقم محاولتك ورابط الرجوع المباشر إلى صفك، مع المؤقت وزر <strong>سؤال AI (10د)</strong> المفحوص أمنيًا ودرج <code>R4</code>."
              : "يتتبع موضعك داخل المنهج (ودروس <code>L2</code>/<code>L3</code> الآن معمّقة بنهج <code>Hunting-First</code> بـ <code>HTTP</code> خام وأدوات وتقارير حقيقية).",
          },
          {
            target: "#ux-hyp-banner",
            title: "لافتة فرضيتك السابقة",
            body: "تذكّرك بما اختبرته قبل فتح الدرس لتقرأ موضع الاصطدام فقط (5 دقائق) ثم تحدّث تصورك وترجع للمصفوفة.",
          },
          {
            target: "#ux-action-footer",
            title: "تنقل مسمّى يمر بالبوابات + أنجزت",
            body: "«السابقة» تعود للدرس السابق نفسه، و«التالية» تذكر اسم الوجهة وتمرّ ببوابات <code>G-L0..G-L5</code> دون تخطيها، وزر <strong>أنجزت</strong> يحفظ تقدمك الفعلي.",
          },
        ],
      };
    }

    if (pageType === "exercises") {
      return {
        badge: realistic ? "جولة التمارين (واقعي)" : "جولة التمارين",
        nextChain: null,
        steps: [
          {
            target: "#ux-hyp-banner",
            title: "لافتة فرضية مصغّرة من سطر واحد",
            body: "في الوضع الواقعي تظهر هنا نسختها المصغّرة: رمز السطح والمحاولة وزر <strong>رجوع للمصفوفة</strong> و<strong>سجّل (R4)</strong> دون إزعاج أثناء التطبيق.",
          },
          {
            target: "#ux-topbar",
            title: "طبّق أولًا ثم التقط الدليل الخام",
            body: "التمارين الأساسية الآن بنهج <strong>استغل في المختبر ← التقط الدليل الخام ← اكتب ملخص Triage</strong> (الإصلاح بونص اختياري)، ومعك زر <strong>سؤال AI (10د)</strong> إذا علقت.",
          },
          {
            target: "#ux-action-footer",
            title: "العودة للشرح أو الفحص الذاتي",
            body: "تنقّل مباشرةً بين الدرس والتمارين والفحص الذاتي مع حفظ موضعك.",
          },
        ],
      };
    }

    if (pageType === "gate") {
      return {
        badge: "جولة البوابة (Rubric 0–18)",
        nextChain: null,
        steps: [
          {
            target: "#ux-action-footer",
            title: "نموذج Rubric 0–18 التفاعلي (Hunting-First)",
            body: "الاكتشاف (<code>0–6</code>، حد أدنى 4) + الدليل الخام (<code>0–6</code>، حد أدنى 4) = <strong>12/18</strong>، السلامة = <code>2</code>، والاجتياز <strong>≥ 14/18</strong>. <strong>الإصلاح بونص اختياري بلا نقض!</strong>",
          },
          {
            target: "#ux-topbar",
            title: "بعد الاجتياز: نحو التحديات الواقعية",
            body: "بعد <code>G-L1</code> انتقل إلى <strong>TeamDesk-Noisy</strong>. وعند التخرّج في <code>CAP-03</code> يلزم برنامج واحد، ميزتان، <code>30+</code> ساعة، <strong>تقرير حي واحد مقبول</strong>، و4 مراجعات أقران لمختبرات محلية.",
          },
        ],
      };
    }

    return {
      badge: realistic ? "جولة سياقية (واقعي)" : "جولة سياقية",
      nextChain: null,
      steps: [
        {
          target: "#ux-topbar",
          title: "شريط الوضع + المؤقت + AI (10د) + R4",
          body: "يعرض وضعك الحالي والمؤقت المستمر، مع <strong>سؤال AI (10د)</strong> بفحص <code>OPSEC</code> وزر فتح درج <code>R4</code>.",
        },
        {
          target: searchSel,
          title: "بحث فوري (الحلول مستبعدة)",
          body: "ابحث بالعربية أو الإنجليزية دون ظهور ملفات <code>04_solutions/</code> (ابحث عن <code>Stack 2026</code> أو <code>TeamDesk-Noisy</code> أو <code>Autorize</code>).",
        },
        {
          target: "#ux-checklist-trigger",
          title: "زر المهام (%): دليلك خطوة بخطوة",
          body: "يفتح قائمة مهام المسار الحالي فقط (منفصلة 100% بين المنهجي والواقعي): <strong>#1 مفعّلة و#2–#5 مقفلة</strong> مع مبدّل تخصصات متعدد يحفظ كل ملاحظاتك.",
        },
        {
          target: "#rt-floating-toggle",
          title: "بدّل المسار مع حفظ موضعك",
          body: "ينقلك إلى المسار الآخر ويعيدك لنفس النقطة عند الرجوع.",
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
      '    <button type="button" class="wt-btn wt-btn-ghost" id="wt-skip">إغلاق</button>' +
      '    <div class="wt-nav-btns">' +
      '      <button type="button" class="wt-btn wt-btn-ghost" id="wt-prev">السابق</button>' +
      '      <button type="button" class="wt-btn wt-btn-primary" id="wt-next">التالي</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(root);

    document.getElementById("wt-close").onclick = () => closeTour(false);
    document.getElementById("wt-skip").onclick = () => closeTour(false);
    document.getElementById("wt-prev").onclick = () => moveStep(-1);
    document.getElementById("wt-next").onclick = () => {
      if (!active) return;
      if (active.idx < active.steps.length - 1) {
        moveStep(1);
      } else if (active.nextChain) {
        const ch = active.nextChain;
        safeSet(sessionStorage, KEYS.chain, ch.chainKey);
        closeTour(true);
        window.location.href = ch.url;
      } else {
        closeTour(false);
      }
    };

    window.addEventListener("resize", schedulePosition, { passive: true });
    window.addEventListener("scroll", schedulePosition, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return root;
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.key === "Escape") closeTour(false);
    else if (e.key === "ArrowLeft" && active.idx < active.steps.length - 1) {
      e.preventDefault();
      moveStep(1);
    } else if (e.key === "ArrowRight" && active.idx > 0) {
      e.preventDefault();
      moveStep(-1);
    }
  }

  function clearSyncTimers() {
    syncTimers.forEach((id) => clearTimeout(id));
    syncTimers = [];
  }

  function closeTour(keepChain) {
    clearSyncTimers();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (!keepChain) safeRemove(sessionStorage, KEYS.chain);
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

  /* Zero-overlap placement: tests Below, Above, Right, Left, then docks cleanly to viewport corner. */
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
    const pad = 6;
    const gap = 14;
    const margin = 12;

    tip.style.maxWidth = Math.min(350, vw - margin * 2) + "px";

    if (!el) {
      spot.style.display = "none";
      dim.style.display = "block";
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      tip.style.top = Math.max(margin, Math.round((vh - th) / 2)) + "px";
      tip.style.left = Math.max(margin, Math.round((vw - tw) / 2)) + "px";
      return;
    }

    dim.style.display = "none";
    spot.style.display = "block";

    const rect = el.getBoundingClientRect();
    const sTop = Math.max(4, rect.top - pad);
    const sLeft = Math.max(4, rect.left - pad);
    const sWidth = Math.min(vw - sLeft - 4, rect.width + pad * 2);
    const sHeight = Math.min(vh - sTop - 4, rect.height + pad * 2);
    const sBottom = sTop + sHeight;
    const sRight = sLeft + sWidth;

    spot.style.top = sTop + "px";
    spot.style.left = sLeft + "px";
    spot.style.width = Math.max(24, sWidth) + "px";
    spot.style.height = Math.max(24, sHeight) + "px";

    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const centerX = Math.max(margin, Math.min(vw - tw - margin, sLeft + sWidth / 2 - tw / 2));
    const centerY = Math.max(margin, Math.min(vh - th - margin, sTop + sHeight / 2 - th / 2));

    let placed = null;
    // 1. Below
    if (sBottom + gap + th <= vh - margin) {
      placed = { top: sBottom + gap, left: centerX };
    }
    // 2. Above
    else if (sTop - gap - th >= margin) {
      placed = { top: sTop - gap - th, left: centerX };
    }
    // 3. Right side (outside target horizontally)
    else if (sRight + gap + tw <= vw - margin) {
      placed = { top: centerY, left: sRight + gap };
    }
    // 4. Left side (outside target horizontally)
    else if (sLeft - gap - tw >= margin) {
      placed = { top: centerY, left: sLeft - gap - tw };
    }
    // 5. Fallback for very large targets covering the viewport: dock compactly at bottom corner
    // If target itself exceeds 62% of viewport height, keep tooltip neatly at bottom above floating dock
    else {
      const dockRight = sLeft < vw / 2;
      placed = {
        top: Math.max(margin, vh - th - 72),
        left: vw < 520 ? Math.max(margin, Math.round((vw - tw) / 2)) : (dockRight ? vw - tw - margin : margin),
      };
    }

    tip.style.top = Math.round(placed.top) + "px";
    tip.style.left = Math.round(placed.left) + "px";
  }

  function renderStep() {
    if (!active) return;
    clearSyncTimers();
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
    prevBtn.style.visibility = active.idx === 0 ? "hidden" : "visible";
    nextBtn.textContent = active.idx === total - 1 ? (active.nextChain ? active.nextChain.label : "إنهاء") : "التالي";

    const el = resolveTarget(step.target);
    if (el && !isFixedOrSticky(el)) {
      try {
        const vh = window.innerHeight;
        const r = el.getBoundingClientRect();
        const headerEl = document.querySelector(".md-header");
        const headerH = headerEl ? headerEl.getBoundingClientRect().height : 56;
        // On narrow screens or tall targets, scroll near top so the tooltip fits cleanly below without overlap
        if (window.innerWidth <= 640 || r.height > vh * 0.2 || vh < 720) {
          const targetTop = Math.max(0, window.scrollY + r.top - headerH - 18);
          window.scrollTo({ top: targetTop, behavior: "auto" });
        } else {
          el.scrollIntoView({ behavior: "auto", block: "center", inline: "nearest" });
        }
      } catch (_) {}
      [60, 180, 360].forEach((ms) => syncTimers.push(setTimeout(positionCurrent, ms)));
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

  function startTourForCurrentPage() {
    const cfg = buildTour(detectPageType());
    const visibleSteps = cfg.steps.filter((s) => s.target === null || resolveTarget(s.target) !== null);
    if (!visibleSteps.length) return;
    ensureOverlay();
    active = { badge: cfg.badge, nextChain: cfg.nextChain, steps: visibleSteps, idx: 0 };
    document.getElementById("wt-root").classList.add("is-open");
    renderStep();
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("#rt-tour-trigger, .wt-start-tour");
    if (!trigger) return;
    e.preventDefault();
    closeTour(false);
    startTourForCurrentPage();
  });

  function bootTour() {
    closeTour(true);
    const chained = safeGet(sessionStorage, KEYS.chain);
    if (chained && chained === detectPageType()) {
      safeRemove(sessionStorage, KEYS.chain);
      syncTimers.push(setTimeout(startTourForCurrentPage, 250));
    }
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(bootTour);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTour);
  } else {
    bootTour();
  }
})();
