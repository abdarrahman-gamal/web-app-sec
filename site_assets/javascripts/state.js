/* Unified client-side state store (websec_state_v2) for Realistic & Structured Tracks.
 * Zero external dependencies. Persists to localStorage with safe migration and JSON export/import.
 */
(function () {
  "use strict";

  const STATE_KEY = "websec_state_v2";
  const LEGACY_KEYS = {
    mode: "websec_track_mode",
    gate: "websec_rt_live_gate_v1",
    score: "websec_rt_scorecard_v1",
  };
  const PHASE_SECS = [45 * 60, 10 * 60, 5 * 60];

  let graphCache = null;
  let graphPromise = null;

  function siteBaseUrl() {
    const p = window.location.pathname;
    if (p.includes("/realistic/")) return window.location.origin + p.split("/realistic/")[0] + "/";
    if (p.includes("/websec-bb-course/")) return window.location.origin + p.split("/websec-bb-course/")[0] + "/";
    const idx = p.lastIndexOf("/");
    return window.location.origin + (idx >= 0 ? p.slice(0, idx + 1) : "/");
  }

  function todayISO() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function defaultState() {
    return {
      version: 2,
      mode: "structured",
      lastExportAt: null,
      entriesSinceExport: 0,
      tourDisabled: false,
      returnContext: {
        structured: null,
        realistic: null,
      },
      activeSession: null,
      completedPages: {},
      rows: {},
      logs: [],
      lessonsOpened: [],
      draft: {
        alias: "",
        lsn: "",
        hypothesis: "",
        singleVar: "",
        reaction: "",
        why: "",
        nextStep: "",
        isLive: false,
        cleanReport: false,
        retrievalDone: false,
        statusAfter: "attempting",
      },
      gate: { g1: false, g2: false, g3: false, g4: false, g5: false, g6: false },
      manualScoreAdjust: {
        hypotheses: 0,
        liveAttempts: 0,
        cleanReports: 0,
        retrievals: 0,
        lessonsRead: 0,
      },
      scoreResetAt: null,
      timer: {
        phase: 0,
        remainingSec: PHASE_SECS[0],
        running: false,
        endsAt: null,
        boundAlias: null,
        boundLsn: null,
        pendingEndPhase: null,
      },
      lastBackupDismissedAt: null,
    };
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function migrateIfNeeded() {
    const existing = safeParse(localStorage.getItem(STATE_KEY), null);
    if (existing && existing.version === 2) {
      return Object.assign(defaultState(), existing, {
        returnContext: Object.assign(defaultState().returnContext, existing.returnContext || {}),
        draft: Object.assign(defaultState().draft, existing.draft || {}),
        gate: Object.assign(defaultState().gate, existing.gate || {}),
        manualScoreAdjust: Object.assign(defaultState().manualScoreAdjust, existing.manualScoreAdjust || {}),
        timer: Object.assign(defaultState().timer, existing.timer || {}),
        completedPages: existing.completedPages || {},
        rows: existing.rows || {},
        logs: Array.isArray(existing.logs) ? existing.logs : [],
        lessonsOpened: Array.isArray(existing.lessonsOpened) ? existing.lessonsOpened : [],
      });
    }

    const st = defaultState();
    const legacyMode = localStorage.getItem(LEGACY_KEYS.mode);
    if (legacyMode === "realistic" || legacyMode === "structured") {
      st.mode = legacyMode;
    }
    const legacyGate = safeParse(localStorage.getItem(LEGACY_KEYS.gate), null);
    if (legacyGate && typeof legacyGate === "object") {
      Object.keys(st.gate).forEach((k) => {
        if (legacyGate[k]) st.gate[k] = true;
      });
    }
    const legacyScore = safeParse(localStorage.getItem(LEGACY_KEYS.score), null);
    if (legacyScore && typeof legacyScore === "object") {
      Object.keys(st.manualScoreAdjust).forEach((k) => {
        const v = parseInt(legacyScore[k], 10);
        if (!Number.isNaN(v) && v > 0) st.manualScoreAdjust[k] = v;
      });
    }
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(st));
    } catch (_) {}
    return st;
  }

  let cache = migrateIfNeeded();

  function emit(reason) {
    try {
      window.dispatchEvent(new CustomEvent("websec:statechange", { detail: { reason, state: cache } }));
    } catch (_) {}
  }

  function save(reason) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(cache));
      localStorage.setItem(LEGACY_KEYS.mode, cache.mode);
    } catch (_) {}
    emit(reason || "update");
  }

  function getState() {
    return cache;
  }

  function update(mutator, reason) {
    mutator(cache);
    save(reason);
    return cache;
  }

  function reloadFromStorage() {
    cache = migrateIfNeeded();
    emit("storage");
  }

  function ensureRow(alias) {
    if (!cache.rows[alias]) {
      cache.rows[alias] = {
        status: "not_started",
        attempts: 0,
        lastDate: null,
        hypothesis: "",
        updatedNote: "",
      };
    }
    return cache.rows[alias];
  }

  function relPageKey(pathname) {
    const p = pathname || window.location.pathname;
    if (p.includes("/websec-bb-course/")) return "websec-bb-course/" + p.split("/websec-bb-course/")[1];
    if (p.includes("/realistic/")) return "realistic/" + p.split("/realistic/")[1];
    const clean = p.replace(/^\/+/, "");
    return clean || "index.html";
  }

  function getCurrentPathNormalized() {
    return relPageKey(window.location.pathname).replace(/\.md$/, ".html");
  }

  function loadCourseGraph() {
    if (graphCache) return Promise.resolve(graphCache);
    if (graphPromise) return graphPromise;
    const url = siteBaseUrl() + "data/course-graph.json";
    graphPromise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load course graph: " + res.status);
        return res.json();
      })
      .then((data) => {
        graphCache = data;
        return data;
      })
      .catch(() => {
        graphPromise = null;
        return null;
      });
    return graphPromise;
  }

  function getGraphSync() {
    return graphCache;
  }

  function findLessonByPath(graph, relPath) {
    if (!graph || !graph.lessons) return null;
    const norm = relPath.replace(/\.md$/, ".html");
    for (let i = 0; i < graph.lessons.length; i += 1) {
      const l = graph.lessons[i];
      if (l.lessonUrl === norm) return { lesson: l, part: "lesson" };
      if (l.exercisesUrl === norm) return { lesson: l, part: "exercises" };
      if (l.selfCheckUrl === norm) return { lesson: l, part: "self-check" };
    }
    return null;
  }

  function computeScorecard(st) {
    const s = st || cache;
    const since = s.scoreResetAt ? Date.parse(s.scoreResetAt) : 0;
    let hypotheses = 0;
    let liveAttempts = 0;
    let cleanReports = 0;
    let retrievals = 0;
    let lessonsRead = 0;

    (s.logs || []).forEach((entry) => {
      const ts = entry.ts ? Date.parse(entry.ts) : 0;
      if (ts < since) return;
      if (entry.hypothesis && entry.hypothesis.trim()) hypotheses += 1;
      if (entry.isLive) liveAttempts += 1;
      if (entry.cleanReport) cleanReports += 1;
      if (entry.retrievalDone) retrievals += 1;
    });

    (s.lessonsOpened || []).forEach((item) => {
      const ts = item.ts ? Date.parse(item.ts) : 0;
      if (ts >= since) lessonsRead += 1;
    });

    const adj = s.manualScoreAdjust || {};
    return {
      derived: { hypotheses, liveAttempts, cleanReports, retrievals, lessonsRead },
      total: {
        hypotheses: Math.max(0, hypotheses + (adj.hypotheses || 0)),
        liveAttempts: Math.max(0, liveAttempts + (adj.liveAttempts || 0)),
        cleanReports: Math.max(0, cleanReports + (adj.cleanReports || 0)),
        retrievals: Math.max(0, retrievals + (adj.retrievals || 0)),
        lessonsRead: Math.max(0, lessonsRead + (adj.lessonsRead || 0)),
      },
      adjust: adj,
    };
  }

  function addLogEntry(payload) {
    const alias = (payload.alias || "").trim();
    const lsn = (payload.lsn || "").trim();
    const now = new Date();
    const nextId = cache.logs.length > 0 ? Math.max.apply(null, cache.logs.map((x) => x.id || 0)) + 1 : 1;

    let attemptNum = payload.attempt || 1;
    let row = null;
    if (alias) {
      row = ensureRow(alias);
      attemptNum = payload.attempt || Math.min(99, (row.attempts || 0) + 1);
      row.attempts = Math.max(row.attempts || 0, attemptNum);
      row.lastDate = todayISO();
      if (payload.hypothesis && payload.hypothesis.trim()) {
        row.hypothesis = payload.hypothesis.trim();
      }
      if (payload.updatedNote && payload.updatedNote.trim()) {
        row.updatedNote = payload.updatedNote.trim();
      }
      if (payload.statusAfter === "done") {
        row.status = "done";
      } else if (payload.statusAfter === "stuck" || row.attempts >= 3) {
        row.status = row.status === "done" ? "done" : "stuck";
      } else {
        row.status = "attempting";
      }
    }

    const entry = {
      id: nextId,
      ts: now.toISOString(),
      date: todayISO(),
      alias,
      lsn,
      attempt: attemptNum,
      statusAfter: row ? row.status : payload.statusAfter || "attempting",
      hypothesis: (payload.hypothesis || "").trim(),
      singleVar: (payload.singleVar || "").trim(),
      reaction: (payload.reaction || "").trim(),
      why: (payload.why || "").trim(),
      nextStep: (payload.nextStep || "").trim(),
      isLive: Boolean(payload.isLive),
      cleanReport: Boolean(payload.cleanReport),
      retrievalDone: Boolean(payload.retrievalDone),
      openedLesson: Boolean(payload.openedLesson),
    };

    cache.logs.unshift(entry);
    cache.entriesSinceExport = (cache.entriesSinceExport || 0) + 1;

    if (alias) {
      const lessonMeta = graphCache && graphCache.byAlias ? graphCache.byAlias[alias] : null;
      cache.activeSession = {
        alias,
        lsn: lsn || (lessonMeta ? lessonMeta.lsn : ""),
        url: siteBaseUrl() + "realistic/blind-matrix.html#b-" + alias,
        attempt: row ? row.attempts : attemptNum,
        hypothesis: row ? row.hypothesis : entry.hypothesis,
        ts: Date.now(),
      };
    }

    // Clear draft after explicit save
    cache.draft = defaultState().draft;
    save("log-added");
    return entry;
  }

  function recordLessonOpened(alias, lsn) {
    const nowIso = new Date().toISOString();
    cache.lessonsOpened.push({ alias: alias || "", lsn: lsn || "", ts: nowIso });
    if (alias) {
      const row = ensureRow(alias);
      if (row.status === "not_started") row.status = "attempting";
      row.lastDate = todayISO();
      cache.activeSession = {
        alias,
        lsn: lsn || "",
        url: window.location.href,
        attempt: row.attempts || 0,
        hypothesis: row.hypothesis || "",
        ts: Date.now(),
      };
    }
    save("lesson-opened");
  }

  function getNextActionForRow(alias, graph) {
    const row = cache.rows[alias] || { status: "not_started", attempts: 0 };
    const meta = graph && graph.byAlias ? graph.byAlias[alias] : null;
    const base = siteBaseUrl();

    if (row.status === "done") {
      if (graph && Array.isArray(graph.realisticOrder)) {
        const curIdx = graph.realisticOrder.indexOf(alias);
        for (let i = curIdx + 1; i < graph.realisticOrder.length; i += 1) {
          const cand = graph.realisticOrder[i];
          const cRow = cache.rows[cand];
          if (!cRow || cRow.status !== "done") {
            return {
              kind: "next-row",
              label: "التالي: " + cand,
              targetAlias: cand,
              url: base + "realistic/blind-matrix.html#b-" + cand,
            };
          }
        }
      }
      return {
        kind: "complete",
        label: "أكملت المصفوفة — انتقل للمشاريع",
        url: base + "websec-bb-course/05_capstones/CAP-03_live-program/README.html",
      };
    }

    if (row.status === "stuck" || (row.attempts || 0) >= 3) {
      return {
        kind: "open-lesson",
        label: meta ? "افتح الدرس: " + meta.lsn : "افتح الدرس المطابق",
        url: meta ? base + meta.lessonUrl : base + "realistic/blind-matrix.html#b-" + alias,
        alias,
        lsn: meta ? meta.lsn : "",
      };
    }

    const nextAttempt = (row.attempts || 0) + 1;
    return {
      kind: "log-attempt",
      label: "المحاولة " + nextAttempt + "/3 — سجّل",
      nextAttempt,
      alias,
      lsn: meta ? meta.lsn : "",
    };
  }

  function getTimerRemaining() {
    const t = cache.timer;
    if (!t.running || !t.endsAt) return Math.max(0, t.remainingSec || 0);
    return Math.max(0, Math.floor((t.endsAt - Date.now()) / 1000));
  }

  function startTimer(phaseIdx, boundAlias, boundLsn) {
    if (typeof phaseIdx === "number") {
      cache.timer.phase = (phaseIdx + 3) % 3;
      cache.timer.remainingSec = PHASE_SECS[cache.timer.phase];
    }
    if (typeof boundAlias === "string") cache.timer.boundAlias = boundAlias || null;
    if (typeof boundLsn === "string") cache.timer.boundLsn = boundLsn || null;
    const rem = Math.max(1, cache.timer.remainingSec || PHASE_SECS[cache.timer.phase]);
    cache.timer.running = true;
    cache.timer.endsAt = Date.now() + rem * 1000;
    cache.timer.pendingEndPhase = null;
    save("timer-start");
  }

  function pauseTimer() {
    if (!cache.timer.running) return;
    cache.timer.remainingSec = getTimerRemaining();
    cache.timer.running = false;
    cache.timer.endsAt = null;
    save("timer-pause");
  }

  function resetTimer(phaseIdx) {
    const idx = typeof phaseIdx === "number" ? (phaseIdx + 3) % 3 : cache.timer.phase;
    cache.timer.phase = idx;
    cache.timer.remainingSec = PHASE_SECS[idx];
    cache.timer.running = false;
    cache.timer.endsAt = null;
    cache.timer.pendingEndPhase = null;
    save("timer-reset");
  }

  function formatLogsMarkdown() {
    if (!cache.logs.length) {
      return "# سجل الفشل والفرضيات (failure-log.md)\n\n> لا توجد محاولات محفوظة بعد.\n";
    }
    const out = ["# سجل الفشل والفرضيات (failure-log.md)", ""];
    cache.logs.forEach((e) => {
      out.push("## محاولة رقم: " + e.id + " — التاريخ: " + e.date);
      out.push("- **الهدف / الكود:** " + (e.alias || "عام") + (e.lsn ? " (" + e.lsn + ")" : ""));
      out.push("- **رقم المحاولة على السطح:** " + e.attempt + " — **الحالة:** " + e.statusAfter);
      out.push("- **الفرضية قبل التجربة:** " + (e.hypothesis || "—"));
      out.push("- **المتغير الوحيد:** " + (e.singleVar || "—"));
      out.push("- **رد فعل النظام:** " + (e.reaction || "—"));
      out.push("- **لماذا فشلت أو نجحت:** " + (e.why || "—"));
      out.push("- **الخطوة التالية:** " + (e.nextStep || "—"));
      out.push("- **هدف حي (VDP):** " + (e.isLive ? "نعم" : "لا") + " · **تقرير نظيف:** " + (e.cleanReport ? "نعم" : "لا") + " · **إعادة اشتقاق:** " + (e.retrievalDone ? "نعم" : "لا"));
      out.push("");
    });
    return out.join("\n");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportStateJSON() {
    cache.lastExportAt = new Date().toISOString();
    cache.entriesSinceExport = 0;
    save("export");
    downloadFile("websec-progress-" + todayISO() + ".json", JSON.stringify(cache, null, 2), "application/json;charset=utf-8");
  }

  function importStateJSON(rawText) {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || parsed.version !== 2) {
      throw new Error("صيغة الملف غير متوافقة (المطلوب websec_state_v2).");
    }
    cache = Object.assign(defaultState(), parsed, {
      returnContext: Object.assign(defaultState().returnContext, parsed.returnContext || {}),
      draft: Object.assign(defaultState().draft, parsed.draft || {}),
      gate: Object.assign(defaultState().gate, parsed.gate || {}),
      manualScoreAdjust: Object.assign(defaultState().manualScoreAdjust, parsed.manualScoreAdjust || {}),
      timer: Object.assign(defaultState().timer, parsed.timer || {}),
      completedPages: parsed.completedPages || {},
      rows: parsed.rows || {},
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      lessonsOpened: Array.isArray(parsed.lessonsOpened) ? parsed.lessonsOpened : [],
    });
    save("import");
    return cache;
  }

  function gateCount() {
    const keys = ["g1", "g2", "g3", "g4", "g5", "g6"];
    return {
      done: keys.filter((k) => Boolean(cache.gate[k])).length,
      total: keys.length,
    };
  }

  function needsBackupNotice() {
    if ((cache.logs.length === 0) && Object.keys(cache.completedPages).length < 2) return false;
    if (cache.lastBackupDismissedAt && Date.now() - cache.lastBackupDismissedAt < 3 * 86400000) return false;
    if ((cache.entriesSinceExport || 0) >= 5) return true;
    if (!cache.lastExportAt && cache.logs.length >= 2) return true;
    if (cache.lastExportAt && Date.now() - Date.parse(cache.lastExportAt) > 7 * 86400000) return true;
    return false;
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STATE_KEY) reloadFromStorage();
  });

  window.WebSecState = {
    PHASE_SECS,
    siteBaseUrl,
    todayISO,
    getState,
    update,
    save,
    ensureRow,
    relPageKey,
    getCurrentPathNormalized,
    loadCourseGraph,
    getGraphSync,
    findLessonByPath,
    computeScorecard,
    addLogEntry,
    recordLessonOpened,
    getNextActionForRow,
    getTimerRemaining,
    startTimer,
    pauseTimer,
    resetTimer,
    formatLogsMarkdown,
    downloadFile,
    exportStateJSON,
    importStateJSON,
    gateCount,
    needsBackupNotice,
  };
})();
