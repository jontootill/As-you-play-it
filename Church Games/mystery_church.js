(() => {
  const POINTS_BY_CLUE = [500, 400, 300, 200, 100];
  const CATEGORIES = ["who", "where", "what", "when"];
  const CATEGORY_LABELS = {
    who: "Who Am I?",
    where: "Where Am I?",
    what: "What Am I?",
    when: "When Am I?",
    cfm: "This Week's Come, Follow Me Mix"
  };
  const MODE_BUTTON_LABELS = {
    cfm: "This Week's CFM",
    who: "Who Am I?",
    where: "Where Am I?",
    what: "What Am I?",
    when: "When Am I?"
  };
  const LEAGUE_STORAGE_KEY = "church_mystery_league_v1";

  const app = document.getElementById("mystery-app");
  if (!app) return;

  const basePath = app.dataset.basePath || ".";
  const initialMode = app.dataset.mode || new URLSearchParams(window.location.search).get("mode") || "cfm";
  const isScriptureMode = app.dataset.filterBy === "scripture";
  const defaultWeek = Number(app.dataset.defaultWeek) || 49;
  const currentWeek = Number(app.dataset.currentWeek) || defaultWeek;
  const currentScripture = (app.dataset.currentScripture || "").trim();

  const state = {
    allCards: [],
    deck: [],
    currentIndex: 0,
    clueIndex: 0,
    score: 0,
    streak: 0,
    activePlayer: "Player 1",
    league: loadLeague(),
    mode: initialMode,
    scope: isScriptureMode ? "all" : "week",
    selectedWeek: defaultWeek,
    selectedScripture: "ALL",
    selectedScriptureVolume: isScriptureMode ? "ALL" : (currentScripture || "ALL"),
    multipleChoice: false,
    roundOver: false,
    lastResult: null
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --- League Persistence ---
  function loadLeague() {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_STORAGE_KEY));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore storage errors
    }
    return [{ name: "Player 1", points: 0, wins: 0 }];
  }

  function saveLeague() {
    try {
      localStorage.setItem(LEAGUE_STORAGE_KEY, JSON.stringify(state.league));
    } catch {
      // ignore storage errors
    }
  }

  function awardPointsToPlayer(playerName, pts, isWin) {
    const cleanName = (playerName || "Player 1").trim();
    let entry = state.league.find(p => p.name.toLowerCase() === cleanName.toLowerCase());
    if (!entry) {
      entry = { name: cleanName, points: 0, wins: 0 };
      state.league.push(entry);
    }
    entry.points += pts;
    if (isWin) entry.wins += 1;
    state.activePlayer = entry.name;
    saveLeague();
  }

  // --- Text Matching ---
  function normalize(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/^(the|a|an)\s+/i, "")
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }

  function isMatch(guess, card) {
    const cleanGuess = normalize(guess);
    if (!cleanGuess) return false;

    const accepted = [card.answer, ...(card.aliases || [])].map(normalize);
    return accepted.some(target => {
      if (cleanGuess === target) return true;
      const tolerance = target.length >= 7 ? 2 : target.length >= 4 ? 1 : 0;
      return levenshtein(cleanGuess, target) <= tolerance;
    });
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getCardBookOrEra(card) {
    return (card.scripture || card.period || "").trim();
  }

  function getAvailableScriptures() {
    const preferredOrder = [
      "Old Testament",
      "New Testament",
      "Book of Mormon",
      "Doctrine and Covenants"
    ];
    const found = [...new Set(state.allCards.map(c => (c.scripture || "").trim()).filter(Boolean))];
    return found.sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }

  function getAvailableWeeks(scriptureFilter = state.selectedScriptureVolume) {
    const source = (!isScriptureMode && scriptureFilter !== "ALL")
      ? state.allCards.filter(c => (c.scripture || "").trim() === scriptureFilter)
      : state.allCards;

    return [...new Set(
      source
        .map(c => Number(c.week))
        .filter(w => Number.isInteger(w) && w > 0)
    )].sort((a, b) => a - b);
  }

  function syncWeekToScripture() {
    if (isScriptureMode) return;
    const weeks = getAvailableWeeks(state.selectedScriptureVolume);
    if (weeks.length === 0) {
      state.selectedWeek = null;
      return;
    }
    if (!weeks.includes(Number(state.selectedWeek))) {
      if (
        state.selectedScriptureVolume === currentScripture &&
        weeks.includes(currentWeek)
      ) {
        state.selectedWeek = currentWeek;
      } else {
        state.selectedWeek = weeks[weeks.length - 1];
      }
    }
  }

  // --- Data Loading ---
  async function loadAllData() {
    const results = await Promise.all(
      CATEGORIES.map(async (cat) => {
        try {
          const res = await fetch(`${basePath}/data/${cat}.json`);
          if (!res.ok) return [];
          const items = await res.json();
          return items.map(item => ({ ...item, category: cat }));
        } catch {
          return [];
        }
      })
    );
    state.allCards = results.flat();

    if (!isScriptureMode) {
      const scriptures = getAvailableScriptures();
      if (currentScripture && scriptures.includes(currentScripture)) {
        state.selectedScriptureVolume = currentScripture;
      }
      syncWeekToScripture();
    }
  }

  function getFilteredPool() {
    let pool = [...state.allCards];

    if (!isScriptureMode) {
      if (state.selectedScriptureVolume !== "ALL") {
        pool = pool.filter(c => (c.scripture || "").trim() === state.selectedScriptureVolume);
      }
      if (state.scope === "week" && state.selectedWeek !== null) {
        pool = pool.filter(c => Number(c.week) === Number(state.selectedWeek));
      }
    }

    if (state.mode !== "cfm") {
      pool = pool.filter(c => c.category === state.mode);
    }

    if (isScriptureMode && state.selectedScripture !== "ALL") {
      pool = pool.filter(c => getCardBookOrEra(c) === state.selectedScripture);
    }

    return pool;
  }

  function buildDeck() {
    const pool = getFilteredPool();
    state.deck = shuffle(pool);
    state.currentIndex = 0;
    state.clueIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.roundOver = false;
    state.lastResult = null;
  }

  function buildChoices(card) {
    const cardScripture = (card.scripture || "").trim();
    const volumePool = (!isScriptureMode && state.selectedScriptureVolume !== "ALL")
      ? state.allCards.filter(c => (c.scripture || "").trim() === state.selectedScriptureVolume)
      : state.allCards;

    const weekPool = (!isScriptureMode && state.scope === "week" && state.selectedWeek !== null)
      ? volumePool.filter(c => Number(c.week) === Number(state.selectedWeek) && c.answer !== card.answer)
      : [];

    const sameScriptureSameCategory = cardScripture
      ? state.allCards.filter(c => (c.scripture || "").trim() === cardScripture && c.category === card.category && c.answer !== card.answer)
      : [];

    const sameCategory = state.allCards
      .filter(c => c.category === card.category && c.answer !== card.answer);

    const fallback = state.allCards
      .filter(c => c.answer !== card.answer);

    const candidateAnswers = [
      ...new Set([
        ...shuffle(weekPool).map(c => c.answer),
        ...shuffle(sameScriptureSameCategory).map(c => c.answer),
        ...shuffle(sameCategory).map(c => c.answer),
        ...shuffle(fallback).map(c => c.answer)
      ])
    ];

    return shuffle([card.answer, ...candidateAnswers.slice(0, 3)]);
  }

  // --- Gameplay Actions ---
  function submitGuess(rawGuess) {
    if (state.roundOver) return;
    const card = state.deck[state.currentIndex];
    if (!card) return;

    const isLastClue = state.clueIndex >= card.clues.length - 1;

    if (isMatch(rawGuess, card)) {
      const earned = POINTS_BY_CLUE[state.clueIndex] || 100;
      state.score += earned;
      state.streak += 1;
      state.roundOver = true;
      state.lastResult = { correct: true, earned };
      awardPointsToPlayer(state.activePlayer, earned, true);
    } else if (!isLastClue) {
      state.clueIndex += 1;
      state.lastResult = { correct: false, wrongGuess: rawGuess };
    } else {
      state.streak = 0;
      state.roundOver = true;
      state.lastResult = { correct: false, exhausted: true, wrongGuess: rawGuess };
    }
    render();
  }

  function revealNextClue() {
    const card = state.deck[state.currentIndex];
    if (!card || state.roundOver) return;
    if (state.clueIndex < card.clues.length - 1) {
      state.clueIndex += 1;
      state.lastResult = null;
      render();
    }
  }

  function nextCard() {
    state.currentIndex += 1;
    state.clueIndex = 0;
    state.roundOver = false;
    state.lastResult = null;
    render();
  }

  // --- Render Helpers ---
  function renderLeagueTable() {
    const sorted = [...state.league].sort((a, b) => b.points - a.points || b.wins - a.wins);

    return `
      <aside class="league-panel" aria-label="Points League Table">
        <div class="league-header">
          <div>
            <p class="eyebrow">Leaderboard</p>
            <h3>Points League Table</h3>
          </div>
          <form class="league-add-form" data-action="add-player">
            <input type="text" id="new-player-input" placeholder="Player name..." maxlength="24" />
            <button type="submit" class="lock-btn">Add / Select</button>
          </form>
        </div>

        <table class="league-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Solved</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map((player, idx) => {
              const isActive = player.name.toLowerCase() === state.activePlayer.toLowerCase();
              return `
                <tr class="${isActive ? "active-row" : ""}">
                  <td>${idx + 1}</td>
                  <td>
                    <button type="button" class="player-select-btn" data-action="select-player" data-player="${escapeHtml(player.name)}">
                      ${escapeHtml(player.name)}${isActive ? " ★" : ""}
                    </button>
                  </td>
                  <td>${player.wins}</td>
                  <td><strong>${player.points}</strong></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <div class="league-footer">
          <span>Active scorer: <strong>${escapeHtml(state.activePlayer)}</strong></span>
          <button type="button" class="link-reset-btn" data-action="reset-league">Reset Table</button>
        </div>
      </aside>
    `;
  }

  function renderFilterControls() {
    if (isScriptureMode) {
      const booksOrEras = [...new Set(state.allCards.map(getCardBookOrEra).filter(Boolean))];
      return `
        <label>
          Book / Time Period:
          <select data-action="set-scripture">
            <option value="ALL" ${state.selectedScripture === "ALL" ? "selected" : ""}>All Books &amp; Eras</option>
            ${booksOrEras.map(item => `
              <option value="${escapeHtml(item)}" ${state.selectedScripture === item ? "selected" : ""}>${escapeHtml(item)}</option>
            `).join("")}
          </select>
        </label>
      `;
    }

    const scriptures = getAvailableScriptures();
    const weeks = getAvailableWeeks(state.selectedScriptureVolume);
    const scopedCards = state.selectedScriptureVolume === "ALL"
      ? state.allCards
      : state.allCards.filter(c => (c.scripture || "").trim() === state.selectedScriptureVolume);

    return `
      ${scriptures.length > 0 ? `
        <label>
          Scripture:
          <select data-action="set-scripture-volume">
            <option value="ALL" ${state.selectedScriptureVolume === "ALL" ? "selected" : ""}>All Scriptures</option>
            ${scriptures.map(s => `
              <option value="${escapeHtml(s)}" ${state.selectedScriptureVolume === s ? "selected" : ""}>${escapeHtml(s)}</option>
            `).join("")}
          </select>
        </label>
      ` : ""}

      ${weeks.length > 0 ? `
        <label>
          Week:
          <select data-action="set-week" ${state.scope !== "week" ? "disabled" : ""}>
            ${weeks.map(w => {
              const sample = scopedCards.find(c => Number(c.week) === Number(w));
              const label = sample && sample.block ? `Week ${w}: ${sample.block}` : `Week ${w}`;
              return `<option value="${w}" ${Number(state.selectedWeek) === Number(w) ? "selected" : ""}>${escapeHtml(label)}</option>`;
            }).join("")}
          </select>
        </label>
      ` : ""}

      <label>
        Deck:
        <select data-action="set-scope">
          <option value="week" ${state.scope === "week" ? "selected" : ""}>Selected Week Mix</option>
          <option value="all" ${state.scope === "all" ? "selected" : ""}>All Weeks Mix</option>
        </select>
      </label>

      <button type="button" class="lock-btn jump-current-btn" data-action="jump-current-cfm">
        Current CFM
      </button>
    `;
  }

  function renderControlsBar() {
    const availableModes = isScriptureMode ? CATEGORIES : ["cfm", ...CATEGORIES];

    return `
      <div class="mystery-toolbar">
        <div class="mode-grid" role="group" aria-label="Game Modes">
          ${availableModes.map(m => `
            <button type="button" class="mode-big-btn ${state.mode === m ? "active" : ""}" data-action="set-mode" data-mode="${m}">
              ${MODE_BUTTON_LABELS[m]}
            </button>
          `).join("")}
        </div>

        <div class="filter-row">
          ${renderFilterControls()}

          <label class="toggle-mc">
            <input type="checkbox" data-action="toggle-mc" ${state.multipleChoice ? "checked" : ""}>
            4-Choice Mode
          </label>
        </div>

        <div class="scoreboard">
          <span>Card ${Math.min(state.currentIndex + 1, state.deck.length)} / ${state.deck.length}</span>
          <span>Session Score: <strong>${state.score}</strong></span>
          <span>Streak: <strong>${state.streak}</strong></span>
        </div>
      </div>
    `;
  }

  function render() {
    if (state.deck.length === 0) {
      const volLabel = (!isScriptureMode && state.selectedScriptureVolume !== "ALL")
        ? ` (${state.selectedScriptureVolume})`
        : "";
      app.innerHTML = `
        ${renderControlsBar()}
        <div class="gate-panel">
          <h2>No Cards Found</h2>
          <p class="gate-copy">No cards matched Week ${escapeHtml(state.selectedWeek ?? "")}${escapeHtml(volLabel)} for this selection. Switch weeks or open the full mix.</p>
          <button type="button" data-action="switch-all">Show All Available Cards</button>
        </div>
        ${renderLeagueTable()}
      `;
      return;
    }

    if (state.currentIndex >= state.deck.length) {
      app.innerHTML = `
        ${renderControlsBar()}
        <div class="gate-panel">
          <p class="eyebrow">Round Complete</p>
          <h2>Session Score: ${state.score}</h2>
          <p class="gate-copy">You worked through all ${state.deck.length} cards in this set.</p>
          <div class="replay-actions">
            <button type="button" data-action="replay-shuffle">Replay &amp; Shuffle This Set</button>
            <button type="button" data-action="switch-all">Play All Random Mix</button>
          </div>
        </div>
        ${renderLeagueTable()}
      `;
      return;
    }

    const card = state.deck[state.currentIndex];
    const possiblePoints = POINTS_BY_CLUE[state.clueIndex] || 100;
    const visibleClues = card.clues.slice(0, state.clueIndex + 1);
    const hasMoreClues = state.clueIndex < card.clues.length - 1;
    const bookOrEra = getCardBookOrEra(card);
    const contextLabel = isScriptureMode
      ? (bookOrEra || card.block || "")
      : [
          card.scripture,
          card.block ? `${card.block}${card.week ? ` (Week ${card.week})` : ""}` : (card.week ? `Week ${card.week}` : "")
        ].filter(Boolean).join(" • ");

    app.innerHTML = `
      ${renderControlsBar()}

      <article class="mystery-card">
        <div class="card-meta">
          <span class="card-tag">${CATEGORY_LABELS[card.category]}</span>
          ${contextLabel ? `<span class="block-tag">${escapeHtml(contextLabel)}</span>` : ""}
          <span class="points-badge">Worth ${possiblePoints} pts</span>
        </div>

        <ol class="clues-list">
          ${visibleClues.map((clue, idx) => `
            <li class="clue-item">
              <span class="clue-num">Clue ${idx + 1} of ${card.clues.length}:</span> ${escapeHtml(clue)}
            </li>
          `).join("")}
        </ol>

        ${!state.roundOver ? `
          <div class="guess-zone">
            ${state.lastResult && !state.lastResult.correct && state.lastResult.wrongGuess ? `
              <p class="gate-error">Not quite ("${escapeHtml(state.lastResult.wrongGuess)}") — try Clue ${state.clueIndex + 1}!</p>
            ` : ""}

            ${state.multipleChoice ? `
              <div class="mc-grid">
                ${buildChoices(card).map(choice => `
                  <button type="button" class="mc-btn" data-action="mc-guess" data-guess="${escapeHtml(choice)}">
                    ${escapeHtml(choice)}
                  </button>
                `).join("")}
              </div>
            ` : `
              <form class="gate-form" data-action="text-guess">
                <input type="text" id="guess-input" placeholder="Type your answer..." autocomplete="off" required />
                <button type="submit">Submit Guess</button>
              </form>
            `}

            ${hasMoreClues ? `
              <div class="clue-actions">
                <button type="button" class="lock-btn" data-action="next-clue">
                  Next Clue (${POINTS_BY_CLUE[state.clueIndex + 1]} pts)
                </button>
              </div>
            ` : `
              <p class="final-clue-note">Final clue active — guess carefully to unlock the answer!</p>
            `}
          </div>
        ` : `
          <div class="reveal-panel">
            <p class="card-tag">
              ${state.lastResult.correct
                ? `Spot on! +${state.lastResult.earned} pts to ${escapeHtml(state.activePlayer)}`
                : "All 5 clues used — here is the answer"}
            </p>
            <h2>${escapeHtml(card.answer)}</h2>
            ${card.funFact ? `<p class="fun-fact">${escapeHtml(card.funFact)}</p>` : ""}
            <button type="button" class="primary-btn" data-action="next-card">Next Card →</button>
          </div>
        `}
      </article>

      ${renderLeagueTable()}
    `;

    const input = document.getElementById("guess-input");
    if (input && !state.roundOver) input.focus();
  }

  // --- Event Delegation ---
  app.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "set-mode") {
      state.mode = btn.dataset.mode;
      if (!isScriptureMode && state.mode === "cfm") state.scope = "week";
      buildDeck();
      render();
    } else if (action === "jump-current-cfm") {
      const scriptures = getAvailableScriptures();
      state.mode = "cfm";
      state.scope = "week";
      if (currentScripture && scriptures.includes(currentScripture)) {
        state.selectedScriptureVolume = currentScripture;
      }
      const weeks = getAvailableWeeks(state.selectedScriptureVolume);
      state.selectedWeek = weeks.includes(currentWeek)
        ? currentWeek
        : (weeks[weeks.length - 1] ?? defaultWeek);
      buildDeck();
      render();
    } else if (action === "mc-guess") {
      submitGuess(btn.dataset.guess);
    } else if (action === "next-clue") {
      revealNextClue();
    } else if (action === "next-card") {
      nextCard();
    } else if (action === "replay-shuffle") {
      buildDeck();
      render();
    } else if (action === "switch-all") {
      if (isScriptureMode) {
        state.selectedScripture = "ALL";
      } else {
        state.mode = "cfm";
        state.scope = "all";
        state.selectedScriptureVolume = "ALL";
      }
      buildDeck();
      render();
    } else if (action === "select-player") {
      state.activePlayer = btn.dataset.player;
      render();
    } else if (action === "reset-league") {
      state.league = [
        { name: "Player 1", points: 0, wins: 0 },
        { name: "Player 2", points: 0, wins: 0 }
      ];
      state.activePlayer = "Player 1";
      saveLeague();
      render();
    }
  });

  app.addEventListener("change", (e) => {
    const action = e.target.dataset.action;
    if (action === "set-scripture") {
      state.selectedScripture = e.target.value;
      buildDeck();
      render();
    } else if (action === "set-scripture-volume") {
      state.selectedScriptureVolume = e.target.value;
      syncWeekToScripture();
      buildDeck();
      render();
    } else if (action === "set-scope") {
      state.scope = e.target.value;
      buildDeck();
      render();
    } else if (action === "set-week") {
      state.selectedWeek = Number(e.target.value);
      state.scope = "week";
      buildDeck();
      render();
    } else if (action === "toggle-mc") {
      state.multipleChoice = e.target.checked;
      render();
    }
  });

  app.addEventListener("submit", (e) => {
    if (e.target.dataset.action === "text-guess") {
      e.preventDefault();
      const input = document.getElementById("guess-input");
      if (input) submitGuess(input.value);
    } else if (e.target.dataset.action === "add-player") {
      e.preventDefault();
      const input = document.getElementById("new-player-input");
      if (input && input.value.trim()) {
        const name = input.value.trim();
        if (!state.league.some(p => p.name.toLowerCase() === name.toLowerCase())) {
          state.league.push({ name, points: 0, wins: 0 });
          saveLeague();
        }
        state.activePlayer = name;
        render();
      }
    }
  });

  // --- Init ---
  loadAllData().then(() => {
    buildDeck();
    render();
  });
})();
