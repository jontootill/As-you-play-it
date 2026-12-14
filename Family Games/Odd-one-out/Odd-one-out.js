(() => {
  const app = document.getElementById("odd-app");
  if (!app) return;

  const jsonFile = app.dataset.json || "odd_family.json";

  const state = {
    allRounds: [],
    deck: [],
    currentIndex: 0,
    score: 0,
    streak: 0,
    selectedCategory: "ALL",
    selectedType: "ALL",
    answered: false,
    chosenIndex: null
  };

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function init() {
    try {
      const res = await fetch(jsonFile);
      if (!res.ok) throw new Error("Failed to load deck");
      const raw = await res.json();
      state.allRounds = Array.isArray(raw) ? raw : [];
    } catch {
      state.allRounds = [];
    }
    buildDeck();
    render();
  }

  function buildDeck() {
    let pool = [...state.allRounds];

    if (state.selectedCategory !== "ALL") {
      pool = pool.filter(r => (r.category || "General") === state.selectedCategory);
    }
    if (state.selectedType !== "ALL") {
      pool = pool.filter(r => (r.type || "words").toLowerCase() === state.selectedType);
    }

    // Shuffle options inside each round while tracking the new oddIndex
    state.deck = shuffle(pool).map(round => {
      const taggedOptions = round.options.map((opt, idx) => ({
        opt,
        isOdd: idx === round.oddIndex
      }));
      const mixed = shuffle(taggedOptions);
      return {
        ...round,
        shuffledOptions: mixed.map(m => m.opt),
        shuffledOddIndex: mixed.findIndex(m => m.isOdd)
      };
    });

    state.currentIndex = 0;
    state.answered = false;
    state.chosenIndex = null;
  }

  function handleChoice(index) {
    if (state.answered) return;
    const round = state.deck[state.currentIndex];
    if (!round) return;

    state.answered = true;
    state.chosenIndex = index;

    if (index === round.shuffledOddIndex) {
      state.score += 1;
      state.streak += 1;
    } else {
      state.streak = 0;
    }
    render();
  }

  function nextRound() {
    state.currentIndex += 1;
    state.answered = false;
    state.chosenIndex = null;
    render();
  }

  function renderOptionContent(option) {
    if (typeof option === "object" && option !== null && option.image) {
      return `
        <img src="${escapeHtml(option.image)}" alt="${escapeHtml(option.label || "Option image")}" />
        ${option.label ? `<span class="option-caption">${escapeHtml(option.label)}</span>` : ""}
      `;
    }
    return `<span>${escapeHtml(option)}</span>`;
  }

  function renderToolbar() {
    const categories = [...new Set(state.allRounds.map(r => r.category || "General"))];

    return `
      <div class="game-toolbar">
        <div class="filter-group">
          <label for="cat-select">Topic:</label>
          <select id="cat-select" data-action="filter-category">
            <option value="ALL" ${state.selectedCategory === "ALL" ? "selected" : ""}>All Topics</option>
            ${categories.map(cat => `
              <option value="${escapeHtml(cat)}" ${state.selectedCategory === cat ? "selected" : ""}>${escapeHtml(cat)}</option>
            `).join("")}
          </select>

          <label for="type-select">Format:</label>
          <select id="type-select" data-action="filter-type">
            <option value="ALL" ${state.selectedType === "ALL" ? "selected" : ""}>All Formats</option>
            <option value="words" ${state.selectedType === "words" ? "selected" : ""}>Words</option>
            <option value="phrases" ${state.selectedType === "phrases" ? "selected" : ""}>Phrases</option>
            <option value="images" ${state.selectedType === "images" ? "selected" : ""}>Images</option>
          </select>
        </div>

        <div class="scoreboard">
          <span>Round <strong>${Math.min(state.currentIndex + 1, state.deck.length)}</strong> / ${state.deck.length}</span>
          <span>Score: <strong>${state.score}</strong></span>
          <span>Streak: <strong>${state.streak}</strong></span>
        </div>
      </div>
    `;
  }

  function render() {
    if (state.deck.length === 0) {
      app.innerHTML = `
        ${renderToolbar()}
        <section class="puzzle-stage" style="text-align:center;">
          <h2>No Rounds Available</h2>
          <p class="subtitle" style="margin-bottom:1.25rem;">Try switching the Topic or Format filter back to All.</p>
          <button type="button" class="action-btn" data-action="reset-filters">Show All Rounds</button>
        </section>
      `;
      return;
    }

    if (state.currentIndex >= state.deck.length) {
      app.innerHTML = `
        ${renderToolbar()}
        <section class="puzzle-stage" style="text-align:center;">
          <p class="eyebrow">Playbill Complete</p>
          <h2 style="font-family:'Cinzel',serif; margin:0.4rem 0;">Final Score: ${state.score} / ${state.deck.length}</h2>
          <p class="subtitle" style="margin-bottom:1.5rem;">You have worked through every puzzle in this selection.</p>
          <button type="button" class="action-btn" data-action="replay">Shuffle &amp; Play Again</button>
        </section>
      `;
      return;
    }

    const round = state.deck[state.currentIndex];
    const isCorrect = state.chosenIndex === round.shuffledOddIndex;

    app.innerHTML = `
      ${renderToolbar()}

      <section class="puzzle-stage">
        <div class="puzzle-meta">
          <span class="category-badge">${escapeHtml(round.category || "General")} &bull; ${escapeHtml(round.type || "Words")}</span>
          <span class="eyebrow">Pick the Odd One Out</span>
        </div>

        <p class="prompt-line">${escapeHtml(round.prompt || "Which one does not belong with the other three?")}</p>

        <div class="options-grid">
          ${round.shuffledOptions.map((opt, idx) => {
            let stateClass = "";
            if (state.answered) {
              if (idx === round.shuffledOddIndex) {
                stateClass = "is-correct";
              } else if (idx === state.chosenIndex) {
                stateClass = "is-wrong";
              } else {
                stateClass = "is-dimmed";
              }
            }

            return `
              <button
                type="button"
                class="option-tile ${stateClass}"
                data-action="choose"
                data-index="${idx}"
                ${state.answered ? "disabled" : ""}
              >
                ${renderOptionContent(opt)}
              </button>
            `;
          }).join("")}
        </div>

        ${state.answered ? `
          <div class="feedback-panel">
            <p class="feedback-status ${isCorrect ? "win" : "miss"}">
              ${isCorrect ? "Well Spotted!" : "Not Quite!"}
            </p>
            <p class="explanation-text">${escapeHtml(round.explanation || "")}</p>
            <button type="button" class="action-btn" data-action="next">Next Round &rarr;</button>
          </div>
        ` : ""}
      </section>
    `;
  }

  app.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === "choose") {
      handleChoice(Number(btn.dataset.index));
    } else if (action === "next") {
      nextRound();
    } else if (action === "replay") {
      state.score = 0;
      state.streak = 0;
      buildDeck();
      render();
    } else if (action === "reset-filters") {
      state.selectedCategory = "ALL";
      state.selectedType = "ALL";
      buildDeck();
      render();
    }
  });

  app.addEventListener("change", (e) => {
    const action = e.target.dataset.action;
    if (action === "filter-category") {
      state.selectedCategory = e.target.value;
      buildDeck();
      render();
    } else if (action === "filter-type") {
      state.selectedType = e.target.value;
      buildDeck();
      render();
    }
  });

  init();
})();