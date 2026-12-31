/* Unified client-side state store (websec_state_v2) for Realistic & Structured Tracks.
 * Zero external dependencies. Persists to localStorage with safe migration and JSON export/import.
 * Preserves shared draft across aliases per design decision.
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
      gateRubrics: {},
      checklists: {
        structured: {
          doneIds: {},
          skippedIds: {},
          proofs: {},
          seenTrigger: false,
          hintDismissed: false,
          activeSpec: null,
          specializations: {},
        },
        realistic: {
          doneIds: {},
          skippedIds: {},
          proofs: {},
          seenTrigger: false,
          hintDismissed: false,
          activeSpec: null,
          specializations: {},
        },
      },
      realityReminder: {
        lastShownAt: null,
        lastShownCount: 0,
        lastVariant: -1,
        snoozeUntil: null,
        seenGates: {},
      },
      rows: {},
      logs: [],
      lessonsOpened: [],
      aiOverrides: [],
      navOverrides: [],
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

  function defaultChecklistBucket() {
    return {
      doneIds: {},
      skippedIds: {},
      proofs: {},
      seenTrigger: false,
      hintDismissed: false,
      activeSpec: null,
      specializations: {},
    };
  }

  function normalizeChecklistBucket(raw) {
    const base = defaultChecklistBucket();
    const r = raw && typeof raw === "object" ? raw : {};
    return {
      doneIds: r.doneIds && typeof r.doneIds === "object" ? r.doneIds : base.doneIds,
      skippedIds: r.skippedIds && typeof r.skippedIds === "object" ? r.skippedIds : base.skippedIds,
      proofs: r.proofs && typeof r.proofs === "object" ? r.proofs : base.proofs,
      seenTrigger: Boolean(r.seenTrigger),
      hintDismissed: Boolean(r.hintDismissed),
      activeSpec: typeof r.activeSpec === "string" && r.activeSpec ? r.activeSpec : null,
      specializations: r.specializations && typeof r.specializations === "object" ? r.specializations : base.specializations,
    };
  }

  function defaultRealityReminder() {
    return {
      lastShownAt: null,
      lastShownCount: 0,
      lastVariant: -1,
      snoozeUntil: null,
      seenGates: {},
    };
  }

  function normalizeStateObject(existing) {
    const base = defaultState();
    const rawCl = existing && existing.checklists && typeof existing.checklists === "object" ? existing.checklists : {};
    const rawRr = existing && existing.realityReminder && typeof existing.realityReminder === "object" ? existing.realityReminder : {};
    return Object.assign(base, existing || {}, {
      returnContext: Object.assign(base.returnContext, (existing && existing.returnContext) || {}),
      draft: Object.assign(base.draft, (existing && existing.draft) || {}),
      gate: Object.assign(base.gate, (existing && existing.gate) || {}),
      gateRubrics: (existing && existing.gateRubrics) || {},
      checklists: {
        structured: normalizeChecklistBucket(rawCl.structured),
        realistic: normalizeChecklistBucket(rawCl.realistic),
      },
      realityReminder: Object.assign(defaultRealityReminder(), rawRr, {
        seenGates: rawRr.seenGates && typeof rawRr.seenGates === "object" ? rawRr.seenGates : {},
      }),
      manualScoreAdjust: Object.assign(base.manualScoreAdjust, (existing && existing.manualScoreAdjust) || {}),
      timer: Object.assign(base.timer, (existing && existing.timer) || {}),
      completedPages: (existing && existing.completedPages) || {},
      rows: (existing && existing.rows) || {},
      logs: Array.isArray(existing && existing.logs) ? existing.logs : [],
      lessonsOpened: Array.isArray(existing && existing.lessonsOpened) ? existing.lessonsOpened : [],
      aiOverrides: Array.isArray(existing && existing.aiOverrides) ? existing.aiOverrides : [],
      navOverrides: Array.isArray(existing && existing.navOverrides) ? existing.navOverrides : [],
    });
  }

  function migrateIfNeeded() {
    const existing = safeParse(localStorage.getItem(STATE_KEY), null);
    if (existing && existing.version === 2) {
      return normalizeStateObject(existing);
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

  function activeLogs(st) {
    const s = st || cache;
    return (s.logs || []).filter((e) => !e.archived);
  }

  function computeScorecard(st) {
    const s = st || cache;
    const since = s.scoreResetAt ? Date.parse(s.scoreResetAt) : 0;
    let hypotheses = 0;
    let liveAttempts = 0;
    let cleanReports = 0;
    let retrievals = 0;
    let lessonsRead = 0;

    activeLogs(s).forEach((entry) => {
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

  function recomputeRowFromLogs(alias) {
    if (!alias) return null;
    const entries = activeLogs(cache)
      .filter((e) => e.alias === alias)
      .sort((a, b) => (Date.parse(b.ts || 0) || 0) - (Date.parse(a.ts || 0) || 0));
    const row = ensureRow(alias);
    row.attempts = entries.length;
    if (!entries.length) {
      if (row.status === "stuck") row.status = "attempting";
      return row;
    }
    const latest = entries[0];
    row.lastDate = latest.date || row.lastDate;
    if (latest.hypothesis) row.hypothesis = latest.hypothesis;
    if (latest.statusAfter === "done") row.status = "done";
    else if (latest.statusAfter === "stuck" || row.attempts >= 3) row.status = "stuck";
    else row.status = "attempting";
    return row;
  }

  function addLogEntry(payload) {
    const alias = (payload.alias || "").trim().toUpperCase();
    const lsn = (payload.lsn || "").trim().toUpperCase();
    const now = new Date();
    const nextId = cache.logs.length > 0 ? Math.max.apply(null, cache.logs.map((x) => x.id || 0)) + 1 : 1;

    let attemptNum = payload.attempt || 1;
    let row = null;
    if (alias) {
      row = ensureRow(alias);
      const currentActiveCount = activeLogs(cache).filter((e) => e.alias === alias).length;
      attemptNum = payload.attempt || Math.min(99, currentActiveCount + 1);
      row.attempts = Math.max(currentActiveCount + 1, attemptNum);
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
      retrievalAt: payload.retrievalDone ? now.toISOString() : null,
      openedLesson: Boolean(payload.openedLesson),
      archived: false,
      editedAt: null,
      archivedAt: null,
      archiveReason: "",
    };

    cache.logs.unshift(entry);
    cache.entriesSinceExport = (cache.entriesSinceExport || 0) + 1;

    if (alias) {
      cache.activeSession = {
        alias,
        lsn: lsn || (graphCache && graphCache.byAlias && graphCache.byAlias[alias] ? graphCache.byAlias[alias].lsn : ""),
        url: siteBaseUrl() + "realistic/blind-matrix.html#b-" + alias,
        attempt: row ? row.attempts : attemptNum,
        hypothesis: row ? row.hypothesis : entry.hypothesis,
        ts: Date.now(),
      };
    }

    // Clear shared draft after explicit save
    cache.draft = defaultState().draft;
    save("log-added");
    return entry;
  }

  function updateLogEntry(id, patch) {
    const entry = cache.logs.find((e) => e.id === id);
    if (!entry) return null;
    ["hypothesis", "singleVar", "reaction", "why", "nextStep"].forEach((k) => {
      if (typeof patch[k] === "string") entry[k] = patch[k].trim();
    });
    if (typeof patch.isLive === "boolean") entry.isLive = patch.isLive;
    if (typeof patch.cleanReport === "boolean") entry.cleanReport = patch.cleanReport;
    if (typeof patch.retrievalDone === "boolean") {
      entry.retrievalDone = patch.retrievalDone;
      entry.retrievalAt = patch.retrievalDone ? new Date().toISOString() : null;
    }
    if (typeof patch.statusAfter === "string") entry.statusAfter = patch.statusAfter;
    entry.editedAt = new Date().toISOString();
    if (entry.alias) recomputeRowFromLogs(entry.alias);
    save("log-updated");
    return entry;
  }

  function toggleEntryRetrieval(id) {
    const entry = cache.logs.find((e) => e.id === id);
    if (!entry) return null;
    entry.retrievalDone = !entry.retrievalDone;
    entry.retrievalAt = entry.retrievalDone ? new Date().toISOString() : null;
    entry.editedAt = new Date().toISOString();
    save("log-retrieval");
    return entry;
  }

  function archiveLogEntry(id, reason) {
    const entry = cache.logs.find((e) => e.id === id);
    if (!entry) return null;
    entry.archived = true;
    entry.archivedAt = new Date().toISOString();
    entry.archiveReason = (reason || "أرشفة يدوية").trim();
    if (entry.alias) recomputeRowFromLogs(entry.alias);
    save("log-archived");
    return entry;
  }

  function restoreLogEntry(id) {
    const entry = cache.logs.find((e) => e.id === id);
    if (!entry) return null;
    entry.archived = false;
    entry.archivedAt = null;
    entry.archiveReason = "";
    if (entry.alias) recomputeRowFromLogs(entry.alias);
    save("log-restored");
    return entry;
  }

  function getRetrievalDueItems() {
    const now = Date.now();
    const DAY_MS = 20 * 3600 * 1000;
    const due = [];
    const seen = {};
    activeLogs(cache).forEach((e) => {
      if (e.retrievalDone) return;
      const age = now - (Date.parse(e.ts || 0) || now);
      if (age >= DAY_MS) {
        due.push(e);
        if (e.alias) seen[e.alias] = true;
      }
    });
    return due;
  }

  function resolveAbsUrl(targetUrl) {
    if (!targetUrl) return window.location.href;
    try {
      return new URL(targetUrl, window.location.href).href;
    } catch (_) {
      return window.location.href;
    }
  }

  function recordLessonOpened(alias, lsn, targetUrl) {
    const nowIso = new Date().toISOString();
    const resolved = resolveAbsUrl(targetUrl);
    cache.lessonsOpened.push({ alias: alias || "", lsn: lsn || "", ts: nowIso });
    if (alias) {
      const row = ensureRow(alias);
      if (row.status === "not_started") row.status = "attempting";
      row.lastDate = todayISO();
      cache.activeSession = {
        alias,
        lsn: lsn || "",
        url: resolved,
        attempt: row.attempts || 0,
        hypothesis: row.hypothesis || "",
        ts: Date.now(),
      };
    }
    save("lesson-opened");
  }

  /* L0 self-check click: updates activeSession & row status WITHOUT incrementing lessonsRead. */
  function recordCheckOpened(alias, lsn, targetUrl) {
    const resolved = resolveAbsUrl(targetUrl);
    if (alias) {
      const row = ensureRow(alias);
      if (row.status === "not_started") row.status = "attempting";
      row.lastDate = todayISO();
      cache.activeSession = {
        alias,
        lsn: lsn || "",
        url: resolved,
        attempt: row.attempts || 0,
        hypothesis: row.hypothesis || "",
        ts: Date.now(),
      };
    }
    save("check-opened");
  }

  function needsNewLabGuard(targetAlias) {
    const active = cache.activeSession;
    if (!active || !active.alias) return null;
    if (targetAlias && active.alias === targetAlias) return null;
    const row = cache.rows[active.alias];
    if (!row || row.status !== "attempting") return null;
    const hasLog = activeLogs(cache).some((e) => e.alias === active.alias);
    if (hasLog) return null;
    return {
      alias: active.alias,
      lsn: active.lsn || "",
      attempts: row.attempts || 0,
    };
  }

  function recordNavOverride(fromAlias, toAlias, reason) {
    cache.navOverrides.unshift({
      ts: new Date().toISOString(),
      fromAlias: fromAlias || "",
      toAlias: toAlias || "",
      reason: (reason || "").trim(),
    });
    save("nav-override");
  }

  function recordAiOverride(alias, reason, elapsedSec) {
    cache.aiOverrides.unshift({
      ts: new Date().toISOString(),
      alias: alias || "",
      elapsedSec: elapsedSec || 0,
      reason: (reason || "").trim(),
    });
    save("ai-override");
  }

  function evaluateGateRubric(scores) {
    const discovery = Math.max(0, Math.min(6, parseInt(scores.discovery, 10) || 0));
    const evidence = Math.max(0, Math.min(6, parseInt(scores.evidence, 10) || 0));
    const safety = Math.max(0, Math.min(2, parseInt(scores.safety, 10) || 0));
    const reporting = Math.max(0, Math.min(2, parseInt(scores.reporting, 10) || 0));
    const rootCause = Math.max(0, Math.min(1, parseInt(scores.rootCause, 10) || 0));
    const remediation = Math.max(0, Math.min(1, parseInt(scores.remediation, 10) || 0));
    const total = discovery + evidence + safety + reporting + rootCause + remediation;
    const reasons = [];
    if (discovery < 4) reasons.push("الاكتشاف والاستغلال أقل من 4/6");
    if (evidence < 4) reasons.push("الدليل الخام أقل من 4/6");
    if (safety < 2) reasons.push("سلامة التنفيذ (Scope/ROE/OPSEC) يجب أن تكون 2/2");
    if (total < 14) reasons.push("المجموع " + total + "/18 أقل من الحد الأدنى 14/18");
    return {
      discovery,
      evidence,
      safety,
      reporting,
      rootCause,
      remediation,
      total,
      passed: reasons.length === 0,
      reasons,
      updatedAt: new Date().toISOString(),
    };
  }

  function saveGateRubric(gateKey, scores) {
    const res = evaluateGateRubric(scores);
    cache.gateRubrics[gateKey] = res;
    if (res.passed) cache.completedPages[gateKey] = true;
    else delete cache.completedPages[gateKey];
    save("gate-rubric");
    return res;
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
        label: "أكملت المصفوفة — انتقل لـ CAP-03",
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

  function getTimerElapsedInPhase() {
    const t = cache.timer;
    const total = PHASE_SECS[t.phase] || PHASE_SECS[0];
    return Math.max(0, total - getTimerRemaining());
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

  function checkOpsecText(text) {
    const s = String(text || "");
    const hits = [];
    if (/(?:^|\n|\s)(?:cookie|set-cookie)\s*:/i.test(s)) hits.push("ترويسة Cookie");
    if (/(?:authorization\s*:|\bbearer\s+[A-Za-z0-9._\-]{10,})/i.test(s)) hits.push("رمز Authorization / Bearer");
    if (/\beyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\./.test(s)) hits.push("رمز JWT كامل");
    if (/\b(?:sk_live_|ghp_|AKIA[0-9A-Z]{16}|xox[baprs]-)/i.test(s)) hits.push("مفتاح API / سر حي محتمل");
    if (/[\w.+-]+@(?!example\.invalid|test\.local|localhost)[\w-]+\.[\w.-]+/i.test(s)) hits.push("بريد إلكتروني قد يكون حقيقيًا");
    return hits;
  }

  function formatLogsMarkdown() {
    const list = activeLogs(cache);
    if (!list.length) {
      return "# سجل الفشل والفرضيات (failure-log.md)\n\n> لا توجد محاولات نشطة محفوظة بعد.\n";
    }
    const out = ["# سجل الفشل والفرضيات (failure-log.md)", ""];
    list.forEach((e) => {
      out.push("## محاولة رقم: " + e.id + " — التاريخ: " + e.date + (e.editedAt ? " (مُعدَّلة)" : ""));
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
    cache = normalizeStateObject(parsed);
    save("import");
    return cache;
  }

  function getChecklistBucket(track) {
    const key = track === "realistic" ? "realistic" : "structured";
    if (!cache.checklists || typeof cache.checklists !== "object") {
      cache.checklists = { structured: defaultChecklistBucket(), realistic: defaultChecklistBucket() };
    }
    if (!cache.checklists[key]) cache.checklists[key] = defaultChecklistBucket();
    return cache.checklists[key];
  }

  function markChecklistSeen(track) {
    const b = getChecklistBucket(track);
    if (!b.seenTrigger || !b.hintDismissed) {
      b.seenTrigger = true;
      b.hintDismissed = true;
      save("checklist-seen");
    }
  }

  function dismissChecklistHint(track) {
    const b = getChecklistBucket(track);
    if (!b.hintDismissed) {
      b.hintDismissed = true;
      save("checklist-hint-dismissed");
    }
  }

  function saveChecklistProof(track, taskId, proofText) {
    const b = getChecklistBucket(track);
    if (!b.proofs || typeof b.proofs !== "object") b.proofs = {};
    const trimmed = String(proofText || "").trim();
    if (trimmed) b.proofs[taskId] = trimmed;
    else delete b.proofs[taskId];
    save("checklist-proof");
  }

  function setChecklistTaskState(track, taskId, status) {
    const b = getChecklistBucket(track);
    if (status === "done") {
      b.doneIds[taskId] = new Date().toISOString();
      delete b.skippedIds[taskId];
    } else if (status === "skipped") {
      b.skippedIds[taskId] = new Date().toISOString();
      delete b.doneIds[taskId];
    } else {
      delete b.doneIds[taskId];
      delete b.skippedIds[taskId];
    }
    save("checklist-task");
  }

  function selectChecklistSpecialization(track, specId) {
    const b = getChecklistBucket(track);
    if (!specId) {
      b.activeSpec = null;
      save("checklist-spec");
      return;
    }
    if (!b.specializations[specId]) {
      b.specializations[specId] = {
        startedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        note: "",
        done: false,
      };
    } else {
      b.specializations[specId].updatedAt = new Date().toISOString();
    }
    b.activeSpec = specId;
    save("checklist-spec");
  }

  function updateChecklistSpecialization(track, specId, patch) {
    const b = getChecklistBucket(track);
    if (!specId) return;
    if (!b.specializations[specId]) {
      b.specializations[specId] = {
        startedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        note: "",
        done: false,
      };
    }
    const rec = b.specializations[specId];
    if (patch && typeof patch.note === "string") rec.note = patch.note;
    if (patch && typeof patch.done === "boolean") rec.done = patch.done;
    rec.updatedAt = new Date().toISOString();
    save("checklist-spec-update");
  }

  function resetChecklist(track) {
    const key = track === "realistic" ? "realistic" : "structured";
    if (!cache.checklists) cache.checklists = {};
    cache.checklists[key] = defaultChecklistBucket();
    cache.checklists[key].seenTrigger = true;
    save("checklist-reset");
  }

  function updateRealityReminder(patch) {
    if (!cache.realityReminder || typeof cache.realityReminder !== "object") {
      cache.realityReminder = defaultRealityReminder();
    }
    const rr = cache.realityReminder;
    if (!rr.seenGates || typeof rr.seenGates !== "object") rr.seenGates = {};
    if (patch && typeof patch.lastShownAt === "number") rr.lastShownAt = patch.lastShownAt;
    if (patch && typeof patch.lastShownCount === "number") rr.lastShownCount = patch.lastShownCount;
    if (patch && typeof patch.lastVariant === "number") rr.lastVariant = patch.lastVariant;
    if (patch && (patch.snoozeUntil === null || typeof patch.snoozeUntil === "number")) rr.snoozeUntil = patch.snoozeUntil;
    if (patch && typeof patch.markGate === "string" && patch.markGate) rr.seenGates[patch.markGate] = true;
    save("reality-reminder");
  }

  function gateCount() {
    const keys = ["g1", "g2", "g3", "g4", "g5", "g6"];
    return {
      done: keys.filter((k) => Boolean(cache.gate[k])).length,
      total: keys.length,
    };
  }

  function needsBackupNotice() {
    if (activeLogs(cache).length === 0 && Object.keys(cache.completedPages).length < 2) return false;
    if (cache.lastBackupDismissedAt && Date.now() - cache.lastBackupDismissedAt < 3 * 86400000) return false;
    if ((cache.entriesSinceExport || 0) >= 5) return true;
    if (!cache.lastExportAt && activeLogs(cache).length >= 2) return true;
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
    activeLogs,
    computeScorecard,
    addLogEntry,
    updateLogEntry,
    toggleEntryRetrieval,
    archiveLogEntry,
    restoreLogEntry,
    getRetrievalDueItems,
    recordLessonOpened,
    recordCheckOpened,
    needsNewLabGuard,
    recordNavOverride,
    recordAiOverride,
    evaluateGateRubric,
    saveGateRubric,
    getNextActionForRow,
    getTimerRemaining,
    getTimerElapsedInPhase,
    startTimer,
    pauseTimer,
    resetTimer,
    checkOpsecText,
    formatLogsMarkdown,
    downloadFile,
    exportStateJSON,
    importStateJSON,
    getChecklistBucket,
    markChecklistSeen,
    dismissChecklistHint,
    saveChecklistProof,
    setChecklistTaskState,
    selectChecklistSpecialization,
    updateChecklistSpecialization,
    resetChecklist,
    updateRealityReminder,
    gateCount,
    needsBackupNotice,
  };
})();
