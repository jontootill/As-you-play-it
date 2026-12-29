const STORAGE_KEY = "fusebox_league_v1";

const round1 = (n) => Math.round(n * 10) / 10;

const BAND_COLORS = {
  0: "#25201c",
  2: "#b91c1c",
  3: "#c2410c",
  4: "#a16207",
  6: "#1d4ed8",
  8: "#6d28d9",
  12: "#be185d",
};

function defaultStore() {
  return {
    activePlayer: null,
    players: {},
  };
}

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!raw || typeof raw !== "object") return defaultStore();
    return {
      activePlayer: raw.activePlayer ?? null,
      players: raw.players && typeof raw.players === "object" ? raw.players : {},
    };
  } catch {
    return defaultStore();
  }
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

// Attempt-first star rating; view switches no longer block 3 stars.
function computeStars(attempts, _switches, parAttempts) {
  if (attempts <= parAttempts) return 3;
  if (attempts <= parAttempts + 2) return 2;
  return 1;
}

function computeLoopResistance(level, placements, requireAllSlots = true) {
  const seriesItems = [];
  const rungs = new Map();
  const placedComps = [];
  let missingCount = 0;

  for (const slot of level.slots) {
    const comp = slot.fixed ?? placements[slot.id] ?? null;
    if (!comp) {
      missingCount += 1;
      continue;
    }
    placedComps.push(comp);

    if (slot.branch === "parallel") {
      const rungKey = slot.rung ?? slot.id;
      if (!rungs.has(rungKey)) rungs.set(rungKey, []);
      rungs.get(rungKey).push(comp);
    } else {
      seriesItems.push(comp);
    }
  }

  if (requireAllSlots && missingCount > 0) {
    return { ok: false, reason: "Fill all sockets before testing.", missingCount };
  }

  let rTotal = seriesItems.reduce((sum, c) => sum + c.ohms, 0);

  if (rungs.size > 0) {
    let invSum = 0;
    for (const items of rungs.values()) {
      const rRung = items.reduce((sum, c) => sum + c.ohms, 0);
      if (rRung === 0) {
        return { ok: true, shortCircuit: true, rTotal: 0, missingCount, placedComps };
      }
      invSum += 1 / rRung;
    }
    rTotal += 1 / invSum;
  }

  return { ok: true, shortCircuit: false, rTotal, missingCount, placedComps };
}

function solveCircuit(level, placements) {
  const res = computeLoopResistance(level, placements, true);
  if (!res.ok) return { valid: false, reason: res.reason };

  if (level.requiresBulb && !res.placedComps.some((c) => c.type === "bulb")) {
    return { valid: false, reason: "Place a bulb in the circuit before testing." };
  }

  if (res.shortCircuit) {
    return { valid: true, shortCircuit: true, amps: Infinity, rTotal: 0 };
  }

  const amps = res.rTotal === 0 ? Infinity : level.batteryVoltage / res.rTotal;
  return { valid: true, shortCircuit: false, amps, rTotal: res.rTotal };
}

function impliedResistanceBand(level) {
  const v = level.batteryVoltage;
  const { minAmps, maxAmps } = level.target;
  const rMin = round1(v / maxAmps);
  const rMax = round1(v / minAmps);
  return { rMin, rMax };
}

function svgEl(tag, attrs = {}, children = []) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const child of children) el.appendChild(child);
  return el;
}

