// ========== STATE ==========
let player1 = { name: "Becky", gender: "female" };
let player2 = { name: "Jon", gender: "male" };
let currentHeat = "vanilla";
let currentQuestion = null;
let currentQuestionHeat = "vanilla";
let player1Choice = null;
let player2Choice = null;
let currentPlayer = null;
let roundCount = 0;
const MAX_ROUNDS = 5;

const ALL_POOL_KEYS = [
  "expressions",
  "goofy",
  "bodyParts",
  "outfits",
  "wardrobe",
  "food",
  "setting",
  "props",
  "activities",
  // Legacy fallbacks if any old pool names remain
  "people",
  "objects"
];

let usedQuestions = {
  vanilla: [],
  medium: [],
  spicy: [],
  mixed: []
};

// ========== GENDER BUTTONS ==========
document.querySelectorAll(".gender-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const playerNum = btn.dataset.player;
    const gender = btn.dataset.gender;

    btn.parentElement.querySelectorAll(".gender-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (playerNum === "1") player1.gender = gender;
    else player2.gender = gender;
  });
});

// ========== HEAT BUTTONS ==========
document.querySelectorAll(".heat-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".heat-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentHeat = btn.dataset.heat;
  });
});

// ========== START GAME ==========
document.getElementById("start-btn").addEventListener("click", () => {
  player1.name = document.getElementById("player1-name").value.trim() || "Player 1";
  player2.name = document.getElementById("player2-name").value.trim() || "Player 2";

  document.getElementById("p1-turn-btn").textContent = player1.name;
  document.getElementById("p2-turn-btn").textContent = player2.name;

  roundCount = 0;

  document.getElementById("start-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  loadNewQuestion();
});

// ========== HELPERS ==========
function mergePoolSources(...sources) {
  const merged = {};
  ALL_POOL_KEYS.forEach(key => {
    merged[key] = sources.flatMap(src => (src && Array.isArray(src[key]) ? src[key] : []));
  });
  return merged;
}

// - vanilla: only vanilla
// - medium: only medium
// - spicy: only spicy
// - mixed: all levels combined
function getPoolsForHeat(heat) {
  const v = imagePools.vanilla || {};
  const m = imagePools.medium || {};
  const s = imagePools.spicy || {};

  if (heat === "vanilla") return mergePoolSources(v);
  if (heat === "medium") return mergePoolSources(m);
  if (heat === "mixed") return mergePoolSources(v, m, s);

  return mergePoolSources(s);
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatText(template, { playerName, partnerName, choiceText = "" }) {
  if (!template) return "";
  return template
    .replace(/\{player\}/g, playerName)
    .replace(/\{partner\}/g, partnerName)
    .replace(/\{choice\}/g, choiceText);
}

function getQuestionBank(heat) {
  if (heat === "mixed") {
    return ["vanilla", "medium", "spicy"].flatMap(level =>
      (questions[level] || []).map((q, idx) => ({
        ...q,
        _sourceHeat: level,
        _key: `${level}-${idx}`
      }))
    );
  }

  return (questions[heat] || []).map((q, idx) => ({
    ...q,
    _sourceHeat: heat,
    _key: `${heat}-${idx}`
  }));
}

function resetGameToStart() {
  roundCount = 0;
  usedQuestions = { vanilla: [], medium: [], spicy: [], mixed: [] };
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("reveal-screen").classList.add("hidden");
  document.getElementById("start-screen").classList.remove("hidden");
}

// ========== LOAD QUESTION ==========
function loadNewQuestion() {
  const bank = getQuestionBank(currentHeat);
  if (bank.length === 0) {
    alert("No questions yet for this heat level!");
    return;
  }

  const usedForHeat = usedQuestions[currentHeat] || [];
  const available = bank.filter(item => !usedForHeat.includes(item._key));
  const list = available.length > 0 ? available : bank;
  const chosen = list[Math.floor(Math.random() * list.length)];

  currentQuestion = chosen;
  currentQuestionHeat = chosen._sourceHeat || currentHeat;

  if (!usedQuestions[currentHeat]) usedQuestions[currentHeat] = [];
  if (!usedQuestions[currentHeat].includes(chosen._key)) {
    usedQuestions[currentHeat].push(chosen._key);
  }

  player1Choice = null;
  player2Choice = null;
  currentPlayer = null;

  updateStatus();
  document.getElementById("reveal-btn").disabled = true;

  document.getElementById("question-text").textContent = formatText(currentQuestion.question, {
    playerName: player1.name,
    partnerName: player2.name
  });

  document.getElementById("current-heat").textContent =
    currentQuestionHeat.charAt(0).toUpperCase() + currentQuestionHeat.slice(1);

  document.getElementById("turn-section").classList.remove("hidden");
  document.getElementById("options-container").classList.add("hidden");
  document.getElementById("options-container").innerHTML = "";

  document.getElementById("p1-turn-btn").disabled = false;
  document.getElementById("p2-turn-btn").disabled = false;
}

// ========== TURN SELECTION ==========
document.getElementById("p1-turn-btn").addEventListener("click", () => {
  if (player1Choice) return;
  startPlayerTurn("p1");
});

document.getElementById("p2-turn-btn").addEventListener("click", () => {
  if (player2Choice) return;
  startPlayerTurn("p2");
});

function startPlayerTurn(playerKey) {
  currentPlayer = playerKey;
  const activePlayer = playerKey === "p1" ? player1 : player2;
  const partnerPlayer = playerKey === "p1" ? player2 : player1;

  // Update the displayed question so {player} and {partner} match whoever is choosing now
  document.getElementById("question-text").textContent = formatText(currentQuestion.question, {
    playerName: activePlayer.name,
    partnerName: partnerPlayer.name
  });

  document.getElementById("turn-section").classList.add("hidden");
  document.getElementById("options-container").classList.remove("hidden");

  const container = document.getElementById("options-container");
  container.innerHTML = "";

  const heatPools = getPoolsForHeat(currentHeat === "mixed" ? "mixed" : currentQuestionHeat);
  const opposite = activePlayer.gender === "male" ? "female" : "male";
  const seenSrc = new Set();
  const otherChoice = playerKey === "p1" ? player2Choice : player1Choice;

  function collectValidFromPool(poolName) {
    const rawList = Array.isArray(heatPools[poolName]) ? heatPools[poolName] : [];
    return rawList.filter(img => {
      if (!img || !img.src || seenSrc.has(img.src)) return false;
      const genderOk = img.gender === opposite || img.gender === "neutral";
      if (!genderOk) return false;
      seenSrc.add(img.src);
      return true;
    });
  }

  const targetCount = currentQuestion.count || 3;

  // 1. Collect unique valid images from the question's pools (including partner's choice if compatible)
  let candidateImages = [];
  (currentQuestion.pools || []).forEach(poolName => {
    candidateImages = candidateImages.concat(collectValidFromPool(poolName));
  });

  // 2. Top up from other populated pools if needed
  if (candidateImages.length < targetCount) {
    ALL_POOL_KEYS.forEach(poolName => {
      if (candidateImages.length < targetCount) {
        candidateImages = candidateImages.concat(collectValidFromPool(poolName));
      }
    });
  }

  if (candidateImages.length === 0) {
    container.innerHTML = `<p>No matching images available for this round.</p>`;
    return;
  }

  // 3. Deal cards, keeping partner's choice in the hand when it matches active player's gender filter
  let selected = [];
  const otherMatchesGender =
    otherChoice &&
    (otherChoice.gender === opposite || otherChoice.gender === "neutral");

  if (otherMatchesGender && targetCount > 0) {
    const matchingOther = candidateImages.find(img => img.src === otherChoice.src);
    if (matchingOther) {
      selected.push(matchingOther);
    }
  }

  const remaining = shuffleArray(
    candidateImages.filter(img => !selected.some(s => s.src === img.src))
  );
  selected = shuffleArray(selected.concat(remaining.slice(0, Math.max(0, targetCount - selected.length))));

  selected.forEach(img => {
    const formattedLabel = formatText(img.label, {
      playerName: activePlayer.name,
      partnerName: partnerPlayer.name
    });

    const card = document.createElement("div");
    card.className = "option-card";
    card.innerHTML = `
      <img src="${img.src}" alt="${formattedLabel}">
      <div class="option-label">${formattedLabel}</div>
    `;
    card.addEventListener("click", () => selectOption({ ...img, formattedLabel }));
    container.appendChild(card);
  });
}

function selectOption(option) {
  if (currentPlayer === "p1") {
    player1Choice = option;
  } else {
    player2Choice = option;
  }

  updateStatus();

  if (player1Choice && player2Choice) {
    document.getElementById("options-container").classList.add("hidden");
    document.getElementById("reveal-btn").disabled = false;
    return;
  }

  document.getElementById("options-container").classList.add("hidden");
  document.getElementById("turn-section").classList.remove("hidden");

  document.getElementById("p1-turn-btn").disabled = !!player1Choice;
  document.getElementById("p2-turn-btn").disabled = !!player2Choice;
}

function updateStatus() {
  document.getElementById("p1-status").textContent =
    `${player1.name}: ${player1Choice ? "Chosen ✓" : "Waiting..."}`;
  document.getElementById("p2-status").textContent =
    `${player2.name}: ${player2Choice ? "Chosen ✓" : "Waiting..."}`;
}

// ========== REVEAL ==========
function buildRevealLine(player, partner, choice) {
  const template = currentQuestion.reveal || "";
  const choiceText = choice.formattedLabel || choice.label || "";

  if (template.includes("{player}") || template.includes("{partner}") || template.includes("{choice}")) {
    return formatText(template, {
      playerName: player.name,
      partnerName: partner.name,
      choiceText
    });
  }

  return `<strong>${player.name}</strong> ${template} ${choiceText}`.trim();
}

document.getElementById("reveal-btn").addEventListener("click", () => {
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("reveal-screen").classList.remove("hidden");

  const p1Line = buildRevealLine(player1, player2, player1Choice);
  const p2Line = buildRevealLine(player2, player1, player2Choice);

  const content = document.getElementById("reveal-content");
  content.innerHTML = `
    <div class="reveal-block">
      <p>${p1Line}</p>
      <img src="${player1Choice.src}" alt="${player1Choice.formattedLabel || player1Choice.label}">
    </div>
    <div class="reveal-block">
      <p>${p2Line}</p>
      <img src="${player2Choice.src}" alt="${player2Choice.formattedLabel || player2Choice.label}">
    </div>
  `;
});

// ========== NEXT ROUND ==========
document.getElementById("next-btn").addEventListener("click", () => {
  roundCount++;

  if (roundCount >= MAX_ROUNDS) {
    resetGameToStart();
    return;
  }

  document.getElementById("reveal-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");
  loadNewQuestion();
});

// ========== CHANGE HEAT ==========
document.getElementById("change-heat-btn").addEventListener("click", () => {
  const levels = ["vanilla", "medium", "spicy", "mixed"];
  currentHeat = levels[(levels.indexOf(currentHeat) + 1) % levels.length];
  loadNewQuestion();
});

// ========== HOME LINK ==========
const homeLink = document.getElementById("home-link");
if (homeLink) {
  homeLink.addEventListener("click", resetGameToStart);
}
