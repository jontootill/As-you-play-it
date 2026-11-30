(() => {
  const app = document.getElementById("story-order-app");
  if (!app) return;

  const dataUrl = app.dataset.dataUrl || "./data/story-order.json";

  const setupEl = document.getElementById("so-setup");
  const boardWrapEl = document.getElementById("so-board-wrap");
  const scriptureOptionsEl = document.getElementById("so-scripture-options");
  const lengthOptionsEl = document.getElementById("so-length-options");
  const storyListEl = document.getElementById("so-story-list");

  const startBtn = document.getElementById("so-start-btn");
  const randomBtn = document.getElementById("so-random-btn");
  const hintBtn = document.getElementById("so-hint-btn");
  const resetBtn = document.getElementById("so-reset-btn");
  const setupBtn = document.getElementById("so-setup-btn");
  const checkBtn = document.getElementById("so-check-btn");
  const nextBtn = document.getElementById("so-next-btn");
  const replayBtn = document.getElementById("so-replay-btn");

  const storyHeadingEl = document.getElementById("so-story-heading");
  const storySubEl = document.getElementById("so-story-sub");
  const inPlaceEl = document.getElementById("so-in-place");
  const checksEl = document.getElementById("so-checks");
  const timelineEl = document.getElementById("so-timeline");
  const poolWrapEl = document.getElementById("so-pool-wrap");
  const poolEl = document.getElementById("so-pool");
  const winBannerEl = document.getElementById("so-win-banner");
  const winRefEl = document.getElementById("so-win-ref");
  const winTakeawayEl = document.getElementById("so-win-takeaway");

  let stories = [];
  let activeScripture = "all";
  let activeLength = "all";
  let selectedStory = null;

  // Game state
  let slots = []; // Array of step objects or null
  let lockedSlots = new Set(); // Indices locked by "Show First & Last"
  let pool = []; // Array of unplaced step objects
  let targetSlotIndex = null; // Optional specific empty slot selected by user
  let checkedFeedback = null; // Array of booleans when "Check Order" is pressed
  let checks = 0;
  let solved = false;

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function normalizeStories(raw) {
    const items = Array.isArray(raw)
      ? raw
      : Array.isArray(raw && raw.stories)
      ? raw.stories
      : [];

    return items
      .filter(s => s && Array.isArray(s.steps) && s.steps.length >= 3)
      .map((s, idx) => ({
        id: s.id || `story-${idx + 1}`,
        title: s.title || `Story ${idx + 1}`,
        scripture: s.scripture || "Scripture",
        reference: s.reference || "",
        takeaway: s.takeaway || "",
        steps: s.steps.map((step, stepIdx) => ({
          trueIndex: stepIdx,
          title: step.title || `Event ${stepIdx + 1}`,
          summary: step.summary || step.text || ""
        }))
      }));
  }

  function getFilteredStories() {
    return stories.filter(story => {
      const matchesScripture =
        activeScripture === "all" || story.scripture === activeScripture;

      const len = story.steps.length;
      const matchesLength =
        activeLength === "all" ||
        (activeLength === "4" && len === 4) ||
        (activeLength === "5" && len === 5) ||
        (activeLength === "6" && len >= 6);

      return matchesScripture && matchesLength;
    });
  }

  function renderScriptureOptions() {
    const uniqueScriptures = [...new Set(stories.map(s => s.scripture))];
    const options = [{ id: "all", label: "All Scriptures" }].concat(
      uniqueScriptures.map(sc => ({ id: sc, label: sc }))
    );

    scriptureOptionsEl.innerHTML = "";
    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `so-choice-btn ${opt.id === activeScripture ? "is-selected" : ""}`;
      btn.dataset.scripture = opt.id;
      btn.textContent = opt.label;

      btn.addEventListener("click", () => {
        activeScripture = opt.id;
        scriptureOptionsEl.querySelectorAll(".so-choice-btn").forEach(b => {
          b.classList.toggle("is-selected", b.dataset.scripture === activeScripture);
        });
        renderStoryList();
      });

      scriptureOptionsEl.appendChild(btn);
    });
  }

  lengthOptionsEl.querySelectorAll(".so-choice-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeLength = btn.dataset.length;
      lengthOptionsEl.querySelectorAll(".so-choice-btn").forEach(b => {
        b.classList.toggle("is-selected", b.dataset.length === activeLength);
      });
      renderStoryList();
    });
  });

  function renderStoryList() {
    const visible = getFilteredStories();
    storyListEl.innerHTML = "";

    if (visible.length === 0) {
      storyListEl.innerHTML = "<p>No stories match this scripture and length filter yet.</p>";
      selectedStory = null;
      return;
    }

    if (!selectedStory || !visible.some(s => s.id === selectedStory.id)) {
      selectedStory = visible[0];
    }

    visible.forEach(story => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `so-story-card ${selectedStory && story.id === selectedStory.id ? "is-selected" : ""}`;
      card.innerHTML = `
        <span class="so-story-meta">${story.scripture} &bull; ${story.steps.length} Steps</span>
        <span class="so-story-title">${story.title}</span>
      `;

      card.addEventListener("click", () => {
        selectedStory = story;
        storyListEl.querySelectorAll(".so-story-card").forEach(c => {
          c.classList.toggle("is-selected", c === card);
        });
      });

      storyListEl.appendChild(card);
    });
  }

  function countInPlace() {
    return slots.reduce((count, step, idx) => {
      return count + (step && step.trueIndex === idx ? 1 : 0);
    }, 0);
  }

  function getNextOpenSlot() {
    if (
      targetSlotIndex !== null &&
      slots[targetSlotIndex] === null &&
      !lockedSlots.has(targetSlotIndex)
    ) {
      return targetSlotIndex;
    }
    return slots.findIndex((step, idx) => step === null && !lockedSlots.has(idx));
  }

  function renderBoard() {
    const total = slots.length;
    inPlaceEl.textContent = `${countInPlace()} / ${total}`;
    checksEl.textContent = String(checks);

    timelineEl.innerHTML = "";
    slots.forEach((step, idx) => {
      const slotBtn = document.createElement("button");
      slotBtn.type = "button";
      slotBtn.className = "so-slot";

      const isLocked = lockedSlots.has(idx);
      if (step) slotBtn.classList.add("is-filled");
      if (isLocked) slotBtn.classList.add("is-locked");
      if (!step && idx === targetSlotIndex) slotBtn.classList.add("is-target");

      if (checkedFeedback && step) {
        slotBtn.classList.add(checkedFeedback[idx] ? "is-checked-right" : "is-checked-wrong");
      }

      const numSpan = document.createElement("span");
      numSpan.className = "so-slot-num";
      numSpan.textContent = String(idx + 1);

      const bodySpan = document.createElement("span");
      bodySpan.className = "so-slot-body";

      if (step) {
        bodySpan.innerHTML = `
          <span class="so-event-title">${step.title}${isLocked ? " (Anchor)" : ""}</span>
          <span class="so-event-text">${step.summary}</span>
        `;
      } else {
        bodySpan.innerHTML = `<span class="so-slot-placeholder">Click an event below to place into Step ${idx + 1}</span>`;
      }

      slotBtn.addEventListener("click", () => handleSlotClick(idx));
      slotBtn.appendChild(numSpan);
      slotBtn.appendChild(bodySpan);
      timelineEl.appendChild(slotBtn);
    });

    poolEl.innerHTML = "";
    pool.forEach((step, poolIdx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "so-event-card";
      card.innerHTML = `
        <span class="so-event-title">${step.title}</span>
        <span class="so-event-text">${step.summary}</span>
      `;
      card.addEventListener("click", () => handlePoolCardClick(poolIdx));
      poolEl.appendChild(card);
    });

    poolWrapEl.classList.toggle("is-hidden", pool.length === 0 || solved);
    checkBtn.disabled = slots.some(s => s === null) || solved;
  }

  function handlePoolCardClick(poolIdx) {
    if (solved) return;
    const openIdx = getNextOpenSlot();
    if (openIdx === -1) return;

    const [chosen] = pool.splice(poolIdx, 1);
    slots[openIdx] = chosen;
    targetSlotIndex = null;
    checkedFeedback = null;

    if (countInPlace() === slots.length) {
      completeStory();
    } else {
      renderBoard();
    }
  }

  function handleSlotClick(slotIdx) {
    if (solved || lockedSlots.has(slotIdx)) return;

    checkedFeedback = null;

    if (slots[slotIdx] !== null) {
      // Return card back to available pool
      pool.push(slots[slotIdx]);
      slots[slotIdx] = null;
      targetSlotIndex = slotIdx;
    } else {
      // Aim next card at this specific empty slot
      targetSlotIndex = targetSlotIndex === slotIdx ? null : slotIdx;
    }

    renderBoard();
  }

  function applyFirstAndLastHint() {
    if (solved || !selectedStory) return;
    const lastIdx = slots.length - 1;
    const anchorIndices = [0, lastIdx];

    anchorIndices.forEach(anchorIdx => {
      const trueStep = selectedStory.steps[anchorIdx];

      // Remove from pool if still there
      const inPoolIdx = pool.findIndex(s => s.trueIndex === anchorIdx);
      if (inPoolIdx !== -1) {
        pool.splice(inPoolIdx, 1);
      }

      // If sitting in a different slot, vacate that slot
      const currentSlotIdx = slots.findIndex(s => s && s.trueIndex === anchorIdx);
      if (currentSlotIdx !== -1 && currentSlotIdx !== anchorIdx) {
        slots[currentSlotIdx] = null;
      }

      // If another card is occupying the anchor slot, send it back to the pool
      if (slots[anchorIdx] && slots[anchorIdx].trueIndex !== anchorIdx) {
        pool.push(slots[anchorIdx]);
      }

      slots[anchorIdx] = trueStep;
      lockedSlots.add(anchorIdx);
    });

    targetSlotIndex = null;
    checkedFeedback = null;
    hintBtn.disabled = true;

    if (countInPlace() === slots.length) {
      completeStory();
    } else {
      renderBoard();
    }
  }

  function checkOrder() {
    if (solved || slots.some(s => s === null)) return;
    checks += 1;
    checkedFeedback = slots.map((step, idx) => step.trueIndex === idx);

    if (checkedFeedback.every(Boolean)) {
      completeStory();
    } else {
      renderBoard();
    }
  }

  function completeStory() {
    solved = true;
    checkedFeedback = slots.map(() => true);
    hintBtn.disabled = true;
    renderBoard();

    winRefEl.textContent = selectedStory.reference
      ? `${selectedStory.scripture} • ${selectedStory.reference}`
      : selectedStory.scripture;
    winTakeawayEl.textContent =
      selectedStory.takeaway || `Completed in ${checks} check${checks === 1 ? "" : "s"}.`;
    winBannerEl.classList.remove("is-hidden");
  }

  function startStory(story) {
    if (!story) return;
    selectedStory = story;

    slots = Array(story.steps.length).fill(null);
    lockedSlots = new Set();
    pool = shuffle(story.steps);
    targetSlotIndex = null;
    checkedFeedback = null;
    checks = 0;
    solved = false;

    storyHeadingEl.textContent = story.title;
    storySubEl.textContent = ` (${story.scripture})`;
    hintBtn.disabled = false;
    winBannerEl.classList.add("is-hidden");

    renderBoard();

    setupEl.classList.add("is-hidden");
    boardWrapEl.classList.remove("is-hidden");
  }

  function startRandomFilteredStory() {
    const visible = getFilteredStories();
    if (visible.length === 0) return;
    const poolChoices =
      visible.length > 1 && selectedStory
        ? visible.filter(s => s.id !== selectedStory.id)
        : visible;
    const pick = poolChoices[Math.floor(Math.random() * poolChoices.length)];
    startStory(pick);
  }

  startBtn.addEventListener("click", () => startStory(selectedStory));
  randomBtn.addEventListener("click", startRandomFilteredStory);
  nextBtn.addEventListener("click", startRandomFilteredStory);
  replayBtn.addEventListener("click", () => startStory(selectedStory));
  resetBtn.addEventListener("click", () => startStory(selectedStory));
  hintBtn.addEventListener("click", applyFirstAndLastHint);
  checkBtn.addEventListener("click", checkOrder);
  setupBtn.addEventListener("click", () => {
    boardWrapEl.classList.add("is-hidden");
    setupEl.classList.remove("is-hidden");
    renderStoryList();
  });

  async function init() {
    try {
      const res = await fetch(dataUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = await res.json();
      stories = normalizeStories(raw);
      renderScriptureOptions();
      renderStoryList();
    } catch (err) {
      storyListEl.innerHTML = `<p>Could not load stories (${err.message}).</p>`;
    }
  }

  init();
})();