class FuseBoxGame {
  constructor(levels) {
    this.levels = levels;
    this.store = loadStore();
    this.levelIndex = 0;
    this.selectedSlotId = null;
    this.viewMode = "diagram";
    this.placements = {};
    this.attempts = 0;
    this.switches = 0;
    this.lastTestedSignature = null;
    this.boardState = "idle";
    this.meterLabel = "— A";
    this.inLobby = !this.store.activePlayer;
    this.activeChapter = levels[0]?.chapter ?? 1;

    this.els = {
      meta: document.getElementById("fb-level-meta"),
      lobbyBtn: document.getElementById("fb-lobby-btn"),
      activePlayer: document.getElementById("fb-active-player"),
      gate: document.getElementById("fb-gate"),
      playerPills: document.getElementById("fb-player-pills"),
      addPlayerForm: document.getElementById("fb-add-player-form"),
      newPlayerInput: document.getElementById("fb-new-player-input"),
      gateError: document.getElementById("fb-gate-error"),
      gameView: document.getElementById("fb-game-view"),
      league: document.getElementById("fb-league"),
      leagueBody: document.getElementById("fb-league-body"),
      clearLeagueBtn: document.getElementById("fb-clear-league-btn"),
      picker: document.getElementById("fb-level-picker"),
      title: document.getElementById("fb-level-title"),
      targetText: document.getElementById("fb-target-text"),
      hintBtn: document.getElementById("fb-hint-btn"),
      hintText: document.getElementById("fb-hint-text"),
      guideBtn: document.getElementById("fb-guide-btn"),
      guideModal: document.getElementById("fb-guide-modal"),
      closeGuideBtn: document.getElementById("fb-close-guide-btn"),
      board: document.getElementById("fb-board"),
      tray: document.getElementById("fb-tray"),
      meter: document.getElementById("fb-meter-reading"),
      previewOhm: document.getElementById("fb-preview-ohm"),
      status: document.getElementById("fb-status"),
      attempts: document.getElementById("fb-attempts"),
      switches: document.getElementById("fb-switches"),
      best: document.getElementById("fb-best"),
      viewToggle: document.getElementById("fb-view-toggle"),
      testBtn: document.getElementById("fb-test-btn"),
      resetBoardBtn: document.getElementById("fb-reset-board-btn"),
      resetLevelBtn: document.getElementById("fb-reset-level-btn"),
      nextBtn: document.getElementById("fb-next-btn"),
    };

    if (this.els.targetText) this.els.targetText.classList.add("fb-target-readout");

    this.bindEvents();
    this.syncShell();
    if (this.store.activePlayer) {
      this.loadLevel(0);
    } else {
      this.renderLeague();
    }
  }

  get currentLevel() {
    return this.levels[this.levelIndex];
  }

  get playerProgress() {
    const name = this.store.activePlayer;
    if (!name) return {};
    if (!this.store.players[name]) this.store.players[name] = { levels: {} };
    return this.store.players[name].levels;
  }

  getChapters() {
    const map = new Map();
    for (const lvl of this.levels) {
      const ch = lvl.chapter ?? 1;
      if (!map.has(ch)) map.set(ch, lvl.chapterTitle ?? `Chapter ${ch}`);
    }
    return [...map.entries()];
  }

  setPlayer(rawName) {
    const name = rawName.trim();
    if (!name) {
      this.els.gateError.textContent = "Please enter a name.";
      return;
    }
    this.els.gateError.textContent = "";
    if (!this.store.players[name]) this.store.players[name] = { levels: {} };
    this.store.activePlayer = name;
    saveStore(this.store);
    this.inLobby = false;
    this.syncShell();
    this.loadLevel(0);
  }

  getSignature() {
    return JSON.stringify(
      this.currentLevel.slots.map((s) => [s.id, s.fixed ? s.fixed.id : this.placements[s.id]?.id ?? null])
    );
  }

  setMeter(text) {
    this.meterLabel = text;
    if (this.els.meter) this.els.meter.textContent = text;
  }

  renderPreviewOhm() {
    if (!this.els.previewOhm) return;
    const preview = computeLoopResistance(this.currentLevel, this.placements, false);
    if (preview.shortCircuit) {
      this.els.previewOhm.textContent = "Preview R: SHORT (0 Ω)";
      return;
    }
    const val = `${round1(preview.rTotal).toFixed(1)} Ω`;
    this.els.previewOhm.textContent =
      preview.missingCount > 0 ? `Preview R: ${val} (partial)` : `Preview R: ${val}`;
  }

