const BOUNDARY_STORAGE_KEY = "wcad_excluded_boundaries_v1";
const DATA_URL = "./intimacy-game.json";
const MAX_DRAFT_OPTIONS = 5;

const NONE_MODIFIER = {
  id: "mod_none",
  category: "modifier",
  group: "None",
  tiers: [1, 2, 3],
  locations: ["anywhere"],
  label: "None — no extra twist",
  boundary_tag: null
};

const PRESET_FALLBACK = {
  quick: { label: "Quick (10–15m)", tiers: [1, 3] },
  standard: { label: "Standard (25–30m)", tiers: [1, 2, 3] },
  long: { label: "Unhurried (45m+)", tiers: [1, 2, 2, 3] }
};

const DRAFT_ORDER = [
  { category: "action", player: "Player A", title: "Player A: Rank Top 3 Actions" },
  { category: "milestone", player: "Player B", title: "Player B: Rank Top 3 Milestones" }
];

let gameData = { meta: { session_presets: PRESET_FALLBACK, modifier_groups: [] }, boundaries: [], items: [] };
let dataLoaded = false;
let excludedTags = new Set(JSON.parse(localStorage.getItem(BOUNDARY_STORAGE_KEY) || "[]"));

const state = {
  presetKey: "standard",
  settingItem: null,
  sessionModifier: NONE_MODIFIER,
  modifierGroup: "All",
  modifierHandKey: "",
  modifierHand: [],
  beatIndex: 0,
  turnIndex: 0,
  draftSlots: [],
  activePools: {},
  currentDraft: { action: [], milestone: [] },
  vetoesUsed: { action: false, milestone: false },
  builtBeats: [],
  playIndex: 0
};

const $ = (id) => document.getElementById(id);

function shortLabel(item) {
  if (item.short_label) return item.short_label;
  return item.label.split("—")[0].trim();
}

function setBanner(message) {
  const el = $("statusBanner");
  if (!message) {
    el.textContent = "";
    el.classList.add("hidden");
    return;
  }
  el.textContent = message;
  el.classList.remove("hidden");
}

function showView(name) {
  ["setup", "boundaries", "draft", "veto", "play"].forEach((v) => {
    $("view-" + v).classList.toggle("hidden", v !== name);
  });
  const stepMap = { setup: "setup", boundaries: "setup", draft: "draft", veto: "veto", play: "play" };
  document.querySelectorAll(".step-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.step === stepMap[name]);
  });
}

function itemTiers(item) {
  return Array.isArray(item.tiers) && item.tiers.length ? item.tiers : [item.tier ?? 1];
}

