import {
  CITIES,
  CUSTOMERS,
  DRINKS,
  DRINK_LIST,
  INGREDIENTS,
  INGREDIENT_LIST,
  RECIPES,
  THEMES,
  UPGRADES,
  generateOrderRecipe,
  matchRecipeName,
} from './data.js';
import { sound } from './audio.js';
import { loadProgress, saveProgress } from './storage.js';
import {
  renderArepaSVG,
  renderCustomerAvatar,
  renderDrinkSVG,
  renderIngredientIcon,
  renderMasaBowlSVG,
} from './renderers.js';

const RUSH_DURATION = 90;
const MAX_LIVES = 3;
const CUSTOMER_SLOTS = 3;

const progress = loadProgress();
sound.setMuted(progress.muted);

// ==================== REFERENCIAS DOM ====================
const el = {
  screenHome: document.getElementById('screen-home'),
  screenGame: document.getElementById('screen-game'),
  homeHeroArepa: document.getElementById('home-hero-arepa'),
  citySelect: document.getElementById('city-select'),
  homeCoins: document.getElementById('home-coins'),
  bestRushLabel: document.getElementById('best-rush-label'),
  bestSurvivalLabel: document.getElementById('best-survival-label'),
  btnPlayRush: document.getElementById('btn-play-rush'),
  btnPlaySurvival: document.getElementById('btn-play-survival'),
  btnOpenTutorial: document.getElementById('btn-open-tutorial'),
  btnOpenShop: document.getElementById('btn-open-shop'),
  btnOpenRecipes: document.getElementById('btn-open-recipes'),
  btnHomeMute: document.getElementById('btn-home-mute'),

  hudCity: document.getElementById('hud-city'),
  hudTimerBox: document.getElementById('hud-timer-box'),
  hudTimerIcon: document.getElementById('hud-timer-icon'),
  hudTimer: document.getElementById('hud-timer'),
  hudScore: document.getElementById('hud-score'),
  hudCombo: document.getElementById('hud-combo'),
  hudBoost: document.getElementById('hud-boost'),
  hudCoins: document.getElementById('hud-coins'),
  hudLives: document.getElementById('hud-lives'),
  btnPause: document.getElementById('btn-pause'),
  btnGameRecipes: document.getElementById('btn-game-recipes'),
  btnGameMute: document.getElementById('btn-game-mute'),

  eventBanner: document.getElementById('event-banner'),
  tutorialBar: document.getElementById('tutorial-bar'),
  tutorialStepPill: document.getElementById('tutorial-step-pill'),
  tutorialStepText: document.getElementById('tutorial-step-text'),
  btnSkipTutorial: document.getElementById('btn-skip-tutorial'),

  customersRow: document.getElementById('customers-row'),
  masaBowlSvg: document.getElementById('masa-bowl-svg'),
  budareGrid: document.getElementById('budare-grid'),
  btnAddMasa: document.getElementById('btn-add-masa'),
  prepBoardDrop: document.getElementById('prep-board-drop'),
  boardRecipeName: document.getElementById('board-recipe-name'),
  btnTrashBoard: document.getElementById('btn-trash-board'),
  boardArepaSlot: document.getElementById('board-arepa-slot'),
  boardDrinkSlot: document.getElementById('board-drink-slot'),
  boardTags: document.getElementById('board-ingredients-tags'),
  drinksGrid: document.getElementById('drinks-grid'),
  ingredientsGrid: document.getElementById('ingredients-grid'),
  blackoutOverlay: document.getElementById('blackout-overlay'),
  fxLayer: document.getElementById('fx-layer'),

  modalRecipes: document.getElementById('modal-recipes'),
  recipesList: document.getElementById('recipes-list'),
  modalShop: document.getElementById('modal-shop'),
  shopCoins: document.getElementById('shop-coins'),
  shopUpgradesList: document.getElementById('shop-upgrades-list'),
  shopThemesList: document.getElementById('shop-themes-list'),
  modalPause: document.getElementById('modal-pause'),
  btnResume: document.getElementById('btn-resume'),
  btnResumeX: document.getElementById('btn-resume-x'),
  btnRestart: document.getElementById('btn-restart'),
  btnPauseRecipes: document.getElementById('btn-pause-recipes'),
  btnQuitHome: document.getElementById('btn-quit-home'),

  modalResults: document.getElementById('modal-results'),
  resultsTitle: document.getElementById('results-title'),
  resultsRecordBadge: document.getElementById('results-record-badge'),
  resultsCityTag: document.getElementById('results-city-tag'),
  resultsScore: document.getElementById('results-score'),
  statArepas: document.getElementById('stat-arepas'),
  statCombo: document.getElementById('stat-combo'),
  statCoins: document.getElementById('stat-coins'),
  statBlackouts: document.getElementById('stat-blackouts'),
  sharePreviewText: document.getElementById('share-preview-text'),
  btnShareWhatsapp: document.getElementById('btn-share-whatsapp'),
  btnCopyShare: document.getElementById('btn-copy-share'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnResultsShop: document.getElementById('btn-results-shop'),
  btnResultsHome: document.getElementById('btn-results-home'),
};

// ==================== ESTADO DE PARTIDA ====================
let game = null;
let rafId = null;
let lastTs = 0;
let activeShopTab = 'upgrades';
let bannerTimeout = null;
let dragPayload = null;

function createGameState(mode, withTutorial = false) {
  const slotCount = 2 + (progress.upgrades.budareSlots || 0);
  return {
    mode, // 'rush' | 'survival'
    tutorialActive: withTutorial,
    tutorialStep: withTutorial ? 1 : 0, // 1:masa, 2:sacar, 3:rellenar, 4:entregar
    running: true,
    paused: false,
    over: false,
    elapsed: 0,
    timeLeft: mode === 'rush' ? RUSH_DURATION : 0,
    score: 0,
    coinsEarned: 0,
    arepasServed: 0,
    combo: 0,
    maxCombo: 0,
    lives: MAX_LIVES,
    viralBoostLeft: 0,
    blackoutLeft: 0,
    nextBlackoutAt: 38 + Math.random() * 10,
    blackoutsSurvived: 0,
    nextSpawnIn: 6.5,
    customerSeq: 1,
    customers: Array.from({ length: CUSTOMER_SLOTS }, () => null),
    budare: Array.from({ length: slotCount }, () => ({
      state: 'empty', // empty | cooking | ready | warning | burned
      timer: 0,
    })),
    board: {
      hasArepa: false,
      ingredients: new Set(),
      drink: null,
    },
  };
}

function getCookDuration() {
  const lvl = progress.upgrades.budareSpeed || 0;
  return Math.max(1.4, 2.8 * Math.pow(0.84, lvl));
}

function getBurnThresholds() {
  const lvl = progress.upgrades.budareSpeed || 0;
  // Tiempos cómodos para no quemar arepas al inicio
  const readyHold = 8.5 + lvl * 1.2;
  const warnHold = 3.5 + lvl * 0.6;
  return { readyHold, warnHold };
}

function getTipMultiplier() {
  const lvl = progress.upgrades.salsaSecreta || 0;
  return 1 + lvl * 0.2;
}

function getSelectedCity() {
  return CITIES.find((c) => c.id === progress.city) || CITIES[0];
}

// ==================== INICIALIZACIÓN UI ====================
function applyTheme() {
  document.body.dataset.theme = progress.theme || 'clasica';
}

function updateMuteButtons() {
  const icon = progress.muted ? '🔇' : '🔊';
  el.btnHomeMute.textContent = icon;
  el.btnGameMute.textContent = icon;
}

function refreshHomeUI() {
  applyTheme();
  updateMuteButtons();
  el.homeCoins.textContent = String(progress.coins);
  el.bestRushLabel.textContent = `Récord: ${progress.best.rush.score} pts`;
  el.bestSurvivalLabel.textContent = `3 vidas · Récord: ${progress.best.survival.score} pts`;

  if (el.citySelect.options.length === 0) {
    CITIES.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city.id;
      opt.textContent = city.name;
      el.citySelect.appendChild(opt);
    });
  }
  el.citySelect.value = progress.city;

  el.homeHeroArepa.innerHTML = `
    <img src="./assets/hero-arepas.webp" class="hero-art-img" alt="Arepas Reina Pepiada y Pabellón con Malta" draggable="false" />
  `;
}

