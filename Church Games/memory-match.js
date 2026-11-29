(() => {
  const app = document.getElementById("memory-app");
  if (!app) return;

  const dataUrl = app.dataset.dataUrl || "./data/memory-match.json";

  const setupEl = document.getElementById("mm-setup");
  const boardWrapEl = document.getElementById("mm-board-wrap");
  const playerOptionsEl = document.getElementById("mm-player-options");
  const categoryOptionsEl = document.getElementById("mm-category-options");
  const gridOptionsEl = document.getElementById("mm-grid-options");
  const startBtn = document.getElementById("mm-start-btn");
  const restartBtn = document.getElementById("mm-restart-btn");
  const setupBtn = document.getElementById("mm-setup-btn");
  const playAgainBtn = document.getElementById("mm-play-again-btn");

  const gridEl = document.getElementById("mm-grid");
  const movesEl = document.getElementById("mm-moves");
  const pairsEl = document.getElementById("mm-pairs");
  const statusCategoryEl = document.getElementById("mm-status-category");
  const playersBarEl = document.getElementById("mm-players-bar");
  const p1PillEl = document.getElementById("mm-p1-pill");
  const p2PillEl = document.getElementById("mm-p2-pill");
  const p1ScoreEl = document.getElementById("mm-p1-score");
  const p2ScoreEl = document.getElementById("mm-p2-score");
  const winBannerEl = document.getElementById("mm-win-banner");
  const winHeadingEl = document.getElementById("mm-win-heading");
  const winSummaryEl = document.getElementById("mm-win-summary");

  const DEFAULT_CATEGORY_LABELS = {
    prophets: "Prophets (Ancient & Modern)",
    apostles: "The Twelve Apostles",
    temples: "Temples",
    objects: "Sacred & Church Objects"
  };

  let catalog = { categories: [], items: [] };
  let playerCount = 1;
  let selectedCategory = null;
  let selectedGridSize = 4;

  let currentPlayer = 1;
  let scores = [0, 0];
  let flippedCards = [];
  let matchedCount = 0;
  let totalPairs = 0;
  let moves = 0;
  let lockBoard = false;

  function normalizeCatalog(raw) {
    if (Array.isArray(raw)) {
      const catIds = [...new Set(raw.map(i => i.category).filter(Boolean))];
      return {
        categories: catIds.map(id => ({
          id,
          label: DEFAULT_CATEGORY_LABELS[id] || id,
          matchMode: id === "objects" ? "image-image" : "name-image"
        })),
        items: raw
      };
    }

    const items = Array.isArray(raw && raw.items) ? raw.items : [];
    let categories = Array.isArray(raw && raw.categories) ? raw.categories : [];

    if (categories.length === 0) {
      const catIds = [...new Set(items.map(i => i.category).filter(Boolean))];
      categories = catIds.map(id => ({
        id,
        label: DEFAULT_CATEGORY_LABELS[id] || id,
        matchMode: id === "objects" ? "image-image" : "name-image"
      }));
    }

    return { categories, items };
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function getCategoryMatchMode(categoryId) {
    const cat = catalog.categories.find(c => c.id === categoryId);
    if (cat && cat.matchMode) return cat.matchMode;
    return categoryId === "objects" ? "image-image" : "name-image";
  }

  function pickPairs(categoryId, pairCount) {
    const matching = catalog.items.filter(item => item.category === categoryId);
    const pool = matching.length > 0 ? matching : catalog.items;
    const matchMode = getCategoryMatchMode(categoryId);

    const chosen = [];
    while (chosen.length < pairCount && pool.length > 0) {
      const batch = shuffle(pool);
      for (const item of batch) {
        if (chosen.length >= pairCount) break;
        chosen.push(item);
      }
    }

    const deck = [];
    chosen.forEach((item, idx) => {
      const pairKey = `${item.id}-${idx}`;
      if (matchMode === "name-image") {
        deck.push({ uid: `${pairKey}-name`, pairKey, kind: "name", item, flipped: false, matched: false });
        deck.push({ uid: `${pairKey}-img`, pairKey, kind: "image", item, flipped: false, matched: false });
      } else {
        deck.push({ uid: `${pairKey}-a`, pairKey, kind: "image", item, flipped: false, matched: false });
        deck.push({ uid: `${pairKey}-b`, pairKey, kind: "image", item, flipped: false, matched: false });
      }
    });

    return shuffle(deck);
  }

  function updateTurnUI() {
    if (playerCount === 2) {
      playersBarEl.classList.remove("is-hidden");
      p1ScoreEl.textContent = String(scores[0]);
      p2ScoreEl.textContent = String(scores[1]);
      p1PillEl.classList.toggle("is-active", currentPlayer === 1);
      p2PillEl.classList.toggle("is-active", currentPlayer === 2);
    } else {
      playersBarEl.classList.add("is-hidden");
    }
  }

  function renderCategories() {
    categoryOptionsEl.innerHTML = "";
    if (catalog.categories.length === 0) {
      categoryOptionsEl.innerHTML = "<p>No categories found in memory-match.json.</p>";
      return;
    }

    if (!selectedCategory || !catalog.categories.some(c => c.id === selectedCategory)) {
      selectedCategory = catalog.categories[0].id;
    }

    catalog.categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `mm-choice-btn ${cat.id === selectedCategory ? "is-selected" : ""}`;
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;

      btn.addEventListener("click", () => {
        selectedCategory = cat.id;
        categoryOptionsEl.querySelectorAll(".mm-choice-btn").forEach(b => {
          b.classList.toggle("is-selected", b.dataset.category === selectedCategory);
        });
      });

      categoryOptionsEl.appendChild(btn);
    });
  }

  playerOptionsEl.querySelectorAll(".mm-choice-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      playerCount = Number(btn.dataset.players);
      playerOptionsEl.querySelectorAll(".mm-choice-btn").forEach(b => {
        b.classList.toggle("is-selected", Number(b.dataset.players) === playerCount);
      });
    });
  });

  gridOptionsEl.querySelectorAll(".mm-choice-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedGridSize = Number(btn.dataset.grid);
      gridOptionsEl.querySelectorAll(".mm-choice-btn").forEach(b => {
        b.classList.toggle("is-selected", Number(b.dataset.grid) === selectedGridSize);
      });
    });
  });

  function startGame() {
    const totalCells = selectedGridSize * selectedGridSize;
    const hasCenterSpacer = totalCells % 2 === 1;
    const playableCells = hasCenterSpacer ? totalCells - 1 : totalCells;
    totalPairs = playableCells / 2;
    matchedCount = 0;
    moves = 0;
    currentPlayer = 1;
    scores = [0, 0];
    flippedCards = [];
    lockBoard = false;

    const catObj = catalog.categories.find(c => c.id === selectedCategory);
    statusCategoryEl.textContent = `${catObj ? catObj.label : "Category"} (${selectedGridSize}×${selectedGridSize})`;
    movesEl.textContent = "0";
    pairsEl.textContent = `0 / ${totalPairs}`;
    winBannerEl.classList.add("is-hidden");
    updateTurnUI();

    const cards = pickPairs(selectedCategory, totalPairs);
    const centerIndex = hasCenterSpacer ? Math.floor(totalCells / 2) : -1;

    gridEl.style.gridTemplateColumns = `repeat(${selectedGridSize}, minmax(0, 1fr))`;
    gridEl.innerHTML = "";

    let cardIdx = 0;
    for (let i = 0; i < totalCells; i++) {
      if (i === centerIndex) {
        const spacer = document.createElement("div");
        spacer.className = "mm-center-emblem";
        spacer.setAttribute("aria-hidden", "true");
        spacer.textContent = "✦";
        gridEl.appendChild(spacer);
        continue;
      }

      const cardData = cards[cardIdx++];
      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = "mm-card";
      cardBtn.dataset.pairKey = cardData.pairKey;
      cardBtn.setAttribute("aria-label", "Face-down card");

      if (cardData.kind === "name") {
        cardBtn.innerHTML = `
          <div class="mm-card-back">✦</div>
          <div class="mm-card-name is-hidden">${cardData.item.name}</div>
        `;
      } else {
        cardBtn.innerHTML = `
          <div class="mm-card-back">✦</div>
          <img src="${cardData.item.image}" alt="${cardData.item.name}" class="is-hidden" />
        `;
      }

      cardBtn.addEventListener("click", () => handleFlip(cardBtn, cardData));
      gridEl.appendChild(cardBtn);
    }

    setupEl.classList.add("is-hidden");
    boardWrapEl.classList.remove("is-hidden");
  }

  function showFace(cardBtn, visible) {
    const back = cardBtn.querySelector(".mm-card-back");
    const img = cardBtn.querySelector("img");
    const nameFace = cardBtn.querySelector(".mm-card-name");

    if (back) back.classList.toggle("is-hidden", visible);
    if (img) img.classList.toggle("is-hidden", !visible);
    if (nameFace) nameFace.classList.toggle("is-hidden", !visible);
  }

  function finishRound() {
    if (playerCount === 2) {
      if (scores[0] > scores[1]) {
        winHeadingEl.textContent = "Player 1 Wins!";
      } else if (scores[1] > scores[0]) {
        winHeadingEl.textContent = "Player 2 Wins!";
      } else {
        winHeadingEl.textContent = "It's a Tie!";
      }
      winSummaryEl.textContent = `Player 1: ${scores[0]} pairs · Player 2: ${scores[1]} pairs (${moves} total moves).`;
    } else {
      winHeadingEl.textContent = "All Pairs Matched!";
      winSummaryEl.textContent = `Completed in ${moves} moves.`;
    }
    winBannerEl.classList.remove("is-hidden");
  }

  function handleFlip(cardBtn, cardData) {
    if (lockBoard) return;
    if (cardData.matched || cardData.flipped) return;
    if (flippedCards.some(entry => entry.cardData.uid === cardData.uid)) return;

    cardData.flipped = true;
    showFace(cardBtn, true);
    flippedCards.push({ cardBtn, cardData });

    if (flippedCards.length < 2) return;

    moves += 1;
    movesEl.textContent = String(moves);

    const [first, second] = flippedCards;
    flippedCards = [];

    if (first.cardData.pairKey === second.cardData.pairKey) {
      first.cardData.matched = true;
      second.cardData.matched = true;
      first.cardBtn.classList.add("is-matched");
      second.cardBtn.classList.add("is-matched");
      matchedCount += 1;
      pairsEl.textContent = `${matchedCount} / ${totalPairs}`;

      if (playerCount === 2) {
        scores[currentPlayer - 1] += 1;
        updateTurnUI();
      }

      if (matchedCount === totalPairs) {
        finishRound();
      }
    } else {
      lockBoard = true;
      setTimeout(() => {
        first.cardData.flipped = false;
        second.cardData.flipped = false;
        showFace(first.cardBtn, false);
        showFace(second.cardBtn, false);
        if (playerCount === 2) {
          currentPlayer = currentPlayer === 1 ? 2 : 1;
          updateTurnUI();
        }
        lockBoard = false;
      }, 750);
    }
  }

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  setupBtn.addEventListener("click", () => {
    boardWrapEl.classList.add("is-hidden");
    setupEl.classList.remove("is-hidden");
  });

  async function init() {
    try {
      const res = await fetch(dataUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      catalog = normalizeCatalog(raw);
      renderCategories();
    } catch (err) {
      categoryOptionsEl.innerHTML = `<p>Could not load memory match data (${err.message}).</p>`;
    }
  }

  init();
})();