function isAllowed(item) {
  return !item.boundary_tag || !excludedTags.has(item.boundary_tag);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildTurnPool(category, tier, locationId) {
  const base = gameData.items.filter((i) => i.category === category && isAllowed(i));
  const locMatch = base.filter((i) => i.locations.includes("anywhere") || i.locations.includes(locationId));
  const source = locMatch.length >= 3 ? locMatch : base;

  const exact = source.filter((i) => itemTiers(i).includes(tier));
  const candidates = exact.length >= 3
    ? exact
    : [...source].sort((a, b) => {
        const da = Math.min(...itemTiers(a).map((t) => Math.abs(t - tier)));
        const db = Math.min(...itemTiers(b).map((t) => Math.abs(t - tier)));
        return da - db;
      });

  return shuffle(candidates).slice(0, MAX_DRAFT_OPTIONS);
}

function getModifierGroups(allowedMods) {
  const fromMeta = Array.isArray(gameData.meta?.modifier_groups) ? gameData.meta.modifier_groups : [];
  const activeGroups = new Set(allowedMods.map((m) => m.group).filter(Boolean));
  const ordered = fromMeta.length
    ? fromMeta.filter((g) => activeGroups.has(g))
    : [...activeGroups];
  return ["All", ...ordered];
}

function renderModifierPicker(allowedMods) {
  const groups = getModifierGroups(allowedMods);
  if (!groups.includes(state.modifierGroup)) state.modifierGroup = "All";

  const poolForGroup = state.modifierGroup === "All"
    ? allowedMods
    : allowedMods.filter((m) => m.group === state.modifierGroup);

  const handKey = `${state.modifierGroup}:${allowedMods.map((m) => m.id).join(",")}`;
  if (state.modifierHandKey !== handKey || state.modifierHand.length === 0) {
    state.modifierHandKey = handKey;
    state.modifierHand = shuffle(poolForGroup).slice(0, MAX_DRAFT_OPTIONS);
  }

  const allAllowed = [NONE_MODIFIER, ...allowedMods];
  if (!allAllowed.some((m) => m.id === state.sessionModifier.id)) {
    state.sessionModifier = NONE_MODIFIER;
  }

  const choices = [NONE_MODIFIER, ...state.modifierHand.filter((m) => m.id !== "mod_none")];
  if (state.sessionModifier.id !== "mod_none" && !choices.some((c) => c.id === state.sessionModifier.id)) {
    choices.splice(1, 0, state.sessionModifier);
  }

  $("modifierControls").innerHTML = `
    <div class="filter-row">
      ${groups.map((g) => `
        <button type="button" class="filter-chip ${state.modifierGroup === g ? "active" : ""}" data-mgroup="${g}">${g}</button>
      `).join("")}
      <button type="button" class="inline-note-btn" id="shuffleModsBtn">Shuffle</button>
    </div>
  `;

  $("modifierControls").querySelectorAll("[data-mgroup]").forEach((btn) => {
    btn.onclick = () => {
      state.modifierGroup = btn.dataset.mgroup;
      state.modifierHand = [];
      renderSetup();
    };
  });

  $("shuffleModsBtn").onclick = () => {
    state.modifierHand = shuffle(poolForGroup).slice(0, MAX_DRAFT_OPTIONS);
    renderSetup();
  };

  $("modifierGrid").innerHTML = choices.map((m) => {
    const active = state.sessionModifier.id === m.id;
    return `
      <button type="button" class="choice-tile ${active ? "selected" : ""}" data-mod="${m.id}">
        <span>${m.label}</span>
        ${active ? '<span class="rank-badge">✓</span>' : ""}
      </button>
    `;
  }).join("");

  $("modifierGrid").querySelectorAll("[data-mod]").forEach((btn) => {
    btn.onclick = () => {
      state.sessionModifier = allAllowed.find((m) => m.id === btn.dataset.mod) || NONE_MODIFIER;
      renderSetup();
    };
  });
}

function renderSetup() {
  const presets = gameData.meta?.session_presets || PRESET_FALLBACK;
  $("presetGrid").innerHTML = Object.entries(presets).map(([key, p]) => `
    <button type="button" class="choice-tile ${state.presetKey === key ? "selected" : ""}" data-preset="${key}">
      <span><strong>${p.label}</strong><br><small>${p.tiers.length} beats</small></span>
    </button>
  `).join("");

  $("presetGrid").querySelectorAll("[data-preset]").forEach((btn) => {
    btn.onclick = () => {
      state.presetKey = btn.dataset.preset;
      renderSetup();
    };
  });

  const settings = dataLoaded
    ? gameData.items.filter((i) => i.category === "setting" && isAllowed(i))
    : [];

  $("settingGrid").innerHTML = settings.length
    ? settings.map((s) => {
        const active = state.settingItem && state.settingItem.id === s.id;
        return `
          <button type="button" class="choice-tile setting-tile ${active ? "selected" : ""}" data-setting="${s.id}">
            <span>${shortLabel(s)}</span>
            ${active ? '<span class="rank-badge">✓</span>' : ""}
          </button>
        `;
      }).join("")
    : '<p class="muted-dark">No settings available. Check <code>intimacy-game.json</code> or adjust boundaries.</p>';

  $("settingGrid").querySelectorAll("[data-setting]").forEach((btn) => {
    btn.onclick = () => {
      state.settingItem = settings.find((s) => s.id === btn.dataset.setting) || null;
      renderSetup();
    };
  });

  const allowedMods = dataLoaded
    ? gameData.items.filter((i) => i.category === "modifier" && isAllowed(i))
    : [];
  renderModifierPicker(allowedMods);

  $("startDraftBtn").disabled = !dataLoaded || !state.settingItem;
}

function renderBoundaries() {
  const grouped = {};
  gameData.boundaries.forEach((b) => {
    grouped[b.group] = grouped[b.group] || [];
    grouped[b.group].push(b);
  });

  const groups = Object.entries(grouped);
  $("boundaryList").innerHTML = groups.length
    ? groups.map(([group, rows]) => `
        <div class="boundary-group">
          <div class="boundary-group-title">${group}</div>
          ${rows.map((r) => `
            <label class="boundary-row">
              <input type="checkbox" data-tag="${r.tag}" ${!excludedTags.has(r.tag) ? "checked" : ""} />
              <span>${r.label}</span>
            </label>
          `).join("")}
        </div>
      `).join("")
    : '<p class="muted-dark">Boundaries load from <code>intimacy-game.json</code> once served over HTTP/HTTPS.</p>';
}

function renderDraftTurn() {
  const tiers = gameData.meta.session_presets[state.presetKey].tiers;
  const tier = tiers[state.beatIndex];
  const step = DRAFT_ORDER[state.turnIndex];
  const locId = state.settingItem.locations[0] || "bed";
  const poolKey = `${state.beatIndex}:${step.category}`;

  if (!state.activePools[poolKey]) {
    state.activePools[poolKey] = buildTurnPool(step.category, tier, locId);
  }
  const pool = state.activePools[poolKey];

  $("draftMeta").textContent = `Beat ${state.beatIndex + 1} of ${tiers.length} • Tier ${tier} • ${step.player}`;
  $("draftHeading").textContent = step.title;

  $("draftOptions").innerHTML = pool.map((item) => {
    const rank = state.draftSlots.indexOf(item.id);
    const badge = rank >= 0 ? `<span class="rank-badge">${rank + 1}</span>` : "";
    return `
      <button type="button" class="choice-tile ${rank >= 0 ? "rank-" + (rank + 1) : ""}" data-id="${item.id}">
        <span>${item.label}</span>
        ${badge}
      </button>
    `;
  }).join("");

  $("draftOptions").querySelectorAll("[data-id]").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      const idx = state.draftSlots.indexOf(id);
      if (idx >= 0) state.draftSlots.splice(idx, 1);
      else if (state.draftSlots.length < 3) state.draftSlots.push(id);
      renderDraftTurn();
    };
  });

  $("confirmDraftBtn").disabled = state.draftSlots.length < Math.min(3, pool.length);
}

