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
        badge: "جولة البداية",
        nextChain: { label: "أكمل بجولة المسار الواقعي", chainKey: "realistic_index", url: base + "realistic/index.html" },
        steps: [
          {
            target: null,
            title: "مرحبًا بك في منصة web-app-sec",
            body: "هذه الجولة <strong>اختيارية تمامًا</strong> ولا تُفتح تلقائيًا بعد الآن. يمكنك البدء من المسار المنهجي (L0–L6) أو المسار الواقعي (90 يومًا: طبّق ← افشل ← اقرأ).",
          },
          {
            target: "#ux-topbar",
            title: "شريط السياق والمؤقت العابر للصفحات",
            body: "يُريك وضعك الحالي دائمًا، ومؤقت الجلسة الحي الذي لا يصفّر عند التنقل، وزر فتح درج <strong>سجل الفشل (R4)</strong> من أي صفحة.",
          },
          {
            target: searchSel,
            title: "بحث فوري (دون حرق الحلول)",
            body: "ابحث بالعربية أو الإنجليزية. مجلد <code>04_solutions/</code> مستبعد عمدًا من نتائج البحث لحماية تدريبك.",
          },
          {
            target: paletteSel,
            title: "الوضع الفاتح والداكن",
            body: "بدّل المظهر لراحة القراءة الطويلة.",
          },
          {
            target: "#rt-floating-toggle",
            title: "مبدّل الوضع مع حفظ موضعك",
            body: "يحفظ آخر صفحة وموضع تمرير ومحاولة عند التبديل بين المنهجي والواقعي، ويعيدك إليها فورًا عند الرجوع.",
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
            title: "مؤقت 45/10/5 بنهايات وظيفية",
            body: "نهاية <strong>45د</strong> تفتح درج السجل مُعبّأ تلقائيًا، ونهاية <strong>10د</strong> تعرض رابط الدرس المصطدم به، ونهاية <strong>5د</strong> تفتح إعادة الاشتقاق.",
          },
          {
            target: "#rt-scorecard-app",
            title: "المقياس الأسبوعي المشتق تلقائيًا",
            body: "كل محاولة تحفظها في درج <code>R4</code> تحدّث هذه العدّادات دون إدخال مزدوج — والتصحيح اليدوي للاستثناء فقط.",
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
            body: "ابحث بـ <code>L1-B04</code> أو <code>LSN-016</code>، وصفِّ الصفوف حسب الحالة (لم يبدأ / محاولة / عالق / أُنجز).",
          },
          {
            target: "tr.bm-row",
            title: "حالة لكل صف + زر سجّل + التالي الآلي",
            body: "كل صف له رابط دائم <code>#b-...</code> وعدّاد <code>x/3</code>. عند بلوغ 3 محاولات تتحول الحالة إلى <strong>عالق</strong> ويقترح عليك الدرس المطابق.",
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
            title: "شريط تقدّم البوابة الجزئي",
            body: "يعرض حالتك الحقيقية (<code>x / 6</code>) ويحفظها تلقائيًا في متصفحك مع تصدير/استيراد JSON.",
          },
          {
            target: ".rt-gate-list .rt-gate-item",
            title: "كل شرط ومعه «لماذا هذا الشرط؟»",
            body: "علّم الشرط فقط بعد تنفيذه فعليًا، وعند <bdi dir=\"ltr\"><strong>6 / 6</strong></bdi> تظهر بطاقة «ما تغيّر الآن» ورابط صفوف L4.",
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
            body: "اضغط <strong>أضف محاولة</strong> لفتح الدرج <code>R4</code>، أو نزّل السجل كـ Markdown أو نسخة JSON كاملة.",
          },
          {
            target: "#rt-log-entries-app",
            title: "سجلك الحي المربوط بالمصفوفة",
            body: "تظهر هنا جميع محاولاتك المرتبطة بأكواد المصفوفة والمقياس الأسبوعي.",
          },
        ],
      };
    }

    if (pageType === "lesson") {
      return {
        badge: realistic ? "جولة الدرس (واقعي)" : "جولة الدرس",
        nextChain: null,
        steps: [
          {
            target: "#ux-topbar",
            title: realistic ? "شريط السياق يمنع طردك من الواقعي" : "الموضع الحالي والمؤقت",
            body: realistic
              ? "يُريك رقم محاولتك الحالية ورابط الرجوع المباشر إلى صفك في المصفوفة — لم تعد تغادر الوضع الواقعي."
              : "يتتبع موضعك داخل المنهج ويمنحك المؤقت ودرج السجل في كل صفحة.",
          },
          {
            target: "#ux-action-footer",
            title: "شريط التنقل الختامي المسمّى + أنجزت",
            body: "«السابقة» تعود دائمًا للدرس السابق نفسه لا لفحصه الذاتي، و«التالية» تذكر اسم الوجهة والموضع، وزر <strong>أنجزت</strong> يملأ علامتك في القائمة الجانبية.",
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
          title: "شريط الوضع والمؤقت وسجل الفشل",
          body: "يعرض وضعك الحالي دائمًا والمؤقت المستمر عبر الصفحات وزر فتح درج <code>R4</code>.",
        },
        {
          target: searchSel,
          title: "بحث فوري (الحلول مستبعدة)",
          body: "ابحث بالعربية أو الإنجليزية دون ظهور ملفات <code>04_solutions/</code>.",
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
