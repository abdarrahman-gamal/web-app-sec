/* Realistic Track page controllers (powered by unified WebSecState & WebSecUX).
 * Controls:
 *  - Blind Matrix (R2) live state hydration, filter/search, Rule 2 soft nav guard, L0 check tracking
 *  - Realistic Hub (R1) timer controls & derived weekly scorecard (+ manual correction)
 *  - Live Gate (live-gate-and-rules.html) partial progress bar & unlock card
 *  - Failure Log page (failure-log.html) hybrid edit/retrieve/soft-archive + search + retrieval-due + export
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
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
          "تنبيه صريح: الدروس ترتفع بينما الفرضيات والتقارير وإعادة الاشتقاق = 0 — أنت تتفرج الآن. أوقف القراءة وافتح هدفًا في Burp.";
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

  /* ================= 3) Live Gate ================= */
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

  /* ================= 4) Blind Matrix (R2) ================= */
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
          UX().guardBeforeOpeningNewSurface(act.alias, act.lsn, () => {
            S().recordLessonOpened(act.alias, act.lsn, act.url);
            window.location.href = act.url;
          });
        } else if (act.kind === "next-row" && act.targetAlias) {
          UX().guardBeforeOpeningNewSurface(act.targetAlias, "", () => {
            window.location.hash = "b-" + act.targetAlias;
            highlightHashRow();
          });
        } else if (act.url) {
          window.location.href = act.url;
        }
      };
    });

    // Lesson/exercises links: store actual target URL + Rule 2 soft guard
    document.querySelectorAll("[data-bm-open-lesson]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const alias = a.getAttribute("data-bm-open-lesson");
        const tr = a.closest("tr.bm-row");
        const lsn = tr ? tr.getAttribute("data-lsn") : "";
        const targetUrl = a.href;
        const blocker = S().needsNewLabGuard(alias);
        if (blocker) {
          e.preventDefault();
          UX().guardBeforeOpeningNewSurface(alias, lsn, () => {
            S().recordLessonOpened(alias, lsn, targetUrl);
            window.location.href = targetUrl;
          });
        } else {
          S().recordLessonOpened(alias, lsn, targetUrl);
        }
      });
    });

    // L0 self-check links: update activeSession/resume WITHOUT incrementing lessonsRead!
    document.querySelectorAll("[data-bm-open-check]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const alias = a.getAttribute("data-bm-open-check");
        const tr = a.closest("tr.bm-row");
        const lsn = tr ? tr.getAttribute("data-lsn") : "";
        const targetUrl = a.href;
        const blocker = S().needsNewLabGuard(alias);
        if (blocker) {
          e.preventDefault();
          UX().guardBeforeOpeningNewSurface(alias, lsn, () => {
            S().recordCheckOpened(alias, lsn, targetUrl);
            window.location.href = targetUrl;
          });
        } else {
          S().recordCheckOpened(alias, lsn, targetUrl);
        }
      });
    });

    renderBlindMatrix();
    S().loadCourseGraph().then(() => {
      renderBlindMatrix();
      highlightHashRow();
    });
  }

  /* ================= 5) Failure-Log Saved Entries Page (Hybrid Edit/Retrieve/Soft-Archive) ================= */
  let logFilter = "active";
  let logQuery = "";
  let editingId = null;

  function renderLogEntries() {
    const app = document.getElementById("rt-log-entries-app");
    if (!app) return;
    const dueSlot = document.getElementById("rt-retrieval-due");
    const allLogs = S().getState().logs || [];
    const graph = S().getGraphSync();
    const base = S().siteBaseUrl();

    if (dueSlot) {
      const due = S().getRetrievalDueItems();
      if (due.length) {
        dueSlot.hidden = false;
        dueSlot.innerHTML =
          "<strong>🔁 إعادة الاشتقاق المستحقة اليوم (" + due.length + "):</strong> " +
          due
            .slice(0, 6)
            .map(
              (e) =>
                '<button type="button" class="bm-btn" data-log-retrieve="' + e.id + '">✓ ' + esc(e.alias || "#" + e.id) + "</button>"
            )
            .join(" ");
      } else {
        dueSlot.hidden = true;
      }
    }

    const filtered = allLogs.filter((e) => {
      if (logFilter === "active" && e.archived) return false;
      if (logFilter === "archived" && !e.archived) return false;
      if (logFilter === "due" && (e.archived || e.retrievalDone)) return false;
      if (logQuery) {
        const q = logQuery.toLowerCase();
        const hay = [e.alias, e.lsn, e.hypothesis, e.reaction, e.why, e.nextStep].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      app.innerHTML = '<p class="rt-muted">لا توجد محاولات مطابقة لهذا العرض حاليًا.</p>';
      return;
    }

    app.innerHTML = filtered
      .map((e) => {
        const meta = e.alias && graph && graph.byAlias ? graph.byAlias[e.alias] : null;
        const rowLink = e.alias ? '<a class="ux-mini-link" href="' + esc(base + "realistic/blind-matrix.html#b-" + e.alias) + '">↩ صف المصفوفة</a>' : "";
        const lessonLink = meta ? '<a class="ux-mini-link" href="' + esc(base + meta.lessonUrl) + '">الدرس (' + esc(meta.lsn) + ")</a>" : "";

        if (editingId === e.id) {
          return (
            '<div class="rt-log-item is-editing" data-log-id="' + e.id + '">' +
            '  <div class="rt-log-head"><strong>تعديل محاولة #' + e.id + " · " + esc(e.alias || "عام") + "</strong></div>" +
            '  <label class="ux-field"><span>الفرضية</span><textarea rows="2" id="edit-hyp-' + e.id + '">' + esc(e.hypothesis) + "</textarea></label>" +
            '  <label class="ux-field"><span>رد الفعل الخام</span><textarea rows="2" id="edit-react-' + e.id + '">' + esc(e.reaction) + "</textarea></label>" +
            '  <label class="ux-field"><span>التحليل</span><textarea rows="2" id="edit-why-' + e.id + '">' + esc(e.why) + "</textarea></label>" +
            '  <label class="ux-field"><span>الخطوة التالية</span><input type="text" id="edit-next-' + e.id + '" value="' + esc(e.nextStep) + '"></label>' +
            '  <div class="rt-log-actions">' +
            '    <button type="button" class="bm-btn bm-btn-log" data-log-save-edit="' + e.id + '">حفظ التعديل</button>' +
            '    <button type="button" class="bm-btn" data-log-cancel-edit="1">إلغاء</button>' +
            "  </div>" +
            "</div>"
          );
        }

        return (
          '<div class="rt-log-item' + (e.archived ? " is-archived" : "") + '">' +
          '  <div class="rt-log-head">' +
          "    <strong>#" + e.id + " · " + esc(e.alias || "عام") + (e.lsn ? " (" + esc(e.lsn) + ")" : "") + " · محاولة " + e.attempt + "</strong>" +
          '    <span class="bm-status is-' + esc(e.archived ? "stuck" : e.statusAfter) + '">' + esc(e.archived ? "مؤرشفة" : STATUS_LABEL[e.statusAfter] || e.statusAfter) + "</span>" +
          "  </div>" +
          '  <div class="rt-log-meta">' +
          esc(e.date) +
          (e.editedAt ? " · مُعدَّلة" : "") +
          (e.isLive ? " · هدف حي VDP" : "") +
          (e.cleanReport ? " · تقرير نظيف" : "") +
          (e.retrievalDone ? " · إعادة اشتقاق ✅" : "") +
          (e.archived && e.archiveReason ? " · سبب الأرشفة: " + esc(e.archiveReason) : "") +
          "  </div>" +
          (e.hypothesis ? "<div><strong>الفرضية:</strong> " + esc(e.hypothesis) + "</div>" : "") +
          (e.reaction ? "<div><strong>رد الفعل:</strong> " + esc(e.reaction) + "</div>" : "") +
          (e.why ? "<div><strong>التحليل:</strong> " + esc(e.why) + "</div>" : "") +
          (e.nextStep ? "<div><strong>التالي:</strong> " + esc(e.nextStep) + "</div>" : "") +
          '  <div class="rt-log-actions">' +
          (!e.archived
            ? '<button type="button" class="bm-btn' + (e.retrievalDone ? " is-active-ret" : "") + '" data-log-retrieve="' + e.id + '">' + (e.retrievalDone ? "✓ تمت إعادة الاشتقاق" : "تحديد: أعدت الاشتقاق") + "</button>" +
              '<button type="button" class="bm-btn" data-log-edit="' + e.id + '">تعديل</button>' +
              '<button type="button" class="bm-btn" data-log-archive="' + e.id + '">أرشفة</button>'
            : '<button type="button" class="bm-btn bm-btn-log" data-log-restore="' + e.id + '">استعادة</button>') +
          rowLink +
          lessonLink +
          "  </div>" +
          "</div>"
        );
      })
      .join("");
  }

  function initFailureLogPage() {
    const app = document.getElementById("rt-log-entries-app");
    if (!app) return;

    const searchEl = document.getElementById("rt-log-search");
    if (searchEl) {
      searchEl.oninput = () => {
        logQuery = searchEl.value.trim();
        renderLogEntries();
      };
    }

    document.querySelectorAll("[data-log-filter]").forEach((btn) => {
      btn.onclick = () => {
        logFilter = btn.getAttribute("data-log-filter");
        document.querySelectorAll("[data-log-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderLogEntries();
      };
    });

    document.addEventListener("click", (e) => {
      const retBtn = e.target.closest("[data-log-retrieve]");
      if (retBtn) {
        S().toggleEntryRetrieval(parseInt(retBtn.getAttribute("data-log-retrieve"), 10));
        return;
      }
      const editBtn = e.target.closest("[data-log-edit]");
      if (editBtn) {
        editingId = parseInt(editBtn.getAttribute("data-log-edit"), 10);
        renderLogEntries();
        return;
      }
      const cancelBtn = e.target.closest("[data-log-cancel-edit]");
      if (cancelBtn) {
        editingId = null;
        renderLogEntries();
        return;
      }
      const saveBtn = e.target.closest("[data-log-save-edit]");
      if (saveBtn) {
        const id = parseInt(saveBtn.getAttribute("data-log-save-edit"), 10);
        S().updateLogEntry(id, {
          hypothesis: document.getElementById("edit-hyp-" + id).value,
          reaction: document.getElementById("edit-react-" + id).value,
          why: document.getElementById("edit-why-" + id).value,
          nextStep: document.getElementById("edit-next-" + id).value,
        });
        editingId = null;
        return;
      }
      const arcBtn = e.target.closest("[data-log-archive]");
      if (arcBtn) {
        const id = parseInt(arcBtn.getAttribute("data-log-archive"), 10);
        const reason = window.prompt("أرشفة المحاولة #" + id + " (لا حذف صامت لتجنّب تصفير 3/3).\nاكتب السبب (مثال: نقرة مكررة / خطأ إدخال):", "نقرة مكررة");
        if (reason !== null) S().archiveLogEntry(id, reason);
        return;
      }
      const resBtn = e.target.closest("[data-log-restore]");
      if (resBtn) {
        S().restoreLogEntry(parseInt(resBtn.getAttribute("data-log-restore"), 10));
      }
    });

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

    renderLogEntries();
    S().loadCourseGraph().then(renderLogEntries);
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
