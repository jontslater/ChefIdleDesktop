// Corner Kitchen - renderer logic
// Simple, modular, idle-first design.
// Save is stored in localStorage under 'cornerKitchenSave'.

/* -------------------------
   Data models (recipes, outfits, upgrades)
   -------------------------*/
const RECIPES = [
  { id: 'porridge', name: 'Idle Porridge', cookTime: 5, reward: 1, unlockCost: 0 },
  { id: 'grilled_cheese', name: 'Grilled Cheese', cookTime: 12, reward: 5, unlockCost: 30 },
  { id: 'sushi_roll', name: 'Sushi Roll', cookTime: 45, reward: 20, unlockCost: 200 },
  { id: 'pastry_tower', name: 'Pastry Tower', cookTime: 120, reward: 100, unlockCost: 1200 }
];

const OUTFITS = [
  { id: 'default', name: 'Default Chef', src: 'assets/chefSprite.png', cost: 0 },
  { id: 'sushi', name: 'Sushi Chef', src: 'assets/chefSprite.png', cost: 100 },
  { id: 'bbq', name: 'BBQ Pitmaster', src: 'assets/chefSprite.png', cost: 250 },
  { id: 'pastry', name: 'Pastry Chef', src: 'assets/chefSprite.png', cost: 600 }
];

const UPGRADES = {
  stove: { level: 0, baseCost: 50, speedMultiplierPerLevel: 0.10 } // each level +10% speed
};

/* -------------------------
   Save / Load
   -------------------------*/
const SAVE_KEY = 'cornerKitchenSave';

const defaultSave = {
  coins: 0,
  unlockedRecipes: ['porridge'],
  currentRecipeId: 'porridge',
  recipeProgress: 0, // seconds progressed
  outfitsUnlocked: ['default'],
  equippedOutfit: 'default',
  upgrades: { stove: 0 },
  lastTimestamp: Date.now()
};

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...defaultSave };
    const parsed = JSON.parse(raw);
    return Object.assign({}, defaultSave, parsed);
  } catch (e) {
    console.error('Failed to load save, using default.', e);
    return { ...defaultSave };
  }
}

function save(data) {
  data.lastTimestamp = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

/* -------------------------
   App State
   -------------------------*/
let state = loadSave();

/* -------------------------
   Utilities
   -------------------------*/
function getRecipeById(id) {
  return RECIPES.find(r => r.id === id);
}
function coins() { return state.coins; }
function setCoins(v) { state.coins = Math.max(0, Math.floor(v)); updateCoinUI(); save(state); }

/* -------------------------
   Idle Cooking Logic
   - Uses a tick interval (1s) so CPU use is predictable
   - Applies speed multiplier from upgrades
   -------------------------*/
const TICK_MS = 1000;

function getSpeedMultiplier() {
  const stoveLevel = state.upgrades.stove || 0;
  return 1 + (stoveLevel * UPGRADES.stove.speedMultiplierPerLevel);
}

function tick(elapsedSeconds = 1) {
  const currentRecipe = getRecipeById(state.currentRecipeId);
  if (!currentRecipe) return;

  // Apply multiplier so that upgrades make cooking faster.
  const effectiveSeconds = elapsedSeconds * getSpeedMultiplier();
  state.recipeProgress += effectiveSeconds;

  const needed = currentRecipe.cookTime;
  // When the recipe completes possibly multiple times if a lot of time passed
  while (state.recipeProgress >= needed) {
    state.recipeProgress -= needed;
    awardReward(currentRecipe.reward);
    maybeUnlockNextRecipeByMilestone();
  }

  updateProgressUI();
  save(state);
}

// Award coins quietly
function awardReward(amount) {
  setCoins(coins() + amount);
}

// Simple milestone: unlock the next available recipe if coins exceed its unlockCost
function maybeUnlockNextRecipeByMilestone() {
  for (const r of RECIPES) {
    if (!state.unlockedRecipes.includes(r.id) && state.coins >= r.unlockCost && r.unlockCost > 0) {
      state.unlockedRecipes.push(r.id);
    }
  }
}

/* -------------------------
   UI wiring
   -------------------------*/
const coinCountEl = document.getElementById('coin-count');
const coinDisplayEl = document.getElementById('coins');
const menuToggle = document.getElementById('menu-toggle');
const transparencyToggle = document.getElementById('transparency-toggle');
const menuEl = document.getElementById('menu');
const progressBar = document.getElementById('progress-bar');
const recipeNameEl = document.getElementById('recipe-name');
const nextRewardEl = document.getElementById('next-reward');
const chefSprite = document.getElementById('chef-sprite');
const recipesCountEl = document.getElementById('recipes-count');
const outfitsListEl = document.getElementById('outfits-list');
const resetBtn = document.getElementById('reset-btn');

menuToggle.addEventListener('click', () => {
  menuEl.classList.toggle('hidden');
});

transparencyToggle.addEventListener('click', async () => {
  if (window.electronAPI) {
    const isTransparent = await window.electronAPI.toggleTransparency();
    transparencyToggle.classList.toggle('active', isTransparent);
  }
});

resetBtn.addEventListener('click', () => {
  if (!confirm('Reset Corner Kitchen save?')) return;
  state = { ...defaultSave };
  save(state);
  applyStateToUI();
});

/* upgrade button */
document.querySelectorAll('.upgrade-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const upgradeKey = btn.dataset.upgrade;
    const upgrade = UPGRADES[upgradeKey];
    const currentLevel = state.upgrades[upgradeKey] || 0;
    const cost = Math.floor(upgrade.baseCost * Math.pow(1.6, currentLevel));
    if (coins() < cost) return alert('Not enough coins');
    setCoins(coins() - cost);
    state.upgrades[upgradeKey] = currentLevel + 1;
    save(state);
    applyStateToUI();
  });
});

