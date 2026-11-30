(() => {
  "use strict";

  /* =====================================================================
     SETTINGS – change these to tweak the game
     ===================================================================== */
  const DATA_URL = "data/spot-the-difference.json";
  const HINT_PENALTY_SECONDS = 10;   // time added to your clock for each hint (set to 0 for free hints)
  const HINT_VISIBLE_MS = 2500;      // how long a hint ring stays on screen
  const DEFAULT_RADIUS = 4;          // default hotspot size, as % of the image width
  const STORAGE_KEY = "spotTheDifference.v1";
  const EDIT_MODE = new URLSearchParams(window.location.search).has("edit"); // add ?edit=1 to the URL
  const DIFFICULTY_ORDER = ["easy", "medium", "hard"];

  /* =====================================================================
     Small helpers
     ===================================================================== */
  const $ = (selector) => document.querySelector(selector);

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const round1 = (n) => Math.round(n * 10) / 10;

  function formatTime(ms, withTenths = false) {
    const totalTenths = Math.floor(ms / 100);
    const totalSeconds = Math.floor(totalTenths / 10);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return withTenths
      ? `${minutes}:${seconds}.${totalTenths % 10}`
      : `${minutes}:${seconds}`;
  }

  /* =====================================================================
     Element references
     ===================================================================== */
  const screens = {
    menu: $("#screen-menu"),
    play: $("#screen-play"),
    results: $("#screen-results"),
  };

  const els = {
    filters: $("#filters"),
    grid: $("#puzzle-grid"),
    loadError: $("#load-error"),
    menuNote: $("#menu-note"),
    playTitle: $("#play-title"),
    playMeta: $("#play-meta"),
    timer: $("#timer"),
    foundCount: $("#found-count"),
    btnBack: $("#btn-back"),
    btnHint: $("#btn-hint"),
    btnPause: $("#btn-pause"),
    btnResume: $("#btn-resume"),
    boards: $("#boards"),
    status: $("#board-status"),
    paused: $("#paused-overlay"),
    foundList: $("#found-list"),
    imgs: { A: $("#img-a"), B: $("#img-b") },
    overlays: { A: $("#overlay-a"), B: $("#overlay-b") },
    edit: {
      panel: $("#edit-panel"),
      radius: $("#edit-radius"),
      output: $("#edit-output"),
      copy: $("#edit-copy"),
      undo: $("#edit-undo"),
      clear: $("#edit-clear"),
    },
    res: {
      title: $("#res-title"),
      time: $("#res-time"),
      best: $("#res-best"),
      hints: $("#res-hints"),
      found: $("#res-found"),
      takeaway: $("#res-takeaway"),
      funFact: $("#res-funfact"),
      again: $("#btn-again"),
      next: $("#btn-next"),
      menu: $("#btn-menu"),
    },
  };

  /* =====================================================================
     State
     ===================================================================== */
  const state = {
    puzzles: [],
    filter: "all",
    current: null,
    found: new Set(),
    hintsUsed: 0,
    penaltyMs: 0,
    ready: false,
    paused: false,
    finished: false,
    loadToken: 0,
    hintTimeout: null,
    hintMarkers: [],
    statusTimeout: null,
    finishTimeout: null,
    penaltyTimeout: null,
    editSpots: [],
    editMarkers: [],
  };

  const timer = { running: false, startedAt: 0, accumulated: 0, interval: null };

  let progress = loadProgress();

  /* =====================================================================
     Saved best times (localStorage)
     ===================================================================== */
  function loadProgress() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (data && typeof data.best === "object" && data.best) return data;
    } catch (err) {
      /* ignore */
    }
    return { best: {} };
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (err) {
      /* storage may be unavailable, the game still works */
    }
  }

  /* =====================================================================
     Loading the puzzles
     ===================================================================== */
  function normalisePuzzles(list) {
    if (!Array.isArray(list)) throw new Error("the JSON should be a list of puzzles");

    return list
      .filter((p) => {
        const ok =
          p && p.id && p.imageA && p.imageB && Array.isArray(p.differences) &&
          (EDIT_MODE || p.differences.length > 0);
        if (!ok) console.warn("Skipping a puzzle with missing fields:", p && p.id);
        return ok;
      })
      .map((p) => {
        p.difficulty = String(p.difficulty || "medium").toLowerCase();
        p.differences = p.differences.map((d, i) => ({
          id: d.id != null ? d.id : i + 1,
          x: Number(d.x),
          y: Number(d.y),
          radius: Number(d.radius) || DEFAULT_RADIUS,
          label: d.label || "",
          hint: d.hint || "",
        }));
        return p;
      });
  }

  async function loadPuzzles() {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return normalisePuzzles(Array.isArray(data) ? data : data.puzzles);
  }

  /* =====================================================================
     Screens
     ===================================================================== */
  function showScreen(name) {
    Object.entries(screens).forEach(([key, node]) => {
      node.hidden = key !== name;
    });
    window.scrollTo(0, 0);
  }

  /* =====================================================================
     Menu
     ===================================================================== */
  function renderFilters() {
    els.filters.replaceChildren();
    const present = DIFFICULTY_ORDER.filter((d) =>
      state.puzzles.some((p) => p.difficulty === d)
    );
    if (present.length < 2) return;

    ["all", ...present].forEach((key) => {
      const pill = el("button", "pill" + (state.filter === key ? " active" : ""),
        key === "all" ? "All" : cap(key));
      pill.type = "button";
      pill.addEventListener("click", () => {
        state.filter = key;
        renderFilters();
        renderMenu();
      });
      els.filters.appendChild(pill);
    });
  }

  function renderMenu() {
    els.grid.replaceChildren();
    const list = state.puzzles.filter(
      (p) => state.filter === "all" || p.difficulty === state.filter
    );

    if (!list.length) {
      els.grid.appendChild(el("p", "notice", "No puzzles here yet."));
      return;
    }

    list.forEach((p) => {
      const card = el("button", "card");
      card.type = "button";
      card.appendChild(el("h3", "", p.title || p.id));

      const meta = [p.scripture, p.category].filter(Boolean).join(" · ");
      if (meta) card.appendChild(el("div", "meta", meta));

      const badges = el("div", "badges");
      badges.appendChild(el("span", "badge " + p.difficulty, cap(p.difficulty)));
      badges.appendChild(el("span", "badge", `${p.differences.length} differences`));
      const best = progress.best[p.id];
      badges.appendChild(el("span", "badge best",
        best != null ? `Best ${formatTime(best, true)}` : "Not played yet"));
      card.appendChild(badges);

      card.addEventListener("click", () => startPuzzle(p.id));
      els.grid.appendChild(card);
    });
  }

  /* =====================================================================
     Timer
     ===================================================================== */
  function elapsedMs() {
    const running = timer.running ? performance.now() - timer.startedAt : 0;
    return timer.accumulated + running + state.penaltyMs;
  }

  function updateTimerDisplay() {
    els.timer.textContent = formatTime(elapsedMs());
  }

  function startTimer() {
    clearInterval(timer.interval);
    timer.accumulated = 0;
    timer.startedAt = performance.now();
    timer.running = true;
    timer.interval = setInterval(updateTimerDisplay, 250);
    updateTimerDisplay();
  }

  function pauseTimer() {
    if (!timer.running) return;
    timer.accumulated += performance.now() - timer.startedAt;
    timer.running = false;
  }

  function resumeTimer() {
    if (timer.running) return;
    timer.startedAt = performance.now();
    timer.running = true;
  }

  function stopTimer() {
    pauseTimer();
    clearInterval(timer.interval);
    timer.interval = null;
  }

  /* =====================================================================
     Play
     ===================================================================== */
  function showStatus(text, ms) {
    clearTimeout(state.statusTimeout);
    els.status.textContent = text;
    els.status.hidden = false;
    if (ms) {
      state.statusTimeout = setTimeout(() => {
        els.status.hidden = true;
      }, ms);
    }
  }

  function hideStatus() {
    clearTimeout(state.statusTimeout);
    els.status.hidden = true;
  }

  function resetPlayState() {
    stopTimer();
    timer.accumulated = 0;
    clearTimeout(state.hintTimeout);
    clearTimeout(state.finishTimeout);
    clearTimeout(state.penaltyTimeout);
    hideStatus();

    state.current = null;
    state.found = new Set();
    state.hintsUsed = 0;
    state.penaltyMs = 0;
    state.ready = false;
    state.paused = false;
    state.finished = false;
    state.hintMarkers = [];
    state.editSpots = [];
    state.editMarkers = [];

    els.overlays.A.replaceChildren();
    els.overlays.B.replaceChildren();
    els.foundList.replaceChildren();
    els.paused.hidden = true;
    els.btnPause.textContent = "Pause";
    els.timer.classList.remove("penalty");
    els.edit.output.value = "";
  }

  function loadImage(img, src) {
    return new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Could not load the image "${src}"`));
      img.src = src;
    });
  }

  function buildFoundSlots(puzzle) {
    els.foundList.replaceChildren();
    puzzle.differences.forEach(() => {
      els.foundList.appendChild(el("li", "", "?"));
    });
  }

  function updateFoundCount() {
    const total = state.current ? state.current.differences.length : 0;
    els.foundCount.textContent = EDIT_MODE
      ? `${state.editSpots.length} spots`
      : `${state.found.size} / ${total}`;
  }

  function addMarker(overlay, diff, className) {
    const marker = el("div", "marker " + className);
    marker.style.left = diff.x + "%";
    marker.style.top = diff.y + "%";
    marker.style.width = diff.radius * 2 + "%";
    overlay.appendChild(marker);
    return marker;
  }

  async function startPuzzle(id) {
    const puzzle = state.puzzles.find((p) => p.id === id);
    if (!puzzle) return;

    const token = ++state.loadToken;
    resetPlayState();
    state.current = puzzle;

    els.playTitle.textContent = puzzle.title || puzzle.id;
    els.playMeta.textContent = [puzzle.scripture, puzzle.reference]
      .filter(Boolean)
      .join(" · ");
    els.imgs.A.alt = `${puzzle.title || "Scene"}, original`;
    els.imgs.B.alt = `${puzzle.title || "Scene"}, with differences`;

    els.btnHint.hidden = EDIT_MODE;
    els.btnPause.hidden = EDIT_MODE;
    els.edit.panel.hidden = !EDIT_MODE;
    els.timer.textContent = EDIT_MODE ? "Author mode" : "0:00";

    buildFoundSlots(puzzle);
    els.foundList.hidden = EDIT_MODE;
    updateFoundCount();
    showScreen("play");

    els.boards.classList.add("loading");
    showStatus("Loading puzzle…");

    try {
      await Promise.all([
        loadImage(els.imgs.A, puzzle.imageA),
        loadImage(els.imgs.B, puzzle.imageB),
      ]);
    } catch (err) {
      if (token !== state.loadToken) return;
      showStatus(`${err.message}. Check the image paths in ${DATA_URL}.`);
      return;
    }
    if (token !== state.loadToken) return; // the player has moved on

    els.boards.classList.remove("loading");
    hideStatus();
    state.ready = true;

    if (EDIT_MODE) {
      puzzle.differences.forEach((d) => {
        [els.overlays.A, els.overlays.B].forEach((overlay) => {
          const m = addMarker(overlay, d, "edit-existing");
          m.textContent = d.id;
        });
      });
    } else {
      startTimer();
    }
  }

  function canPlay() {
    return !!(state.current && state.ready && !state.finished && !state.paused && !EDIT_MODE);
  }

  function isHit(diff, px, py, rect) {
    const dx = px - (diff.x / 100) * rect.width;
    const dy = py - (diff.y / 100) * rect.height;
    const radiusPx = (diff.radius / 100) * rect.width;
    return Math.hypot(dx, dy) <= radiusPx;
  }

  function onBoardClick(side, event) {
    if (!state.current || !state.ready || state.finished || state.paused) return;

    const overlay = els.overlays[side];
    const rect = overlay.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    if (EDIT_MODE) {
      captureHotspot((px / rect.width) * 100, (py / rect.height) * 100);
      return;
    }

    const hit = state.current.differences.find(
      (d) => !state.found.has(d.id) && isHit(d, px, py, rect)
    );
    if (hit) markFound(hit);
    else flashMiss(overlay, px, py);
  }

  function flashMiss(overlay, px, py) {
    const mark = el("div", "marker miss", "✕");
    mark.style.left = px + "px";
    mark.style.top = py + "px";
    overlay.appendChild(mark);
    setTimeout(() => mark.remove(), 700);
  }

  function clearHint() {
    clearTimeout(state.hintTimeout);
    state.hintMarkers.forEach((m) => m.remove());
    state.hintMarkers = [];
  }

  function markFound(diff) {
    state.found.add(diff.id);
    clearHint();
    hideStatus();

    addMarker(els.overlays.A, diff, "found");
    addMarker(els.overlays.B, diff, "found");

    const slot = els.foundList.children[state.found.size - 1];
    if (slot) {
      slot.textContent = diff.label || `Difference ${state.found.size}`;
      slot.classList.add("found");
    }
    updateFoundCount();

    if (state.found.size === state.current.differences.length) finishPuzzle();
  }

  function useHint() {
    if (!canPlay()) return;
    const remaining = state.current.differences.filter((d) => !state.found.has(d.id));
    if (!remaining.length) return;

    const diff = remaining[Math.floor(Math.random() * remaining.length)];
    clearHint();
    state.hintMarkers = [
      addMarker(els.overlays.A, diff, "hint"),
      addMarker(els.overlays.B, diff, "hint"),
    ];
    state.hintTimeout = setTimeout(clearHint, HINT_VISIBLE_MS);

    state.hintsUsed += 1;
    state.penaltyMs += HINT_PENALTY_SECONDS * 1000;
    updateTimerDisplay();

    if (HINT_PENALTY_SECONDS > 0) {
      els.timer.classList.add("penalty");
      clearTimeout(state.penaltyTimeout);
      state.penaltyTimeout = setTimeout(() => els.timer.classList.remove("penalty"), 1200);
    }

    const penaltyText = HINT_PENALTY_SECONDS > 0 ? ` (+${HINT_PENALTY_SECONDS}s)` : "";
    showStatus(`Hint${penaltyText}: ${diff.hint || "look at the highlighted area."}`, HINT_VISIBLE_MS);
  }

  function togglePause() {
    if (!state.current || !state.ready || state.finished || EDIT_MODE) return;
    state.paused = !state.paused;
    if (state.paused) {
      pauseTimer();
      clearHint();
    } else {
      resumeTimer();
    }
    els.paused.hidden = !state.paused;
    els.btnPause.textContent = state.paused ? "Resume" : "Pause";
  }

  function leaveToMenu() {
    state.loadToken += 1; // cancels any image loading in progress
    resetPlayState();
    renderMenu();
    showScreen("menu");
  }

  /* =====================================================================
     Finishing and results
     ===================================================================== */
  function finishPuzzle() {
    state.finished = true;
    stopTimer();
    updateTimerDisplay();

    const puzzle = state.current;
    const totalMs = elapsedMs();
    const previousBest = progress.best[puzzle.id];
    const isBest = previousBest == null || totalMs < previousBest;
    if (isBest) {
      progress.best[puzzle.id] = totalMs;
      saveProgress();
    }

    const token = state.loadToken;
    // A short pause so the last circle can be seen before the results appear.
    state.finishTimeout = setTimeout(() => {
      if (token !== state.loadToken) return;
      renderResults(puzzle, totalMs, isBest, previousBest);
      showScreen("results");
    }, 900);
  }

  function renderResults(puzzle, totalMs, isBest, previousBest) {
    const r = els.res;
    r.title.textContent = puzzle.title || puzzle.id;
    r.time.textContent = formatTime(totalMs, true);

    if (isBest) {
      r.best.textContent = previousBest == null
        ? "That’s your first recorded time!"
        : `New personal best! (Previous best: ${formatTime(previousBest, true)})`;
    } else {
      r.best.textContent = `Personal best: ${formatTime(previousBest, true)}`;
    }

    if (state.hintsUsed === 0) {
      r.hints.textContent = "No hints used.";
    } else {
      const s = state.hintsUsed === 1 ? "" : "s";
      const extra = HINT_PENALTY_SECONDS > 0
        ? ` (+${state.hintsUsed * HINT_PENALTY_SECONDS}s added to your time)`
        : "";
      r.hints.textContent = `${state.hintsUsed} hint${s} used${extra}.`;
    }

    r.found.replaceChildren();
    puzzle.differences.forEach((d, i) => {
      r.found.appendChild(el("li", "found", d.label || `Difference ${i + 1}`));
    });

    r.takeaway.hidden = !puzzle.takeaway;
    r.takeaway.textContent = puzzle.takeaway || "";
    r.funFact.hidden = !puzzle.funFact;
    r.funFact.textContent = puzzle.funFact ? `Did you know? ${puzzle.funFact}` : "";

    r.next.hidden = state.puzzles.length < 2;
  }

  function playAgain() {
    if (state.current) startPuzzle(state.current.id);
  }

  function nextPuzzle() {
    if (!state.current) return;
    const i = state.puzzles.findIndex((p) => p.id === state.current.id);
    const next = state.puzzles[(i + 1) % state.puzzles.length];
    startPuzzle(next.id);
  }

  /* =====================================================================
     Author mode (?edit=1) – click the images to capture hotspot coordinates
     ===================================================================== */
  function updateEditOutput() {
    els.edit.output.value = state.editSpots.length
      ? JSON.stringify(state.editSpots, null, 2)
      : "";
    updateFoundCount();
  }

  function captureHotspot(xPct, yPct) {
    const radius = Number(els.edit.radius.value) || DEFAULT_RADIUS;
    const spot = {
      id: state.editSpots.length + 1,
      x: round1(xPct),
      y: round1(yPct),
      radius,
      label: "",
      hint: "",
    };
    state.editSpots.push(spot);
    state.editMarkers.push([
      addMarker(els.overlays.A, spot, "edit"),
      addMarker(els.overlays.B, spot, "edit"),
    ]);
    updateEditOutput();
  }

  function undoHotspot() {
    state.editSpots.pop();
    const markers = state.editMarkers.pop();
    if (markers) markers.forEach((m) => m.remove());
    updateEditOutput();
  }

  function clearHotspots() {
    state.editSpots = [];
    state.editMarkers.forEach((pair) => pair.forEach((m) => m.remove()));
    state.editMarkers = [];
    updateEditOutput();
  }

  async function copyHotspots() {
    const text = els.edit.output.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      els.edit.output.select();
      document.execCommand("copy");
    }
    const original = els.edit.copy.textContent;
    els.edit.copy.textContent = "Copied!";
    setTimeout(() => { els.edit.copy.textContent = original; }, 1200);
  }

  /* =====================================================================
     Wiring things up
     ===================================================================== */
  function bindEvents() {
    els.btnBack.addEventListener("click", leaveToMenu);
    els.btnHint.addEventListener("click", useHint);
    els.btnPause.addEventListener("click", togglePause);
    els.btnResume.addEventListener("click", togglePause);

    ["A", "B"].forEach((side) => {
      els.overlays[side].addEventListener("click", (event) => onBoardClick(side, event));
    });

    els.res.again.addEventListener("click", playAgain);
    els.res.next.addEventListener("click", nextPuzzle);
    els.res.menu.addEventListener("click", leaveToMenu);

    els.edit.copy.addEventListener("click", copyHotspots);
    els.edit.undo.addEventListener("click", undoHotspot);
    els.edit.clear.addEventListener("click", clearHotspots);

    // Stop the clock if the player switches to another tab.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && canPlay()) togglePause();
    });
  }

  async function init() {
    bindEvents();
    els.menuNote.hidden = !EDIT_MODE;

    try {
      state.puzzles = await loadPuzzles();
    } catch (err) {
      els.loadError.textContent =
        `Couldn’t load ${DATA_URL} (${err.message}). If you opened this page straight from your ` +
        "computer, run it through a local server (for example VS Code’s Live Server) or GitHub Pages instead.";
      els.loadError.hidden = false;
      return;
    }

    renderFilters();
    renderMenu();
    showScreen("menu");
  }

  init();
})();