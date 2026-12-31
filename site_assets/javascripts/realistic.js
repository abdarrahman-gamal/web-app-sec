/* Realistic Track page controllers (powered by unified WebSecState & WebSecUX).
 * Controls:
 *  - Blind Matrix (R2) live state hydration, filter/search, Log button, Derived Next action
 *  - Realistic Hub (R1) timer controls & derived weekly scorecard (+ manual correction)
 *  - Live Gate (live-gate-and-rules.html) partial progress bar & unlock card
 *  - Failure Log page (failure-log.html) live saved entries list + Markdown export/copy
 */
(function () {
  "use strict";

  const S = () => window.WebSecState;
  const UX = () => window.WebSecUX;

  const STATUS_LABEL = {
    not_started: "لم يبدأ",
    attempting: "محاولة",
    stuck: "عالق",
    done: "أُنجز",
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* ================= 1) Realistic Hub Timer Panel ================= */
  function initHubTimer() {
    const app = document.getElementById("rt-timer-app");
    if (!app) return;

    app.querySelectorAll(".rt-phase-btn").forEach((btn) => {
      btn.onclick = () => {
        const phase = parseInt(btn.getAttribute("data-phase"), 10);
        S().resetTimer(phase);
        UX().renderTopbar();
      };
    });

    const startBtn = document.getElementById("rt-timer-start");
    const pauseBtn = document.getElementById("rt-timer-pause");
    const resetBtn = document.getElementById("rt-timer-reset");
    const nextBtn = document.getElementById("rt-timer-next");

    if (startBtn) {
      startBtn.onclick = () => {
        const active = S().getState().activeSession;
        S().startTimer(null, active ? active.alias : "", active ? active.lsn : "");
        UX().renderTopbar();
      };
    }
    if (pauseBtn) pauseBtn.onclick = () => S().pauseTimer();
    if (resetBtn) resetBtn.onclick = () => S().resetTimer(S().getState().timer.phase);
    if (nextBtn) nextBtn.onclick = () => S().resetTimer((S().getState().timer.phase + 1) % 3);
  }

  /* ================= 2) Derived Weekly Scorecard ================= */
  function renderScorecard() {
    const app = document.getElementById("rt-scorecard-app");
    if (!app) return;
    const sc = S().computeScorecard();
    const keys = ["hypotheses", "liveAttempts", "cleanReports", "retrievals", "lessonsRead"];
    keys.forEach((k) => {
      const mEl = document.getElementById("rt-m-" + k);
      const sEl = document.getElementById("rt-s-" + k);
      const aEl = document.getElementById("rt-adj-" + k);
      if (mEl) mEl.textContent = String(sc.total[k]);
      if (sEl) sEl.textContent = "مشتق من السجل: " + sc.derived[k];
      if (aEl) aEl.textContent = String(sc.adjust[k] || 0);
    });

    const alertBox = document.getElementById("rt-score-alert");
    if (alertBox) {
      const activeTotal = sc.total.hypotheses + sc.total.liveAttempts + sc.total.cleanReports + sc.total.retrievals;
      if (sc.total.lessonsRead >= 3 && activeTotal === 0) {
        alertBox.hidden = false;
        alertBox.textContent =
          "تنبيه صريح: الدروس ترتفع بينما الفرضيات والتقارير وإعادة الاشتقاق = 0 — أنت تتفرج الآن. أوقف القراءة وافتح سطحًا.";
      } else if (activeTotal >= 5) {
        alertBox.hidden = false;
        alertBox.textContent = "ممتاز: نشاطك العملي يتقدم فعليًا. حافظ على قاعدة إعادة الاشتقاق من الذاكرة غدًا.";
      } else {
        alertBox.hidden = true;
      }
    }
  }

  function initScorecard() {
    const app = document.getElementById("rt-scorecard-app");
    if (!app) return;
    app.querySelectorAll("[data-metric]").forEach((btn) => {
      btn.onclick = () => {
        const m = btn.getAttribute("data-metric");
        const d = parseInt(btn.getAttribute("data-delta"), 10);
        S().update((s) => {
          s.manualScoreAdjust[m] = (s.manualScoreAdjust[m] || 0) + d;
        }, "score-adjust");
        renderScorecard();
      };
    });
    const resetBtn = document.getElementById("rt-score-reset");
    if (resetBtn) {
      resetBtn.onclick = () => {
        S().update((s) => {
          s.scoreResetAt = new Date().toISOString();
          s.manualScoreAdjust = { hypotheses: 0, liveAttempts: 0, cleanReports: 0, retrievals: 0, lessonsRead: 0 };
        }, "score-reset");
        renderScorecard();
      };
    }
    renderScorecard();
  }

  /* ================= 3) Live Gate (x/6 Partial Progress + Unlock Card) ================= */
  function renderGate() {
    const app = document.getElementById("rt-gate-app");
    if (!app) return;
    const st = S().getState();
    const checks = Array.from(app.querySelectorAll("input[data-gate]"));
    checks.forEach((c) => {
      c.checked = Boolean(st.gate[c.getAttribute("data-gate")]);
    });
    const cnt = S().gateCount();
    const pct = Math.round((cnt.done / cnt.total) * 100);
    const counter = document.getElementById("rt-gate-counter");
    const fill = document.getElementById("rt-gate-progress");
    const status = document.getElementById("rt-gate-status");
    const unlocked = document.getElementById("rt-gate-unlocked-card");

    if (counter) counter.textContent = cnt.done + " / " + cnt.total;
    if (fill) fill.style.width = pct + "%";
    if (cnt.done === cnt.total) {
      if (status) {
        status.classList.add("is-unlocked");
        status.innerHTML = '✅ البوابة مكتملة (<bdi dir="ltr">' + cnt.done + " / " + cnt.total + "</bdi>): يمكنك الانتقال لاختبار الفرضيات الهادئ والمصرح به.";
      }
      if (unlocked) unlocked.hidden = false;
    } else {
      if (status) {
        status.classList.remove("is-unlocked");
        status.innerHTML = '🔒 غير مكتملة بعد (<bdi dir="ltr">' + cnt.done + " / " + cnt.total + "</bdi>): التزم برسم <code>Feature Map</code> والتصفّح السلبي والمختبرات المحلية فقط.";
      }
      if (unlocked) unlocked.hidden = true;
    }
  }

  function initGate() {
    const app = document.getElementById("rt-gate-app");
    if (!app) return;
    app.querySelectorAll("input[data-gate]").forEach((c) => {
      c.onchange = () => {
        const key = c.getAttribute("data-gate");
        S().update((s) => {
          s.gate[key] = c.checked;
        }, "gate-change");
        renderGate();
      };
    });
    renderGate();
  }

  /* ================= 4) Blind Matrix (R2) Hydration & Filters ================= */
  let currentFilter = "all";
  let currentQuery = "";

  function renderBlindMatrix() {
    const rows = Array.from(document.querySelectorAll("tr.bm-row"));
    if (!rows.length) return;
    const st = S().getState();
    const graph = S().getGraphSync();

    let doneCount = 0;
    let tryingCount = 0;
    let stuckCount = 0;

    rows.forEach((tr) => {
      const alias = tr.getAttribute("data-alias");
      const lsn = tr.getAttribute("data-lsn") || "";
      const rowState = st.rows[alias] || { status: "not_started", attempts: 0, lastDate: null };
      const status = rowState.status || "not_started";
      if (status === "done") doneCount += 1;
      else if (status === "stuck") stuckCount += 1;
      else if (status === "attempting") tryingCount += 1;

      tr.setAttribute("data-status", status);
      const stEl = tr.querySelector("[data-bm-status]");
      if (stEl) {
        stEl.textContent = STATUS_LABEL[status] || status;
        stEl.className = "bm-status is-" + status;
      }
      const attEl = tr.querySelector("[data-bm-attempts]");
      if (attEl) attEl.textContent = (rowState.attempts || 0) + "/3";
      const dateEl = tr.querySelector("[data-bm-date]");
      if (dateEl) dateEl.textContent = rowState.lastDate || "—";

      const nextBtn = tr.querySelector("[data-bm-next]");
      if (nextBtn) {
        const act = S().getNextActionForRow(alias, graph);
        nextBtn.textContent = act.label;
        nextBtn.setAttribute("data-next-kind", act.kind);
      }

      const matchFilter = currentFilter === "all" || status === currentFilter;
      const q = currentQuery.toLowerCase();
      const matchQuery = !q || alias.toLowerCase().includes(q) || lsn.toLowerCase().includes(q) || tr.textContent.toLowerCase().includes(q);
      tr.hidden = !(matchFilter && matchQuery);
    });

    const summary = document.getElementById("bm-summary");
    if (summary) {
      summary.innerHTML = 'الإنجاز: <bdi dir="ltr">' + doneCount + " / " + rows.length + "</bdi> · قيد المحاولة: " + tryingCount + " · عالق: " + stuckCount;
    }
  }

  function highlightHashRow() {
    if (!window.location.hash || !window.location.hash.startsWith("#b-")) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    document.querySelectorAll("tr.bm-row.is-hash-target").forEach((r) => r.classList.remove("is-hash-target"));
    target.classList.add("is-hash-target");
    target.hidden = false;
    setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  }

  function initBlindMatrix() {
    if (!document.querySelector("tr.bm-row")) return;

    const search = document.getElementById("bm-search");
    if (search) {
      search.oninput = () => {
        currentQuery = search.value.trim();
        renderBlindMatrix();
      };
    }

    document.querySelectorAll("[data-bm-filter]").forEach((btn) => {
      btn.onclick = () => {
        currentFilter = btn.getAttribute("data-bm-filter");
        document.querySelectorAll("[data-bm-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderBlindMatrix();
      };
    });

    // Delegate row action buttons cleanly
    document.querySelectorAll("[data-bm-log]").forEach((btn) => {
      btn.onclick = () => {
        const alias = btn.getAttribute("data-bm-log");
        const tr = btn.closest("tr.bm-row");
        const lsn = tr ? tr.getAttribute("data-lsn") : "";
        UX().openR4Drawer({ alias, lsn });
      };
    });

    document.querySelectorAll("[data-bm-next]").forEach((btn) => {
      btn.onclick = () => {
        const alias = btn.getAttribute("data-bm-next");
        const graph = S().getGraphSync();
        const act = S().getNextActionForRow(alias, graph);
        if (act.kind === "log-attempt") {
          UX().openR4Drawer({ alias: act.alias, lsn: act.lsn });
        } else if (act.kind === "open-lesson") {
          S().recordLessonOpened(act.alias, act.lsn);
          window.location.href = act.url;
        } else if (act.kind === "next-row" && act.targetAlias) {
          window.location.hash = "b-" + act.targetAlias;
          highlightHashRow();
        } else if (act.url) {
          window.location.href = act.url;
        }
      };
    });

    document.querySelectorAll("[data-bm-open-lesson]").forEach((a) => {
      a.addEventListener("click", () => {
        const alias = a.getAttribute("data-bm-open-lesson");
        const tr = a.closest("tr.bm-row");
        const lsn = tr ? tr.getAttribute("data-lsn") : "";
        S().recordLessonOpened(alias, lsn);
      });
    });

    renderBlindMatrix();
    S().loadCourseGraph().then(() => {
      renderBlindMatrix();
      highlightHashRow();
    });
  }

  /* ================= 5) Failure-Log Saved Entries Page ================= */
  function renderLogEntries() {
    const app = document.getElementById("rt-log-entries-app");
    if (!app) return;
    const logs = S().getState().logs || [];
    if (!logs.length) {
      app.innerHTML = '<p class="rt-muted">لا توجد محاولات محفوظة بعد. اضغط «أضف محاولة جديدة الآن» أو زر «سجّل» بجانب أي صف في المصفوفة.</p>';
      return;
    }
    const items = logs
      .map(
        (e) =>
          '<div class="rt-log-item">' +
          '  <div class="rt-log-head">' +
          "    <strong>#" + e.id + " · " + esc(e.alias || "عام") + (e.lsn ? " (" + esc(e.lsn) + ")" : "") + " · محاولة " + e.attempt + "</strong>" +
          '    <span class="bm-status is-' + esc(e.statusAfter) + '">' + esc(STATUS_LABEL[e.statusAfter] || e.statusAfter) + "</span>" +
          "  </div>" +
          '  <div class="rt-log-meta">' + esc(e.date) + (e.isLive ? " · هدف حي VDP" : "") + (e.cleanReport ? " · تقرير نظيف" : "") + (e.retrievalDone ? " · إعادة اشتقاق ✅" : "") + "</div>" +
          (e.hypothesis ? "<div><strong>الفرضية:</strong> " + esc(e.hypothesis) + "</div>" : "") +
          (e.reaction ? "<div><strong>رد الفعل:</strong> " + esc(e.reaction) + "</div>" : "") +
          (e.why ? "<div><strong>التحليل:</strong> " + esc(e.why) + "</div>" : "") +
          (e.nextStep ? "<div><strong>التالي:</strong> " + esc(e.nextStep) + "</div>" : "") +
          "</div>"
      )
      .join("");
    app.innerHTML = items;
  }

  function initFailureLogPage() {
    renderLogEntries();
    const dlBtn = document.getElementById("rt-download-failure-log");
    const cpBtn = document.getElementById("rt-copy-failure-log");
    const fb = document.getElementById("rt-copy-feedback");

    if (dlBtn) {
      dlBtn.onclick = () => {
        S().downloadFile("failure-log.md", S().formatLogsMarkdown(), "text/markdown;charset=utf-8");
        if (fb) fb.textContent = "تم تنزيل failure-log.md.";
      };
    }
    if (cpBtn) {
      cpBtn.onclick = async () => {
        try {
          await navigator.clipboard.writeText(S().formatLogsMarkdown());
          if (fb) fb.textContent = "تم نسخ السجل للحافظة.";
        } catch (_) {
          if (fb) fb.textContent = "استعمل زر التنزيل.";
        }
      };
    }
  }

  function boot() {
    initHubTimer();
    initScorecard();
    initGate();
    initBlindMatrix();
    initFailureLogPage();
  }

  window.addEventListener("websec:statechange", () => {
    renderScorecard();
    renderGate();
    renderBlindMatrix();
    renderLogEntries();
  });

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(boot);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
