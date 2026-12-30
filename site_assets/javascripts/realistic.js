/* Realistic Track interactive helpers for MkDocs Material (no external deps).
 * Compatible with navigation.instant via document$.subscribe.
 */
(function () {
  "use strict";

  const STORE = {
    mode: "websec_track_mode",
    score: "websec_rt_scorecard_v1",
    gate: "websec_rt_live_gate_v1",
  };

  const PHASES = [
    {
      id: "target",
      mins: 45,
      label: "المرحلة 1: اختبر الهدف وسجّل فرضياتك — لا تفتح أي درس أو فيديو الآن.",
    },
    {
      id: "log",
      mins: 10,
      label: "المرحلة 2: وثّق ما جرّبته، رد فعل النظام، وفرضيتك القادمة في failure-log.md.",
    },
    {
      id: "lesson",
      mins: 5,
      label: "المرحلة 3: افتح الدرس المطلوب على موضع الاصطدام فقط ثم أغلقه.",
    },
  ];

  const FAILURE_LOG_TEMPLATE = `# سجل الفشل والفرضيات (failure-log.md)

## محاولة رقم: [001] — التاريخ: [YYYY-MM-DD]
- **الهدف / الرمز:** [مثال: L1-B04 أو Mystery Lab #12 أو VDP Feature: Export]
- **هل اجتزت بوابة Scope/OPSEC؟** [محلي معزول / نعم موثّق]
- **المدة المستغرقة:** [45 دقيقة] — **رقم المحاولة على هذا السطح:** [1 / 2 / 3]
- **الفرضية قبل التجربة:** [ما الذي توقعت أن ينكسر أو يتجاوز حد الثقة؟]
- **المتغير الوحيد الذي غيّرته:** [مثال: تبديل معرّف الحساب / صيغة تصدير / ترويسة Accept]
- **رد فعل النظام الفعلي:** [Status Code + الفرق في Body/Headers/State بعد التطبيع]
- **لماذا فشلت (أو نجحت) الفرضية؟** [هل وُجد ضابط دفاعي منعها؟ أم خطأ في فهمي للتدفق؟]
- **الفرضية القادمة أو قرار التوقف:** [استمرار / توقف بقاعدة 3 محاولات / فتح الدرس المطلوب]
- **الدرس الذي فُتح بعد الاصطدام (إن وُجد):** [LSN-xxx — سطر واحد عما كان ناقصًا عندي]
- **إعادة الاشتقاق من الذاكرة (اليوم التالي):** [نجحت / أحتاج إعادة]
`;

  // Global timer state so switching tabs/SPA doesn't break cleanly
  let timerInterval = null;
  let phaseIndex = 0;
  let remainingSec = PHASES[0].mins * 60;
  let timerRunning = false;

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      /* ignore storage errors */
    }
  }

  function siteBaseUrl() {
    const p = window.location.pathname;
    if (p.includes("/realistic/")) return window.location.origin + p.split("/realistic/")[0] + "/";
    if (p.includes("/websec-bb-course/")) return window.location.origin + p.split("/websec-bb-course/")[0] + "/";
    const idx = p.lastIndexOf("/");
    return window.location.origin + (idx >= 0 ? p.slice(0, idx + 1) : "/");
  }

  function isRealisticPath() {
    return window.location.pathname.includes("/realistic/");
  }

  function injectSideToggle() {
    let dock = document.getElementById("rt-fab-dock");
    if (!dock) {
      dock = document.createElement("div");
      dock.id = "rt-fab-dock";
      dock.className = "rt-fab-dock";
      document.body.appendChild(dock);
    }

    let btn = document.getElementById("rt-floating-toggle");
    if (!btn) {
      btn = document.createElement("a");
      btn.id = "rt-floating-toggle";
      btn.className = "rt-floating-toggle";
      btn.setAttribute("role", "button");
      dock.appendChild(btn);
    }

    let tourBtn = document.getElementById("rt-tour-trigger");
    if (!tourBtn) {
      tourBtn = document.createElement("button");
      tourBtn.id = "rt-tour-trigger";
      tourBtn.type = "button";
      tourBtn.className = "rt-tour-trigger";
      tourBtn.setAttribute("aria-label", "بدء الجولة التعريفية لهذه الصفحة");
      tourBtn.title = "جولة تعريفية تفاعلية لهذه الصفحة";
      tourBtn.textContent = "؟";
      dock.appendChild(tourBtn);
    }

    const base = siteBaseUrl();
    const inRealistic = isRealisticPath();
    if (inRealistic) {
      try {
        localStorage.setItem(STORE.mode, "realistic");
      } catch (_) {}
      btn.href = base + "websec-bb-course/00_START_HERE.html";
      btn.classList.add("is-realistic");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.805 5 19s.55-.988 1.012-1H21V4c0-1.103-.897-2-2-2m0 14H5V5c0-.806.55-.988 1-1h13z"/></svg>' +
        "<span>المسار المنهجي</span>";
      btn.title = "العودة إلى المسار المنهجي المتسلسل";
      btn.onclick = function () {
        try {
          localStorage.setItem(STORE.mode, "structured");
        } catch (_) {}
      };
    } else {
      btn.href = base + "realistic/index.html";
      btn.classList.remove("is-realistic");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2m0 18a8 8 0 1 1 8-8 8.009 8.009 0 0 1-8 8m0-14a6 6 0 1 0 6 6 6.007 6.007 0 0 0-6-6m0 10a4 4 0 1 1 4-4 4.005 4.005 0 0 1-4 4m0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2"/></svg>' +
        "<span>المسار الواقعي</span>";
      btn.title = "التبديل إلى المسار الواقعي (طبّق ← افشل ← اقرأ)";
      btn.onclick = function () {
        try {
          localStorage.setItem(STORE.mode, "realistic");
        } catch (_) {}
      };
    }
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 660;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 350);
    } catch (_) {
      /* ignore audio block */
    }
  }

  function initTimer() {
    const app = document.getElementById("rt-timer-app");
    if (!app) return;
    const display = document.getElementById("rt-timer-display");
    const label = document.getElementById("rt-timer-label");
    const btnStart = document.getElementById("rt-timer-start");
    const btnPause = document.getElementById("rt-timer-pause");
    const btnReset = document.getElementById("rt-timer-reset");
    const btnNext = document.getElementById("rt-timer-next");
    const tabs = app.querySelectorAll(".rt-phase-btn");

    function format(sec) {
      const m = String(Math.floor(sec / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      return m + ":" + s;
    }

    function render() {
      display.textContent = format(remainingSec);
      label.textContent = PHASES[phaseIndex].label;
      tabs.forEach((t, idx) => t.classList.toggle("is-active", idx === phaseIndex));
    }

    function stopInterval() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      timerRunning = false;
    }

    function setPhase(idx) {
      stopInterval();
      phaseIndex = (idx + PHASES.length) % PHASES.length;
      remainingSec = PHASES[phaseIndex].mins * 60;
      render();
    }

    tabs.forEach((tab, idx) => {
      tab.onclick = () => setPhase(idx);
    });

    btnStart.onclick = () => {
      if (timerRunning) return;
      timerRunning = true;
      timerInterval = setInterval(() => {
        if (!document.getElementById("rt-timer-display")) {
          stopInterval();
          return;
        }
        remainingSec -= 1;
        if (remainingSec <= 0) {
          beep();
          if (phaseIndex < PHASES.length - 1) {
            phaseIndex += 1;
            remainingSec = PHASES[phaseIndex].mins * 60;
          } else {
            remainingSec = 0;
            stopInterval();
            label.textContent = "أحسنت! انتهت ساعة التركيز — أغلق المرجع وسجّل مراجعتك.";
            display.textContent = "00:00";
            return;
          }
        }
        render();
      }, 1000);
    };

    btnPause.onclick = () => stopInterval();
    btnReset.onclick = () => setPhase(phaseIndex);
    btnNext.onclick = () => setPhase(phaseIndex + 1);

    render();
  }

  function initScorecard() {
    const app = document.getElementById("rt-scorecard-app");
    if (!app) return;
    const defaults = {
      hypotheses: 0,
      liveAttempts: 0,
      cleanReports: 0,
      retrievals: 0,
      lessonsRead: 0,
    };
    const state = Object.assign({}, defaults, loadJSON(STORE.score, defaults));
    const alertBox = document.getElementById("rt-score-alert");

    function render() {
      Object.keys(defaults).forEach((k) => {
        const el = document.getElementById("rt-m-" + k);
        if (el) el.textContent = String(state[k] || 0);
      });
      const activeTotal =
        (state.hypotheses || 0) +
        (state.liveAttempts || 0) +
        (state.cleanReports || 0) +
        (state.retrievals || 0);
      if ((state.lessonsRead || 0) >= 3 && activeTotal === 0) {
        alertBox.hidden = false;
        alertBox.textContent =
          "تنبيه صريح: عدد الدروس يرتفع بينما الفرضيات والتقارير وإعادة الاشتقاق = 0 — أنت تتفرج الآن. أوقف القراءة وافتح هدفًا.";
      } else if (activeTotal >= 5) {
        alertBox.hidden = false;
        alertBox.textContent =
          "ممتاز: نشاطك العملي يتقدم فعليًا. حافظ على قاعدة إعادة الاشتقاق من الذاكرة في اليوم التالي.";
      } else {
        alertBox.hidden = true;
      }
    }

    app.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.onclick = () => {
        const m = btn.getAttribute("data-metric");
        const d = parseInt(btn.getAttribute("data-delta"), 10);
        state[m] = Math.max(0, (state[m] || 0) + d);
        saveJSON(STORE.score, state);
        render();
      };
    });

    const resetBtn = document.getElementById("rt-score-reset");
    if (resetBtn) {
      resetBtn.onclick = () => {
        Object.keys(defaults).forEach((k) => (state[k] = 0));
        saveJSON(STORE.score, state);
        render();
      };
    }

    render();
  }

  function initGate() {
    const app = document.getElementById("rt-gate-app");
    if (!app) return;
    const checks = Array.from(app.querySelectorAll("input[data-gate]"));
    const status = document.getElementById("rt-gate-status");
    const saved = loadJSON(STORE.gate, {});

    function render() {
      const done = checks.filter((c) => c.checked).length;
      if (done === checks.length) {
        status.classList.add("is-unlocked");
        status.textContent =
          "✅ البوابة مكتملة (" +
          done +
          "/" +
          checks.length +
          "): يمكنك الانتقال لاختبار الفرضيات الهادئ والمصرح به على برنامج VDP.";
      } else {
        status.classList.remove("is-unlocked");
        status.textContent =
          "🔒 البوابة غير مكتملة (" +
          done +
          "/" +
          checks.length +
          "): التزم برسم Feature Map والتصفح السلبي والمختبرات المحلية فقط.";
      }
    }

    checks.forEach((c) => {
      const key = c.getAttribute("data-gate");
      c.checked = Boolean(saved[key]);
      c.onchange = () => {
        saved[key] = c.checked;
        saveJSON(STORE.gate, saved);
        render();
      };
    });

    render();
  }

  function initFailureLogActions() {
    const dlBtn = document.getElementById("rt-download-failure-log");
    const cpBtn = document.getElementById("rt-copy-failure-log");
    const fb = document.getElementById("rt-copy-feedback");

    if (dlBtn) {
      dlBtn.onclick = () => {
        const blob = new Blob([FAILURE_LOG_TEMPLATE], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "failure-log.md";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        if (fb) fb.textContent = "تم تنزيل failure-log.md.";
      };
    }

    if (cpBtn) {
      cpBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(FAILURE_LOG_TEMPLATE);
          if (fb) fb.textContent = "تم نسخ القالب للحافظة.";
        } catch (_) {
          if (fb) fb.textContent = "استعمل زر التنزيل أو انسخ المربع يدويًا.";
        }
      };
    }
  }

  function boot() {
    injectSideToggle();
    initTimer();
    initScorecard();
    initGate();
    initFailureLogActions();
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
