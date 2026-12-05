/* =========================================================
   TOP 10s
   Step 2: load JSON, filters, render 10 slots            (done)
   Step 3: guess checking, aliases, drag-to-order, hint,
           give up and a basic end of round                (this file)
           - typing guesses works on every difficulty
           - Hint is always available
           - Easy: the rearrange options are opened with a button
   Step 4: scoring tweaks, end screen polish               (next)
   ========================================================= */

(() => {
  "use strict";

  const DATA_FILE = "top-10.json";
  const SLOT_COUNT = 10;
  const POINTS_PER_ANSWER = 10;     // simple scoring for now (refined in step 4)

  /* ---------- State ---------- */
  const state = {
    allTopics: [],
    difficulty: "easy",
    category: "all",
    topic: null,
    found: new Set(),        // ranks that are placed / locked in
    guesses: [],             // { text, correct } for every counted guess
    guessedNorm: new Set(),  // normalised guesses, to catch repeats
    placed: {},              // easy mode: slot rank -> card rank (not yet locked)
    poolOrder: [],           // easy mode: shuffled card ranks
    selectedCard: null,      // easy mode: card picked by click
    optionsShown: false,     // easy mode: has the player opened the rearrange options?
    score: 0,
    hintsUsed: 0,
    finished: false
  };

  /* ---------- DOM ---------- */
  const $ = (id) => document.getElementById(id);

  const els = {
    difficultyButtons: $("difficulty-buttons"),
    categoryFilter: $("category-filter"),
    topicSelect: $("topic-select"),
    foundCount: $("found-count"),
    guessCount: $("guess-count"),
    score: $("score"),
    gameCard: $("game-card"),
    cardCategory: $("card-category"),
    cardDifficulty: $("card-difficulty"),
    topicTitle: $("topic-title"),
    topicMeta: $("topic-meta"),
    slots: $("slots"),
    orderZone: $("order-zone"),
    orderPool: $("order-pool"),
    orderMessage: $("order-message"),
    checkOrderBtn: $("check-order-btn"),
    guessZone: $("guess-zone"),
    historyZone: $("history-zone"),
    guessForm: $("guess-form"),
    guessInput: $("guess-input"),
    guessMessage: $("guess-message"),
    hintBtn: $("hint-btn"),
    optionsBtn: $("options-btn"),
    giveUpBtn: $("give-up-btn"),
    guessHistory: $("guess-history"),
    revealPanel: $("reveal-panel"),
    resultTag: $("result-tag"),
    resultHeading: $("result-heading"),
    funFact: $("fun-fact"),
    nextBtn: $("next-btn")
  };

  /* ---------- Helpers ---------- */

  // Makes guesses easy to compare: "Mount Everest!" -> "mount everest"
  function normalize(text) {
    return String(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")   // strip accents
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9\s]/g, " ")      // strip punctuation
      .replace(/\s+/g, " ")
      .trim();
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function capitalise(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function formatNumber(value) {
    return typeof value === "number" ? value.toLocaleString("en-GB") : value;
  }

  // Years, dates and similar labels should read "1815", not "1,815 year"
  const YEAR_LIKE = /year|hosted|released|took office|became king|born/i;

  function formatSlotValue(value, label) {
    if (value === undefined || value === null || value === "") return "";
    const text = String(label || "");
    if (YEAR_LIKE.test(text)) return String(value);
    return `${formatNumber(value)} ${text}`.trim();
  }

  function itemByRank(rank) {
    return state.topic.items.find((item) => item.rank === rank);
  }

  function isEasy() {
    return state.topic && state.topic.difficulty === "easy";
  }

  function setMessage(el, text, good = false) {
    el.textContent = text;
    el.classList.toggle("msg-good", good && text !== "");
  }

  /* ---------- Loading ---------- */

  async function loadData() {
    try {
      const response = await fetch(DATA_FILE);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      state.allTopics = await response.json();
    } catch (error) {
      console.error("Could not load top-10.json:", error);
      els.topicTitle.textContent = "Could not load the topics.";
      els.topicMeta.textContent =
        "Open this page with a local server (for example VS Code's Live Server) rather than double-clicking the file.";
    }
  }

  /* ---------- Filters ---------- */

  function getFilteredTopics() {
    return state.allTopics.filter((topic) => {
      const matchesDifficulty = topic.difficulty === state.difficulty;
      const matchesCategory =
        state.category === "all" || topic.category === state.category;
      return matchesDifficulty && matchesCategory;
    });
  }

  function populateCategories() {
    const categories = [...new Set(state.allTopics.map((t) => t.category))].sort();
    els.categoryFilter.innerHTML = '<option value="all">All categories</option>';
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      els.categoryFilter.appendChild(option);
    });
    els.categoryFilter.value = state.category;
  }

  function populateTopicSelect() {
    const topics = getFilteredTopics();
    els.topicSelect.innerHTML = "";

    if (topics.length === 0) {
      const option = document.createElement("option");
      option.textContent = "No topics for this selection";
      option.value = "";
      els.topicSelect.appendChild(option);
      return topics;
    }

    topics.forEach((topic) => {
      const option = document.createElement("option");
      option.value = topic.id;
      option.textContent = topic.title;
      els.topicSelect.appendChild(option);
    });
    return topics;
  }

  /* ---------- Rendering: slots ---------- */

  function renderEmptySlots() {
    els.slots.innerHTML = "";
    for (let rank = 1; rank <= SLOT_COUNT; rank++) {
      const li = document.createElement("li");
      li.className = "clue-item slot";
      li.dataset.rank = rank;
      li.innerHTML = `
        <span class="clue-num">${rank}.</span>
        <span class="slot-answer">?</span>
        <span class="slot-value"></span>
      `;
      els.slots.appendChild(li);
    }
  }

  function slotElement(rank) {
    return els.slots.querySelector(`[data-rank="${rank}"]`);
  }

  // Shows the real answer in a slot (correct guess, locked card, or reveal)
  function fillSlot(rank, { revealed = false } = {}) {
    const item = itemByRank(rank);
    const li = slotElement(rank);
    if (!item || !li) return;

    li.classList.remove("slot-placed", "slot-wrong", "slot-over");
    li.classList.add(revealed ? "slot-revealed" : "slot-found");
    li.querySelector(".slot-answer").textContent = item.answer;
    li.querySelector(".slot-value").textContent =
      formatSlotValue(item.value, state.topic.metricLabel);
  }

  // Easy mode: shows either a locked answer, a placed card, or "?"
  function paintSlot(rank) {
    const li = slotElement(rank);
    if (!li) return;

    if (state.found.has(rank)) {
      fillSlot(rank);
      return;
    }

    const answerEl = li.querySelector(".slot-answer");
    li.classList.remove("slot-found", "slot-revealed", "slot-wrong");
    li.querySelector(".slot-value").textContent = "";

    const placedRank = state.placed[rank];
    if (placedRank) {
      answerEl.textContent = itemByRank(placedRank).answer;
      li.classList.add("slot-placed");
    } else {
      answerEl.textContent = "?";
      li.classList.remove("slot-placed");
    }
  }

  /* ---------- Rendering: easy-mode cards ---------- */

  function renderOrderPool() {
    els.orderPool.innerHTML = "";
    if (!isEasy()) return;   // medium / hard never show the answer cards
    const placedRanks = new Set(Object.values(state.placed));

    state.poolOrder.forEach((rank) => {
      if (placedRanks.has(rank) || state.found.has(rank)) return;
      const li = document.createElement("li");
      li.className = "order-card";
      if (state.selectedCard === rank) li.classList.add("selected");
      li.textContent = itemByRank(rank).answer;
      li.dataset.rank = rank;
      li.draggable = true;
      els.orderPool.appendChild(li);
    });
  }

  function placeCard(slotRank, cardRank) {
    if (state.finished || state.found.has(slotRank)) return;
    // Anything already in that slot goes back to the pool automatically
    state.placed[slotRank] = cardRank;
    state.selectedCard = null;
    setMessage(els.orderMessage, "");
    paintSlot(slotRank);
    renderOrderPool();
  }

  function returnCardToPool(slotRank) {
    if (state.finished || !state.placed[slotRank]) return;
    delete state.placed[slotRank];
    paintSlot(slotRank);
    renderOrderPool();
  }

  /* ---------- Rendering: scoreboard, history, zones ---------- */

  function updateScoreboard() {
    els.foundCount.textContent = state.found.size;
    els.guessCount.textContent = state.guesses.length;
    els.score.textContent = state.score;
  }

  function renderHistory() {
    const typed = state.guesses.filter((g) => !g.check);   // order checks are not typed guesses
    els.guessHistory.textContent = typed.length
      ? typed.map((g) => `${g.correct ? "✓" : "✗"} ${g.text}`).join("   ·   ")
      : "None yet.";
  }

  // The hint button is available the whole time a round is in play
  function updateHintButton() {
    els.hintBtn.hidden = state.finished || state.found.size >= SLOT_COUNT;
  }

  // Uses an inline display value as well as [hidden], because a CSS rule such as
  // ".guess-zone { display: flex }" would otherwise override the hidden attribute.
  function setZoneVisible(zone, visible) {
    zone.hidden = !visible;
    zone.style.display = visible ? "" : "none";
  }

  // Typing guesses works on every difficulty. On easy, the drag-to-rearrange
  // options stay hidden until the player presses the options button.
  function showModeZones() {
    const easy = isEasy();
    setZoneVisible(els.guessZone, true);
    setZoneVisible(els.historyZone, true);
    setZoneVisible(els.orderZone, easy && state.optionsShown);

    els.optionsBtn.hidden = !easy;
    els.optionsBtn.textContent = state.optionsShown
      ? "Hide options"
      : "Show options to rearrange";
  }

  function setInputsDisabled(disabled) {
    els.guessInput.disabled = disabled;
    els.guessForm.querySelector("button").disabled = disabled;
    els.giveUpBtn.disabled = disabled;
    els.optionsBtn.disabled = disabled;
    els.checkOrderBtn.disabled = disabled;
  }

  /* ---------- Locking in an answer ---------- */

  // Marks a rank as found and tidies up any easy-mode card that was in the way
  function lockRank(rank) {
    state.found.add(rank);
    delete state.placed[rank];   // a card sitting in this slot goes back to the pool
    Object.entries(state.placed).forEach(([slot, card]) => {
      if (card === rank) {       // this answer's card was placed in the wrong slot
        delete state.placed[slot];
        paintSlot(Number(slot));
      }
    });
    if (state.selectedCard === rank) state.selectedCard = null;
    fillSlot(rank);
    renderOrderPool();
  }

  /* ---------- Free guess (all difficulties) ---------- */

  function findMatch(normalisedGuess) {
    return state.topic.items.find((item) =>
      [item.answer, ...(item.aliases || [])]
        .map(normalize)
        .includes(normalisedGuess)
    );
  }

  function handleGuess(rawGuess) {
    if (state.finished) return;

    const text = rawGuess.trim();
    if (!text) return;

    const normalised = normalize(text);
    if (!normalised) return;

    // Repeat of an earlier guess
    if (state.guessedNorm.has(normalised)) {
      setMessage(els.guessMessage, `You've already tried "${text}".`);
      els.guessInput.value = "";
      return;
    }

    const match = findMatch(normalised);

    // A different spelling of something already found
    if (match && state.found.has(match.rank)) {
      setMessage(els.guessMessage, `You already have ${match.answer}.`);
      els.guessInput.value = "";
      return;
    }

    state.guessedNorm.add(normalised);
    state.guesses.push({ text, correct: Boolean(match) });

    if (match) {
      state.score += POINTS_PER_ANSWER;
      lockRank(match.rank);
      setMessage(els.guessMessage, `Correct! ${match.answer} is number ${match.rank}.`, true);
    } else {
      setMessage(els.guessMessage, `"${text}" isn't in the top 10.`);
    }

    els.guessInput.value = "";
    els.guessInput.focus();
    renderHistory();
    updateScoreboard();
    updateHintButton();

    if (state.found.size === SLOT_COUNT) finishRound(true);
  }

  function giveHint() {
    if (state.finished) return;
    const next = state.topic.items
      .filter((item) => !state.found.has(item.rank))
      .sort((a, b) => a.rank - b.rank)[0];
    if (!next) return;

    state.hintsUsed += 1;
    setMessage(
      els.guessMessage,
      `Hint: number ${next.rank} starts with "${next.answer.charAt(0)}".`
    );
    els.guessInput.focus();
  }

  function giveUp() {
    if (state.finished) return;
    if (window.confirm("Reveal all the answers and end this round?")) {
      finishRound(false);
    }
  }

  /* ---------- Drag to order (easy) ---------- */

  function checkOrder() {
    if (state.finished || !isEasy()) return;

    const emptySlots = [];
    for (let rank = 1; rank <= SLOT_COUNT; rank++) {
      if (!state.found.has(rank) && !state.placed[rank]) emptySlots.push(rank);
    }
    if (emptySlots.length > 0) {
      setMessage(els.orderMessage, "Fill every box before checking.");
      return;
    }

    let correctNow = 0;
    const wrongSlots = [];

    for (let rank = 1; rank <= SLOT_COUNT; rank++) {
      if (state.found.has(rank)) continue;
      if (state.placed[rank] === rank) {
        state.found.add(rank);
        state.score += POINTS_PER_ANSWER;
        correctNow += 1;
      } else {
        wrongSlots.push(rank);
      }
      delete state.placed[rank];   // wrong cards go back to the pool
    }

    state.guesses.push({ text: "order check", correct: correctNow > 0, check: true });

    for (let rank = 1; rank <= SLOT_COUNT; rank++) paintSlot(rank);
    wrongSlots.forEach((rank) => {
      const li = slotElement(rank);
      li.classList.add("slot-wrong");
      setTimeout(() => li.classList.remove("slot-wrong"), 800);
    });

    renderOrderPool();
    updateScoreboard();

    if (state.found.size === SLOT_COUNT) {
      finishRound(true);
    } else {
      setMessage(
        els.orderMessage,
        `${correctNow} in the right place this time (${state.found.size} of ${SLOT_COUNT} locked in). The rest have gone back, so try again.`,
        correctNow > 0
      );
    }
  }

  /* ---------- End of round ---------- */

  function finishRound(won) {
    state.finished = true;

    for (let rank = 1; rank <= SLOT_COUNT; rank++) {
      if (!state.found.has(rank)) fillSlot(rank, { revealed: true });
    }

    state.placed = {};
    state.selectedCard = null;
    renderOrderPool();
    setInputsDisabled(true);
    updateHintButton();
    updateScoreboard();

    els.resultTag.textContent = `Score: ${state.score}`;
    els.resultHeading.textContent = won
      ? "All 10 found!"
      : `You found ${state.found.size} of ${SLOT_COUNT}`;
    els.funFact.textContent = state.topic.funFact || "";
    els.revealPanel.hidden = false;
  }

  /* ---------- Loading a topic ---------- */

  function loadTopic(topic) {
    if (!topic) {
      state.topic = null;
      els.gameCard.hidden = true;
      return;
    }

    els.gameCard.hidden = false;
    state.topic = topic;
    state.found = new Set();
    state.guesses = [];
    state.guessedNorm = new Set();
    state.placed = {};
    state.poolOrder = shuffle(topic.items.map((item) => item.rank));
    state.selectedCard = null;
    state.optionsShown = false;
    state.score = 0;
    state.hintsUsed = 0;
    state.finished = false;

    // Header
    els.cardCategory.textContent = topic.category;
    els.cardDifficulty.textContent = capitalise(topic.difficulty);
    els.topicTitle.textContent = topic.title;
    els.topicMeta.textContent = [
      topic.source ? `Source: ${topic.source}` : "",
      topic.year ? `Data from ${topic.year}` : "",
      topic.metricLabel ? `Measured in ${topic.metricLabel}` : ""
    ].filter(Boolean).join(" · ");

    // Board
    renderEmptySlots();
    showModeZones();
    renderOrderPool();

    // Reset inputs and messages
    setInputsDisabled(false);
    els.guessInput.value = "";
    setMessage(els.guessMessage, "");
    setMessage(els.orderMessage, "");
    renderHistory();
    updateHintButton();
    els.revealPanel.hidden = true;

    els.topicSelect.value = topic.id;
    updateScoreboard();

    els.guessInput.focus();
  }

  function refreshTopicList({ pickRandom = false } = {}) {
    const topics = populateTopicSelect();
    if (topics.length === 0) {
      loadTopic(null);
      els.topicTitle.textContent = "";
      return;
    }
    const chosen = pickRandom
      ? topics[Math.floor(Math.random() * topics.length)]
      : topics[0];
    loadTopic(chosen);
  }

  function loadNextTopic() {
    const topics = getFilteredTopics();
    if (topics.length === 0) return;
    const currentIndex = topics.findIndex((t) => t.id === state.topic?.id);
    const nextIndex = (currentIndex + 1) % topics.length;
    loadTopic(topics[nextIndex]);
  }

  /* ---------- Events ---------- */

  function setupEvents() {
    // Difficulty buttons
    els.difficultyButtons.addEventListener("click", (event) => {
      const button = event.target.closest("[data-difficulty]");
      if (!button) return;
      state.difficulty = button.dataset.difficulty;
      els.difficultyButtons
        .querySelectorAll(".mode-big-btn")
        .forEach((b) => b.classList.toggle("active", b === button));
      refreshTopicList();
    });

    // Category filter
    els.categoryFilter.addEventListener("change", () => {
      state.category = els.categoryFilter.value;
      refreshTopicList();
    });

    // Topic picker
    els.topicSelect.addEventListener("change", () => {
      const topic = state.allTopics.find((t) => t.id === els.topicSelect.value);
      if (topic) loadTopic(topic);
    });

    // Next topic
    els.nextBtn.addEventListener("click", loadNextTopic);

    // Free guess
    els.guessForm.addEventListener("submit", (event) => {
      event.preventDefault();
      handleGuess(els.guessInput.value);
    });
    els.hintBtn.addEventListener("click", giveHint);
    els.giveUpBtn.addEventListener("click", giveUp);

    // Easy mode: show or hide the drag-to-rearrange options
    els.optionsBtn.addEventListener("click", () => {
      if (state.finished || !isEasy()) return;
      state.optionsShown = !state.optionsShown;
      state.selectedCard = null;
      showModeZones();
      renderOrderPool();
    });

    // Easy mode: check button
    els.checkOrderBtn.addEventListener("click", checkOrder);

    // Easy mode: drag cards from the pool onto slots
    els.orderPool.addEventListener("dragstart", (event) => {
      const card = event.target.closest(".order-card");
      if (!card) return;
      event.dataTransfer.setData("text/plain", card.dataset.rank);
      event.dataTransfer.effectAllowed = "move";
    });

    els.slots.addEventListener("dragover", (event) => {
      if (!isEasy() || state.finished) return;
      const slot = event.target.closest(".slot");
      if (!slot || state.found.has(Number(slot.dataset.rank))) return;
      event.preventDefault();
      slot.classList.add("slot-over");
    });

    els.slots.addEventListener("dragleave", (event) => {
      const slot = event.target.closest(".slot");
      if (slot) slot.classList.remove("slot-over");
    });

    els.slots.addEventListener("drop", (event) => {
      if (!isEasy() || state.finished) return;
      const slot = event.target.closest(".slot");
      if (!slot) return;
      event.preventDefault();
      slot.classList.remove("slot-over");
      const cardRank = Number(event.dataTransfer.getData("text/plain"));
      if (cardRank) placeCard(Number(slot.dataset.rank), cardRank);
    });

    // Easy mode: click-to-place (works on phones and tablets too)
    els.orderPool.addEventListener("click", (event) => {
      const card = event.target.closest(".order-card");
      if (!card || state.finished) return;
      const rank = Number(card.dataset.rank);
      state.selectedCard = state.selectedCard === rank ? null : rank;
      renderOrderPool();
    });

    els.slots.addEventListener("click", (event) => {
      if (!isEasy() || state.finished) return;
      const slot = event.target.closest(".slot");
      if (!slot) return;
      const slotRank = Number(slot.dataset.rank);
      if (state.found.has(slotRank)) return;

      if (state.selectedCard) {
        placeCard(slotRank, state.selectedCard);
      } else if (state.placed[slotRank]) {
        returnCardToPool(slotRank);   // click a placed card to send it back
      }
    });
  }

  /* ---------- Start ---------- */

  async function init() {
    setupEvents();
    await loadData();
    if (state.allTopics.length === 0) return;
    populateCategories();
    refreshTopicList();
  }

  init();
})();