function renderRecipesModal() {
  el.recipesList.innerHTML = RECIPES.map((r) => {
    const chips = r.ingredients
      .map((id) => {
        const ing = INGREDIENTS[id];
        return `<span class="req-chip">${renderIngredientIcon(id, 20)}<span>${ing.short}</span></span>`;
      })
      .join('');
    return `
      <div class="recipe-row">
        ${renderArepaSVG(r.ingredients, 'ready', 66)}
        <div class="recipe-info">
          <strong>${r.name}</strong>
          <p>${r.tagline}</p>
          <div class="order-chips">${chips}</div>
        </div>
        <span class="customer-tip-tag">+${r.reward} pts</span>
      </div>`;
  }).join('');
}

function renderShopModal() {
  el.shopCoins.textContent = String(progress.coins);

  el.shopUpgradesList.innerHTML = UPGRADES.map((u) => {
    const lvl = progress.upgrades[u.id] || 0;
    const isMax = lvl >= u.maxLevel;
    const cost = isMax ? 0 : u.costs[lvl];
    const canAfford = progress.coins >= cost;
    const pips = Array.from({ length: u.maxLevel }, (_, i) =>
      `<span class="level-pip ${i < lvl ? 'filled' : ''}"></span>`
    ).join('');

    return `
      <div class="shop-item">
        <div class="shop-item-main">
          <div class="shop-item-title">${u.icon} ${u.name}</div>
          <p class="shop-item-desc">${u.desc}</p>
          <div class="level-pips">${pips}</div>
        </div>
        <button
          class="${isMax ? 'btn-tile' : canAfford ? 'btn-primary' : 'btn-tile'}"
          data-buy-upgrade="${u.id}"
          ${isMax || !canAfford ? 'disabled' : ''}
          type="button"
        >
          ${isMax ? '✓ Máximo' : `🪙 ${cost}`}
        </button>
      </div>`;
  }).join('');

  el.shopThemesList.innerHTML = THEMES.map((t) => {
    const owned = progress.unlockedThemes.includes(t.id);
    const active = progress.theme === t.id;
    const canAfford = progress.coins >= t.cost;
    const swatches = t.preview
      .map((c) => `<span class="theme-swatch" style="background:${c}"></span>`)
      .join('');

    let label = `🪙 ${t.cost}`;
    let btnClass = canAfford ? 'btn-primary' : 'btn-tile';
    let disabled = !canAfford;
    if (active) {
      label = '✓ Activo';
      btnClass = 'btn-secondary';
      disabled = true;
    } else if (owned) {
      label = 'Usar tema';
      btnClass = 'btn-tile';
      disabled = false;
    }

    return `
      <div class="shop-item">
        <div class="shop-item-main">
          <div class="shop-item-title">${t.name}</div>
          <p class="shop-item-desc">${t.desc}</p>
          <div class="theme-swatches">${swatches}</div>
        </div>
        <button
          class="${btnClass}"
          data-select-theme="${t.id}"
          ${disabled ? 'disabled' : ''}
          type="button"
        >${label}</button>
      </div>`;
  }).join('');
}

function openModal(modalEl) {
  modalEl.hidden = false;
}

function closeAllModals() {
  el.modalRecipes.hidden = true;
  el.modalShop.hidden = true;
  el.modalPause.hidden = true;
  el.modalResults.hidden = true;
}

// ==================== CONTROLES ESTÁTICOS DE COCINA ====================
function renderStaticKitchenControls() {
  el.masaBowlSvg.innerHTML = renderMasaBowlSVG(56);

  el.ingredientsGrid.innerHTML = INGREDIENT_LIST.map((ing) => `
    <button
      class="ingredient-btn ${ing.isSauce ? 'sauce' : ''}"
      data-ingredient="${ing.id}"
      draggable="true"
      type="button"
      title="Clic o arrastra ${ing.name} a la arepa (Tecla ${ing.key})"
    >
      ${renderIngredientIcon(ing.id, 42)}
      <span class="ingredient-name">${ing.short}</span>
      <span class="ingredient-key">${ing.key}</span>
    </button>
  `).join('');

  el.drinksGrid.innerHTML = DRINK_LIST.map((dr) => `
    <button class="drink-btn" data-drink="${dr.id}" type="button" title="${dr.name} (Tecla ${dr.key})">
      ${renderDrinkSVG(dr.id, 32)}
      <div class="drink-label">
        <strong>${dr.short}</strong>
        <span>Tecla ${dr.key}</span>
      </div>
    </button>
  `).join('');
}

// ==================== TUTORIAL GUIADO ====================
function clearTutorialSpotlights() {
  document.querySelectorAll('.tutorial-spotlight').forEach((n) => {
    n.classList.remove('tutorial-spotlight');
  });
}

function updateTutorialUI() {
  clearTutorialSpotlights();
  if (!game || !game.tutorialActive) {
    el.tutorialBar.hidden = true;
    return;
  }

  el.tutorialBar.hidden = false;
  const hasBudareArepa = game.budare.some((s) => s.state === 'cooking' || s.state === 'ready' || s.state === 'warning');
  const hasReadyArepa = game.budare.some((s) => s.state === 'ready' || s.state === 'warning');
  const cust = game.customers[1];

  // Calcular paso actual dinámicamente según estado real de la cocina
  if (cust && doesBoardMatchCustomer(cust)) {
    game.tutorialStep = 4;
  } else if (game.board.hasArepa) {
    game.tutorialStep = 3;
  } else if (hasBudareArepa) {
    game.tutorialStep = 2;
  } else {
    game.tutorialStep = 1;
  }

  if (game.tutorialStep === 1) {
    el.tutorialStepPill.textContent = 'Paso 1 de 4';
    el.tutorialStepText.textContent =
      'Pon masa en el budare: toca un espacio "+" en el budare caliente (o arrastra "+ Masa" en PC).';
    el.btnAddMasa.classList.add('tutorial-spotlight');
    el.budareGrid.classList.add('tutorial-spotlight');
  } else if (game.tutorialStep === 2) {
    el.tutorialStepPill.textContent = 'Paso 2 de 4';
    if (hasReadyArepa) {
      el.tutorialStepText.textContent =
        '¡Ya está dorada! Haz clic en la arepa verde (o arrástrala) para pasarla a la tabla de madera.';
      const readyBtn = el.budareGrid.querySelector('.budare-slot.ready, .budare-slot.warning');
      if (readyBtn) readyBtn.classList.add('tutorial-spotlight');
    } else {
      el.tutorialStepText.textContent =
        'Espera unos segunditos a que se dore en el budare hasta que brille en verde...';
    }
  } else if (game.tutorialStep === 3) {
    el.tutorialStepPill.textContent = 'Paso 3 de 4';
    const needsCarne = !game.board.ingredients.has('carne');
    const needsQueso = !game.board.ingredients.has('quesoAmarillo');
    const missing = [];
    if (needsCarne) missing.push('Carne');
    if (needsQueso) missing.push('Q. Amarillo');

    if (missing.length > 0) {
      el.tutorialStepText.textContent = `Arma una Pelúa: haz clic (o arrastra a la tabla) en ${missing.join(' y ')}.`;
      if (needsCarne) {
        const b = el.ingredientsGrid.querySelector('[data-ingredient="carne"]');
        if (b) b.classList.add('tutorial-spotlight');
      }
      if (needsQueso) {
        const b = el.ingredientsGrid.querySelector('[data-ingredient="quesoAmarillo"]');
        if (b) b.classList.add('tutorial-spotlight');
      }
    } else {
      el.tutorialStepText.textContent =
        'Agregaste un relleno extra. Toca ese ingrediente de nuevo para quitarlo y dejar solo Carne y Q. Amarillo.';
    }
  } else if (game.tutorialStep === 4) {
    el.tutorialStepPill.textContent = 'Paso 4 de 4';
    el.tutorialStepText.textContent =
      '¡Pelúa lista! Haz clic en El Pana en la barra (o arrastra la arepa hacia él) para entregarla.';
    const custEl = el.customersRow.querySelector('[data-customer-slot="1"] .order-bubble');
    if (custEl) custEl.classList.add('tutorial-spotlight');
  }
}

