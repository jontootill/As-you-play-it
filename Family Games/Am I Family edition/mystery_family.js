(() => {
  const POINTS_BY_CLUE = [500, 400, 300, 200, 100];
  const CATEGORIES = ["who", "where", "what", "when"];
  const CATEGORY_LABELS = {
    who: "Who Am I?",
    where: "Where Am I?",
    what: "What Am I?",
    when: "When Am I?",
    mix: "All Categories Mix"
  };
  const MODE_BUTTON_LABELS = {
    mix: "All Mix",
    who: "Who Am I?",
    where: "Where Am I?",
    what: "What Am I?",
    when: "When Am I?"
  };
  const DIFFICULTIES = ["easy", "medium", "hard"];
  const DIFFICULTY_LABELS = {
    easy: "Easy",
    medium: "Medium",
    hard: "Hard"
  };
  const LEAGUE_STORAGE_KEY = "family_mystery_league_v1";

  const app = document.getElementById("mystery-app");
  if (!app) return;

  const basePath = app.dataset.basePath || ".";
  const initialMode = app.dataset.mode || new URLSearchParams(window.location.search).get("mode") || "who";
  const isScriptureMode = app.dataset.filterBy === "scripture";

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
    scope: "all",
    selectedWeek: null,
    selectedScripture: "ALL",
    selectedTopic: "ALL",
    selectedDifficulty: "ALL",
    multipleChoice: false,
    roundOver: false,
    lastResult: null
  };

  // --- League Persistence ---
  function loadLeague() {
    try {
      const saved = JSON.parse(localStorage.getItem(LEAGUE_STORAGE_KEY));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore storage errors
    }
    return [
      { name: "Player 1", points: 0, wins: 0 }
    ];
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

    const accepted = [card.answer, ...(card.aliases || [])].map(normalize).filter(Boolean);
    return accepted.some(target => {
      if (cleanGuess === target) return true;
      // Pure numbers (such as 4-digit years) require an exact match
      if (/^\d+$/.test(target) || /^\d+$/.test(cleanGuess)) {
        return false;
      }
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

  function getISOWeek(date = new Date()) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function getCardBookOrEra(card) {
    return (card.scripture || card.period || card.topic || "").trim();
  }

  function getCardTopic(card) {
    return String(card.topic || "").trim();
  }

  function getCardDifficulty(card) {
    return String(card.difficulty || "").trim().toLowerCase();
  }

  // --- Data Loading ---
  async function loadAllData() {
    const results = await Promise.all(
      CATEGORIES.map(async (cat) => {
        try {
          const res = await fetch(`${basePath}/${cat}.json`);
          if (!res.ok) return [];
          const items = await res.json();
          return items.map(item => ({ ...item, category: cat }));
        } catch {
          return [];
        }
      })
    );
    state.allCards = results.flat();

    const availableWeeks = [...new Set(state.allCards.map(c => c.week).filter(Boolean))].sort((a, b) => a - b);
    const currentWeek = getISOWeek();
    state.selectedWeek = availableWeeks.includes(currentWeek)
      ? currentWeek
      : (availableWeeks[availableWeeks.length - 1] || null);
  }

  function buildDeck() {
    let pool = [...state.allCards];

    if (state.mode !== "mix") {
      pool = pool.filter(c => c.category === state.mode);
    }

    if (isScriptureMode) {
      if (state.selectedScripture !== "ALL") {
        const filtered = pool.filter(c => getCardBookOrEra(c) === state.selectedScripture);
        if (filtered.length > 0) pool = filtered;
      }
    } else {
      if (state.selectedTopic !== "ALL") {
        pool = pool.filter(c => getCardTopic(c).toLowerCase() === state.selectedTopic.toLowerCase());
      }
      if (state.selectedDifficulty !== "ALL") {
        pool = pool.filter(c => getCardDifficulty(c) === state.selectedDifficulty);
      }
      if (state.scope === "week" && state.selectedWeek !== null) {
        const weekPool = pool.filter(c => Number(c.week) === Number(state.selectedWeek));
        if (weekPool.length > 0) {
          pool = weekPool;
        }
      }
    }

    state.deck = shuffle(pool);
    state.currentIndex = 0;
    state.clueIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.roundOver = false;
    state.lastResult = null;
  }

  function buildChoices(card) {
    const sameCategory = state.allCards
      .filter(c => c.category === card.category && c.answer !== card.answer)
      .map(c => c.answer);
    const fallback = state.allCards
      .filter(c => c.answer !== card.answer)
      .map(c => c.answer);

    const distractorPool = shuffle([...new Set(sameCategory.length >= 3 ? sameCategory : fallback)]);
    return shuffle([card.answer, ...distractorPool.slice(0, 3)]);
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
                    <button type="button" class="player-select-btn" data-action="select-player" data-player="${player.name.replace(/"/g, "&quot;")}">
                      ${player.name}${isActive ? " ★" : ""}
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
          <span>Active scorer: <strong>${state.activePlayer}</strong></span>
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
              <option value="${item.replace(/"/g, "&quot;")}" ${state.selectedScripture === item ? "selected" : ""}>${item}</option>
            `).join("")}
          </select>
        </label>
      `;
    }

    const topics = [...new Set(state.allCards.map(getCardTopic).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const availableDifficulties = DIFFICULTIES.filter(d =>
      state.allCards.some(c => getCardDifficulty(c) === d)
    );
    const weeks = [...new Set(state.allCards.map(c => c.week).filter(Boolean))].sort((a, b) => a - b);

    return `
      <label>
        Topic:
        <select data-action="set-topic">
          <option value="ALL" ${state.selectedTopic === "ALL" ? "selected" : ""}>All Topics</option>
          ${topics.map(t => `
            <option value="${t.replace(/"/g, "&quot;")}" ${state.selectedTopic.toLowerCase() === t.toLowerCase() ? "selected" : ""}>${t}</option>
          `).join("")}
        </select>
      </label>

      <label>
        Difficulty:
        <select data-action="set-difficulty">
          <option value="ALL" ${state.selectedDifficulty === "ALL" ? "selected" : ""}>All Levels</option>
          ${availableDifficulties.map(d => `
            <option value="${d}" ${state.selectedDifficulty === d ? "selected" : ""}>${DIFFICULTY_LABELS[d]}</option>
          `).join("")}
        </select>
      </label>

      ${weeks.length > 0 ? `
        <label>
          Deck:
          <select data-action="set-scope">
            <option value="all" ${state.scope === "all" ? "selected" : ""}>All Cards</option>
            <option value="week" ${state.scope === "week" ? "selected" : ""}>Weekly Block</option>
          </select>
        </label>
      ` : ""}

      ${state.scope === "week" && weeks.length > 0 ? `
        <label>
          Week:
          <select data-action="set-week">
            ${weeks.map(w => {
              const sample = state.allCards.find(c => Number(c.week) === Number(w));
              const label = sample && sample.block ? `Wk ${w}: ${sample.block}` : `Week ${w}`;
              return `<option value="${w}" ${Number(state.selectedWeek) === Number(w) ? "selected" : ""}>${label}</option>`;
            }).join("")}
          </select>
        </label>
      ` : ""}
    `;
  }

  function renderControlsBar() {
    const availableModes = ["mix", ...CATEGORIES];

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
      app.innerHTML = `
        ${renderControlsBar()}
        <div class="gate-panel">
          <h2>No Cards Found</h2>
          <p class="gate-copy">No cards match the current mode, topic, or difficulty filter.</p>
          <button type="button" data-action="switch-all">Reset Filters &amp; Show All</button>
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
    const topicLabel = getCardTopic(card);
    const diffKey = getCardDifficulty(card);
    const diffLabel = DIFFICULTY_LABELS[diffKey] || (diffKey ? diffKey : "");
    const contextParts = [topicLabel, diffLabel].filter(Boolean);
    const contextLabel = isScriptureMode
      ? (getCardBookOrEra(card) || card.block || "")
      : contextParts.join(" • ");

    app.innerHTML = `
      ${renderControlsBar()}

      <article class="mystery-card">
        <div class="card-meta">
          <span class="card-tag">${CATEGORY_LABELS[card.category]}</span>
          ${contextLabel ? `<span class="block-tag">${contextLabel}</span>` : ""}
          <span class="points-badge">Worth ${possiblePoints} pts</span>
        </div>

        <ol class="clues-list">
          ${visibleClues.map((clue, idx) => `
            <li class="clue-item">
              <span class="clue-num">Clue ${idx + 1} of ${card.clues.length}:</span> ${clue}
            </li>
          `).join("")}
        </ol>

        ${!state.roundOver ? `
          <div class="guess-zone">
            ${state.lastResult && !state.lastResult.correct && state.lastResult.wrongGuess ? `
              <p class="gate-error">Not quite ("${state.lastResult.wrongGuess}") — try Clue ${state.clueIndex + 1}!</p>
            ` : ""}

            ${state.multipleChoice ? `
              <div class="mc-grid">
                ${buildChoices(card).map(choice => `
                  <button type="button" class="mc-btn" data-action="mc-guess" data-guess="${choice.replace(/"/g, "&quot;")}">
                    ${choice}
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
                ? `Spot on! +${state.lastResult.earned} pts to ${state.activePlayer}`
                : "All 5 clues used — here is the answer"}
            </p>
            <h2>${card.answer}</h2>
            ${card.funFact ? `<p class="fun-fact">${card.funFact}</p>` : ""}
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
        state.mode = "mix";
        state.selectedTopic = "ALL";
        state.selectedDifficulty = "ALL";
        state.scope = "all";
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
    } else if (action === "set-topic") {
      state.selectedTopic = e.target.value;
      buildDeck();
      render();
    } else if (action === "set-difficulty") {
      state.selectedDifficulty = e.target.value;
      buildDeck();
      render();
    } else if (action === "set-scope") {
      state.scope = e.target.value;
      buildDeck();
      render();
    } else if (action === "set-week") {
      state.selectedWeek = Number(e.target.value);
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