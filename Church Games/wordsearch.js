const DIFFICULTY_CONFIG = {
  easy: {
    size: 9,
    hint: "Horizontal & Vertical (Forwards)",
    directions: [
      [0, 1],
      [1, 0]
    ]
  },
  medium: {
    size: 11,
    hint: "Horizontal & Vertical (Forwards & Backwards)",
    directions: [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0]
    ]
  },
  hard: {
    size: 13,
    hint: "All Directions Including Diagonals",
    directions: [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1]
    ]
  }
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const els = {
  genreSelect: document.getElementById("genreSelect"),
  difficultySelect: document.getElementById("difficultySelect"),
  newBoardBtn: document.getElementById("newBoardBtn"),
  playAgainBtn: document.getElementById("playAgainBtn"),
  foundCount: document.getElementById("foundCount"),
  scriptureSelect: document.getElementById("scriptureSelect"),
  selectionStatus: document.getElementById("selectionStatus"),
  genreBadge: document.getElementById("genreBadge"),
  directionHint: document.getElementById("directionHint"),
  gridBoard: document.getElementById("gridBoard"),
  wordList: document.getElementById("wordList"),
  feedbackPanel: document.getElementById("feedbackPanel"),
  feedbackStatus: document.getElementById("feedbackStatus"),
  explanationText: document.getElementById("explanationText")
};

let genresData = [];
let currentGame = null;
let startCell = null;

function normalizeWord(raw) {
  return raw.toUpperCase().replace(/[^A-Z]/g, "");
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generatePuzzle(genre, difficultyKey) {
  const config = DIFFICULTY_CONFIG[difficultyKey] || DIFFICULTY_CONFIG.easy;
  const size = config.size;

  const preparedWords = genre.words
    .map((label) => ({ label, normalized: normalizeWord(label) }))
    .filter((entry) => entry.normalized.length >= 2 && entry.normalized.length <= size)
    .sort((a, b) => b.normalized.length - a.normalized.length);

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const placements = [];
    let allPlaced = true;

    for (const entry of preparedWords) {
      const placed = placeWord(grid, entry.normalized, config.directions);
      if (!placed) {
        allPlaced = false;
        break;
      }
      placements.push({
        label: entry.label,
        normalized: entry.normalized,
        cells: placed.cells,
        found: false
      });
    }

    if (allPlaced) {
      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (!grid[r][c]) {
            grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
          }
        }
      }
      return {
        genre,
        difficultyKey,
        size,
        hint: config.hint,
        grid,
        placements
      };
    }
  }

  // Fallback if a dense word set could not fit all words in 40 attempts
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  const placements = [];
  for (const entry of preparedWords) {
    const placed = placeWord(grid, entry.normalized, config.directions);
    if (placed) {
      placements.push({
        label: entry.label,
        normalized: entry.normalized,
        cells: placed.cells,
        found: false
      });
    }
  }
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!grid[r][c]) {
        grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      }
    }
  }
  return { genre, difficultyKey, size, hint: config.hint, grid, placements };
}

function placeWord(grid, word, directions) {
  const size = grid.length;
  const coords = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      coords.push([r, c]);
    }
  }

  for (const [r, c] of shuffle(coords)) {
    for (const [dr, dc] of shuffle(directions)) {
      const endR = r + dr * (word.length - 1);
      const endC = c + dc * (word.length - 1);
      if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

      let fits = true;
      const cells = [];
      for (let i = 0; i < word.length; i += 1) {
        const nr = r + dr * i;
        const nc = c + dc * i;
        const existing = grid[nr][nc];
        if (existing && existing !== word[i]) {
          fits = false;
          break;
        }
        cells.push({ r: nr, c: nc });
      }

      if (fits) {
        cells.forEach((cell, i) => {
          grid[cell.r][cell.c] = word[i];
        });
        return { cells };
      }
    }
  }
  return null;
}

function getLineCells(a, b) {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);

  if (dr === 0 && dc === 0) return [a];

  let stepR = 0;
  let stepC = 0;
  let steps = 0;

  if (dr === 0) {
    stepC = Math.sign(dc);
    steps = absC;
  } else if (dc === 0) {
    stepR = Math.sign(dr);
    steps = absR;
  } else if (absR === absC) {
    stepR = Math.sign(dr);
    stepC = Math.sign(dc);
    steps = absR;
  } else {
    return null;
  }

  const line = [];
  for (let i = 0; i <= steps; i += 1) {
    line.push({ r: a.r + stepR * i, c: a.c + stepC * i });
  }
  return line;
}

function cellKey(r, c) {
  return `${r}-${c}`;
}

function renderBoard() {
  startCell = null;
  els.feedbackPanel.hidden = true;
  els.selectionStatus.textContent = "Tap start";

  const { size, grid, placements, genre, hint } = currentGame;
  els.genreBadge.textContent = genre.name;
  els.directionHint.textContent = hint;

  els.gridBoard.style.setProperty("--grid-size", String(size));
  els.gridBoard.className = `wordsearch-grid size-${size}`;
  els.gridBoard.innerHTML = "";

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "grid-cell";
      btn.textContent = grid[r][c];
      btn.dataset.r = String(r);
      btn.dataset.c = String(c);
      btn.setAttribute("role", "gridcell");
      btn.setAttribute("aria-label", `Row ${r + 1}, Column ${c + 1}, ${grid[r][c]}`);

      btn.addEventListener("click", () => handleCellTap(r, c));
      btn.addEventListener("pointerenter", () => handleCellPreview(r, c));
      els.gridBoard.appendChild(btn);
    }
  }

  els.wordList.innerHTML = "";
  placements.forEach((p, idx) => {
    const li = document.createElement("li");
    li.className = "word-item";
    li.id = `word-item-${idx}`;
    li.textContent = p.label;
    els.wordList.appendChild(li);
  });

  updateScoreboard();
}