function finishTutorialAndBeginShift(skipped = false) {
  if (!game) return;
  progress.tutorialDone = true;
  saveProgress(progress);

  game.tutorialActive = false;
  game.tutorialStep = 0;
  clearTutorialSpotlights();
  el.tutorialBar.hidden = true;

  // Reiniciar suavemente los contadores para que arranque el turno real limpio
  game.elapsed = 0;
  game.timeLeft = game.mode === 'rush' ? RUSH_DURATION : 0;
  game.nextSpawnIn = 1.4;
  game.nextBlackoutAt = 38 + Math.random() * 10;

  if (skipped) {
    game.customers = Array.from({ length: CUSTOMER_SLOTS }, () => null);
    renderCustomers();
    spawnCustomer();
    showEventBanner('🔥 ¡Turno iniciado! Atiende a tu ritmo', 2600);
  } else {
    showEventBanner('🎉 ¡Tutorial listo! Ahora empieza el turno real', 3200);
  }
  renderHUD();
}

// ==================== PEDIDOS Y CLIENTES ANIMADOS ====================
function doesBoardMatchCustomer(customer) {
  if (!game || !customer || customer.leaving) return false;
  if (!game.board.hasArepa) return false;

  const expected = new Set(customer.recipe.ingredients);
  if (customer.wantsGuasacaca) expected.add('guasacaca');

  if (game.board.ingredients.size !== expected.size) return false;
  for (const id of expected) {
    if (!game.board.ingredients.has(id)) return false;
  }

  if (customer.drink && game.board.drink !== customer.drink) {
    return false;
  }
  return true;
}

function spawnTutorialCustomer() {
  const pana = CUSTOMERS[0];
  const pelua = RECIPES.find((r) => r.id === 'pelua') || RECIPES[0];
  game.customers[1] = {
    uid: game.customerSeq++,
    template: pana,
    recipe: pelua,
    wantsGuasacaca: false,
    drink: null,
    line: '¡Épale! Dame una Pelúa pa practicar',
    patience: 999,
    maxPatience: 999,
    mood: 'happy',
    anim: 'entering-left',
    enterConsumed: false,
    leaving: false,
  };
  renderCustomers();
  scheduleClearEnterAnim(1, game.customers[1].uid);
}

function spawnCustomer() {
  if (!game) return;
  const emptyIndexes = [];
  game.customers.forEach((c, idx) => {
    if (!c) emptyIndexes.push(idx);
  });
  if (emptyIndexes.length === 0) return;

  const slotIndex = emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];

  // Variedad real: clásicas famosas, simples (solo pollo, solo carne, mixta) y combinaciones random
  const recipe = generateOrderRecipe(game.arepasServed);

  const custPool =
    game.arepasServed >= 3
      ? CUSTOMERS
      : CUSTOMERS.filter((c) => !c.isVip);
  const template = custPool[Math.floor(Math.random() * custPool.length)];

  const wantsGuasacaca = game.arepasServed >= 3 && Math.random() < 0.3;
  let drink = null;
  if (game.arepasServed >= 2 && Math.random() < 0.36) {
    drink = DRINK_LIST[Math.floor(Math.random() * DRINK_LIST.length)].id;
  }

  // Primeros clientes tienen paciencia extra generosa; sube poco a poco
  const introBonus = game.arepasServed < 2 ? 1.18 : 1.0;
  const pressureFactor = Math.max(0.74, 1 - game.elapsed * 0.0016);
  const maxPatience = template.patienceSec * introBonus * pressureFactor;
  const enterAnim = slotIndex === 2 ? 'entering-right' : 'entering-left';

  const uid = game.customerSeq++;
  game.customers[slotIndex] = {
    uid,
    template,
    recipe,
    wantsGuasacaca,
    drink,
    line: template.lines[Math.floor(Math.random() * template.lines.length)],
    patience: maxPatience,
    maxPatience,
    mood: 'happy',
    anim: enterAnim,
    enterConsumed: false,
    leaving: false,
  };

  renderCustomers();
  scheduleClearEnterAnim(slotIndex, uid);
}

function scheduleClearEnterAnim(slotIndex, uid) {
  const runRef = game;
  setTimeout(() => {
    if (!game || game !== runRef) return;
    const c = game.customers[slotIndex];
    if (c && c.uid === uid && (c.anim === 'entering-left' || c.anim === 'entering-right')) {
      c.anim = 'idle';
      const actor = el.customersRow.querySelector(`[data-customer-slot="${slotIndex}"] .customer-actor`);
      if (actor) actor.classList.remove('entering-left', 'entering-right');
    }
  }, 750);
}

// ==================== RENDERIZADO REACTIVO ====================
function renderHUD() {
  if (!game) return;
  const city = getSelectedCity();
  el.hudCity.textContent = city.badge;
  el.hudScore.textContent = String(game.score);
  el.hudCoins.textContent = String(game.coinsEarned);

  if (game.tutorialActive) {
    el.hudTimerIcon.textContent = '🎓';
    el.hudTimer.textContent = 'PRÁCTICA';
    el.hudTimerBox.classList.remove('urgent');
  } else if (game.mode === 'rush') {
    el.hudTimerIcon.textContent = '⏱';
    const secs = Math.max(0, Math.ceil(game.timeLeft));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    el.hudTimer.textContent = `${mm}:${ss}`;
    el.hudTimerBox.classList.toggle('urgent', secs <= 15);
  } else {
    el.hudTimerIcon.textContent = '🌙';
    const secs = Math.floor(game.elapsed);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    el.hudTimer.textContent = `${mm}:${ss}`;
    el.hudTimerBox.classList.remove('urgent');
  }

  if (game.combo >= 2) {
    el.hudCombo.hidden = false;
    el.hudCombo.textContent = `🔥 x${game.combo}`;
  } else {
    el.hudCombo.hidden = true;
  }

  if (game.viralBoostLeft > 0) {
    el.hudBoost.hidden = false;
    el.hudBoost.textContent = `x2 VIRAL ${Math.ceil(game.viralBoostLeft)}s`;
  } else {
    el.hudBoost.hidden = true;
  }

  el.hudLives.textContent =
    '❤️'.repeat(Math.max(0, game.lives)) + '🖤'.repeat(Math.max(0, MAX_LIVES - game.lives));
}

