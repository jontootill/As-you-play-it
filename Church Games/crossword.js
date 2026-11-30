
(() => {
  "use strict";

  const SIZE = 25;
  const TARGET_WORDS = 11;

  const $ = (id) => document.getElementById(id);

  const state = {
    entries: [],
    placed: [],
    grid: new Map(),
    cells: new Map(),
    numbered: [],
    activeWord: null,
    activeDirection: "across"
  };

  const key = (r, c) => `${r},${c}`;

  const random = (array) =>
    array[Math.floor(Math.random() * array.length)];

  const shuffle = (array) =>
    [...array].sort(() => Math.random() - 0.5);


  // LOAD WORD BANK
  async function loadBank() {
  try {
    const response = await fetch("./data/crossword.json");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const text = await response.text();

    console.log("JSON response:", text);

    const data = JSON.parse(text);

    console.log("Words loaded:", data.words.length);

    return data.words;

  } catch (error) {
    console.error("Crossword loading error:", error);
    throw error;
  }
}


  // SELECT CLUE FOR DIFFICULTY
  function clueFor(entry, difficulty) {
    return (
      entry.clues[difficulty] ||
      entry.clues.medium ||
      entry.clues.easy ||
      entry.clues.hard
    );
  }


  // CHECK WHETHER A WORD CAN BE PLACED
  function canPlace(word, row, col, direction, grid) {

    const dr = direction === "down" ? 1 : 0;
    const dc = direction === "across" ? 1 : 0;

    const before = key(row - dr, col - dc);

    const after = key(
      row + dr * word.length,
      col + dc * word.length
    );

    if (grid.has(before) || grid.has(after)) {
      return false;
    }

    let intersections = 0;

    for (let i = 0; i < word.length; i++) {

      const r = row + dr * i;
      const c = col + dc * i;

      if (
        r < 0 ||
        c < 0 ||
        r >= SIZE ||
        c >= SIZE
      ) {
        return false;
      }

      const existing = grid.get(key(r, c));

      if (existing) {

        if (existing.letter !== word[i]) {
          return false;
        }

        intersections++;

      } else {

        const sideCells =
          direction === "across"
            ? [[r - 1, c], [r + 1, c]]
            : [[r, c - 1], [r, c + 1]];

        if (
          sideCells.some(([sr, sc]) =>
            grid.has(key(sr, sc))
          )
        ) {
          return false;
        }
      }
    }

    return intersections > 0;
  }


  // ADD WORD TO GRID
  function commitWord(entry, row, col, direction, grid, placed) {

    const dr = direction === "down" ? 1 : 0;
    const dc = direction === "across" ? 1 : 0;

    for (let i = 0; i < entry.answer.length; i++) {

      const r = row + dr * i;
      const c = col + dc * i;

      const k = key(r, c);

      if (!grid.has(k)) {

        grid.set(k, {
          letter: entry.answer[i],
          words: []
        });

      }

      grid.get(k).words.push(entry.id);
    }

    placed.push({
      entry,
      row,
      col,
      direction
    });
  }


  // FIND A POSSIBLE INTERSECTION
  function findPlacement(entry, placed, grid) {

    const candidates = [];

    for (const existing of placed) {

      const other = existing.entry.answer;

      const direction =
        existing.direction === "across"
          ? "down"
          : "across";

      const dr = existing.direction === "down" ? 1 : 0;
      const dc = existing.direction === "across" ? 1 : 0;

      for (let i = 0; i < other.length; i++) {

        const r = existing.row + dr * i;
        const c = existing.col + dc * i;

        for (let j = 0; j < entry.answer.length; j++) {

          if (other[i] !== entry.answer[j]) {
            continue;
          }

          const nr =
            direction === "down"
              ? r - j
              : r;

          const nc =
            direction === "across"
              ? c - j
              : c;

          if (
            canPlace(
              entry.answer,
              nr,
              nc,
              direction,
              grid
            )
          ) {

            candidates.push({
              row: nr,
              col: nc,
              direction
            });

          }
        }
      }
    }

    return candidates.length
      ? random(candidates)
      : null;
  }


  // GENERATE CONNECTED CROSSWORD
  function generateBoard(entries) {

    const valid = shuffle(
      entries.filter((e) =>
        /^[A-Z]+$/.test(e.answer) &&
        e.answer.length >= 3 &&
        e.answer.length <= 13
      )
    );

    for (let attempt = 0; attempt < 45; attempt++) {

      const grid = new Map();
      const placed = [];

      const first =
        valid[attempt % Math.max(1, valid.length)];

      if (!first) {
        break;
      }

      commitWord(
        first,
        Math.floor(SIZE / 2),
        Math.floor((SIZE - first.answer.length) / 2),
        "across",
        grid,
        placed
      );

      for (const entry of shuffle(
        valid.filter((e) => e.id !== first.id)
      )) {

        if (placed.length >= TARGET_WORDS) {
          break;
        }

        if (
          placed.some((p) =>
            p.entry.id === entry.id
          )
        ) {
          continue;
        }

        const spot = findPlacement(
          entry,
          placed,
          grid
        );

        if (spot) {

          commitWord(
            entry,
            spot.row,
            spot.col,
            spot.direction,
            grid,
            placed
          );

        }
      }

      if (
        placed.length >= Math.min(6, valid.length)
      ) {

        return {
          grid,
          placed
        };

      }
    }

    throw new Error(
      "The word bank needs more words that can intersect. Add more entries to crossword.json."
    );
  }


  // NUMBER THE WORDS
  function numberWords(placed) {

    const starts = new Map();

    for (const word of placed) {

      const k = key(word.row, word.col);

      if (!starts.has(k)) {

        starts.set(k, {
          across: null,
          down: null
        });

      }

      starts.get(k)[word.direction] = word;
    }

    const sorted = [...starts.entries()].sort((a, b) => {

      const [ar, ac] = a[0].split(",").map(Number);
      const [br, bc] = b[0].split(",").map(Number);

      return ar - br || ac - bc;

    });

    let number = 1;

    const numbered = [];

    for (const [k, directions] of sorted) {

      for (const direction of ["across", "down"]) {

        if (directions[direction]) {
          directions[direction].number = number;
        }

      }

      numbered.push({
        key: k,
        number,
        directions
      });

      number++;
    }

    return numbered;
  }


  // RENDER CROSSWORD
  function render(difficulty) {

    const gridEl = $("crossword");

    gridEl.innerHTML = "";

    state.cells.clear();

    state.numbered = numberWords(state.placed);

    const minR = Math.min(
      ...[...state.grid.keys()].map(
        k => +k.split(",")[0]
      )
    );

    const maxR = Math.max(
      ...[...state.grid.keys()].map(
        k => +k.split(",")[0]
      )
    );

    const minC = Math.min(
      ...[...state.grid.keys()].map(
        k => +k.split(",")[1]
      )
    );

    const maxC = Math.max(
      ...[...state.grid.keys()].map(
        k => +k.split(",")[1]
      )
    );

    const width = maxC - minC + 1;

    gridEl.style.gridTemplateColumns =
      `repeat(${width}, 1fr)`;

    const numberAt = new Map(
      state.numbered.map(item => [
        item.key,
        item.number
      ])
    );

    for (let r = minR; r <= maxR; r++) {

      for (let c = minC; c <= maxC; c++) {

        const originalKey = key(r, c);

        const cellData = state.grid.get(originalKey);

        const cell = document.createElement("div");

        cell.className =
          `cell${cellData ? "" : " block"}`;

        if (cellData) {

          const number = numberAt.get(originalKey);

          if (number) {

            const label = document.createElement("span");

            label.className = "number";
            label.textContent = number;

            cell.appendChild(label);
          }

          const input = document.createElement("input");

          input.type = "text";
          input.maxLength = 1;
          input.autocomplete = "off";
          input.spellcheck = false;

          input.dataset.key = originalKey;

          input.setAttribute(
            "aria-label",
            `Row ${r + 1}, column ${c + 1}`
          );

          input.addEventListener("focus", () => {
            activateCell(r, c);
          });

          input.addEventListener("input", () => {

            input.value = input.value
              .replace(/[^a-z]/gi, "")
              .slice(-1)
              .toUpperCase();

            input.classList.remove(
              "correct",
              "incorrect"
            );

            if (input.value) {
              moveInActiveDirection(input);
            }

          });

          input.addEventListener("keydown", (event) => {
            handleCellKey(event, input);
          });


          // FIRST LETTERS FOR EASY MODE
          if (
            $("firstLetters").checked &&
            difficulty === "easy" &&
            isWordStart(r, c)
          ) {

            const startsHere = state.placed.find(
              w => w.row === r && w.col === c
            );

            if (startsHere) {

              input.value =
                startsHere.entry.answer[0];

              input.disabled = true;

              input.classList.add("given");

              input.setAttribute(
                "aria-label",
                `Given first letter ${input.value}`
              );

            }
          }

          cell.appendChild(input);

          state.cells.set(originalKey, input);
        }

        gridEl.appendChild(cell);
      }
    }

    renderClues(difficulty);

    $("status").textContent =
      `${state.placed.length} connected words. Select a clue or square to begin.`;
  }


  // IDENTIFY STARTING SQUARES
  function isWordStart(r, c) {

    return state.placed.some(
      w => w.row === r && w.col === c
    );

  }


  // RENDER ACROSS AND DOWN CLUES
  function renderClues(difficulty) {

    for (const direction of ["across", "down"]) {

      const list = $(
        direction === "across"
          ? "acrossClues"
          : "downClues"
      );

      list.innerHTML = "";

      state.placed
        .filter(w => w.direction === direction)
        .sort((a, b) => a.number - b.number)
        .forEach(word => {

          const li = document.createElement("li");

          const button = document.createElement("button");

          button.type = "button";
          button.className = "clue-button";
          button.dataset.wordId = word.entry.id;

          const no = document.createElement("span");

          no.className = "clue-no";
          no.textContent = word.number + ".";

          const clue = document.createElement("span");

          clue.textContent = clueFor(
            word.entry,
            difficulty
          );

          const length = document.createElement("span");

          length.className = "length";
          length.textContent = word.entry.answer.length;

          button.append(no, clue, length);

          button.addEventListener("click", () => {
            activateWord(word);
          });

          li.appendChild(button);

          list.appendChild(li);

        });
    }
  }


  // SELECT ACTIVE WORD
  function setActiveWord(word) {

    state.activeWord = word;

    state.activeDirection = word.direction;

    document.querySelectorAll(".clue-button").forEach(el => {

      el.classList.toggle(
        "active",
        el.dataset.wordId === word.entry.id
      );

    });
  }


  // ACTIVATE WORD FROM CLUE
  function activateWord(word) {

    setActiveWord(word);

    const first = state.cells.get(
      key(word.row, word.col)
    );

    if (first) {
      first.focus();
    }
  }


  // ACTIVATE WORD FROM GRID SQUARE
  function activateCell(r, c) {

    const options = state.placed.filter(w => {

      const dr = w.direction === "down" ? 1 : 0;
      const dc = w.direction === "across" ? 1 : 0;

      return Array.from(w.entry.answer).some((_, i) =>

        w.row + dr * i === r &&
        w.col + dc * i === c

      );
    });

    if (!options.length) {
      return;
    }

    const chosen =
      options.find(
        w => w.direction === state.activeDirection
      ) || options[0];

    setActiveWord(chosen);
  }


  // MOVE TO NEXT SQUARE
  function moveInActiveDirection(input) {

    if (!state.activeWord) {
      return;
    }

    const word = state.activeWord;

    const dr = word.direction === "down" ? 1 : 0;
    const dc = word.direction === "across" ? 1 : 0;

    const [r, c] = input.dataset.key
      .split(",")
      .map(Number);

    const index = Array.from(word.entry.answer)
      .findIndex((_, i) =>
        word.row + dr * i === r &&
        word.col + dc * i === c
      );

    const next = state.cells.get(
      key(r + dr, c + dc)
    );

    if (
      next &&
      index < word.entry.answer.length - 1
    ) {
      next.focus();
    }
  }


  // KEYBOARD NAVIGATION
  function handleCellKey(event, input) {

    const [r, c] = input.dataset.key
      .split(",")
      .map(Number);

    const moves = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1]
    };

    if (moves[event.key]) {

      event.preventDefault();

      const [dr, dc] = moves[event.key];

      const next = state.cells.get(
        key(r + dr, c + dc)
      );

      if (next) {
        next.focus();
      }

    } else if (
      event.key === "Backspace" &&
      !input.value
    ) {

      const word = state.activeWord;

      if (word) {

        const dr = word.direction === "down" ? 1 : 0;
        const dc = word.direction === "across" ? 1 : 0;

        const prev = state.cells.get(
          key(r - dr, c - dc)
        );

        if (prev) {
          prev.focus();
        }
      }
    }
  }


  // CHECK ANSWERS
  function checkAnswers() {

    let correct = 0;
    let total = 0;
    let required = 0;

    for (const [k, input] of state.cells) {

      if (input.disabled) {
        continue;
      }

      required++;

      const expected = state.grid.get(k).letter;

      input.classList.remove(
        "correct",
        "incorrect"
      );

      if (!input.value) {
        continue;
      }

      total++;

      if (input.value === expected) {

        correct++;

        input.classList.add("correct");

      } else {

        input.classList.add("incorrect");

      }
    }

    if (
      correct === required &&
      total === required
    ) {

      $("status").textContent =
        "Completed. Every crossing is correct.";

    } else {

      $("status").textContent =
        `${correct} correct out of ${required} answer squares. ${total} filled.`;

    }
  }


  // CLEAR ANSWERS
  function clearAnswers() {

    for (const input of state.cells.values()) {

      if (!input.disabled) {
        input.value = "";
      }

      input.classList.remove(
        "correct",
        "incorrect"
      );
    }

    $("status").textContent =
      "Your answers have been cleared.";
  }


  // GENERATE NEW BOARD
  async function newBoard() {

    try {

      $("status").textContent =
        "Preparing a new board…";

      if (!state.entries.length) {
        state.entries = await loadBank();
      }

      const result = generateBoard(state.entries);

      state.grid = result.grid;
      state.placed = result.placed;
      state.activeWord = null;

      render($("difficulty").value);

    } catch (error) {

      console.error(error);

      $("status").textContent = error.message;

    }
  }


  // EVENT LISTENERS

  $("newBoard").addEventListener(
    "click",
    newBoard
  );

  $("difficulty").addEventListener(
    "change",
    () => {

      $("firstLettersControl").hidden =
        $("difficulty").value !== "easy";

      if ($("difficulty").value !== "easy") {
        $("firstLetters").checked = false;
      }

      render($("difficulty").value);

    }
  );

  $("firstLetters").addEventListener(
    "change",
    () => {

      if ($("difficulty").value === "easy") {
        render("easy");
      }

    }
  );

  $("checkAnswers").addEventListener(
    "click",
    checkAnswers
  );

  $("clearAnswers").addEventListener(
    "click",
    clearAnswers
  );


  // START GAME
  newBoard();

})();
