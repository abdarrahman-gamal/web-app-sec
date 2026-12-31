/* Cross-page Navigation & UX Shell for websec-bb-course.
 * Handles: Persistent mode pill & session bar, cross-page timer + phase-end actions,
 * slide-out Failure-Log Drawer (R4), Resume Card (X2), Lesson Hypothesis Banner (T-23),
 * Custom Action Footer + Mandatory Gate Card (T-04/05/06/10), Breadcrumb fix (T-07),
 * Contextual Sidebar folding & dual completion markers (T-08/09), Mode Switcher with
 * exact scroll/position restore (T-01/02), and JSON export/import bindings (T-21).
 */
(function () {
  "use strict";

  const S = () => window.WebSecState;
  const PHASE_NAMES = ["على الهدف (45د)", "failure-log (10د)", "درس الاصطدام (5د)"];
  const PHASE_PROMPTS = [
    "اختبر الهدف وسجّل فرضياتك — لا تفتح أي درس أو فيديو الآن.",
    "انتهت الـ 45 دقيقة! وثّق ما جرّبته ورد فعل النظام وفرضيتك القادمة.",
    "اقرأ موضع الاصطدام فقط (5 دقائق)، ثم أغلقه وأعد الاشتقاق غدًا.",
  ];

  let timerTick = null;
  let lastHandledEnd = null;
  let showAllLevels = false;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return m + ":" + s;
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 660;
      gain.gain.value = 0.09;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
      }, 380);
    } catch (_) {}
  }

  function showToast(html, actionLabel, onAction) {
    let box = document.getElementById("ux-toast");
    if (!box) {
      box = document.createElement("div");
      box.id = "ux-toast";
      box.className = "ux-toast";
      document.body.appendChild(box);
    }
    box.innerHTML =
      '<div class="ux-toast-body">' +
      html +
      "</div>" +
      '<div class="ux-toast-actions">' +
      (actionLabel ? '<button type="button" class="ux-btn ux-btn-primary" id="ux-toast-act">' + esc(actionLabel) + "</button>" : "") +
      '<button type="button" class="ux-btn ux-btn-ghost" id="ux-toast-close">إغلاق</button>' +
      "</div>";
    box.classList.add("is-open");
    const closeBtn = document.getElementById("ux-toast-close");
    if (closeBtn) closeBtn.onclick = () => box.classList.remove("is-open");
    const actBtn = document.getElementById("ux-toast-act");
    if (actBtn && onAction) {
      actBtn.onclick = () => {
        box.classList.remove("is-open");
        onAction();
      };
    }
  }

  /* ================= 1) Floating Dock (Mode Switcher + Tour Trigger) ================= */
  function renderFabDock() {
    const st = S().getState();
    const base = S().siteBaseUrl();
    const inRealisticPath = window.location.pathname.includes("/realistic/");

    // If entering /realistic/ explicitly, sync mode to realistic
    if (inRealisticPath && st.mode !== "realistic") {
      S().update((s) => {
        s.mode = "realistic";
      }, "sync-mode-path");
    }

    let dock = document.getElementById("rt-fab-dock");
    if (!dock) {
      dock = document.createElement("div");
      dock.id = "rt-fab-dock";
      dock.className = "rt-fab-dock";
      document.body.appendChild(dock);
    }

    let btn = document.getElementById("rt-floating-toggle");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "rt-floating-toggle";
      btn.type = "button";
      btn.className = "rt-floating-toggle";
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

    const mode = S().getState().mode;
    if (mode === "realistic") {
      btn.classList.add("is-realistic");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.805 5 19s.55-.988 1.012-1H21V4c0-1.103-.897-2-2-2m0 14H5V5c0-.806.55-.988 1-1h13z"/></svg>' +
        "<span>التبديل إلى: المنهجي</span>";
      btn.title = "الوضع الحالي: المسار الواقعي — اضغط لحفظ موضعك والانتقال للمنهجي";
    } else {
      btn.classList.remove("is-realistic");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2m0 18a8 8 0 1 1 8-8 8.009 8.009 0 0 1-8 8m0-14a6 6 0 1 0 6 6 6.007 6.007 0 0 0-6-6m0 10a4 4 0 1 1 4-4 4.005 4.005 0 0 1-4 4m0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2"/></svg>' +
        "<span>التبديل إلى: الواقعي</span>";
      btn.title = "الوضع الحالي: المسار المنهجي — اضغط لحفظ موضعك والانتقال للواقعي";
    }

    btn.onclick = () => {
      const cur = S().getState();
      const fromMode = cur.mode;
      const toMode = fromMode === "realistic" ? "structured" : "realistic";
      const currentUrl = window.location.href;
      const currentScroll = Math.round(window.scrollY || 0);
      const graph = S().getGraphSync();
      const match = S().findLessonByPath(graph, S().getCurrentPathNormalized());

      S().update((s) => {
        s.returnContext[fromMode] = {
          url: currentUrl,
          scrollY: currentScroll,
          lsn: match ? match.lesson.lsn : s.activeSession ? s.activeSession.lsn : null,
          alias: match ? match.lesson.alias : s.activeSession ? s.activeSession.alias : null,
          attempt: s.activeSession ? s.activeSession.attempt || 0 : 0,
          ts: Date.now(),
        };
        s.mode = toMode;
      }, "switch-mode");

      const targetCtx = S().getState().returnContext[toMode];
      const fallbackUrl =
        toMode === "realistic"
          ? base + "realistic/blind-matrix.html"
          : base + "websec-bb-course/00_START_HERE.html";
      const destUrl = targetCtx && targetCtx.url ? targetCtx.url : fallbackUrl;
      if (targetCtx && typeof targetCtx.scrollY === "number") {
        try {
          sessionStorage.setItem("websec_restore_scroll", String(targetCtx.scrollY));
        } catch (_) {}
      }
      window.location.href = destUrl;
    };
  }

  function restorePendingScroll() {
    let raw = null;
    try {
      raw = sessionStorage.getItem("websec_restore_scroll");
      if (raw !== null) sessionStorage.removeItem("websec_restore_scroll");
    } catch (_) {}
    if (raw === null) return;
    const y = parseInt(raw, 10);
    if (!Number.isNaN(y) && y > 0) {
      setTimeout(() => window.scrollTo({ top: y, behavior: "auto" }), 120);
    }
  }

  /* ================= 2) Persistent Context + Session Timer Bar ================= */
  function ensureTopbar() {
    let bar = document.getElementById("ux-topbar");
    if (bar) return bar;
    const container = document.querySelector(".md-container") || document.body;
    bar = document.createElement("div");
    bar.id = "ux-topbar";
    bar.className = "ux-topbar";
    bar.innerHTML =
      '<div class="ux-topbar-inner">' +
      '  <div class="ux-topbar-left">' +
      '    <span class="ux-mode-pill" id="ux-mode-pill">منهجي</span>' +
      '    <span class="ux-pos-label" id="ux-pos-label"></span>' +
      "  </div>" +
      '  <div class="ux-topbar-center">' +
      '    <span class="ux-timer-mini" id="ux-timer-mini">45:00</span>' +
      '    <span class="ux-timer-phase" id="ux-timer-phase">على الهدف</span>' +
      '    <button type="button" class="ux-mini-btn" id="ux-timer-toggle" title="بدء/إيقاف المؤقت">▶</button>' +
      '    <button type="button" class="ux-mini-btn" id="ux-timer-skip" title="المرحلة التالية">⏭</button>' +
      "  </div>" +
      '  <div class="ux-topbar-right">' +
      '    <a class="ux-mini-link" id="ux-back-matrix" hidden>↩ المصفوفة</a>' +
      '    <button type="button" class="ux-mini-btn ux-mini-accent" data-open-r4="true">سجل الفشل (R4)</button>' +
      "  </div>" +
      "</div>" +
      '<div class="ux-backup-bar" id="ux-backup-bar" hidden>' +
      '  <span>تنبيه حفظ محلي: بياناتك محفوظة داخل هذا المتصفح فقط. صدّر نسخة JSON حتى لا تضيع.</span>' +
      '  <div class="ux-backup-actions">' +
      '    <button type="button" class="ux-mini-btn ux-mini-accent" data-ux-export>تصدير JSON</button>' +
      '    <button type="button" class="ux-mini-btn" id="ux-backup-dismiss">لاحقًا</button>' +
      "  </div>" +
      "</div>";

    const main = container.querySelector(".md-main");
    if (main) {
      container.insertBefore(bar, main);
    } else {
      container.prepend(bar);
    }

    document.getElementById("ux-timer-toggle").onclick = () => {
      const t = S().getState().timer;
      if (t.running) {
        S().pauseTimer();
      } else {
        const active = S().getState().activeSession;
        S().startTimer(null, active ? active.alias : "", active ? active.lsn : "");
      }
      renderTopbar();
    };

    document.getElementById("ux-timer-skip").onclick = () => {
      const nextPhase = (S().getState().timer.phase + 1) % 3;
      S().resetTimer(nextPhase);
      renderTopbar();
    };

    document.getElementById("ux-backup-dismiss").onclick = () => {
      S().update((s) => {
        s.lastBackupDismissedAt = Date.now();
      }, "dismiss-backup");
      renderTopbar();
    };

    return bar;
  }

  function handlePhaseEnd(finishedPhase) {
    playBeep();
    const st = S().getState();
    const boundAlias = st.timer.boundAlias || (st.activeSession ? st.activeSession.alias : "");
    const graph = S().getGraphSync();
    const meta = boundAlias && graph && graph.byAlias ? graph.byAlias[boundAlias] : null;
    const base = S().siteBaseUrl();

    if (finishedPhase === 0) {
      S().resetTimer(1);
      openR4Drawer({ alias: boundAlias, lsn: meta ? meta.lsn : st.timer.boundLsn || "", focusMode: "log" });
      showToast("<strong>انتهت الـ 45 دقيقة!</strong> فُتح لك درج <code>failure-log</code> مُعبّأ مسبقًا لتسجيل محاولتك الآن.");
    } else if (finishedPhase === 1) {
      S().resetTimer(2);
      if (meta) {
        showToast(
          "<strong>انتهت الـ 10 دقائق!</strong> حان وقت قراءة موضع الاصطدام فقط في <code>" + esc(meta.lsn) + "</code> (5 دقائق).",
          "افتح الدرس الآن",
          () => {
            S().recordLessonOpened(meta.alias, meta.lsn);
            window.location.href = base + meta.lessonUrl;
          }
        );
      } else {
        showToast(
          "<strong>انتهت الـ 10 دقائق!</strong> اختر السطح الذي اصطدمت به من المصفوفة لفتح درسه (5 دقائق).",
          "افتح المصفوفة",
          () => {
            window.location.href = base + "realistic/blind-matrix.html";
          }
        );
      }
    } else {
      S().resetTimer(0);
      openR4Drawer({ alias: boundAlias, lsn: meta ? meta.lsn : "", focusMode: "retrieval" });
      showToast("<strong>انتهت جلسة الـ 5 دقائق!</strong> أغلق الدرس، وفعّل خيار «إعادة الاشتقاق من الذاكرة» في السجل غدًا.");
    }
    renderTopbar();
  }

  function renderTopbar() {
    ensureTopbar();
    const st = S().getState();
    const graph = S().getGraphSync();
    const base = S().siteBaseUrl();
    const match = S().findLessonByPath(graph, S().getCurrentPathNormalized());

    const pill = document.getElementById("ux-mode-pill");
    const pos = document.getElementById("ux-pos-label");
    const back = document.getElementById("ux-back-matrix");
    const backupBar = document.getElementById("ux-backup-bar");

    if (st.mode === "realistic") {
      pill.textContent = "الوضع: واقعي";
      pill.classList.add("is-realistic");
    } else {
      pill.textContent = "الوضع: منهجي";
      pill.classList.remove("is-realistic");
    }

    if (match) {
      const l = match.lesson;
      const row = st.rows[l.alias];
      if (st.mode === "realistic" && row) {
        pos.textContent = "محاولة " + l.alias + " (" + l.lsn + ") · " + (row.attempts || 0) + "/3";
      } else {
        pos.textContent = l.levelShort + " · " + l.lsn + " (" + l.alias + ") · " + l.index + "/" + l.total;
      }
      if (st.mode === "realistic") {
        back.hidden = false;
        back.href = base + "realistic/blind-matrix.html#b-" + l.alias;
        back.textContent = "↩ رجوع إلى المصفوفة (" + l.alias + ")";
      } else {
        back.hidden = true;
      }
    } else if (st.activeSession && st.activeSession.alias && window.location.pathname.includes("/realistic/")) {
      pos.textContent = "آخر سطح: " + st.activeSession.alias + " · " + (st.activeSession.attempt || 0) + "/3";
      back.hidden = true;
    } else {
      pos.textContent = window.location.pathname.includes("/realistic/") ? "مركز المسار الواقعي" : "تصفّح الكورس";
      back.hidden = !(st.mode === "realistic" && st.activeSession && st.activeSession.alias);
      if (!back.hidden) {
        back.href = base + "realistic/blind-matrix.html#b-" + st.activeSession.alias;
        back.textContent = "↩ " + st.activeSession.alias;
      }
    }

    const rem = S().getTimerRemaining();
    document.getElementById("ux-timer-mini").textContent = formatMMSS(rem);
    document.getElementById("ux-timer-phase").textContent = PHASE_NAMES[st.timer.phase];
    document.getElementById("ux-timer-toggle").textContent = st.timer.running ? "⏸" : "▶";

    // Sync large timer panel if on realistic/index.html
    const bigDisp = document.getElementById("rt-timer-display");
    if (bigDisp) {
      bigDisp.textContent = formatMMSS(rem);
      const lbl = document.getElementById("rt-timer-label");
      if (lbl) lbl.textContent = PHASE_PROMPTS[st.timer.phase];
      document.querySelectorAll("#rt-timer-app .rt-phase-btn").forEach((b) => {
        b.classList.toggle("is-active", parseInt(b.getAttribute("data-phase"), 10) === st.timer.phase);
      });
    }

    if (backupBar) {
      backupBar.hidden = !S().needsBackupNotice();
    }

    // Update backup status spans
    document.querySelectorAll("[data-ux-backup-status]").forEach((el) => {
      if (st.lastExportAt) {
        el.textContent = "آخر نسخة: " + st.lastExportAt.slice(0, 10);
      } else {
        el.textContent = "محفوظ محليًا (لم تُصدَّر نسخة بعد)";
      }
    });
  }

  function startGlobalTimerTicker() {
    if (timerTick) return;
    timerTick = setInterval(() => {
      const t = S().getState().timer;
      if (t.running) {
        const rem = S().getTimerRemaining();
        if (rem <= 0) {
          const endKey = t.phase + "-" + t.endsAt;
          if (lastHandledEnd !== endKey) {
            lastHandledEnd = endKey;
            handlePhaseEnd(t.phase);
          }
          return;
        }
      }
      renderTopbar();
    }, 1000);
  }

  /* ================= 3) Slide-out Failure-Log Drawer (R4) ================= */
  function ensureR4Drawer() {
    let drawer = document.getElementById("ux-r4-drawer");
    if (drawer) return drawer;

    drawer = document.createElement("aside");
    drawer.id = "ux-r4-drawer";
    drawer.className = "ux-r4-drawer";
    drawer.setAttribute("aria-label", "درج سجل الفشل والفرضيات");
    drawer.innerHTML =
      '<div class="ux-r4-backdrop" id="ux-r4-backdrop"></div>' +
      '<div class="ux-r4-panel">' +
      '  <div class="ux-r4-head">' +
      '    <div><strong>سجل الفشل والفرضيات (R4)</strong><div class="ux-r4-sub" id="ux-r4-attempt-badge">ترقيم آلي وحفظ تلقائي للمسودة</div></div>' +
      '    <button type="button" class="ux-r4-close" id="ux-r4-close" aria-label="إغلاق الدرج">×</button>' +
      "  </div>" +
      '  <form id="ux-r4-form" class="ux-r4-form">' +
      '    <div class="ux-r4-row2">' +
      '      <label><span>الكود / الهدف (alias)</span><input type="text" id="r4-alias" list="r4-alias-list" placeholder="مثال: L1-B04"></label>' +
      '      <label><span>الكود الموحد (LSN)</span><input type="text" id="r4-lsn" readonly placeholder="تلقائي"></label>' +
      "    </div>" +
      '    <datalist id="r4-alias-list"></datalist>' +
      '    <label><span>الفرضية قبل التجربة *</span><textarea id="r4-hypothesis" rows="2" placeholder="ما الذي توقعت أن ينكسر أو يتجاوز حد الثقة؟"></textarea></label>' +
      '    <label><span>المتغير الوحيد الذي غيّرته</span><input type="text" id="r4-single-var" placeholder="مثال: تبديل معرّف الحساب / صيغة تصدير"></label>' +
      '    <label><span>رد فعل النظام الفعلي</span><textarea id="r4-reaction" rows="2" placeholder="Status Code + فرق Body / Headers / State"></textarea></label>' +
      '    <label><span>لماذا فشلت (أو نجحت) الفرضية؟</span><textarea id="r4-why" rows="2" placeholder="ضابط دفاعي؟ فهم خاطئ للتدفق؟"></textarea></label>' +
      '    <label><span>الفرضية القادمة أو قرار التوقف</span><input type="text" id="r4-next-step" placeholder="استمرار / توقف بقاعدة 3 محاولات / فتح الدرس"></label>' +
      '    <div class="ux-r4-checks">' +
      '      <label class="ux-inline-check"><input type="checkbox" id="r4-is-live"><span>محاولة على هدف حي (VDP)</span></label>' +
      '      <label class="ux-inline-check"><input type="checkbox" id="r4-clean-report"><span>تقرير نظيف (بلا N/A)</span></label>' +
      '      <label class="ux-inline-check"><input type="checkbox" id="r4-retrieval"><span>إعادة اشتقاق من الذاكرة (اليوم التالي)</span></label>' +
      "    </div>" +
      '    <label><span>الحالة بعد هذه المحاولة</span>' +
      '      <select id="r4-status">' +
      '        <option value="attempting">قيد المحاولة (تزيد العدّاد)</option>' +
      '        <option value="stuck">عالق (افتح الدرس المطابق)</option>' +
      '        <option value="done">أُنجز (الانتقال للصف التالي)</option>' +
      "      </select>" +
      "    </label>" +
      '    <div class="ux-r4-actions">' +
      '      <button type="submit" class="md-button md-button--primary">حفظ المحاولة</button>' +
      '      <button type="button" class="md-button" id="ux-r4-export-md">تنزيل .md</button>' +
      '      <span class="rt-muted" id="ux-r4-saved-msg"></span>' +
      "    </div>" +
      "  </form>" +
      '  <div class="ux-r4-next-box" id="ux-r4-next-box" hidden></div>' +
      "</div>";
    document.body.appendChild(drawer);

    document.getElementById("ux-r4-close").onclick = closeR4Drawer;
    document.getElementById("ux-r4-backdrop").onclick = closeR4Drawer;
    document.getElementById("ux-r4-export-md").onclick = () => {
      S().downloadFile("failure-log.md", S().formatLogsMarkdown(), "text/markdown;charset=utf-8");
    };

    const aliasInput = document.getElementById("r4-alias");
    aliasInput.addEventListener("input", () => {
      const val = aliasInput.value.trim().toUpperCase();
      const graph = S().getGraphSync();
      const meta = graph && graph.byAlias ? graph.byAlias[val] : graph && graph.byLsn ? graph.byLsn[val] : null;
      if (meta) {
        document.getElementById("r4-lsn").value = meta.lsn;
        if (val === meta.lsn) aliasInput.value = meta.alias;
        updateR4Badge(meta.alias);
      }
      persistR4Draft();
    });

    ["r4-hypothesis", "r4-single-var", "r4-reaction", "r4-why", "r4-next-step", "r4-is-live", "r4-clean-report", "r4-retrieval", "r4-status"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", persistR4Draft);
        el.addEventListener("change", persistR4Draft);
      }
    });

    document.getElementById("ux-r4-form").onsubmit = (e) => {
      e.preventDefault();
      const alias = document.getElementById("r4-alias").value.trim().toUpperCase();
      const lsn = document.getElementById("r4-lsn").value.trim().toUpperCase();
      const hypothesis = document.getElementById("r4-hypothesis").value.trim();
      const statusAfter = document.getElementById("r4-status").value;

      const entry = S().addLogEntry({
        alias,
        lsn,
        hypothesis,
        singleVar: document.getElementById("r4-single-var").value,
        reaction: document.getElementById("r4-reaction").value,
        why: document.getElementById("r4-why").value,
        nextStep: document.getElementById("r4-next-step").value,
        isLive: document.getElementById("r4-is-live").checked,
        cleanReport: document.getElementById("r4-clean-report").checked,
        retrievalDone: document.getElementById("r4-retrieval").checked,
        statusAfter,
      });

      document.getElementById("ux-r4-saved-msg").textContent = "تم حفظ المحاولة #" + entry.id;
      const graph = S().getGraphSync();
      const nextBox = document.getElementById("ux-r4-next-box");
      if (alias) {
        const nextAct = S().getNextActionForRow(alias, graph);
        nextBox.hidden = false;
        nextBox.innerHTML =
          "<strong>تم التحديث! (" + esc(alias) + " · " + entry.attempt + "/3)</strong>" +
          '<div class="ux-r4-next-actions">' +
          '<button type="button" class="md-button md-button--primary" id="ux-r4-do-next">' + esc(nextAct.label) + "</button>" +
          '<button type="button" class="md-button" id="ux-r4-go-matrix">رجوع للمصفوفة</button>' +
          "</div>";
        document.getElementById("ux-r4-do-next").onclick = () => {
          if (nextAct.kind === "log-attempt") {
            openR4Drawer({ alias: nextAct.alias, lsn: nextAct.lsn });
          } else if (nextAct.url) {
            if (nextAct.kind === "open-lesson") S().recordLessonOpened(nextAct.alias, nextAct.lsn);
            closeR4Drawer();
            window.location.href = nextAct.url;
          }
        };
        document.getElementById("ux-r4-go-matrix").onclick = () => {
          closeR4Drawer();
          window.location.href = S().siteBaseUrl() + "realistic/blind-matrix.html#b-" + alias;
        };
        updateR4Badge(alias);
      } else {
        nextBox.hidden = false;
        nextBox.innerHTML = "<strong>تم حفظ المحاولة #" + entry.id + " وتحديث المقياس الأسبوعي.</strong>";
      }
      renderTopbar();
    };

    populateAliasDatalist();
    return drawer;
  }

  function populateAliasDatalist() {
    const dl = document.getElementById("r4-alias-list");
    const graph = S().getGraphSync();
    if (!dl || !graph || !graph.lessons) return;
    dl.innerHTML = graph.lessons
      .map((l) => '<option value="' + esc(l.alias) + '">' + esc(l.lsn) + "</option>")
      .join("");
  }

  function updateR4Badge(alias) {
    const badge = document.getElementById("ux-r4-attempt-badge");
    if (!badge) return;
    if (!alias) {
      badge.textContent = "ترقيم آلي وحفظ تلقائي للمسودة";
      return;
    }
    const row = S().getState().rows[alias];
    const nextN = row ? (row.attempts || 0) + 1 : 1;
    badge.textContent = "السطح " + alias + " — المحاولة القادمة: " + Math.min(99, nextN) + "/3";
  }

  function persistR4Draft() {
    S().update((s) => {
      s.draft = {
        alias: document.getElementById("r4-alias").value,
        lsn: document.getElementById("r4-lsn").value,
        hypothesis: document.getElementById("r4-hypothesis").value,
        singleVar: document.getElementById("r4-single-var").value,
        reaction: document.getElementById("r4-reaction").value,
        why: document.getElementById("r4-why").value,
        nextStep: document.getElementById("r4-next-step").value,
        isLive: document.getElementById("r4-is-live").checked,
        cleanReport: document.getElementById("r4-clean-report").checked,
        retrievalDone: document.getElementById("r4-retrieval").checked,
        statusAfter: document.getElementById("r4-status").value,
      };
    }, "draft");
  }

  function openR4Drawer(opts) {
    ensureR4Drawer();
    populateAliasDatalist();
    const o = opts || {};
    const st = S().getState();
    const graph = S().getGraphSync();
    const match = S().findLessonByPath(graph, S().getCurrentPathNormalized());

    const chosenAlias = o.alias || st.draft.alias || (match ? match.lesson.alias : st.activeSession ? st.activeSession.alias : "");
    const meta = chosenAlias && graph && graph.byAlias ? graph.byAlias[chosenAlias] : null;
    const row = chosenAlias ? st.rows[chosenAlias] : null;

    document.getElementById("r4-alias").value = chosenAlias || "";
    document.getElementById("r4-lsn").value = o.lsn || (meta ? meta.lsn : st.draft.lsn || "");
    document.getElementById("r4-hypothesis").value = st.draft.hypothesis || (row ? row.hypothesis || "" : "");
    document.getElementById("r4-single-var").value = st.draft.singleVar || "";
    document.getElementById("r4-reaction").value = st.draft.reaction || "";
    document.getElementById("r4-why").value = st.draft.why || "";
    document.getElementById("r4-next-step").value = st.draft.nextStep || "";
    document.getElementById("r4-is-live").checked = Boolean(st.draft.isLive || (chosenAlias && (chosenAlias.startsWith("L4-") || chosenAlias.startsWith("L5-"))));
    document.getElementById("r4-clean-report").checked = Boolean(st.draft.cleanReport);
    document.getElementById("r4-retrieval").checked = Boolean(o.focusMode === "retrieval" ? true : st.draft.retrievalDone);
    document.getElementById("r4-status").value = st.draft.statusAfter || "attempting";
    document.getElementById("ux-r4-saved-msg").textContent = "";
    document.getElementById("ux-r4-next-box").hidden = true;
    updateR4Badge(chosenAlias);

    const drawer = document.getElementById("ux-r4-drawer");
    drawer.classList.add("is-open");
    setTimeout(() => {
      const f = o.focusMode === "retrieval" ? document.getElementById("r4-retrieval") : document.getElementById("r4-hypothesis");
      if (f) f.focus();
    }, 150);
  }

  function closeR4Drawer() {
    const drawer = document.getElementById("ux-r4-drawer");
    if (drawer) drawer.classList.remove("is-open");
  }

  /* ================= 4) Resume Card (X2) ================= */
  function renderResumeCards() {
    const slots = document.querySelectorAll("#ux-resume-slot");
    if (!slots.length) return;
    const st = S().getState();
    const active = st.activeSession;
    const fallbackCtx = st.returnContext[st.mode];
    const target = active && active.alias ? active : fallbackCtx && fallbackCtx.url ? fallbackCtx : null;
    if (!target) {
      slots.forEach((sl) => (sl.innerHTML = ""));
      return;
    }

    const row = target.alias ? st.rows[target.alias] : null;
    const titleText = target.alias
      ? target.alias + (target.lsn ? " (" + target.lsn + ")" : "") + " · محاولة " + (row ? row.attempts || 0 : target.attempt || 0) + "/3"
      : target.lsn || "آخر صفحة زرتها";
    const hypText = (row && row.hypothesis) || target.hypothesis || "لا توجد فرضية مسجّلة بعد.";
    const destUrl = target.url || S().siteBaseUrl() + "realistic/blind-matrix.html" + (target.alias ? "#b-" + target.alias : "");

    const html =
      '<div class="ux-resume-card">' +
      '  <div class="ux-resume-info">' +
      '    <span class="ux-resume-badge">استئناف من حيث توقفت</span>' +
      "    <strong>" + esc(titleText) + "</strong>" +
      '    <div class="ux-resume-hyp">آخر فرضية: ' + esc(hypText) + "</div>" +
      "  </div>" +
      '  <div class="ux-resume-actions">' +
      '    <a class="md-button md-button--primary" href="' + esc(destUrl) + '">استئناف الآن</a>' +
      '    <button type="button" class="md-button" data-open-r4="true">سجّل محاولة (R4)</button>' +
      "  </div>" +
      "</div>";
    slots.forEach((sl) => (sl.innerHTML = html));
  }

  /* ================= 5) Lesson Context / Hypothesis Banner (T-23) ================= */
  function renderLessonHypothesisBanner(match) {
    const existing = document.getElementById("ux-hyp-banner");
    if (existing) existing.remove();
    const existingRef = document.getElementById("ux-hyp-update");
    if (existingRef) existingRef.remove();
    if (!match || match.part !== "lesson") return;

    const st = S().getState();
    const l = match.lesson;
    const row = st.rows[l.alias];
    const shouldShow = st.mode === "realistic" || (row && ((row.attempts || 0) > 0 || row.hypothesis));
    if (!shouldShow) return;

    const content = document.querySelector(".md-content__inner");
    if (!content) return;
    const base = S().siteBaseUrl();
    const attempts = row ? row.attempts || 0 : 0;
    const hyp = (row && row.hypothesis) || st.draft.hypothesis || "لم تُكتب فرضية بعد لهذا السطح.";

    const banner = document.createElement("div");
    banner.id = "ux-hyp-banner";
    banner.className = "ux-hyp-banner";
    banner.innerHTML =
      '<div class="ux-hyp-top">' +
      '  <strong>وضع المسار الواقعي — ' + esc(l.alias) + " · " + esc(l.lsn) + " · محاولة " + attempts + "/3</strong>" +
      '  <a class="ux-mini-link" href="' + esc(base + "realistic/blind-matrix.html#b-" + l.alias) + '">↩ رجوع إلى صف المصفوفة</a>' +
      "</div>" +
      '<div class="ux-hyp-body"><strong>فرضيتك السابقة:</strong> ' + esc(hyp) + "</div>" +
      '<div class="ux-hyp-hint">اقرأ موضع الاصطدام فقط (5 دقائق)، ثم حدّث فرضيتك بالأسفل وأغلق الدرس لإعادة الاشتقاق غدًا.</div>';
    content.prepend(banner);

    // Update-hypothesis field before footer
    const upd = document.createElement("div");
    upd.id = "ux-hyp-update";
    upd.className = "rt-card ux-hyp-update";
    upd.innerHTML =
      "<strong>ما تغيّر في فرضيتك بعد قراءة هذا الدرس؟</strong>" +
      '<textarea id="ux-hyp-note-input" rows="2" placeholder="اكتب سطرًا واحدًا عما كان ناقصًا في تصورك...">' + esc(row && row.updatedNote ? row.updatedNote : "") + "</textarea>" +
      '<div class="ux-hyp-update-actions">' +
      '  <button type="button" class="md-button md-button--primary" id="ux-hyp-note-save">حفظ التحديث والرجوع للمصفوفة</button>' +
      '  <button type="button" class="md-button" data-open-r4="true">فتح درج السجل (R4)</button>' +
      '  <span class="rt-muted" id="ux-hyp-note-msg"></span>' +
      "</div>";
    content.appendChild(upd);

    document.getElementById("ux-hyp-note-save").onclick = () => {
      const note = document.getElementById("ux-hyp-note-input").value.trim();
      S().update((s) => {
        const r = S().ensureRow(l.alias);
        r.updatedNote = note;
        r.lastDate = S().todayISO();
        if (r.status === "not_started") r.status = "attempting";
        s.activeSession = {
          alias: l.alias,
          lsn: l.lsn,
          url: base + "realistic/blind-matrix.html#b-" + l.alias,
          attempt: r.attempts || 0,
          hypothesis: r.hypothesis || note,
          ts: Date.now(),
        };
      }, "hyp-updated");
      window.location.href = base + "realistic/blind-matrix.html#b-" + l.alias;
    };
  }

  /* ================= 6) Custom Action Footer & Mandatory Gate Card (T-04/05/06/10) ================= */
  function renderActionFooter(graph) {
    const old = document.getElementById("ux-action-footer");
    if (old) old.remove();
    const oldGate = document.getElementById("ux-gate-card");
    if (oldGate) oldGate.remove();

    const content = document.querySelector(".md-content__inner");
    if (!content) return;
    const rel = S().getCurrentPathNormalized();
    const base = S().siteBaseUrl();
    const st = S().getState();
    const match = S().findLessonByPath(graph, rel);

    // Check if on a Gate page
    const gateInfo = graph && graph.gateMeta ? graph.gateMeta[rel] : null;
    if (gateInfo) {
      const done = Boolean(st.completedPages[rel]);
      const footer = document.createElement("div");
      footer.id = "ux-action-footer";
      footer.className = "ux-action-footer";
      footer.innerHTML =
        '<div class="ux-footer-row">' +
        '  <button type="button" class="md-button ' + (done ? "ux-done-active" : "") + '" id="ux-mark-done">' + (done ? "✓ أنجزت هذه البوابة" : "أنجزت البوابة (≥ 14/18)") + "</button>" +
        '  <a class="md-button" href="' + esc(base + gateInfo.lastLessonUrl) + '">← السابقة: آخر درس في ' + esc(gateInfo.levelShort) + "</a>" +
        '  <a class="md-button md-button--primary" href="' + esc(base + gateInfo.nextUrl) + '">' + esc(gateInfo.nextLabel) + " →</a>" +
        "</div>";
      content.appendChild(footer);
      bindDoneButton(rel, () => renderActionFooter(graph));
      return;
    }

    if (!match) return;
    const l = match.lesson;
    const part = match.part;
    const done = Boolean(st.completedPages[rel]);

    let prev = null;
    let next = null;
    if (part === "lesson") {
      prev = l.prevLesson; // Always previous lesson itself, NOT previous self-check!
      next = l.nextFromLesson;
    } else if (part === "exercises") {
      prev = { label: "السابقة: شرح " + l.lsn, url: l.lessonUrl };
      next = l.nextFromExercises;
    } else {
      prev = {
        label: "السابقة: تمارين " + l.lsn,
        url: l.exercisesUrl || l.lessonUrl,
      };
      next = l.nextFromSelfCheck;
    }

    // Mandatory Gate Card on the last page of each level (before leaving the level!)
    if (l.isLastInLevel && (part === "self-check" || (part === "lesson" && !l.selfCheckUrl))) {
      const gate = l.gate;
      const gCard = document.createElement("div");
      gCard.id = "ux-gate-card";
      gCard.className = "ux-gate-card";
      gCard.innerHTML =
        '<div class="ux-gate-badge">بوابة ختام الوحدة الإلزامية</div>' +
        '<h3><bdi dir="ltr">' + esc(gate.id) + '</bdi> — ' + esc(gate.title) + "</h3>" +
        '<p class="ux-gate-sub">الدرجة: <strong>18</strong> نقطة · النجاح: <bdi dir="ltr"><strong>14/18</strong></bdi> (ولا بُعد أقل من 2)</p>' +
        "<p>لا تنتقل للمستوى التالي قبل اجتياز البوابة العملية وتوثيق نتيجتك.</p>" +
        '<div class="ux-gate-actions">' +
        '  <a class="md-button md-button--primary" href="' + esc(base + gate.url) + '">ابدأ <bdi dir="ltr">' + esc(gate.id) + "</bdi> الآن</a>" +
        "</div>";
      content.appendChild(gCard);
    }

    const footer = document.createElement("div");
    footer.id = "ux-action-footer";
    footer.className = "ux-action-footer";
    const backRealistic =
      st.mode === "realistic"
        ? '<a class="md-button" href="' + esc(base + "realistic/blind-matrix.html#b-" + l.alias) + '">↩ رجوع إلى المصفوفة (' + esc(l.alias) + ")</a>"
        : "";
    footer.innerHTML =
      '<div class="ux-footer-meta">الموضع الحالي: <code>' + esc(l.lsn) + "</code> · alias: <code>" + esc(l.alias) + "</code> · " + l.index + "/" + l.total + "</div>" +
      '<div class="ux-footer-row">' +
      '  <button type="button" class="md-button ' + (done ? "ux-done-active" : "") + '" id="ux-mark-done">' + (done ? "✓ أنجزت الصفحة" : "أنجزت") + "</button>" +
      backRealistic +
      (prev ? '<a class="md-button" href="' + esc(base + prev.url) + '">→ ' + esc(prev.label) + "</a>" : "") +
      (next ? '<a class="md-button md-button--primary" id="ux-primary-next" href="' + esc(base + next.url) + '">' + esc(next.label) + " ←</a>" : "") +
      "</div>";
    content.appendChild(footer);
    bindDoneButton(rel, () => {
      renderActionFooter(graph);
      enhanceSidebar(graph);
    });
  }

  function bindDoneButton(rel, onAfter) {
    const btn = document.getElementById("ux-mark-done");
    if (!btn) return;
    btn.onclick = () => {
      const st = S().getState();
      const willBeDone = !st.completedPages[rel];
      S().update((s) => {
        if (willBeDone) s.completedPages[rel] = true;
        else delete s.completedPages[rel];
      }, "toggle-done");
      if (willBeDone) {
        const nextBtn = document.getElementById("ux-primary-next");
        if (nextBtn) {
          nextBtn.classList.add("ux-pulse");
          setTimeout(() => nextBtn.classList.remove("ux-pulse"), 1200);
        }
      }
      if (onAfter) onAfter();
    };
  }

  /* ================= 7) Contextual Breadcrumbs Fix (T-07) ================= */
  function fixBreadcrumbs(graph) {
    const match = S().findLessonByPath(graph, S().getCurrentPathNormalized());
    const navPath = document.querySelector(".md-path");
    if (!match || !navPath) return;
    const base = S().siteBaseUrl();
    const l = match.lesson;
    const list = navPath.querySelector(".md-path__list");
    if (!list) return;
    list.innerHTML =
      '<li class="md-path__item"><a class="md-path__link" href="' + esc(base + "websec-bb-course/01_levels/index.html") + '"><span>المنهج الدراسي</span></a></li>' +
      '<li class="md-path__item"><a class="md-path__link" href="' + esc(base + l.moduleOverviewUrl) + '"><span>' + esc(l.levelLabel) + "</span></a></li>" +
      '<li class="md-path__item"><span class="md-path__link">' + esc(l.lsn) + " (" + esc(l.alias) + ")</span></li>";
  }

  /* ================= 8) Contextual Sidebar Folding & Dual Markers (T-08/09) ================= */
  function enhanceSidebar(graph) {
    const sidebar = document.querySelector(".md-sidebar--primary .md-nav--primary");
    if (!sidebar) return;

    const st = S().getState();
    const curPath = S().getCurrentPathNormalized();

    // Dual markers on all course links: hollow gray = exists, filled teal = completed by user
    // Note: MkDocs Material navigation.instant rewrites sidebar hrefs to full same-origin http:// URLs,
    // so check origin equality instead of rejecting href.startsWith("http").
    sidebar.querySelectorAll("a.md-nav__link").forEach((a) => {
      if (a.closest(".md-nav--secondary")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      let resolvedKey = "";
      try {
        const parsed = new URL(href, window.location.href);
        if (parsed.origin !== window.location.origin || parsed.hash) return;
        resolvedKey = S().relPageKey(parsed.pathname);
      } catch (_) {
        return;
      }
      if (!resolvedKey.startsWith("websec-bb-course/")) return;
      a.classList.add("ux-sidebar-tracked");
      const isDone = Boolean(st.completedPages[resolvedKey]);
      a.classList.toggle("ux-item-done", isDone);
      const isActive = resolvedKey === curPath;
      a.classList.toggle("ux-item-here", isActive);
    });

    // MkDocs Material renders the active page itself as <label class="md-nav__link md-nav__link--active" for="__toc">
    // instead of an <a> element when TOC is enabled — track it directly so clicking "أنجزت" fills its dot immediately!
    if (curPath.startsWith("websec-bb-course/")) {
      const activeLabels = sidebar.querySelectorAll('label.md-nav__link--active[for="__toc"]');
      const curDone = Boolean(st.completedPages[curPath]);
      activeLabels.forEach((lbl) => {
        lbl.classList.add("ux-sidebar-tracked", "ux-item-here");
        lbl.classList.toggle("ux-item-done", curDone);
      });
    }

    // Fold sibling levels inside 01_levels so only current level stays open (< 40 visible links)
    const match = S().findLessonByPath(graph, curPath);
    if (!match || showAllLevels) return;

    const curLevelSlug = match.lesson.levelShort;
    const toggles = sidebar.querySelectorAll('input.md-nav__toggle[type="checkbox"]');
    toggles.forEach((chk) => {
      const navItem = chk.closest(".md-nav__item");
      if (!navItem) return;
      const lbl = navItem.querySelector(":scope > label.md-nav__link");
      const text = lbl ? lbl.textContent.trim() : "";
      const isLevelItem = /^L[0-6]\s*[—-]/.test(text);
      if (isLevelItem) {
        chk.checked = text.startsWith(curLevelSlug);
      }
      const isLessonItem = /^LSN-\d+/.test(text);
      if (isLessonItem) {
        chk.checked = text.startsWith(match.lesson.lsn);
      }
    });

    // Inject small toggle at top of sidebar to expand all if desired
    let ctrl = document.getElementById("ux-sidebar-ctrl");
    if (!ctrl) {
      ctrl = document.createElement("div");
      ctrl.id = "ux-sidebar-ctrl";
      ctrl.className = "ux-sidebar-ctrl";
      ctrl.innerHTML =
        '<span class="ux-here-chip">أنت هنا: <strong>' + esc(match.lesson.levelShort + " · " + match.lesson.lsn) + "</strong></span>" +
        '<button type="button" class="ux-mini-btn" id="ux-toggle-levels">' + (showAllLevels ? "طيّ البقية" : "كل المستويات") + "</button>";
      sidebar.prepend(ctrl);
      document.getElementById("ux-toggle-levels").onclick = () => {
        showAllLevels = !showAllLevels;
        const b = document.getElementById("ux-toggle-levels");
        if (b) b.textContent = showAllLevels ? "طيّ البقية" : "كل المستويات";
        if (showAllLevels) {
          sidebar.querySelectorAll('input.md-nav__toggle[type="checkbox"]').forEach((c) => {
            const navItem = c.closest(".md-nav__item");
            const lbl = navItem ? navItem.querySelector(":scope > label.md-nav__link") : null;
            if (lbl && /^L[0-6]\s*[—-]/.test(lbl.textContent.trim())) c.checked = true;
          });
        } else {
          enhanceSidebar(graph);
        }
      };
    } else {
      const chip = ctrl.querySelector(".ux-here-chip strong");
      if (chip) chip.textContent = match.lesson.levelShort + " · " + match.lesson.lsn;
    }
  }

  /* ================= 9) Export / Import Delegation ================= */
  function onClickDelegate(e) {
    const openR4 = e.target.closest("[data-open-r4]");
    if (openR4) {
      e.preventDefault();
      openR4Drawer();
      return;
    }
    const expBtn = e.target.closest("[data-ux-export]");
    if (expBtn) {
      e.preventDefault();
      S().exportStateJSON();
      showToast("تم تصدير نسخة احتياطية كاملة (<code>JSON</code>) بنجاح.");
      renderTopbar();
    }
  }

  function onChangeDelegate(e) {
    const imp = e.target.closest("[data-ux-import]");
    if (!imp || !imp.files || !imp.files[0]) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        S().importStateJSON(String(reader.result || ""));
        showToast("تم استيراد حالتك كاملةً بنجاح.");
        boot();
      } catch (err) {
        showToast("تعذّر استيراد الملف: " + esc(err.message));
      }
      imp.value = "";
    };
    reader.readAsText(imp.files[0], "utf-8");
  }

  function boot() {
    restorePendingScroll();
    renderFabDock();
    ensureTopbar();
    ensureR4Drawer();
    renderResumeCards();
    startGlobalTimerTicker();
    renderTopbar();

    S().loadCourseGraph().then((graph) => {
      populateAliasDatalist();
      const match = S().findLessonByPath(graph, S().getCurrentPathNormalized());
      renderLessonHypothesisBanner(match);
      renderActionFooter(graph);
      fixBreadcrumbs(graph);
      enhanceSidebar(graph);
      renderTopbar();
    });
  }

  window.WebSecUX = {
    openR4Drawer,
    closeR4Drawer,
    showToast,
    renderTopbar,
    renderResumeCards,
    boot,
  };

  document.addEventListener("click", onClickDelegate);
  document.addEventListener("change", onChangeDelegate);
  window.addEventListener("websec:statechange", () => {
    renderResumeCards();
    renderTopbar();
    const g = S().getGraphSync();
    if (g) enhanceSidebar(g);
  });

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