/* outfits rendering */
function renderOutfits() {
  outfitsListEl.innerHTML = '';
  for (const o of OUTFITS) {
    const card = document.createElement('div');
    card.classList.add('outfit-card');
    if (!state.outfitsUnlocked.includes(o.id)) card.classList.add('locked');

    const img = document.createElement('img');
    img.src = o.src;
    img.alt = o.name;
    img.style.width = '40px';
    img.style.height = '40px';
    img.style.imageRendering = 'pixelated';
    card.appendChild(img);

    card.addEventListener('click', () => {
      // purchase if locked and player has enough coins
      if (!state.outfitsUnlocked.includes(o.id)) {
        if (coins() >= o.cost) {
          setCoins(coins() - o.cost);
          state.outfitsUnlocked.push(o.id);
          state.equippedOutfit = o.id;
          save(state);
          applyStateToUI();
        } else {
          alert('Not enough coins to unlock outfit.');
        }
      } else {
        state.equippedOutfit = o.id;
        save(state);
        applyStateToUI();
      }
    });

    outfitsListEl.appendChild(card);
  }
}

/* progress UI update */
function updateProgressUI() {
  const recipe = getRecipeById(state.currentRecipeId);
  if (!recipe) return;
  recipeNameEl.textContent = recipe.name;
  const pct = Math.min(100, (state.recipeProgress / recipe.cookTime) * 100);
  progressBar.style.width = pct + '%';
  nextRewardEl.textContent = `+${recipe.reward}`;
  recipesCountEl.textContent = state.unlockedRecipes.length;
}

/* coin UI */
function updateCoinUI() {
  coinCountEl.textContent = coins();
}

/* choose next recipe if current one is no longer unlocked (e.g., after reset) */
function ensureValidRecipe() {
  if (!state.unlockedRecipes.includes(state.currentRecipeId)) {
    state.currentRecipeId = state.unlockedRecipes[0] || 'porridge';
    state.recipeProgress = 0;
  }
}

/* Apply state loaded to DOM */
function applyStateToUI() {
  updateCoinUI();
  ensureValidRecipe();
  updateProgressUI();

  // update chef sprite from equipped outfit
  const outfit = OUTFITS.find(o => o.id === state.equippedOutfit) || OUTFITS[0];
  chefSprite.src = outfit.src;

  renderOutfits();
}

/* -------------------------
   Offline progress handling
   - When app starts, account for time passed since lastTimestamp to simulate offline progress.
   -------------------------*/
function applyOfflineProgress() {
  const now = Date.now();
  const last = state.lastTimestamp || now;
  const diffMs = now - last;
  // cap offline progression to avoid huge jumps (e.g., 7 days cap)
  const capMs = 1000 * 60 * 60 * 24 * 2; // 2 days cap
  const effective = Math.min(diffMs, capMs);
  const seconds = Math.floor(effective / 1000);
  if (seconds > 0) {
    // Run tick with the elapsed seconds
    tick(seconds);
  }
}

/* -------------------------
   Start idle loop
   -------------------------*/
applyOfflineProgress();
applyStateToUI();

// Use setInterval once per second for predictable CPU use and timers.
setInterval(() => {
  tick(1);
}, TICK_MS);

/* -------------------------
   Optional: allow clicking the small UI to open a recipe selection modal later.
   For now, tapping the chef toggles the menu for customization.
   -------------------------*/
chefSprite.addEventListener('click', () => {
  menuEl.classList.toggle('hidden');
});