function renderCustomers() {
  if (!game) return;
  el.customersRow.innerHTML = game.customers
    .map((c, idx) => {
      if (!c) {
        return `
          <div class="customer-spot empty-spot">
            <span class="empty-spot-hint">Puesto libre</span>
          </div>`;
      }

      const ratio = game.tutorialActive ? 1 : Math.max(0, Math.min(1, c.patience / c.maxPatience));
      const mood = c.leaving
        ? c.anim === 'leaving-happy'
          ? 'served'
          : 'angry'
        : ratio > 0.5
          ? 'happy'
          : ratio > 0.24
            ? 'warn'
            : 'angry';
      c.mood = mood;

      const barColor = ratio > 0.5 ? '#2E8B57' : ratio > 0.24 ? '#F59E0B' : '#D93829';
      const isMatch = doesBoardMatchCustomer(c);

      const reqList = [...c.recipe.ingredients];
      if (c.wantsGuasacaca) reqList.push('guasacaca');

      const chipsHtml = reqList
        .map((id) => {
          const ing = INGREDIENTS[id];
          const hasIt = game.board.hasArepa && game.board.ingredients.has(id);
          return `<span class="order-ing-icon ${hasIt ? 'has' : ''}" title="${ing.name}" aria-label="${ing.name}">
            ${renderIngredientIcon(id, 30)}
            ${hasIt ? '<span class="ing-check">✓</span>' : ''}
          </span>`;
        })
        .join('');

      const hasDrink = Boolean(c.drink && game.board.drink === c.drink);
      const drinkHtml = c.drink
        ? `<span class="order-drink-badge ${hasDrink ? 'done' : ''}" title="${DRINKS[c.drink].name}" aria-label="${DRINKS[c.drink].name}">
            ${renderDrinkSVG(c.drink, 34)}
            ${hasDrink ? '<span class="drink-check">✓</span>' : ''}
          </span>`
        : '';

      let animClass = '';
      if (c.anim === 'leaving-happy' || c.anim === 'leaving-angry') {
        animClass = c.anim;
      } else if ((c.anim === 'entering-left' || c.anim === 'entering-right') && !c.enterConsumed) {
        animClass = c.anim;
        c.enterConsumed = true;
      }

      return `
        <div
          class="customer-spot"
          data-customer-slot="${idx}"
          data-drop-zone="customer"
          role="button"
          tabindex="0"
        >
          <div class="customer-actor ${animClass} ${isMatch ? 'match-ready' : ''} ${c.template.isVip ? 'vip-actor' : ''}">
            ${isMatch ? '<span class="deliver-pill">¡Servir!</span>' : ''}

            <div class="order-bubble">
              <div class="bubble-header">
                <span class="order-recipe-name">${c.recipe.name}</span>
                ${drinkHtml}
              </div>
              <div class="customer-quote">${c.line}</div>
              <div class="order-chips">${chipsHtml}</div>
              <div class="patience-track">
                <div class="patience-fill" data-patience-bar="${idx}" style="width:${(ratio * 100).toFixed(1)}%; background:${barColor}"></div>
              </div>
            </div>

            <div class="customer-body-wrap">
              ${renderCustomerAvatar(c.template, mood, 108, 118)}
              <span class="customer-nameplate">${c.template.name}${c.template.isVip ? ' · x2' : ''}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  updateTutorialUI();
}

function renderBudare() {
  if (!game) return;
  const cookDur = getCookDuration();
  el.budareGrid.classList.toggle('has-many', game.budare.length > 2);
  el.budareGrid.innerHTML = game.budare
    .map((slot, idx) => {
      if (slot.state === 'empty') {
        return `
          <button class="budare-slot empty" data-budare-slot="${idx}" type="button">
            <span style="font-size:1.15rem; opacity:0.65">+</span>
            <span class="budare-status-tag">Echar masa</span>
          </button>`;
      }

      if (slot.state === 'cooking') {
        const pct = Math.min(100, (slot.timer / cookDur) * 100);
        return `
          <button class="budare-slot cooking" data-budare-slot="${idx}" type="button">
            ${renderArepaSVG([], 'raw', 48)}
            <span class="budare-status-tag">Asando...</span>
            <div class="budare-progress">
              <div class="budare-progress-fill" data-budare-bar="${idx}" style="width:${pct.toFixed(1)}%"></div>
            </div>
          </button>`;
      }

      if (slot.state === 'ready' || slot.state === 'warning') {
        const label = slot.state === 'warning' ? '¡Sácala ya!' : '✓ ¡Dorada!';
        return `
          <button
            class="budare-slot ${slot.state}"
            data-budare-slot="${idx}"
            draggable="true"
            type="button"
            title="Haz clic o arrastra la arepa a la tabla"
          >
            ${renderArepaSVG([], 'budare', 52)}
            <span class="budare-status-tag">${label}</span>
          </button>`;
      }

      return `
        <button class="budare-slot burned" data-budare-slot="${idx}" type="button">
          ${renderArepaSVG([], 'burned', 50)}
          <span class="budare-status-tag">🗑 Quemada</span>
        </button>`;
    })
    .join('');

  updateTutorialUI();
}

function renderBoard(animatePop = false) {
  if (!game) return;
  const { hasArepa, ingredients, drink } = game.board;

  if (!hasArepa) {
    el.boardRecipeName.textContent = '🪵 Mesón de Armado';
    el.boardArepaSlot.innerHTML = `<span class="slot-placeholder">Saca una arepa dorada del budare</span>`;
    el.boardArepaSlot.draggable = false;
    el.boardTags.innerHTML = '';
  } else {
    const arr = [...ingredients];
    el.boardRecipeName.textContent = `🫓 ${matchRecipeName(ingredients)}`;
    el.boardArepaSlot.innerHTML = renderArepaSVG(arr, 'ready', 98);
    el.boardArepaSlot.draggable = true;
    el.boardTags.innerHTML = arr
      .map((id) => `<span class="board-tag">${INGREDIENTS[id].short}</span>`)
      .join('');

    if (animatePop) {
      el.boardArepaSlot.classList.remove('pop-in');
      void el.boardArepaSlot.offsetWidth;
      el.boardArepaSlot.classList.add('pop-in');
    }
  }

  el.boardDrinkSlot.classList.toggle('has-drink', Boolean(drink));
  if (drink) {
    el.boardDrinkSlot.innerHTML = `
      ${renderDrinkSVG(drink, 44)}
      <span class="slot-placeholder-sm">${DRINKS[drink].short}</span>
    `;
  } else {
    el.boardDrinkSlot.innerHTML = `<span class="slot-placeholder-sm">Sin bebida</span>`;
  }

  el.ingredientsGrid.querySelectorAll('[data-ingredient]').forEach((btn) => {
    const id = btn.dataset.ingredient;
    btn.classList.toggle('added', hasArepa && ingredients.has(id));
  });
  el.drinksGrid.querySelectorAll('[data-drink]').forEach((btn) => {
    const id = btn.dataset.drink;
    btn.classList.toggle('selected', drink === id);
  });

  renderCustomers();
}

// ==================== EFECTOS VISUALES ====================
function showToastFX(text, variant = 'gold', anchorEl = null) {
  const div = document.createElement('div');
  div.className = `fx-toast ${variant}`;
  div.textContent = text;

  if (anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    div.style.left = `${rect.left + rect.width / 2}px`;
    div.style.top = `${Math.max(66, rect.top + 8)}px`;
  } else {
    div.style.left = '50%';
    div.style.top = '36%';
  }

  el.fxLayer.appendChild(div);
  setTimeout(() => div.remove(), 1120);
}

function animateFlyingArepa(ingredientsArr, fromEl, toEl) {
  if (!fromEl || !toEl) return;
  const fromRect = fromEl.getBoundingClientRect();
  const toRect = toEl.getBoundingClientRect();

  const flyer = document.createElement('div');
  flyer.className = 'flying-arepa';
  flyer.innerHTML = renderArepaSVG(ingredientsArr, 'ready', 74);
  flyer.style.left = `${fromRect.left + fromRect.width / 2}px`;
  flyer.style.top = `${fromRect.top + fromRect.height / 2}px`;
  el.fxLayer.appendChild(flyer);

  requestAnimationFrame(() => {
    flyer.style.left = `${toRect.left + toRect.width / 2}px`;
    flyer.style.top = `${toRect.top + toRect.height * 0.65}px`;
    flyer.style.transform = 'translate(-50%, -50%) scale(0.68)';
  });

  setTimeout(() => flyer.remove(), 390);
}

function showEventBanner(text, ms = 3200) {
  el.eventBanner.textContent = text;
  el.eventBanner.hidden = false;
  clearTimeout(bannerTimeout);
  bannerTimeout = setTimeout(() => {
    el.eventBanner.hidden = true;
  }, ms);
}

// ==================== ACCIONES DEL JUGADOR ====================
function addMasaToSlot(slotIdx = -1) {
  if (!game || !game.running || game.paused) return;
  let targetIdx = slotIdx;
  if (targetIdx < 0) {
    targetIdx = game.budare.findIndex((s) => s.state === 'empty');
  }
  if (targetIdx < 0 || game.budare[targetIdx].state !== 'empty') {
    showToastFX('¡Budare lleno!', 'bad', el.budareGrid);
    return;
  }
  game.budare[targetIdx] = { state: 'cooking', timer: 0 };
  sound.playSizzle();
  renderBudare();
}

function interactBudareSlot(idx) {
  if (!game || !game.running || game.paused) return;
  const slot = game.budare[idx];
  if (!slot) return;

  if (slot.state === 'empty') {
    addMasaToSlot(idx);
    return;
  }

  if (slot.state === 'cooking') {
    showToastFX('Todavía se está dorando...', 'gold', el.budareGrid);
    return;
  }

  if (slot.state === 'ready' || slot.state === 'warning') {
    if (game.board.hasArepa) {
      showToastFX('¡Ya hay una arepa en la tabla!', 'bad', el.boardArepaSlot);
      return;
    }
    game.budare[idx] = { state: 'empty', timer: 0 };
    game.board.hasArepa = true;
    game.board.ingredients.clear();
    sound.playPop(2);
    renderBudare();
    renderBoard(true);
    return;
  }

  if (slot.state === 'burned') {
    game.budare[idx] = { state: 'empty', timer: 0 };
    sound.playTrash();
    showToastFX('Arepa quemada al basurero', 'bad', el.budareGrid);
    renderBudare();
  }
}

function toggleIngredient(ingId, forceAdd = false) {
  if (!game || !game.running || game.paused) return;
  if (!game.board.hasArepa) {
    const readyIdx = game.budare.findIndex((s) => s.state === 'ready' || s.state === 'warning');
    if (readyIdx >= 0) {
      game.budare[readyIdx] = { state: 'empty', timer: 0 };
      game.board.hasArepa = true;
      game.board.ingredients.clear();
      renderBudare();
    } else {
      showToastFX('¡Primero saca una arepa dorada del budare!', 'bad', el.boardArepaSlot);
      sound.playTrash();
      return;
    }
  }

  if (game.board.ingredients.has(ingId) && !forceAdd) {
    game.board.ingredients.delete(ingId);
    sound.playPop(-1);
  } else {
    game.board.ingredients.add(ingId);
    sound.playPop(game.board.ingredients.size);
  }
  renderBoard(true);
}

function selectDrink(drinkId) {
  if (!game || !game.running || game.paused) return;
  game.board.drink = game.board.drink === drinkId ? null : drinkId;
  sound.playDrink();
  renderBoard();
}

function clearBoard() {
  if (!game || !game.running || game.paused) return;
  if (!game.board.hasArepa && !game.board.drink) return;
  game.board.hasArepa = false;
  game.board.ingredients.clear();
  game.board.drink = null;
  sound.playTrash();
  renderBoard();
}

function deliverToCustomer(slotIdx) {
  if (!game || !game.running || game.paused) return;
  const customer = game.customers[slotIdx];
  if (!customer || customer.leaving) return;

  const spotEl = el.customersRow.querySelector(`[data-customer-slot="${slotIdx}"]`);

  if (!doesBoardMatchCustomer(customer)) {
    if (!game.board.hasArepa) {
      showToastFX('¡Primero saca y arma la arepa!', 'bad', spotEl);
    } else if (customer.drink && game.board.drink !== customer.drink) {
      const expected = new Set(customer.recipe.ingredients);
      if (customer.wantsGuasacaca) expected.add('guasacaca');
      const fillingsOk =
        game.board.ingredients.size === expected.size &&
        [...expected].every((id) => game.board.ingredients.has(id));
      showToastFX(
        fillingsOk ? `¡Falta ${DRINKS[customer.drink].short}!` : '¡Faltan o sobran ingredientes!',
        'bad',
        spotEl
      );
    } else {
      showToastFX('¡Faltan o sobran ingredientes!', 'bad', spotEl);
    }
    sound.playTrash();
    return;
  }

  // Animar la arepa volando desde la tabla hasta el cliente
  animateFlyingArepa([...game.board.ingredients], el.boardArepaSlot, spotEl);

  const patienceRatio = game.tutorialActive ? 1 : customer.patience / customer.maxPatience;
  const speedBonus = patienceRatio > 0.55 ? 8 : patienceRatio > 0.3 ? 4 : 0;
  const extraBonus = (customer.wantsGuasacaca ? 5 : 0) + (customer.drink ? 7 : 0);

  if (!game.tutorialActive) {
    game.combo += 1;
    game.maxCombo = Math.max(game.maxCombo, game.combo);
    game.arepasServed += 1;
  }

  const comboMult = 1 + Math.min(Math.max(0, game.combo - 1), 8) * 0.15;
  const viralMult = game.viralBoostLeft > 0 ? 2 : 1;
  const rawPoints =
    (customer.recipe.reward + extraBonus + speedBonus) *
    customer.template.tipBonus *
    comboMult *
    viralMult;
  const points = game.tutorialActive ? 20 : Math.round(rawPoints);
  const coins = game.tutorialActive
    ? 10
    : Math.max(4, Math.round((points / 4.2) * getTipMultiplier()));

  game.score += points;
  game.coinsEarned += coins;

  if (!game.tutorialActive && customer.template.isVip && patienceRatio > 0.48) {
    game.viralBoostLeft = 14;
    showEventBanner('📱 ¡BOOM EN TIKTOK! Puntos x2 durante 14s', 3500);
  }

  const happyLine =
    customer.template.happyLines[Math.floor(Math.random() * customer.template.happyLines.length)];
  showToastFX(`+${points} pts · 🪙+${coins} ${happyLine}`, 'good', spotEl);
  sound.playServe(Math.max(1, game.combo));

  // Consumir bandeja
  game.board.hasArepa = false;
  game.board.ingredients.clear();
  if (customer.drink) {
    game.board.drink = null;
  }

  // Animación de cliente saliendo feliz
  const servedUid = customer.uid;
  customer.leaving = true;
  customer.anim = 'leaving-happy';
  customer.line = happyLine;

  const wasTutorial = game.tutorialActive;
  const runRef = game;

  renderHUD();
  renderBoard();

  setTimeout(() => {
    if (!game || game !== runRef) return;
    const current = game.customers[slotIdx];
    if (current && current.uid === servedUid) {
      game.customers[slotIdx] = null;
      if (wasTutorial) {
        finishTutorialAndBeginShift(false);
        spawnCustomer();
      } else {
        const remaining = game.customers.filter((x) => x && !x.leaving).length;
        game.nextSpawnIn = Math.min(game.nextSpawnIn, remaining === 0 ? 1.0 : 2.6);
        renderCustomers();
      }
    }
  }, 620);
}

function quickActionSpace() {
  if (!game || !game.running || game.paused) return;
  let bestSlot = -1;
  let lowestPatience = Infinity;
  game.customers.forEach((c, idx) => {
    if (c && !c.leaving && doesBoardMatchCustomer(c) && c.patience < lowestPatience) {
      lowestPatience = c.patience;
      bestSlot = idx;
    }
  });
  if (bestSlot >= 0) {
    deliverToCustomer(bestSlot);
    return;
  }

  const readyIdx = game.budare.findIndex((s) => s.state === 'ready' || s.state === 'warning');
  if (readyIdx >= 0 && !game.board.hasArepa) {
    interactBudareSlot(readyIdx);
    return;
  }

  const emptyIdx = game.budare.findIndex((s) => s.state === 'empty');
  if (emptyIdx >= 0) {
    addMasaToSlot(emptyIdx);
  }
}

// ==================== EVENTO BAJÓN DE LUZ ====================
function triggerBlackout() {
  if (!game) return;
  const plantaLvl = progress.upgrades.plantaElectrica || 0;

  if (plantaLvl >= 2) {
    game.blackoutsSurvived += 1;
    game.score += 25;
    showEventBanner('🔋 ¡Planta Eléctrica activada! Bajón bloqueado (+25 pts)', 3200);
    sound.playPowerBack();
    renderHUD();
    return;
  }

  game.blackoutLeft = plantaLvl === 1 ? 4.5 : 6.2;
  el.blackoutOverlay.classList.toggle('partial', plantaLvl === 1);
  el.blackoutOverlay.hidden = false;
  sound.playBlackout();
}

function endBlackout() {
  if (!game) return;
  game.blackoutLeft = 0;
  game.blackoutsSurvived += 1;
  game.score += 20;
  el.blackoutOverlay.hidden = true;
  sound.playPowerBack();
  showEventBanner('💡 ¡Volvió la luz! +20 pts de aguante', 2600);
  renderHUD();
}

// ==================== LOOP PRINCIPAL ====================
function step(ts) {
  if (!game || !game.running) return;
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.1, (ts - lastTs) / 1000);
  lastTs = ts;

  if (!game.paused && !game.over) {
    updateSimulation(dt);
  }

  rafId = requestAnimationFrame(step);
}

function updateSimulation(dt) {
  // Actualizar budare siempre (incluso en tutorial, pero en tutorial no se quema!)
  const cookDur = getCookDuration();
  const { readyHold, warnHold } = getBurnThresholds();
  let budareChanged = false;

  game.budare.forEach((slot, idx) => {
    if (slot.state === 'empty' || slot.state === 'burned') return;
    slot.timer += dt;

    if (slot.state === 'cooking') {
      if (slot.timer >= cookDur) {
        slot.state = 'ready';
        slot.timer = 0;
        sound.playArepaReady();
        budareChanged = true;
      } else {
        const bar = el.budareGrid.querySelector(`[data-budare-bar="${idx}"]`);
        if (bar) {
          bar.style.width = `${Math.min(100, (slot.timer / cookDur) * 100).toFixed(1)}%`;
        }
      }
    } else if (!game.tutorialActive && slot.state === 'ready') {
      if (slot.timer >= readyHold) {
        slot.state = 'warning';
        slot.timer = 0;
        budareChanged = true;
      }
    } else if (!game.tutorialActive && slot.state === 'warning') {
      if (slot.timer >= warnHold) {
        slot.state = 'burned';
        slot.timer = 0;
        sound.playBurn();
        showToastFX('🔥 ¡Se quemó una arepa!', 'bad', el.budareGrid);
        budareChanged = true;
      }
    }
  });

  if (budareChanged) {
    renderBudare();
  }

  // En modo tutorial no corre el reloj, ni paciencia, ni bajones
  if (game.tutorialActive) {
    renderHUD();
    return;
  }

  game.elapsed += dt;

  // Reloj
  if (game.mode === 'rush') {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      finishGame('⏱ ¡Se acabó el turno!');
      return;
    }
  }

  // Boost viral
  if (game.viralBoostLeft > 0) {
    game.viralBoostLeft = Math.max(0, game.viralBoostLeft - dt);
  }

  // Bajón de luz (solo tras calentar motores: >=3 arepas y pasado el seg 38)
  if (game.blackoutLeft > 0) {
    game.blackoutLeft -= dt;
    if (game.blackoutLeft <= 0) {
      endBlackout();
    }
  } else if (
    game.elapsed >= game.nextBlackoutAt &&
    game.arepasServed >= 3 &&
    (game.mode === 'survival' || game.timeLeft > 14)
  ) {
    triggerBlackout();
    game.nextBlackoutAt = game.elapsed + 30 + Math.random() * 12;
  }

  // Spawn de clientes con ritmo progresivo
  const activeCount = game.customers.filter(Boolean).length;
  const maxSimultaneous = game.arepasServed < 1 && game.elapsed < 10 ? 1 : game.arepasServed < 3 && game.elapsed < 22 ? 2 : CUSTOMER_SLOTS;

  game.nextSpawnIn -= dt;
  if (activeCount < maxSimultaneous && game.nextSpawnIn <= 0) {
    spawnCustomer();
    const baseGap = Math.max(3.0, 6.2 - game.elapsed * 0.024);
    game.nextSpawnIn = activeCount === 0 ? 1.8 : baseGap;
  }

  // Paciencia de clientes
  let customersChanged = false;
  for (let i = 0; i < game.customers.length; i++) {
    const c = game.customers[i];
    if (!c || c.leaving) continue;

    const drainRate = game.blackoutLeft > 0 ? 0.65 : 1;
    c.patience -= dt * drainRate;

    if (c.patience <= 0) {
      const spotEl = el.customersRow.querySelector(`[data-customer-slot="${i}"]`);
      const angryLine =
        c.template.angryLines[Math.floor(Math.random() * c.template.angryLines.length)];
      showToastFX(`😡 ${angryLine}`, 'bad', spotEl);
      sound.playAngry();

      const lostUid = c.uid;
      const runRef = game;
      c.leaving = true;
      c.anim = 'leaving-angry';
      c.line = angryLine;
      game.combo = 0;
      game.lives -= 1;
      customersChanged = true;

      setTimeout(() => {
        if (!game || game !== runRef) return;
        if (game.customers[i] && game.customers[i].uid === lostUid) {
          game.customers[i] = null;
          renderCustomers();
        }
      }, 580);

      if (game.lives <= 0) {
        renderCustomers();
        renderHUD();
        finishGame('😡 ¡Se fueron 3 clientes!');
        return;
      }
      continue;
    }

    const ratio = Math.max(0, c.patience / c.maxPatience);
    const newMood = ratio > 0.5 ? 'happy' : ratio > 0.24 ? 'warn' : 'angry';
    if (newMood !== c.mood) {
      c.mood = newMood;
      customersChanged = true;
    } else {
      const bar = el.customersRow.querySelector(`[data-patience-bar="${i}"]`);
      if (bar) {
        bar.style.width = `${(ratio * 100).toFixed(1)}%`;
      }
    }
  }

  if (customersChanged) {
    renderCustomers();
  }

  renderHUD();
}

// ==================== FLUJO DE PANTALLAS ====================
function startGame(mode, forceTutorial = false) {
  closeAllModals();
  el.blackoutOverlay.hidden = true;
  el.eventBanner.hidden = true;

  const shouldTutorial = forceTutorial || !progress.tutorialDone;
  game = createGameState(mode, shouldTutorial);
  lastTs = 0;

  el.screenHome.classList.remove('active');
  el.screenGame.classList.add('active');

  renderStaticKitchenControls();
  renderBudare();
  renderBoard();
  renderHUD();

  if (shouldTutorial) {
    spawnTutorialCustomer();
  } else {
    // Empezar con 1 solo cliente relajado entrando caminando
    spawnCustomer();
    game.nextSpawnIn = 7.0;
  }

  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(step);
}

function finishGame(title) {
  if (!game || game.over) return;
  game.over = true;
  game.running = false;
  cancelAnimationFrame(rafId);
  el.blackoutOverlay.hidden = true;
  el.tutorialBar.hidden = true;
  clearTutorialSpotlights();
  sound.playGameOver();

  progress.coins += game.coinsEarned;
  progress.totals.gamesPlayed += 1;
  progress.totals.arepasServed += game.arepasServed;
  progress.totals.blackoutsSurvived += game.blackoutsSurvived;

  const prevBest = progress.best[game.mode];
  const isNewRecord = game.score > prevBest.score && game.score > 0;
  if (isNewRecord) {
    progress.best[game.mode] = {
      score: game.score,
      arepas: game.arepasServed,
      maxCombo: game.maxCombo,
    };
  }
  saveProgress(progress);

  const city = getSelectedCity();
  el.resultsTitle.textContent = title;
  el.resultsRecordBadge.hidden = !isNewRecord;
  el.resultsCityTag.textContent = `Representando a ${city.name}`;
  el.resultsScore.textContent = String(game.score);
  el.statArepas.textContent = String(game.arepasServed);
  el.statCombo.textContent = `x${game.maxCombo}`;
  el.statCoins.textContent = `+${game.coinsEarned}`;
  el.statBlackouts.textContent = String(game.blackoutsSurvived);

  const modeTag = game.mode === 'rush' ? 'Modo Rush 90s' : 'Turno Infinito';
  const blackoutBit =
    game.blackoutsSurvived > 0
      ? ` y sobreviví ${game.blackoutsSurvived} bajón${game.blackoutsSurvived > 1 ? 'es' : ''} de luz ⚡`
      : '';
  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';
  const playUrlBit = isLocal ? '' : ` 👉 ${window.location.origin}${window.location.pathname}`;
  const shareText = `🫓 ¡Serví ${game.arepasServed} arepas (${game.score} pts, combo x${game.maxCombo})${blackoutBit} en Arepera Rush (${modeTag})! Representando a ${city.name} 🇻🇪 ¿Quién me supera?${playUrlBit}`;

  el.sharePreviewText.textContent = shareText;
  el.btnShareWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  el.btnCopyShare.dataset.shareText = shareText;
  el.btnCopyShare.textContent = '📋 Copiar reto';

  openModal(el.modalResults);
}

function goHome() {
  if (game) {
    game.running = false;
    game = null;
  }
  cancelAnimationFrame(rafId);
  closeAllModals();
  clearTutorialSpotlights();
  el.tutorialBar.hidden = true;
  el.blackoutOverlay.hidden = true;
  el.screenGame.classList.remove('active');
  el.screenHome.classList.add('active');
  refreshHomeUI();
}

function pauseGame() {
  if (!game || game.over) return;
  game.paused = true;
  openModal(el.modalPause);
}

function resumeGame() {
  if (!game) return;
  el.modalPause.hidden = true;
  el.modalRecipes.hidden = true;
  game.paused = false;
  lastTs = performance.now();
}

// ==================== DRAG & DROP INTERACTIVO ====================
function bindDragAndDrop() {
  // Iniciar drag desde el bowl de masa
  el.btnAddMasa.addEventListener('dragstart', (ev) => {
    dragPayload = { type: 'masa' };
    ev.dataTransfer.setData('text/plain', 'masa');
    ev.dataTransfer.effectAllowed = 'move';
  });

  // Iniciar drag desde una arepa dorada en el budare
  el.budareGrid.addEventListener('dragstart', (ev) => {
    const slotBtn = ev.target.closest('[data-budare-slot]');
    if (!slotBtn) return;
    const idx = Number(slotBtn.dataset.budareSlot);
    const slot = game?.budare[idx];
    if (!slot || (slot.state !== 'ready' && slot.state !== 'warning')) {
      ev.preventDefault();
      return;
    }
    dragPayload = { type: 'budare-arepa', idx };
    ev.dataTransfer.setData('text/plain', `budare:${idx}`);
    ev.dataTransfer.effectAllowed = 'move';
  });

  // Iniciar drag desde un ingrediente del baño maría
  el.ingredientsGrid.addEventListener('dragstart', (ev) => {
    const btn = ev.target.closest('[data-ingredient]');
    if (!btn) return;
    dragPayload = { type: 'ingredient', id: btn.dataset.ingredient };
    ev.dataTransfer.setData('text/plain', `ing:${btn.dataset.ingredient}`);
    ev.dataTransfer.effectAllowed = 'copy';
  });

  // Iniciar drag desde la arepa en la tabla hacia un cliente o el basurero
  el.boardArepaSlot.addEventListener('dragstart', (ev) => {
    if (!game || !game.board.hasArepa) {
      ev.preventDefault();
      return;
    }
    dragPayload = { type: 'board-arepa' };
    ev.dataTransfer.setData('text/plain', 'board-arepa');
    ev.dataTransfer.effectAllowed = 'move';
  });

  window.addEventListener('dragend', () => {
    dragPayload = null;
    document.querySelectorAll('.drop-hover').forEach((n) => n.classList.remove('drop-hover'));
  });

  // Zona de drop: Budare (recibe masa)
  el.budareGrid.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'masa') {
      ev.preventDefault();
      el.budareGrid.classList.add('drop-hover');
    }
  });
  el.budareGrid.addEventListener('dragleave', () => {
    el.budareGrid.classList.remove('drop-hover');
  });
  el.budareGrid.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.budareGrid.classList.remove('drop-hover');
    if (dragPayload?.type === 'masa') {
      const slotBtn = ev.target.closest('[data-budare-slot]');
      addMasaToSlot(slotBtn ? Number(slotBtn.dataset.budareSlot) : -1);
    }
  });

  // Zona de drop: Tabla de madera (recibe arepa dorada del budare o ingredientes)
  el.prepBoardDrop.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'budare-arepa' || dragPayload?.type === 'ingredient') {
      ev.preventDefault();
      el.prepBoardDrop.classList.add('drop-hover');
    }
  });
  el.prepBoardDrop.addEventListener('dragleave', () => {
    el.prepBoardDrop.classList.remove('drop-hover');
  });
  el.prepBoardDrop.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.prepBoardDrop.classList.remove('drop-hover');
    if (dragPayload?.type === 'budare-arepa') {
      interactBudareSlot(dragPayload.idx);
    } else if (dragPayload?.type === 'ingredient') {
      toggleIngredient(dragPayload.id, true);
    }
  });

  // Zona de drop: Clientes en la barra (recibe arepa armada de la tabla)
  el.customersRow.addEventListener('dragover', (ev) => {
    if (dragPayload?.type !== 'board-arepa') return;
    const spot = ev.target.closest('[data-customer-slot]');
    if (!spot) return;
    ev.preventDefault();
    const actor = spot.querySelector('.customer-actor');
    if (actor) actor.classList.add('drop-hover');
  });
  el.customersRow.addEventListener('dragleave', (ev) => {
    const spot = ev.target.closest('[data-customer-slot]');
    const actor = spot?.querySelector('.customer-actor');
    if (actor) actor.classList.remove('drop-hover');
  });
  el.customersRow.addEventListener('drop', (ev) => {
    ev.preventDefault();
    document.querySelectorAll('.customer-actor.drop-hover').forEach((n) =>
      n.classList.remove('drop-hover')
    );
    const spot = ev.target.closest('[data-customer-slot]');
    if (spot && dragPayload?.type === 'board-arepa') {
      deliverToCustomer(Number(spot.dataset.customerSlot));
    }
  });

  // Zona de drop: Basurero
  el.btnTrashBoard.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'board-arepa' || dragPayload?.type === 'budare-arepa') {
      ev.preventDefault();
      el.btnTrashBoard.classList.add('drop-hover');
    }
  });
  el.btnTrashBoard.addEventListener('dragleave', () => {
    el.btnTrashBoard.classList.remove('drop-hover');
  });
  el.btnTrashBoard.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.btnTrashBoard.classList.remove('drop-hover');
    if (dragPayload?.type === 'board-arepa') {
      clearBoard();
    } else if (dragPayload?.type === 'budare-arepa') {
      game.budare[dragPayload.idx] = { state: 'empty', timer: 0 };
      sound.playTrash();
      renderBudare();
    }
  });
}

// ==================== EVENTOS DOM ====================
function bindEvents() {
  el.citySelect.addEventListener('change', () => {
    progress.city = el.citySelect.value;
    saveProgress(progress);
  });

  el.btnPlayRush.addEventListener('click', () => startGame('rush', false));
  el.btnPlaySurvival.addEventListener('click', () => startGame('survival', false));
  el.btnOpenTutorial.addEventListener('click', () => startGame('rush', true));
  el.btnSkipTutorial.addEventListener('click', () => finishTutorialAndBeginShift(true));

  const toggleMute = () => {
    progress.muted = !progress.muted;
    sound.setMuted(progress.muted);
    saveProgress(progress);
    updateMuteButtons();
  };
  el.btnHomeMute.addEventListener('click', toggleMute);
  el.btnGameMute.addEventListener('click', toggleMute);

  el.btnOpenRecipes.addEventListener('click', () => {
    renderRecipesModal();
    openModal(el.modalRecipes);
  });

  el.btnGameRecipes.addEventListener('click', () => {
    if (game && !game.over) game.paused = true;
    renderRecipesModal();
    openModal(el.modalRecipes);
  });

  el.btnOpenShop.addEventListener('click', () => {
    renderShopModal();
    openModal(el.modalShop);
  });

  el.btnPause.addEventListener('click', pauseGame);
  el.btnResume.addEventListener('click', resumeGame);
  el.btnResumeX.addEventListener('click', resumeGame);
  el.btnRestart.addEventListener('click', () => startGame(game ? game.mode : 'rush', false));
  el.btnPauseRecipes.addEventListener('click', () => {
    el.modalPause.hidden = true;
    renderRecipesModal();
    openModal(el.modalRecipes);
  });
  el.btnQuitHome.addEventListener('click', goHome);

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasInGame = game && !game.over && el.screenGame.classList.contains('active');
      const wasResultsOpen = game && game.over && el.screenGame.classList.contains('active');
      closeAllModals();
      if (wasInGame) {
        game.paused = false;
        lastTs = performance.now();
      } else if (wasResultsOpen) {
        openModal(el.modalResults);
      } else {
        refreshHomeUI();
      }
    });
  });

  document.querySelectorAll('[data-shop-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeShopTab = tab.dataset.shopTab;
      document.querySelectorAll('[data-shop-tab]').forEach((t) =>
        t.classList.toggle('active', t.dataset.shopTab === activeShopTab)
      );
      el.shopUpgradesList.hidden = activeShopTab !== 'upgrades';
      el.shopThemesList.hidden = activeShopTab !== 'themes';
    });
  });

  el.modalShop.addEventListener('click', (ev) => {
    const upgBtn = ev.target.closest('[data-buy-upgrade]');
    if (upgBtn) {
      const id = upgBtn.dataset.buyUpgrade;
      const item = UPGRADES.find((u) => u.id === id);
      const lvl = progress.upgrades[id] || 0;
      if (!item || lvl >= item.maxLevel) return;
      const cost = item.costs[lvl];
      if (progress.coins < cost) return;
      progress.coins -= cost;
      progress.upgrades[id] = lvl + 1;
      saveProgress(progress);
      sound.playBuy();
      renderShopModal();
      refreshHomeUI();
      return;
    }

    const themeBtn = ev.target.closest('[data-select-theme]');
    if (themeBtn) {
      const id = themeBtn.dataset.selectTheme;
      const theme = THEMES.find((t) => t.id === id);
      if (!theme) return;
      const owned = progress.unlockedThemes.includes(id);
      if (!owned) {
        if (progress.coins < theme.cost) return;
        progress.coins -= theme.cost;
        progress.unlockedThemes.push(id);
      }
      progress.theme = id;
      saveProgress(progress);
      sound.playBuy();
      applyTheme();
      renderShopModal();
      refreshHomeUI();
    }
  });

  el.btnPlayAgain.addEventListener('click', () => startGame(game ? game.mode : 'rush', false));
  el.btnResultsShop.addEventListener('click', () => {
    el.modalResults.hidden = true;
    renderShopModal();
    openModal(el.modalShop);
  });
  el.btnResultsHome.addEventListener('click', goHome);

  el.btnCopyShare.addEventListener('click', async () => {
    const text = el.btnCopyShare.dataset.shareText || '';
    try {
      await navigator.clipboard.writeText(text);
      el.btnCopyShare.textContent = '✓ ¡Copiado!';
    } catch {
      el.btnCopyShare.textContent = 'Texto listo arriba';
    }
  });

  el.btnAddMasa.addEventListener('click', () => addMasaToSlot(-1));
  el.btnTrashBoard.addEventListener('click', clearBoard);

  el.budareGrid.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-budare-slot]');
    if (!btn) return;
    interactBudareSlot(Number(btn.dataset.budareSlot));
  });

  el.ingredientsGrid.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-ingredient]');
    if (!btn) return;
    toggleIngredient(btn.dataset.ingredient);
  });

  el.drinksGrid.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-drink]');
    if (!btn) return;
    selectDrink(btn.dataset.drink);
  });

  el.customersRow.addEventListener('click', (ev) => {
    const spot = ev.target.closest('[data-customer-slot]');
    if (!spot) return;
    deliverToCustomer(Number(spot.dataset.customerSlot));
  });

  el.customersRow.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const spot = ev.target.closest('[data-customer-slot]');
    if (!spot) return;
    ev.preventDefault();
    deliverToCustomer(Number(spot.dataset.customerSlot));
  });

  // Auto-pausar si el usuario cambia de pestaña o minimiza en móvil
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && game.running && !game.paused && !game.over) {
      pauseGame();
    }
  });

  // Linterna del Bajón de Luz
  const moveFlashlight = (clientX, clientY) => {
    if (!game || game.blackoutLeft <= 0) return;
    el.blackoutOverlay.style.setProperty('--light-x', `${clientX}px`);
    el.blackoutOverlay.style.setProperty('--light-y', `${clientY}px`);
  };
  window.addEventListener('pointermove', (ev) => moveFlashlight(ev.clientX, ev.clientY));
  window.addEventListener(
    'touchmove',
    (ev) => {
      if (ev.touches[0]) moveFlashlight(ev.touches[0].clientX, ev.touches[0].clientY);
    },
    { passive: true }
  );

  // Atajos de teclado
  window.addEventListener('keydown', (ev) => {
    if (!game || !game.running || game.over) return;
    if (ev.key === 'Escape') {
      if (game.paused) resumeGame();
      else pauseGame();
      return;
    }
    if (game.paused) return;

    const k = ev.key.toLowerCase();
    if (k === 'm') {
      ev.preventDefault();
      addMasaToSlot(-1);
      return;
    }
    if (ev.code === 'Space') {
      ev.preventDefault();
      quickActionSpace();
      return;
    }
    if (k === 'backspace' || k === 'delete') {
      ev.preventDefault();
      clearBoard();
      return;
    }
    if (k === 'q') {
      selectDrink('malta');
      return;
    }
    if (k === 'e') {
      selectDrink('papelon');
      return;
    }
    const ing = INGREDIENT_LIST.find((i) => i.key === k);
    if (ing) {
      toggleIngredient(ing.id);
    }
  });

  bindDragAndDrop();
}

// ==================== ARRANQUE ====================
bindEvents();
refreshHomeUI();