function renderVeto() {
  const tiers = gameData.meta.session_presets[state.presetKey].tiers;
  $("vetoMeta").textContent = `Beat ${state.beatIndex + 1} of ${tiers.length} • Reveal & Veto`;

  $("vetoList").innerHTML = ["action", "milestone"].map((cat) => {
    const ids = state.currentDraft[cat];
    const vetoed = state.vetoesUsed[cat];
    const chosenId = vetoed && ids[1] ? ids[1] : ids[0];
    const item = gameData.items.find((i) => i.id === chosenId);
    return `
      <div class="reveal-row">
        <div>
          <div class="reveal-label">${cat} ${vetoed ? "(Vetoed → #2)" : "(#1 Pick)"}</div>
          <div>${item ? item.label : "—"}</div>
        </div>
        <button type="button" class="btn-veto ${vetoed ? "vetoed" : ""}" data-veto="${cat}">
          ${vetoed ? "Vetoed" : "Veto"}
        </button>
      </div>
    `;
  }).join("");

  $("vetoList").querySelectorAll("[data-veto]").forEach((btn) => {
    btn.onclick = () => {
      const cat = btn.dataset.veto;
      state.vetoesUsed[cat] = !state.vetoesUsed[cat];
      renderVeto();
    };
  });
}

function renderPlayBeat() {
  const beat = state.builtBeats[state.playIndex];
  $("playMeta").textContent = `Beat ${state.playIndex + 1} of ${state.builtBeats.length}`;
  $("playAction").textContent = beat.action.label;
  $("playSetting").textContent = state.settingItem.label;
  $("playModifier").textContent = state.sessionModifier.label;
  $("playMilestone").textContent = beat.milestone.label;
  $("nextBeatBtn").textContent = state.playIndex < state.builtBeats.length - 1 ? "Next Beat →" : "Finish Session";
}