function clearPreview() {
  els.gridBoard.querySelectorAll(".grid-cell.is-preview").forEach((el) => {
    el.classList.remove("is-preview");
  });
}

function handleCellPreview(r, c) {
  clearPreview();
  if (!startCell) return;
  const line = getLineCells(startCell, { r, c });
  if (!line || line.length < 2) return;
  line.forEach(({ r: pr, c: pc }) => {
    const cell = els.gridBoard.querySelector(`[data-r="${pr}"][data-c="${pc}"]`);
    if (cell) cell.classList.add("is-preview");
  });
}

function handleCellTap(r, c) {
  clearPreview();

  if (!startCell) {
    startCell = { r, c };
    els.gridBoard.querySelector(`[data-r="${r}"][data-c="${c}"]`)?.classList.add("is-start");
    els.selectionStatus.textContent = "Tap end";
    return;
  }

  const prevStart = startCell;
  els.gridBoard
    .querySelector(`[data-r="${prevStart.r}"][data-c="${prevStart.c}"]`)
    ?.classList.remove("is-start");
  startCell = null;

  if (prevStart.r === r && prevStart.c === c) {
    els.selectionStatus.textContent = "Tap start";
    return;
  }

  const line = getLineCells(prevStart, { r, c });
  if (!line) {
    flashCells([{ r, c }], "is-wrong-flash");
    els.selectionStatus.textContent = "Straight line only";
    return;
  }

  const selectedWord = line.map(({ r: lr, c: lc }) => currentGame.grid[lr][lc]).join("");
  const selectedKeys = new Set(line.map(({ r: lr, c: lc }) => cellKey(lr, lc)));

  const matchIndex = currentGame.placements.findIndex((p) => {
    if (p.found || p.normalized !== selectedWord) return false;
    if (p.cells.length !== line.length) return false;
    return p.cells.every((cell) => selectedKeys.has(cellKey(cell.r, cell.c)));
  });

  if (matchIndex !== -1) {
    const match = currentGame.placements[matchIndex];
    match.found = true;
    match.cells.forEach(({ r: mr, c: mc }) => {
      els.gridBoard.querySelector(`[data-r="${mr}"][data-c="${mc}"]`)?.classList.add("is-found");
    });
    document.getElementById(`word-item-${matchIndex}`)?.classList.add("is-found");
    els.selectionStatus.textContent = `Found ${match.label}`;
    updateScoreboard();
    checkCompletion();
  } else {
    flashCells(line, "is-wrong-flash");
    els.selectionStatus.textContent = "Try again";
  }
}

function flashCells(cells, className) {
  const nodes = cells
    .map(({ r, c }) => els.gridBoard.querySelector(`[data-r="${r}"][data-c="${c}"]`))
    .filter(Boolean);
  nodes.forEach((n) => n.classList.add(className));
  window.setTimeout(() => {
    nodes.forEach((n) => n.classList.remove(className));
  }, 320);
}

function updateScoreboard() {
  const total = currentGame.placements.length;
  const found = currentGame.placements.filter((p) => p.found).length;
  els.foundCount.textContent = `${found} / ${total}`;
}

function checkCompletion() {
  const allFound = currentGame.placements.every((p) => p.found);
  if (!allFound) return;
  els.feedbackStatus.textContent = "Puzzle Complete";
  els.explanationText.textContent = currentGame.genre.note;
  els.feedbackPanel.hidden = false;
}

function startNewGame() {
  const genreId = els.genreSelect.value;
  const difficultyKey = els.difficultySelect.value;
  const genre = genresData.find((g) => g.id === genreId) || genresData[0];
  currentGame = generatePuzzle(genre, difficultyKey);
  renderBoard();
}

function populateGenreDropdown(scriptureKey) {
  const filtered =
    scriptureKey === "all"
      ? genresData
      : genresData.filter((g) => (g.scripture || "General") === scriptureKey);

  els.genreSelect.innerHTML = filtered
    .map((g) => `<option value="${g.id}">${g.name}</option>`)
    .join("");
}

async function init() {
  try {
    const res = await fetch("./data/wordsearch.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    genresData = data.genres || [];

    const scriptures = Array.from(
      new Set(genresData.map((g) => g.scripture || "General"))
    );

    els.scriptureSelect.innerHTML = [
      `<option value="all">All Scriptures</option>`,
      ...scriptures.map((s) => `<option value="${s}">${s}</option>`)
    ].join("");

    populateGenreDropdown("all");

    els.scriptureSelect.addEventListener("change", () => {
      populateGenreDropdown(els.scriptureSelect.value);
      startNewGame();
    });
    els.genreSelect.addEventListener("change", startNewGame);
    els.difficultySelect.addEventListener("change", startNewGame);
    els.newBoardBtn.addEventListener("click", startNewGame);
    els.playAgainBtn.addEventListener("click", startNewGame);

    startNewGame();
  } catch (err) {
    els.selectionStatus.textContent = "JSON load error";
    els.feedbackStatus.textContent = "Could Not Load Puzzle";
    els.feedbackStatus.className = "feedback-status miss";
    els.explanationText.textContent =
      `Failed to load ./data/wordsearch.json (${err.message}). Check Live Server, filename casing, and JSON syntax.`;
    els.feedbackPanel.hidden = false;
    console.error(err);
  }
}


init();
