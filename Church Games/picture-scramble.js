(() => {
  const app = document.getElementById("scramble-app");
  if (!app) return;

  const dataUrl = app.dataset.dataUrl || "./data/memory-match.json";

  const setupEl = document.getElementById("ps-setup");
  const boardWrapEl = document.getElementById("ps-board-wrap");
  const categoryOptionsEl = document.getElementById("ps-category-options");
  const pictureGridEl = document.getElementById("ps-picture-grid");
  const sizeOptionsEl = document.getElementById("ps-size-options");

  const startBtn = document.getElementById("ps-start-btn");
  const peekBtn = document.getElementById("ps-peek-btn");
  const restartBtn = document.getElementById("ps-restart-btn");
  const setupBtn = document.getElementById("ps-setup-btn");
  const playAgainBtn = document.getElementById("ps-play-again-btn");

  const statusTitleEl = document.getElementById("ps-status-title");
  const swapsEl = document.getElementById("ps-swaps");
  const placedEl = document.getElementById("ps-placed");
  const peekBoxEl = document.getElementById("ps-peek-box");
  const peekImgEl = document.getElementById("ps-peek-img");
  const peekLabelEl = document.getElementById("ps-peek-label");
  const stageEl = document.getElementById("ps-stage");
  const winBannerEl = document.getElementById("ps-win-banner");
  const winSummaryEl = document.getElementById("ps-win-summary");
  const solvedImgEl = document.getElementById("ps-solved-img");

  let categories = [];
  let pictures = [];
  let activeCategory = "all";
  let selectedPicture = null;
  let gridSize = 3;

  // currentOrder[tileIndex] = originalPieceIndex (0 .. N*N - 1)
  let currentOrder = [];
  let selectedTileIndex = null;
  let justSnappedSlots = new Set();
  let swaps = 0;
  let solved = false;

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function extractPictures(raw) {
    const rawCats = Array.isArray(raw && raw.categories) ? raw.categories : [];
    const rawItems = Array.isArray(raw && raw.items)
      ? raw.items
      : Array.isArray(raw && raw.puzzles)
      ? raw.puzzles
      : Array.isArray(raw)
      ? raw
      : [];

    const catMap = new Map(rawCats.map(c => [c.id, c.label || c.id]));
    const seenImages = new Set();
    const list = [];

    rawItems.forEach((item, idx) => {
      if (!item || !item.image || seenImages.has(item.image)) return;
      seenImages.add(item.image);
      const catId = item.category || "general";
      list.push({
        id: item.id || `pic-${idx}`,
        title: item.name || item.title || `Picture ${idx + 1}`,
        category: catId,
        categoryLabel: catMap.get(catId) || catId,
        image: item.image
      });
    });

    const usedCatIds = [...new Set(list.map(p => p.category))];
    const builtCats = [
      { id: "all", label: "All Pictures" },
      ...usedCatIds.map(id => ({
        id,
        label: catMap.get(id) || id
      }))
    ];

    return { builtCats, list };
  }

  function getFilteredPictures() {
    if (activeCategory === "all") return pictures;
    return pictures.filter(p => p.category === activeCategory);
  }

  function renderCategories() {
    categoryOptionsEl.innerHTML = "";
    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ps-choice-btn ${cat.id === activeCategory ? "is-selected" : ""}`;
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;

      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        categoryOptionsEl.querySelectorAll(".ps-choice-btn").forEach(b => {
          b.classList.toggle("is-selected", b.dataset.category === activeCategory);
        });
        renderPictures();
      });

      categoryOptionsEl.appendChild(btn);
    });
  }

  function renderPictures() {
    const visiblePics = getFilteredPictures();
    pictureGridEl.innerHTML = "";

    if (visiblePics.length === 0) {
      pictureGridEl.innerHTML = "<p>No pictures found for this filter.</p>";
      selectedPicture = null;
      return;
    }

    if (!selectedPicture || !visiblePics.some(p => p.image === selectedPicture.image)) {
      selectedPicture = visiblePics[0];
    }

    visiblePics.forEach(pic => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `ps-pic-card ${selectedPicture && pic.image === selectedPicture.image ? "is-selected" : ""}`;
      card.innerHTML = `
        <img src="${pic.image}" alt="${pic.title}" loading="lazy" />
        <span class="ps-pic-title">${pic.title}</span>
      `;

      card.addEventListener("click", () => {
        selectedPicture = pic;
        pictureGridEl.querySelectorAll(".ps-pic-card").forEach(c => {
          c.classList.toggle("is-selected", c === card);
        });
      });

      pictureGridEl.appendChild(card);
    });
  }

  sizeOptionsEl.querySelectorAll(".ps-choice-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      gridSize = Number(btn.dataset.size);
      sizeOptionsEl.querySelectorAll(".ps-choice-btn").forEach(b => {
        b.classList.toggle("is-selected", Number(b.dataset.size) === gridSize);
      });
    });
  });

  function isTileLocked(slotIdx) {
    return currentOrder[slotIdx] === slotIdx;
  }

  function createScrambledOrder(count) {
    const solvedOrder = Array.from({ length: count }, (_, i) => i);
    let candidate = shuffle(solvedOrder);
    // Avoid starting already solved
    if (candidate.every((val, idx) => val === idx) && count > 1) {
      [candidate[0], candidate[1]] = [candidate[1], candidate[0]];
    }
    return candidate;
  }

  function countPlacedTiles() {
    return currentOrder.reduce((acc, pieceIdx, slotIdx) => acc + (pieceIdx === slotIdx ? 1 : 0), 0);
  }

  function renderBoard() {
    const totalTiles = gridSize * gridSize;
    stageEl.style.gridTemplateColumns = "";
    stageEl.style.gridTemplateRows = "";
    stageEl.style.gap = gridSize >= 5 ? "1px" : "2px";
    stageEl.style.gridTemplateColumns = `repeat(${gridSize}, minmax(0, 1fr))`;
    stageEl.style.gridTemplateRows = `repeat(${gridSize}, minmax(0, 1fr))`;
    stageEl.innerHTML = "";

    const denom = gridSize > 1 ? gridSize - 1 : 1;

    currentOrder.forEach((pieceIdx, slotIdx) => {
      const pieceRow = Math.floor(pieceIdx / gridSize);
      const pieceCol = pieceIdx % gridSize;
      const posX = gridSize > 1 ? (pieceCol / denom) * 100 : 0;
      const posY = gridSize > 1 ? (pieceRow / denom) * 100 : 0;
      const locked = isTileLocked(slotIdx);

      const tileBtn = document.createElement("button");
      tileBtn.type = "button";
      tileBtn.className = "ps-tile";
      if (!locked && slotIdx === selectedTileIndex) tileBtn.classList.add("is-selected");
      if (locked) {
        tileBtn.classList.add("is-correct", "is-locked");
        if (justSnappedSlots.has(slotIdx)) tileBtn.classList.add("is-snapped");
        tileBtn.setAttribute("aria-disabled", "true");
      }

      tileBtn.style.backgroundImage = `url("${selectedPicture.image}")`;
      tileBtn.style.backgroundSize = `${gridSize * 100}% ${gridSize * 100}%`;
      tileBtn.style.backgroundPosition = `${posX}% ${posY}%`;
      tileBtn.setAttribute(
        "aria-label",
        locked ? `Tile ${slotIdx + 1}, locked in place` : `Tile ${slotIdx + 1}`
      );

      tileBtn.addEventListener("click", () => handleTileTap(slotIdx));
      stageEl.appendChild(tileBtn);
    });

    justSnappedSlots.clear();
    placedEl.textContent = `${countPlacedTiles()} / ${totalTiles}`;
    swapsEl.textContent = String(swaps);
  }

  function handleTileTap(slotIdx) {
    if (solved || isTileLocked(slotIdx)) return;

    if (selectedTileIndex === null) {
      selectedTileIndex = slotIdx;
      renderBoard();
      return;
    }

    if (selectedTileIndex === slotIdx) {
      selectedTileIndex = null;
      renderBoard();
      return;
    }

    const firstIdx = selectedTileIndex;
    const temp = currentOrder[firstIdx];
    currentOrder[firstIdx] = currentOrder[slotIdx];
    currentOrder[slotIdx] = temp;

    justSnappedSlots.clear();
    if (currentOrder[firstIdx] === firstIdx) justSnappedSlots.add(firstIdx);
    if (currentOrder[slotIdx] === slotIdx) justSnappedSlots.add(slotIdx);

    selectedTileIndex = null;
    swaps += 1;
    renderBoard();

    if (currentOrder.every((val, idx) => val === idx)) {
      solved = true;
      winSummaryEl.textContent = `Restored ${selectedPicture.title} (${gridSize}×${gridSize}) in ${swaps} swaps.`;
      solvedImgEl.src = selectedPicture.image;
      solvedImgEl.alt = selectedPicture.title;
      winBannerEl.classList.remove("is-hidden");
    }
  }

  function startPuzzle() {
    if (!selectedPicture) return;

    const totalTiles = gridSize * gridSize;
    currentOrder = createScrambledOrder(totalTiles);
    selectedTileIndex = null;
    justSnappedSlots.clear();
    swaps = 0;
    solved = false;

    statusTitleEl.textContent = `${selectedPicture.title} (${gridSize}×${gridSize})`;
    peekImgEl.src = selectedPicture.image;
    peekImgEl.alt = `${selectedPicture.title} reference`;
    peekLabelEl.textContent = selectedPicture.title;
    peekBoxEl.classList.add("is-hidden");
    peekBtn.textContent = "Peek at Picture";
    winBannerEl.classList.add("is-hidden");

    renderBoard();

    setupEl.classList.add("is-hidden");
    boardWrapEl.classList.remove("is-hidden");
  }

  peekBtn.addEventListener("click", () => {
    const isHidden = peekBoxEl.classList.toggle("is-hidden");
    peekBtn.textContent = isHidden ? "Peek at Picture" : "Hide Picture";
  });

  startBtn.addEventListener("click", startPuzzle);
  restartBtn.addEventListener("click", startPuzzle);
  playAgainBtn.addEventListener("click", startPuzzle);
  setupBtn.addEventListener("click", () => {
    boardWrapEl.classList.add("is-hidden");
    setupEl.classList.remove("is-hidden");
  });

  async function init() {
    try {
      const res = await fetch(dataUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      const extracted = extractPictures(raw);
      categories = extracted.builtCats;
      pictures = extracted.list;
      renderCategories();
      renderPictures();
    } catch (err) {
      pictureGridEl.innerHTML = `<p>Could not load pictures (${err.message}).</p>`;
    }
  }

  init();
})();