  bindEvents() {
    this.els.lobbyBtn?.addEventListener("click", () => {
      this.inLobby = !this.inLobby;
      this.syncShell();
      this.renderLeague();
    });

    this.els.addPlayerForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.setPlayer(this.els.newPlayerInput.value);
      this.els.newPlayerInput.value = "";
    });

    this.els.clearLeagueBtn?.addEventListener("click", () => {
      this.store = defaultStore();
      saveStore(this.store);
      this.inLobby = true;
      this.syncShell();
      this.renderLeague();
    });

    this.els.hintBtn?.addEventListener("click", () => {
      if (!this.els.hintText) return;
      const isHidden = this.els.hintText.hidden;
      this.els.hintText.hidden = !isHidden;
      this.els.hintBtn.textContent = isHidden ? "Hide Hint" : "Show Hint";
    });

    this.els.guideBtn?.addEventListener("click", () => {
      const modal = this.els.guideModal;
      if (!modal) return;
      if (typeof modal.showModal === "function") modal.showModal();
      else modal.setAttribute("open", "");
    });

    this.els.closeGuideBtn?.addEventListener("click", () => {
      const modal = this.els.guideModal;
      if (!modal) return;
      if (typeof modal.close === "function") modal.close();
      else modal.removeAttribute("open");
    });

    this.els.viewToggle?.addEventListener("click", () => {
      this.viewMode = this.viewMode === "diagram" ? "real" : "diagram";
      this.switches += 1;
      this.els.viewToggle.setAttribute("aria-pressed", String(this.viewMode === "real"));
      this.els.viewToggle.textContent =
        this.viewMode === "diagram" ? "View: Diagrammatic" : "View: Real-Life";
      this.renderBoard();
      this.renderHud();
    });

    this.els.testBtn?.addEventListener("click", () => this.testCircuit());
    this.els.resetBoardBtn?.addEventListener("click", () => this.resetBoard(false));
    this.els.resetLevelBtn?.addEventListener("click", () => this.resetBoard(true));
    this.els.nextBtn?.addEventListener("click", () => {
      if (this.levelIndex + 1 < this.levels.length) this.loadLevel(this.levelIndex + 1);
    });
  }

  syncShell() {
    const hasPlayer = Boolean(this.store.activePlayer);
    if (this.els.gate) this.els.gate.hidden = !this.inLobby;
    if (this.els.gameView) this.els.gameView.hidden = this.inLobby || !hasPlayer;
    if (this.els.lobbyBtn) {
      this.els.lobbyBtn.textContent = this.inLobby && hasPlayer ? "Back to Game" : "League & Players";
    }
    if (this.els.activePlayer) this.els.activePlayer.textContent = this.store.activePlayer || "—";

    if (!this.els.playerPills) return;
    this.els.playerPills.innerHTML = "";
    for (const name of Object.keys(this.store.players)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-btn";
      btn.textContent = name;
      btn.addEventListener("click", () => this.setPlayer(name));
      this.els.playerPills.appendChild(btn);
    }
  }

  loadLevel(index) {
    this.levelIndex = index;
    const lvl = this.currentLevel;
    this.activeChapter = lvl.chapter ?? 1;
    this.placements = {};
    this.attempts = 0;
    this.switches = 0;
    this.lastTestedSignature = null;
    this.boardState = "idle";

    for (const slot of lvl.slots) {
      if (!slot.fixed && slot.default) this.placements[slot.id] = slot.default;
    }
    const firstEditable = lvl.slots.find((s) => !s.fixed);
    this.selectedSlotId = firstEditable ? firstEditable.id : null;

    if (this.els.nextBtn) this.els.nextBtn.hidden = true;
    this.setMeter("— A");
    if (this.els.status) {
      this.els.status.className = "fb-status";
      this.els.status.textContent = lvl.requiresBulb
        ? "Place a bulb and resistors in the sockets, then test."
        : "Tap a socket, pick a part, or tap a filled socket again to remove it.";
    }

    if (this.els.hintText) {
      this.els.hintText.textContent = lvl.hint || "No hint for this level.";
      this.els.hintText.hidden = true;
    }
    if (this.els.hintBtn) this.els.hintBtn.textContent = "Show Hint";

    this.renderPicker();
    this.renderGoal();
    this.renderBoard();
    this.renderTray();
    this.renderPreviewOhm();
    this.renderHud();
    this.renderLeague();
  }

  resetBoard(wipeStats) {
    this.placements = {};
    this.lastTestedSignature = null;
    this.boardState = "idle";
    if (this.els.nextBtn) this.els.nextBtn.hidden = true;
    this.setMeter("— A");
    if (this.els.status) {
      this.els.status.className = "fb-status";
      this.els.status.textContent = wipeStats ? "Level reset." : "Board cleared (attempts kept).";
    }

    if (wipeStats) {
      this.attempts = 0;
      this.switches = 0;
    }
    this.renderBoard();
    this.renderPreviewOhm();
    this.renderHud();
  }

  testCircuit() {
    if (!this.store.activePlayer) return;
    const lvl = this.currentLevel;
    const result = solveCircuit(lvl, this.placements);

    if (!result.valid) {
      this.els.status.className = "fb-status is-fail";
      this.els.status.textContent = result.reason;
      return;
    }

    const sig = this.getSignature();
    if (sig !== this.lastTestedSignature) {
      this.attempts += 1;
      this.lastTestedSignature = sig;
    }

    if (result.shortCircuit || !Number.isFinite(result.amps)) {
      this.boardState = "tripped";
      this.setMeter("TRIP");
      this.els.status.className = "fb-status is-fail";
      this.els.status.textContent = "Short circuit! Fuse tripped.";
      this.renderBoard();
      this.renderHud();
      return;
    }

    const amps1dp = round1(result.amps);
    this.setMeter(`${amps1dp.toFixed(1)} A`);

    const passed = amps1dp >= lvl.target.minAmps && amps1dp <= lvl.target.maxAmps;
    if (passed) {
      this.boardState = "live";
      const stars = computeStars(this.attempts, this.switches, lvl.target.parAttempts);
      const prog = this.playerProgress;
      const prev = prog[lvl.id];
      prog[lvl.id] = {
        stars: Math.max(prev?.stars ?? 0, stars),
        attempts: prev ? Math.min(prev.attempts ?? this.attempts, this.attempts) : this.attempts,
      };
      saveStore(this.store);

      const note = this.switches > 0 ? ` · ${this.switches} view switches (no star penalty)` : "";
      this.els.status.className = "fb-status is-pass";
      this.els.status.textContent = `Safe! Earned ${"★".repeat(stars)} (${this.attempts} attempts${note}).`;
      if (this.els.nextBtn) this.els.nextBtn.hidden = this.levelIndex + 1 >= this.levels.length;
    } else {
      this.boardState = "idle";
      this.els.status.className = "fb-status is-fail";
      this.els.status.textContent =
        amps1dp < lvl.target.minAmps ? "Too dim — resistance is high." : "Too high — fuse overload risk.";
    }

    this.renderBoard();
    this.renderHud();
    this.renderPicker();
    this.renderLeague();
  }

  renderPicker() {
    if (!this.els.picker) return;
    const prog = this.playerProgress;
    this.els.picker.innerHTML = "";

    const chapters = this.getChapters();
    const tabRow = document.createElement("div");
    tabRow.className = "fb-chapter-tabs";
    tabRow.style.cssText = "display:flex;flex-wrap:wrap;gap:0.4rem;width:100%;margin-bottom:0.45rem;";

    for (const [chNum, chTitle] of chapters) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "fb-btn";
      tab.textContent = `${chNum}. ${chTitle}`;
      if (chNum === this.activeChapter) {
        tab.style.background = "var(--sage)";
        tab.style.color = "#fffdf8";
        tab.style.borderColor = "var(--sage)";
      }
      tab.addEventListener("click", () => {
        this.activeChapter = chNum;
        this.renderPicker();
      });
      tabRow.appendChild(tab);
    }
    this.els.picker.appendChild(tabRow);

    this.levels.forEach((lvl, idx) => {
      if ((lvl.chapter ?? 1) !== this.activeChapter) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-btn";
      const stars = prog[lvl.id]?.stars ?? 0;
      btn.textContent = `L${lvl.id}${stars ? ` ${"★".repeat(stars)}` : ""}`;
      btn.disabled = idx === this.levelIndex;
      btn.addEventListener("click", () => this.loadLevel(idx));
      this.els.picker.appendChild(btn);
    });
  }

  renderGoal() {
    const lvl = this.currentLevel;
    const chLabel = lvl.chapterTitle ? `Ch ${lvl.chapter ?? 1}: ${lvl.chapterTitle} · ` : "";
    const bulbNote = lvl.requiresBulb ? " · Bulb required" : "";
    if (this.els.meta) {
      this.els.meta.textContent = `${chLabel}Level ${lvl.id} of ${this.levels.length} · ${lvl.batteryVoltage} V Supply${bulbNote}`;
    }
    if (this.els.title) this.els.title.textContent = lvl.title;
    if (this.els.targetText) {
      const base = `Target: ${lvl.target.minAmps.toFixed(1)} A – ${lvl.target.maxAmps.toFixed(1)} A (Par: ${lvl.target.parAttempts} attempts)`;
      if (lvl.showImpliedResistance ?? lvl.id <= 10) {
        const { rMin, rMax } = impliedResistanceBand(lvl);
        this.els.targetText.textContent = `${base} · Implied R: ${rMin.toFixed(1)}–${rMax.toFixed(1)} Ω`;
      } else {
        this.els.targetText.textContent = base;
      }
    }
  }

  renderBoard() {
    if (!this.els.board) return;
    const lvl = this.currentLevel;
    const isReal = this.viewMode === "real";
    const wireStroke =
      this.boardState === "tripped" ? "#9e2a2b" : isReal ? "#8c4a27" : "#25201c";

    this.els.board.dataset.view = this.viewMode;
    this.els.board.classList.toggle("is-live", this.boardState === "live");
    this.els.board.classList.toggle("is-tripped", this.boardState === "tripped");
    this.els.board.innerHTML = "";

    const seriesSlots = lvl.slots.filter((s) => s.branch !== "parallel");
    const parallelSlots = lvl.slots.filter((s) => s.branch === "parallel");

    const rungMap = new Map();
    for (const s of parallelSlots) {
      const key = s.rung ?? s.id;
      if (!rungMap.has(key)) rungMap.set(key, []);
      rungMap.get(key).push(s);
    }
    const rungs = [...rungMap.values()];

        const width = 920;
    const topY = 78;
    const rungTopY = topY + 74;
    const bottomY = rungs.length > 0 ? 420 : 285;
    const leftX = 64;
    const rightX = width - 52;
    const height = bottomY + 46;

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      style: "width:100%;height:auto;display:block;",
      role: "img",
      "aria-label": `${lvl.title} circuit board`,
    });

    // Main closed loop
    svg.appendChild(
      svgEl("rect", {
        x: leftX,
        y: topY,
        width: rightX - leftX,
        height: bottomY - topY,
        fill: "none",
        stroke: wireStroke,
        "stroke-width": isReal ? 4.2 : 2.8,
      })
    );


    const batY = (topY + bottomY) / 2;
    const batGroup = svgEl("g", { transform: `translate(${leftX}, ${batY})` });
    batGroup.appendChild(svgEl("rect", { x: -38, y: -34, width: 76, height: 68, fill: "#fffdf8", rx: 6 }));
    if (isReal) {
      batGroup.appendChild(
        svgEl("rect", { x: -28, y: -17, width: 56, height: 34, rx: 4, fill: "#25201c", stroke: "#b89446", "stroke-width": 2 })
      );
      batGroup.appendChild(svgEl("rect", { x: 22, y: -17, width: 11, height: 34, rx: 2, fill: "#b89446" }));
      batGroup.appendChild(
        svgEl("text", { x: 0, y: 5, fill: "#fffdf8", "font-size": 15, "font-weight": "700", "text-anchor": "middle" }, [
          document.createTextNode(`${lvl.batteryVoltage}V`),
        ])
      );
    } else {
      batGroup.appendChild(svgEl("line", { x1: -12, y1: -22, x2: -12, y2: 22, stroke: "#25201c", "stroke-width": 4 }));
      batGroup.appendChild(svgEl("line", { x1: -2, y1: -12, x2: -2, y2: 12, stroke: "#25201c", "stroke-width": 2.4 }));
      batGroup.appendChild(svgEl("line", { x1: 8, y1: -22, x2: 8, y2: 22, stroke: "#25201c", "stroke-width": 4 }));
      batGroup.appendChild(
        svgEl("text", { x: 0, y: -42, fill: "#25201c", "font-size": 16, "font-weight": "700", "text-anchor": "middle" }, [
          document.createTextNode(`${lvl.batteryVoltage}V`),
        ])
      );
    }
    svg.appendChild(batGroup);

    const ammeterX = leftX + 74;
    const ammeterG = svgEl("g", { transform: `translate(${ammeterX}, ${topY})` });
    ammeterG.appendChild(
      svgEl("circle", {
        cx: 0,
        cy: 0,
        r: 23,
        fill: "#fffdf8",
        stroke: this.boardState === "tripped" ? "#9e2a2b" : "#3d5a45",
        "stroke-width": 2.8,
      })
    );
    const aText = svgEl("text", {
      x: 0,
      y: 6,
      fill: this.boardState === "tripped" ? "#9e2a2b" : "#25201c",
      "font-size": 17,
      "font-weight": "700",
      "text-anchor": "middle",
    });
    aText.textContent = "A";
    ammeterG.appendChild(aText);

    const aPillW = Math.max(66, this.meterLabel.length * 9.5 + 14);
    ammeterG.appendChild(
      svgEl("rect", {
        x: -aPillW / 2,
        y: -52,
        width: aPillW,
        height: 24,
        rx: 5,
        fill: "#25201c",
        stroke: "#b89446",
      })
    );
    const aVal = svgEl("text", {
      x: 0,
      y: -35,
      fill: "#fffdf8",
      "font-size": 14,
      "font-weight": "700",
      "text-anchor": "middle",
    });
    aVal.textContent = this.meterLabel;
    ammeterG.appendChild(aVal);
    svg.appendChild(ammeterG);

    if (this.boardState === "live") {
      const arrows = [
        [rightX - 52, topY, "→"],
        [rightX, (topY + bottomY) / 2, "↓"],
        [rightX - 80, bottomY, "←"],
        [leftX + 80, bottomY, "←"],
      ];
      for (const [ax, ay, glyph] of arrows) {
        const t = svgEl("text", {
          x: ax,
          y: ay - 8,
          fill: "#3d5a45",
          "font-size": 19,
          "font-weight": "700",
          "text-anchor": "middle",
        });
        t.textContent = glyph;
        svg.appendChild(t);
      }
    }

    const seriesStartX = leftX + 178;
    const seriesSpan = rightX - leftX - 245;
    seriesSlots.forEach((slot, i) => {
      const x =
        seriesSlots.length === 1
          ? (leftX + rightX) / 2 + 25
          : seriesStartX + (seriesSpan * i) / (seriesSlots.length - 1);
      svg.appendChild(this.buildSlotNode(slot, x, topY, wireStroke, isReal, "horizontal"));
    });

    const rungStartX = leftX + 195;
    const rungSpan = rightX - leftX - 255;
    rungs.forEach((slotsInRung, rIdx) => {
      const x =
        rungs.length === 1
          ? (leftX + rightX) / 2 + 75
          : rungStartX + (rungSpan * rIdx) / (rungs.length - 1);

      svg.appendChild(svgEl("circle", { cx: x, cy: topY, r: 5, fill: wireStroke }));
      svg.appendChild(
        svgEl("line", {
          x1: x,
          y1: topY,
          x2: x,
          y2: bottomY,
          stroke: wireStroke,
          "stroke-width": isReal ? 3.8 : 2.6,
        })
      );

      slotsInRung.forEach((slot, sIdx) => {
        const y =
          slotsInRung.length === 1
            ? (rungTopY + bottomY) / 2
            : rungTopY + 42 + ((bottomY - rungTopY - 84) * sIdx) / Math.max(1, slotsInRung.length - 1);
        svg.appendChild(this.buildSlotNode(slot, x, y, wireStroke, isReal, "vertical"));
      });
    });

    this.els.board.appendChild(svg);
  }

  buildSlotNode(slot, x, y, wireStroke, isReal, orientation) {
    const comp = slot.fixed ?? this.placements[slot.id] ?? null;
    const isSelected = slot.id === this.selectedSlotId;
    const g = svgEl("g", {
      transform: `translate(${x}, ${y})`,
      style: `cursor:${slot.fixed ? "default" : "pointer"}`,
    });

    g.appendChild(svgEl("rect", { x: -62, y: -36, width: 124, height: 72, fill: "#fffdf8", rx: 8 }));
    g.appendChild(
      svgEl("rect", {
        x: -62,
        y: -36,
        width: 124,
        height: 72,
        rx: 8,
        fill: isSelected ? "rgba(61,90,69,0.14)" : "none",
        stroke: isSelected ? "#3d5a45" : slot.fixed ? "#8a7e72" : "#b89446",
        "stroke-width": isSelected ? 3 : 1.8,
        "stroke-dasharray": !comp && !slot.fixed ? "6 4" : "none",
      })
    );

    const art = svgEl("g", {
      transform: orientation === "vertical" ? "rotate(90)" : "",
    });

    if (!comp) {
      const t = svgEl("text", {
        x: 0,
        y: 6,
        fill: "#25201c",
        "font-size": 16,
        "font-weight": "700",
        "text-anchor": "middle",
      });
      t.textContent = slot.label;
      g.appendChild(t);
    } else if (comp.type === "bulb") {
      if (isReal) {
        const fill =
          this.boardState === "live" ? "#f59e0b" : this.boardState === "tripped" ? "#9e2a2b" : "#e7dcc8";
        art.appendChild(svgEl("rect", { x: -13, y: 11, width: 26, height: 11, fill: "#25201c" }));
        art.appendChild(svgEl("circle", { cx: 0, cy: -4, r: 17, fill, stroke: "#25201c", "stroke-width": 2.2 }));
      } else {
        art.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 17, fill: "#fffdf8", stroke: wireStroke, "stroke-width": 2.2 }));
        art.appendChild(svgEl("line", { x1: -12, y1: -12, x2: 12, y2: 12, stroke: wireStroke, "stroke-width": 2 }));
        art.appendChild(svgEl("line", { x1: 12, y1: -12, x2: -12, y2: 12, stroke: wireStroke, "stroke-width": 2 }));
      }
      g.appendChild(art);
    } else if (comp.type === "wire") {
      art.appendChild(
        svgEl("line", {
          x1: -44,
          y1: 0,
          x2: 44,
          y2: 0,
          stroke: isReal ? "#3d5a45" : wireStroke,
          "stroke-width": 4,
        })
      );
      g.appendChild(art);
    } else {
      const band = BAND_COLORS[comp.ohms] ?? "#5f544a";
      if (isReal) {
        art.appendChild(svgEl("line", { x1: -50, y1: 0, x2: 50, y2: 0, stroke: "#5f544a", "stroke-width": 2.4 }));
        art.appendChild(svgEl("rect", { x: -29, y: -12, width: 58, height: 24, rx: 10, fill: "#e7dcc8", stroke: "#25201c", "stroke-width": 2 }));
        art.appendChild(svgEl("rect", { x: -16, y: -12, width: 8, height: 24, fill: band }));
        art.appendChild(svgEl("rect", { x: 6, y: -12, width: 8, height: 24, fill: "#b89446" }));
      } else {
        art.appendChild(svgEl("line", { x1: -50, y1: 0, x2: -27, y2: 0, stroke: wireStroke, "stroke-width": 2.4 }));
        art.appendChild(svgEl("rect", { x: -27, y: -11, width: 54, height: 22, fill: "#fffdf8", stroke: wireStroke, "stroke-width": 2.4 }));
        art.appendChild(svgEl("line", { x1: 27, y1: 0, x2: 50, y2: 0, stroke: wireStroke, "stroke-width": 2.4 }));
      }
      g.appendChild(art);
    }

    const labelText = comp ? comp.label : "Tap to place";
    const boxW = Math.max(124, labelText.length * 9.5 + 22);
    g.appendChild(
      svgEl("rect", {
        x: -boxW / 2,
        y: 40,
        width: boxW,
        height: 28,
        rx: 5,
        fill: "#fffdf8",
        stroke: "rgba(184,148,70,0.65)",
      })
    );
    const label = svgEl("text", {
      x: 0,
      y: 60,
      fill: "#25201c",
      "font-size": 16,
      "font-weight": "700",
      "text-anchor": "middle",
    });
    label.textContent = labelText;
    g.appendChild(label);

    g.addEventListener("click", () => {
      if (slot.fixed) return;
      if (this.selectedSlotId === slot.id && this.placements[slot.id]) {
        delete this.placements[slot.id];
        this.boardState = "idle";
        this.setMeter("— A");
      } else {
        this.selectedSlotId = slot.id;
      }
      this.renderBoard();
      this.renderPreviewOhm();
    });

    return g;
  }

  renderTray() {
    if (!this.els.tray) return;
    const lvl = this.currentLevel;
    this.els.tray.innerHTML = "";

    for (const item of lvl.inventory) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-btn";
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        if (!this.selectedSlotId) return;
        this.placements[this.selectedSlotId] = item;
        this.boardState = "idle";
        this.setMeter("— A");
        this.renderBoard();
        this.renderPreviewOhm();
      });
      this.els.tray.appendChild(btn);
    }

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "fb-btn";
    clearBtn.textContent = "Clear Slot";
    clearBtn.addEventListener("click", () => {
      if (!this.selectedSlotId) return;
      delete this.placements[this.selectedSlotId];
      this.boardState = "idle";
      this.setMeter("— A");
      this.renderBoard();
      this.renderPreviewOhm();
    });
    this.els.tray.appendChild(clearBtn);
  }

  renderHud() {
    const lvl = this.currentLevel;
    const bestStars = this.playerProgress[lvl.id]?.stars ?? 0;
    if (this.els.attempts) this.els.attempts.textContent = String(this.attempts);
    if (this.els.switches) this.els.switches.textContent = String(this.switches);
    if (this.els.best) this.els.best.textContent = bestStars ? "★".repeat(bestStars) : "—";
  }

  renderLeague() {
    if (!this.els.leagueBody) return;
    const entries = Object.entries(this.store.players).map(([name, data]) => {
      const lvls = Object.values(data.levels || {});
      const stars = lvls.reduce((sum, r) => sum + (r.stars || 0), 0);
      const cleared = lvls.filter((r) => (r.stars || 0) > 0).length;
      const attempts = lvls.reduce((sum, r) => sum + (r.attempts || 0), 0);
      return { name, stars, cleared, attempts };
    });

    entries.sort((a, b) => b.stars - a.stars || b.cleared - a.cleared || a.attempts - b.attempts);

    this.els.leagueBody.innerHTML = "";
    if (!entries.length) {
      this.els.leagueBody.innerHTML = `<tr><td colspan="5">No players yet — add a name above.</td></tr>`;
      return;
    }

    entries.forEach((row, idx) => {
      const tr = document.createElement("tr");
      if (row.name === this.store.activePlayer) tr.className = "is-active";
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td>${row.name}</td>
        <td>${row.stars} ★</td>
        <td>${row.cleared}/${this.levels.length}</td>
        <td>${row.attempts}</td>
      `;
      tr.style.cursor = "pointer";
      tr.addEventListener("click", () => this.setPlayer(row.name));
      this.els.leagueBody.appendChild(tr);
    });
  }
}

const res = await fetch("./levels.json");
const levels = await res.json();
new FuseBoxGame(levels);