$("openBoundariesBtn").onclick = () => {
  renderBoundaries();
  showView("boundaries");
};

$("saveBoundariesBtn").onclick = () => {
  const nextExcluded = new Set();
  $("boundaryList").querySelectorAll("input[type='checkbox']").forEach((cb) => {
    if (!cb.checked) nextExcluded.add(cb.dataset.tag);
  });
  excludedTags = nextExcluded;
  localStorage.setItem(BOUNDARY_STORAGE_KEY, JSON.stringify([...excludedTags]));
  state.modifierHand = [];
  renderSetup();
  showView("setup");
};

$("startDraftBtn").onclick = () => {
  state.beatIndex = 0;
  state.turnIndex = 0;
  state.draftSlots = [];
  state.activePools = {};
  state.currentDraft = { action: [], milestone: [] };
  state.vetoesUsed = { action: false, milestone: false };
  state.builtBeats = [];
  renderDraftTurn();
  showView("draft");
};

$("confirmDraftBtn").onclick = () => {
  const step = DRAFT_ORDER[state.turnIndex];
  state.currentDraft[step.category] = [...state.draftSlots];
  state.draftSlots = [];

  if (state.turnIndex < DRAFT_ORDER.length - 1) {
    state.turnIndex += 1;
    renderDraftTurn();
  } else {
    renderVeto();
    showView("veto");
  }
};

$("finalizeBeatBtn").onclick = () => {
  const pick = (cat) => {
    const ids = state.currentDraft[cat];
    const chosenId = state.vetoesUsed[cat] && ids[1] ? ids[1] : ids[0];
    return gameData.items.find((i) => i.id === chosenId);
  };

  state.builtBeats.push({
    action: pick("action"),
    milestone: pick("milestone")
  });

  const tiers = gameData.meta.session_presets[state.presetKey].tiers;
  if (state.beatIndex < tiers.length - 1) {
    state.beatIndex += 1;
    state.turnIndex = 0;
    state.currentDraft = { action: [], milestone: [] };
    state.vetoesUsed = { action: false, milestone: false };
    renderDraftTurn();
    showView("draft");
  } else {
    state.playIndex = 0;
    renderPlayBeat();
    showView("play");
  }
};

$("nextBeatBtn").onclick = () => {
  if (state.playIndex < state.builtBeats.length - 1) {
    state.playIndex += 1;
    renderPlayBeat();
  } else {
    showView("setup");
  }
};

$("resetSessionBtn").onclick = () => {
  state.settingItem = null;
  state.sessionModifier = NONE_MODIFIER;
  state.modifierHand = [];
  renderSetup();
  showView("setup");
};

async function init() {
  try {
    const res = await fetch(DATA_URL, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    gameData = await res.json();
    dataLoaded = Array.isArray(gameData.items) && gameData.items.length > 0;
    setBanner(dataLoaded ? "" : "intimacy-game.json loaded, but no items were found.");
  } catch (_) {
    dataLoaded = false;
    setBanner(
      "Could not load intimacy-game.json. Serve this folder with a local server (e.g. VS Code Live Server) rather than opening file:// directly."
    );
  }
  renderSetup();
}

init();
