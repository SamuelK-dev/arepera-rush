import {
  ALBUM_CARDS,
  CAMPAIGN_DAYS,
  CITIES,
  CUSTOMERS,
  DRINKS,
  DRINK_LIST,
  INGREDIENTS,
  INGREDIENT_LIST,
  RECIPES,
  THEMES,
  UPGRADES,
  VIVO_CUSTOMER,
  generateOrderRecipe,
  matchRecipeName,
} from './data.js';
import { sound } from './audio.js';
import { loadProgress, saveProgress } from './storage.js';
import { createSeededRng, getTodayDailyChallenge } from './daily.js';
import { fetchCityStandings, recordCityContribution } from './leaderboard.js';
import {
  MONETIZATION_CONFIG,
  PREMIUM_PRODUCTS,
  consumePaidQueryParam,
  grantProductEntitlement,
  isProductOwned,
  showRewardedAd,
} from './monetization.js';
import {
  renderArepaSVG,
  renderCustomerAvatar,
  renderDrinkSVG,
  renderIngredientIcon,
  renderMasaBowlSVG,
  renderTequenoIcon,
} from './renderers.js';

const RUSH_DURATION = 90;
const DAILY_DURATION = 90;
const MAX_LIVES = 3;
const CUSTOMER_SLOTS = 3;

const progress = loadProgress();
sound.setMuted(progress.muted);
sound.setMusicMuted(progress.musicMuted);
sound.setMusicVolume(progress.musicVolume ?? 0.85);
sound.setSfxVolume(progress.sfxVolume ?? 0.85);

// ==================== REFERENCIAS DOM ====================
const el = {
  screenHome: document.getElementById('screen-home'),
  screenGame: document.getElementById('screen-game'),
  homeHeroArepa: document.getElementById('home-hero-arepa'),
  nicknameInput: document.getElementById('nickname-input'),
  citySelect: document.getElementById('city-select'),
  homeCoins: document.getElementById('home-coins'),
  homeVipPill: document.getElementById('home-vip-pill'),
  btnInstallPwa: document.getElementById('btn-install-pwa'),
  campaignProgressLabel: document.getElementById('campaign-progress-label'),
  dailyTitleLabel: document.getElementById('daily-title-label'),
  dailySubLabel: document.getElementById('daily-sub-label'),
  bestRushLabel: document.getElementById('best-rush-label'),
  bestSurvivalLabel: document.getElementById('best-survival-label'),
  homeAlbumCount: document.getElementById('home-album-count'),
  btnOpenCampaign: document.getElementById('btn-open-campaign'),
  btnPlayDaily: document.getElementById('btn-play-daily'),
  btnPlayRush: document.getElementById('btn-play-rush'),
  btnPlaySurvival: document.getElementById('btn-play-survival'),
  btnOpenTutorial: document.getElementById('btn-open-tutorial'),
  btnOpenShop: document.getElementById('btn-open-shop'),
  btnOpenAlbum: document.getElementById('btn-open-album'),
  btnOpenCities: document.getElementById('btn-open-cities'),
  btnOpenRecipes: document.getElementById('btn-open-recipes'),
  btnHomeMusic: document.getElementById('btn-home-music'),
  btnHomeMute: document.getElementById('btn-home-mute'),
  homeMusicIcon: document.getElementById('home-music-icon'),
  homeMusicSub: document.getElementById('home-music-sub'),
  homeMuteIcon: document.getElementById('home-mute-icon'),
  homeMuteSub: document.getElementById('home-mute-sub'),

  hudCity: document.getElementById('hud-city'),
  hudTimerBox: document.getElementById('hud-timer-box'),
  hudTimerIcon: document.getElementById('hud-timer-icon'),
  hudTimer: document.getElementById('hud-timer'),
  hudScoreLabel: document.getElementById('hud-score-label'),
  hudScore: document.getElementById('hud-score'),
  hudGoal: document.getElementById('hud-goal'),
  hudCombo: document.getElementById('hud-combo'),
  hudBoost: document.getElementById('hud-boost'),
  hudCoins: document.getElementById('hud-coins'),
  hudLives: document.getElementById('hud-lives'),
  btnPause: document.getElementById('btn-pause'),
  btnGameRecipes: document.getElementById('btn-game-recipes'),
  btnGameMusic: document.getElementById('btn-game-music'),
  btnGameMute: document.getElementById('btn-game-mute'),

  eventBanner: document.getElementById('event-banner'),
  tutorialBar: document.getElementById('tutorial-bar'),
  tutorialStepPill: document.getElementById('tutorial-step-pill'),
  tutorialStepText: document.getElementById('tutorial-step-text'),
  btnSkipTutorial: document.getElementById('btn-skip-tutorial'),

  rainOverlay: document.getElementById('rain-overlay'),
  windowTv: document.getElementById('window-tv'),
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
  btnFryer: document.getElementById('btn-fryer'),
  fryerIcon: document.getElementById('fryer-icon'),
  fryerLabel: document.getElementById('fryer-label'),
  fryerSub: document.getElementById('fryer-sub'),
  fryerProgress: document.getElementById('fryer-progress'),
  fryerProgressFill: document.getElementById('fryer-progress-fill'),
  drinksGrid: document.getElementById('drinks-grid'),
  ingredientsGrid: document.getElementById('ingredients-grid'),
  blackoutOverlay: document.getElementById('blackout-overlay'),
  fxLayer: document.getElementById('fx-layer'),

  modalCampaign: document.getElementById('modal-campaign'),
  campaignDaysList: document.getElementById('campaign-days-list'),
  modalAlbum: document.getElementById('modal-album'),
  albumProgressPill: document.getElementById('album-progress-pill'),
  albumGrid: document.getElementById('album-grid'),
  modalCities: document.getElementById('modal-cities'),
  citiesModeNote: document.getElementById('cities-mode-note'),
  citiesStandingsList: document.getElementById('cities-standings-list'),
  modalRecipes: document.getElementById('modal-recipes'),
  recipesList: document.getElementById('recipes-list'),
  modalShop: document.getElementById('modal-shop'),
  shopCoins: document.getElementById('shop-coins'),
  shopUpgradesList: document.getElementById('shop-upgrades-list'),
  shopThemesList: document.getElementById('shop-themes-list'),
  shopVipList: document.getElementById('shop-vip-list'),
  modalPause: document.getElementById('modal-pause'),
  btnResume: document.getElementById('btn-resume'),
  btnResumeX: document.getElementById('btn-resume-x'),
  btnPauseAudio: document.getElementById('btn-pause-audio'),
  btnRestart: document.getElementById('btn-restart'),
  btnPauseRecipes: document.getElementById('btn-pause-recipes'),
  btnQuitHome: document.getElementById('btn-quit-home'),

  modalAudio: document.getElementById('modal-audio'),
  sliderMusic: document.getElementById('slider-music'),
  sliderSfx: document.getElementById('slider-sfx'),
  labelMusicVol: document.getElementById('label-music-vol'),
  labelSfxVol: document.getElementById('label-sfx-vol'),
  btnTestSfx: document.getElementById('btn-test-sfx'),
  btnMuteAll: document.getElementById('btn-mute-all'),

  modalResults: document.getElementById('modal-results'),
  resultsTitle: document.getElementById('results-title'),
  resultsRecordBadge: document.getElementById('results-record-badge'),
  resultsCityTag: document.getElementById('results-city-tag'),
  resultsScore: document.getElementById('results-score'),
  statArepas: document.getElementById('stat-arepas'),
  statCombo: document.getElementById('stat-combo'),
  statCoins: document.getElementById('stat-coins'),
  statBlackouts: document.getElementById('stat-blackouts'),
  btnDoubleCoins: document.getElementById('btn-double-coins'),
  sharePreviewText: document.getElementById('share-preview-text'),
  btnShareWhatsapp: document.getElementById('btn-share-whatsapp'),
  btnCopyShare: document.getElementById('btn-copy-share'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  btnResultsShop: document.getElementById('btn-results-shop'),
  btnResultsHome: document.getElementById('btn-results-home'),

  modalRevive: document.getElementById('modal-revive'),
  reviveDesc: document.getElementById('revive-desc'),
  btnReviveAd: document.getElementById('btn-revive-ad'),
  btnReviveSkip: document.getElementById('btn-revive-skip'),

  modalAd: document.getElementById('modal-ad'),
  adDemoTitle: document.getElementById('ad-demo-title'),
  adDemoFill: document.getElementById('ad-demo-fill'),
  adDemoCountdown: document.getElementById('ad-demo-countdown'),
  btnAdCancel: document.getElementById('btn-ad-cancel'),

  modalCheckoutPreview: document.getElementById('modal-checkout-preview'),
  checkoutPreviewTitle: document.getElementById('checkout-preview-title'),
  checkoutPreviewDesc: document.getElementById('checkout-preview-desc'),
  btnCheckoutSimulate: document.getElementById('btn-checkout-simulate'),
};

// ==================== ESTADO DE PARTIDA ====================
let game = null;
let rafId = null;
let lastTs = 0;
let activeShopTab = 'upgrades';
let bannerTimeout = null;
let dragPayload = null;
let lastStartOpts = { mode: 'rush', campaignDay: null };
let pendingCheckoutProductId = null;
let activeDemoAdTimer = null;
let activeDemoAdCancel = null;
let lastRunTotalCoins = 0;
let doubledCoinsThisRun = false;

function createGameState(mode, { withTutorial = false, campaignDay = null } = {}) {
  const slotCount = 2 + (progress.upgrades.budareSlots || 0);
  const daily = mode === 'daily' ? getTodayDailyChallenge() : null;
  const dayCfg =
    mode === 'campaign'
      ? CAMPAIGN_DAYS.find((d) => d.day === campaignDay) || CAMPAIGN_DAYS[0]
      : null;

  const rng = mode === 'daily' ? createSeededRng(`arepera_${daily.dateKey}`) : Math.random;
  const duration =
    mode === 'campaign'
      ? dayCfg.duration
      : mode === 'daily'
        ? DAILY_DURATION
        : mode === 'rush'
          ? RUSH_DURATION
          : 0;

  return {
    mode, // 'rush' | 'survival' | 'campaign' | 'daily'
    dayCfg,
    daily,
    rng,
    allowTequenos: dayCfg ? dayCfg.allowTequenos : true,
    allowDelivery: dayCfg ? dayCfg.allowDelivery : true,
    allowVivo: dayCfg ? dayCfg.allowVivo : true,
    allowedEvents: dayCfg ? dayCfg.events : ['blackout', 'rain', 'baseball'],
    tutorialActive: withTutorial,
    tutorialStep: withTutorial ? 1 : 0,
    running: true,
    paused: false,
    over: false,
    elapsed: 0,
    timeLeft: duration,
    score: 0,
    coinsEarned: 0,
    arepasServed: 0,
    combo: 0,
    maxCombo: 0,
    lives: MAX_LIVES,
    reviveUsed: false,
    viralBoostLeft: 0,
    rainLeft: daily?.alwaysRain ? 999 : 0,
    baseballLeft: daily?.alwaysBaseball ? 999 : 0,
    blackoutLeft: 0,
    nextEventAt: 26 + rng() * 10,
    nextVivoAt: 34 + rng() * 14,
    blackoutsSurvived: 0,
    nextSpawnIn: 6.2,
    customerSeq: 1,
    customers: Array.from({ length: CUSTOMER_SLOTS }, () => null),
    budare: Array.from({ length: slotCount }, () => ({
      state: 'empty',
      timer: 0,
    })),
    fryer: {
      state: 'empty', // empty | frying | ready
      timer: 0,
    },
    board: {
      hasArepa: false,
      ingredients: new Set(),
      drink: null,
      hasTequenos: false,
    },
  };
}

function getCookDuration() {
  const lvl = progress.upgrades.budareSpeed || 0;
  return Math.max(1.4, 2.8 * Math.pow(0.84, lvl));
}

function getFryDuration() {
  const lvl = progress.upgrades.freidoraTurbo || 0;
  return Math.max(1.3, 2.6 * Math.pow(0.75, lvl));
}

function getBurnThresholds() {
  const lvl = progress.upgrades.budareSpeed || 0;
  return {
    readyHold: 8.5 + lvl * 1.2,
    warnHold: 3.5 + lvl * 0.6,
  };
}

function getTipMultiplier() {
  const lvl = progress.upgrades.salsaSecreta || 0;
  const vipMult = progress.isVip ? 1.5 : 1.0;
  return (1 + lvl * 0.2) * vipMult;
}

function getSelectedCity() {
  return CITIES.find((c) => c.id === progress.city) || CITIES[0];
}

// ==================== ÁLBUM COLECCIONABLE ====================
function unlockCard(cardId) {
  if (!cardId || progress.unlockedCards.includes(cardId)) return;
  const card = ALBUM_CARDS.find((c) => c.id === cardId);
  if (!card) return;
  progress.unlockedCards.push(cardId);
  saveProgress(progress);
  sound.playUnlock();
  showToastFX(`🃏 ¡Carta desbloqueada: ${card.title}!`, 'gold', el.hudScore);
}

// ==================== INICIALIZACIÓN UI ====================
function applyTheme() {
  document.body.dataset.theme = progress.theme || 'clasica';
}

function updateMuteButtons() {
  const sfxOff = Boolean(progress.muted) || (progress.sfxVolume ?? 0.85) <= 0;
  const musicOff = Boolean(progress.musicMuted) || (progress.musicVolume ?? 0.85) <= 0;

  const icon = sfxOff && musicOff ? '🔇' : '🔊';
  el.btnGameMute.textContent = icon;
  if (el.homeMuteIcon) el.homeMuteIcon.textContent = icon;

  el.btnGameMusic.textContent = '🎵';
  if (el.homeMusicIcon) el.homeMusicIcon.textContent = musicOff ? '🔇' : '🎵';
  el.btnHomeMusic.classList.toggle('btn-music-off', musicOff);
  el.btnGameMusic.classList.toggle('btn-music-off', musicOff);

  const mPct = musicOff ? 0 : Math.round((progress.musicVolume ?? 0.85) * 100);
  const sPct = sfxOff ? 0 : Math.round((progress.sfxVolume ?? 0.85) * 100);
  if (el.homeMusicSub) el.homeMusicSub.textContent = musicOff ? 'Silenciada' : `Activa (${mPct}%)`;
  if (el.homeMuteSub) el.homeMuteSub.textContent = sfxOff ? 'Silenciado' : `Volumen ${sPct}%`;
  el.sliderMusic.value = String(mPct);
  el.sliderSfx.value = String(sPct);
  el.labelMusicVol.textContent = `${mPct}%`;
  el.labelSfxVol.textContent = `${sPct}%`;
  el.btnMuteAll.textContent = sfxOff && musicOff ? '🔊 Activar todo' : '🔇 Silenciar todo';
}

function syncMusicMood() {
  if (progress.musicMuted) return;
  if (!game || !game.running || game.over) {
    sound.setMusicMood('menu');
    return;
  }
  if (game.blackoutLeft > 0) {
    sound.setMusicMood('blackout');
    return;
  }
  const urgentClock = game.mode !== 'survival' && !game.tutorialActive && game.timeLeft <= 15;
  if (urgentClock || game.baseballLeft > 0 || game.viralBoostLeft > 0) {
    sound.setMusicMood('urgent');
    return;
  }
  sound.setMusicMood('normal');
}

function refreshHomeUI() {
  applyTheme();
  updateMuteButtons();
  el.homeCoins.textContent = String(progress.coins);
  el.homeVipPill.hidden = !progress.isVip;
  el.bestRushLabel.textContent = `Récord: ${progress.best.rush.score}`;
  el.bestSurvivalLabel.textContent = `Récord: ${progress.best.survival.score}`;
  el.homeAlbumCount.textContent = `${progress.unlockedCards.length}/${ALBUM_CARDS.length}`;

  const nextDayNum = Math.min(progress.campaignDayUnlocked || 1, CAMPAIGN_DAYS.length);
  const nextDay = CAMPAIGN_DAYS.find((d) => d.day === nextDayNum) || CAMPAIGN_DAYS[0];
  el.campaignProgressLabel.textContent = nextDay.title;

  const daily = getTodayDailyChallenge();
  const todayBest = progress.dailyBest[daily.dateKey];
  el.dailyTitleLabel.textContent = `${daily.icon} Reto Diario`;
  el.dailySubLabel.textContent = todayBest
    ? `${daily.title} · Hoy: ${todayBest.score} pts`
    : daily.title;

  if (el.citySelect.options.length === 0) {
    CITIES.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city.id;
      opt.textContent = city.name;
      el.citySelect.appendChild(opt);
    });
  }
  el.citySelect.value = progress.city;
  el.nicknameInput.value = progress.nickname || '';

  el.homeHeroArepa.innerHTML = `
    <img src="./assets/hero-arepas.webp" class="hero-art-img" alt="Arepas Reina Pepiada y Pabellón con Malta" draggable="false" />
  `;
}

function renderCampaignModal() {
  const unlocked = progress.campaignDayUnlocked || 1;
  el.campaignDaysList.innerHTML = CAMPAIGN_DAYS.map((d) => {
    const isUnlocked = d.day <= unlocked;
    const stars = progress.campaignStars[d.day] || 0;
    const starsHtml = stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : 'Sin completar';
    return `
      <div class="shop-item">
        <div class="shop-item-main">
          <div class="shop-item-title">${isUnlocked ? '🫓' : '🔒'} ${d.title}</div>
          <p class="shop-item-desc">${d.subtitle} · Meta: <strong>${d.goalArepas} arepas</strong> (+🪙${d.rewardCoins})</p>
          <div class="campaign-card-stars">${starsHtml}</div>
        </div>
        <button
          class="${isUnlocked ? 'btn-primary' : 'btn-tile'}"
          data-start-campaign-day="${d.day}"
          ${isUnlocked ? '' : 'disabled'}
          type="button"
        >${isUnlocked ? '▶ Jugar' : 'Bloqueado'}</button>
      </div>`;
  }).join('');
}

function renderAlbumModal() {
  el.albumProgressPill.textContent = `${progress.unlockedCards.length} / ${ALBUM_CARDS.length}`;
  el.albumGrid.innerHTML = ALBUM_CARDS.map((card) => {
    const owned = progress.unlockedCards.includes(card.id);
    const thumb = card.icon
      ? `<img src="${card.icon}" alt="${owned ? card.title : 'Bloqueada'}" />`
      : `<span>${card.emoji}</span>`;
    return `
      <div class="album-card ${owned ? '' : 'locked'}">
        <div class="album-thumb">${thumb}</div>
        <div class="album-meta">
          <span class="album-cat">${card.category}</span>
          <strong>${owned ? card.title : '???'}</strong>
          <p>${owned ? card.desc : 'Juega partidas para descubrir esta carta.'}</p>
        </div>
      </div>`;
  }).join('');
}

async function renderCitiesModal() {
  el.citiesStandingsList.innerHTML = '<p class="modal-tip">Cargando marcador semanal...</p>';
  const standings = await fetchCityStandings();
  const maxArepas = Math.max(1, standings[0]?.arepas || 1);
  const isLive = standings[0]?.isLive;

  el.citiesModeNote.textContent = isLive
    ? '🌐 Marcador global en vivo esta semana. ¡Cada arepa cuenta para tu ciudad!'
    : '🏆 Marcador semanal de tu dispositivo + tabla comunitaria. Cada arepa que sirves suma directo a tu ciudad.';

  el.citiesStandingsList.innerHTML = standings
    .map((row, idx) => {
      const pct = Math.max(6, Math.round((row.arepas / maxArepas) * 100));
      const isMine = row.id === progress.city;
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`;
      const myBit = row.userContribution > 0 ? ` (tú: +${row.userContribution})` : '';
      return `
        <div class="city-rank-row ${isMine ? 'is-mine' : ''}">
          <div class="city-rank-pos">${medal}</div>
          <div class="city-rank-main">
            <div class="city-rank-top">
              <span>${row.name}${isMine ? ' · Tu ciudad' : ''}</span>
              <span>🫓 ${row.arepas.toLocaleString('es-VE')}${myBit}</span>
            </div>
            <div class="city-rank-bar">
              <div class="city-rank-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>`;
    })
    .join('');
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

  // Pestaña 3: VIP, Packs y Cofre Gratis por Anuncio
  const now = Date.now();
  const elapsedMs = now - (progress.lastShopAdAt || 0);
  const cooldownLeftSec = Math.max(
    0,
    Math.ceil((MONETIZATION_CONFIG.shopBonusCooldownMs - elapsedMs) / 1000)
  );
  const adReady = cooldownLeftSec <= 0;

  const freeBonusCard = `
    <div class="shop-item vip-featured">
      <div class="shop-item-main">
        <div class="shop-item-title">🎁 Cofre Gratis del Budare <span class="vip-tag">GRATIS</span></div>
        <p class="shop-item-desc">Mira un anuncio corto y llévate <strong>+${MONETIZATION_CONFIG.shopBonusCoins} 🪙</strong> al instante.</p>
      </div>
      <button
        class="${adReady ? 'btn-primary' : 'btn-tile'}"
        data-shop-free-ad
        ${adReady ? '' : 'disabled'}
        type="button"
      >${adReady ? `🎬 +${MONETIZATION_CONFIG.shopBonusCoins} 🪙` : `⏱ ${cooldownLeftSec}s`}</button>
    </div>`;

  const premiumCards = PREMIUM_PRODUCTS.map((p) => {
    const owned = p.oneTime && isProductOwned(progress, p.id);
    return `
      <div class="shop-item ${p.badge ? 'vip-featured' : ''}">
        <div class="shop-item-main">
          <div class="shop-item-title">${p.icon} ${p.name} ${p.badge ? `<span class="vip-tag">${p.badge}</span>` : ''}</div>
          <p class="shop-item-desc">${p.desc}</p>
        </div>
        <button
          class="${owned ? 'btn-secondary' : 'btn-primary'}"
          data-buy-premium="${p.id}"
          ${owned ? 'disabled' : ''}
          type="button"
        >${owned ? '✓ Activo' : p.price}</button>
      </div>`;
  }).join('');

  el.shopVipList.innerHTML = freeBonusCard + premiumCards;
}

function openModal(modalEl) {
  modalEl.hidden = false;
}

function closeAllModals() {
  el.modalCampaign.hidden = true;
  el.modalAlbum.hidden = true;
  el.modalCities.hidden = true;
  el.modalRecipes.hidden = true;
  el.modalShop.hidden = true;
  el.modalPause.hidden = true;
  el.modalAudio.hidden = true;
  el.modalRevive.hidden = true;
  el.modalAd.hidden = true;
  el.modalCheckoutPreview.hidden = true;
  el.modalResults.hidden = true;
}

function runRewardedAd(placement, titleText) {
  return showRewardedAd({
    placement,
    onDemoPlayer: (_place, resolve) => {
      if (activeDemoAdTimer) clearInterval(activeDemoAdTimer);
      el.adDemoTitle.textContent = titleText;
      el.adDemoFill.style.width = '0%';
      el.adDemoCountdown.textContent = 'Recompensa en 4s...';
      openModal(el.modalAd);

      const totalMs = 3600;
      const start = performance.now();

      activeDemoAdCancel = () => {
        clearInterval(activeDemoAdTimer);
        activeDemoAdTimer = null;
        activeDemoAdCancel = null;
        el.modalAd.hidden = true;
        resolve(false);
      };

      activeDemoAdTimer = setInterval(() => {
        const elapsed = performance.now() - start;
        const pct = Math.min(100, (elapsed / totalMs) * 100);
        const secsLeft = Math.max(0, Math.ceil((totalMs - elapsed) / 1000));
        el.adDemoFill.style.width = `${pct.toFixed(1)}%`;
        el.adDemoCountdown.textContent = secsLeft > 0 ? `Recompensa en ${secsLeft}s...` : '✓ ¡Recompensa lista!';

        if (elapsed >= totalMs) {
          clearInterval(activeDemoAdTimer);
          activeDemoAdTimer = null;
          activeDemoAdCancel = null;
          el.modalAd.hidden = true;
          resolve(true);
        }
      }, 80);
    },
  });
}

// ==================== CONTROLES ESTÁTICOS DE COCINA ====================
function renderStaticKitchenControls() {
  el.masaBowlSvg.innerHTML = renderMasaBowlSVG(56);
  el.fryerIcon.innerHTML = renderTequenoIcon(30);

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

// ==================== FREIDORA DE TEQUEÑOS ====================
function renderFryer() {
  if (!game) return;
  const visible = game.allowTequenos && !game.tutorialActive;
  el.btnFryer.hidden = !visible;
  if (!visible) return;

  const { state } = game.fryer;
  const onBoard = game.board.hasTequenos;

  el.btnFryer.classList.toggle('frying', state === 'frying');
  el.btnFryer.classList.toggle('ready', state === 'ready');
  el.btnFryer.classList.toggle('on-board', onBoard && state === 'empty');

  if (state === 'frying') {
    el.fryerLabel.textContent = 'Friendo...';
    el.fryerSub.textContent = 'Aceite caliente';
    el.fryerProgress.hidden = false;
  } else if (state === 'ready') {
    el.fryerLabel.textContent = '✓ ¡Listos!';
    el.fryerSub.textContent = 'Toca pa servir';
    el.fryerProgress.hidden = true;
  } else if (onBoard) {
    el.fryerLabel.textContent = 'En bandeja';
    el.fryerSub.textContent = '✓ Listos';
    el.fryerProgress.hidden = true;
  } else {
    el.fryerLabel.textContent = 'Tequeños';
    el.fryerSub.textContent = 'Freír · F';
    el.fryerProgress.hidden = true;
  }
}

function interactFryer() {
  if (!game || !game.running || game.paused || !game.allowTequenos || game.tutorialActive) return;

  if (game.fryer.state === 'empty') {
    if (game.board.hasTequenos) {
      showToastFX('¡Ya tienes tequeños en bandeja!', 'gold', el.btnFryer);
      return;
    }
    game.fryer = { state: 'frying', timer: 0 };
    sound.playFry();
    renderFryer();
    return;
  }

  if (game.fryer.state === 'frying') {
    showToastFX('Todavía se están dorando...', 'gold', el.btnFryer);
    return;
  }

  if (game.fryer.state === 'ready') {
    if (game.board.hasTequenos) {
      showToastFX('¡Ya tienes tequeños en bandeja!', 'bad', el.boardDrinkSlot);
      return;
    }
    game.fryer = { state: 'empty', timer: 0 };
    game.board.hasTequenos = true;
    sound.playPop(3);
    renderFryer();
    renderBoard();
  }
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
      el.tutorialStepText.textContent = `Arma una Pelúa: toca (o arrastra a la tabla) en ${missing.join(' y ')}.`;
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
      '¡Pelúa lista! Toca a El Pana en la barra (o arrastra la arepa hacia él) para entregarla.';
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

  game.elapsed = 0;
  game.timeLeft = game.dayCfg ? game.dayCfg.duration : game.mode === 'daily' ? DAILY_DURATION : game.mode === 'rush' ? RUSH_DURATION : 0;
  game.nextSpawnIn = 1.4;
  game.nextEventAt = 26 + game.rng() * 10;

  renderFryer();
  applyEnvironmentalOverlays();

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
  if (!game || !customer || customer.leaving || customer.isVivo) return false;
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
  if (customer.wantsTequenos && !game.board.hasTequenos) {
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
    wantsTequenos: false,
    line: '¡Épale! Dame una Pelúa pa practicar',
    patience: 999,
    maxPatience: 999,
    mood: 'happy',
    anim: 'entering-left',
    enterConsumed: false,
    leaving: false,
    isVivo: false,
  };
  renderCustomers();
  scheduleClearEnterAnim(1, game.customers[1].uid);
}

function spawnVivoCustomer() {
  if (!game || !game.allowVivo) return;
  const emptyIndexes = [];
  game.customers.forEach((c, idx) => {
    if (!c) emptyIndexes.push(idx);
  });
  if (emptyIndexes.length === 0) return;

  const slotIndex = emptyIndexes[Math.floor(game.rng() * emptyIndexes.length)];
  const uid = game.customerSeq++;
  game.customers[slotIndex] = {
    uid,
    template: VIVO_CUSTOMER,
    isVivo: true,
    line: VIVO_CUSTOMER.lines[Math.floor(game.rng() * VIVO_CUSTOMER.lines.length)],
    patience: 5.5,
    maxPatience: 5.5,
    mood: 'warn',
    anim: slotIndex === 2 ? 'entering-right' : 'entering-left',
    enterConsumed: false,
    leaving: false,
  };
  renderCustomers();
  scheduleClearEnterAnim(slotIndex, uid);
}

function spawnCustomer() {
  if (!game) return;
  const emptyIndexes = [];
  game.customers.forEach((c, idx) => {
    if (!c) emptyIndexes.push(idx);
  });
  if (emptyIndexes.length === 0) return;

  const rng = game.rng;
  const slotIndex = emptyIndexes[Math.floor(rng() * emptyIndexes.length)];
  const recipe = generateOrderRecipe(game.arepasServed, rng);

  // Seleccionar tipo de cliente según avance y modo
  let custPool = CUSTOMERS.filter((c) => {
    if (c.isVip && game.arepasServed < 2) return false;
    if (c.isDelivery && (!game.allowDelivery || game.arepasServed < 2)) return false;
    return true;
  });
  if (game.daily?.id === 'viernes_delivery' && game.allowDelivery && rng() < 0.45) {
    custPool = CUSTOMERS.filter((c) => c.isDelivery);
  } else if (game.daily?.id === 'sabado_madrugada' && rng() < 0.55) {
    custPool = CUSTOMERS.filter((c) => c.id === 'rumbero');
  }

  const template = custPool[Math.floor(rng() * custPool.length)] || CUSTOMERS[0];

  const wantsGuasacaca = game.arepasServed >= 2 && rng() < 0.3;
  let drink = null;
  if (template.isDelivery || (game.arepasServed >= 1 && rng() < 0.38)) {
    drink = DRINK_LIST[Math.floor(rng() * DRINK_LIST.length)].id;
  }

  const teqRate = game.daily ? game.daily.forceTeqRate : 0.32;
  const wantsTequenos =
    game.allowTequenos &&
    (template.isDelivery || (game.arepasServed >= 1 && rng() < teqRate));

  const introBonus = game.arepasServed < 2 ? 1.18 : 1.0;
  const dailyPatience = game.daily ? game.daily.patienceMult : 1.0;
  const pressureFactor = Math.max(0.75, 1 - game.elapsed * 0.0015);
  const maxPatience = template.patienceSec * introBonus * dailyPatience * pressureFactor;
  const enterAnim = slotIndex === 2 ? 'entering-right' : 'entering-left';

  const uid = game.customerSeq++;
  game.customers[slotIndex] = {
    uid,
    template,
    recipe,
    wantsGuasacaca,
    drink,
    wantsTequenos,
    line: template.lines[Math.floor(rng() * template.lines.length)],
    patience: maxPatience,
    maxPatience,
    mood: 'happy',
    anim: enterAnim,
    enterConsumed: false,
    leaving: false,
    isVivo: false,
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
function applyEnvironmentalOverlays() {
  if (!game) return;
  el.rainOverlay.hidden = !(game.rainLeft > 0);
  const hasTv = (progress.upgrades.tvBeisbol || 0) >= 1 || game.baseballLeft > 0;
  el.windowTv.hidden = !hasTv;
  el.windowTv.classList.toggle('event-live', game.baseballLeft > 0);
  el.windowTv.classList.toggle('tv-off', game.blackoutLeft > 0 && (progress.upgrades.plantaElectrica || 0) < 2);
}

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
  } else if (game.mode === 'survival') {
    el.hudTimerIcon.textContent = '🌙';
    const secs = Math.floor(game.elapsed);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    el.hudTimer.textContent = `${mm}:${ss}`;
    el.hudTimerBox.classList.remove('urgent');
  } else {
    el.hudTimerIcon.textContent = game.mode === 'daily' ? game.daily.icon : '⏱';
    const secs = Math.max(0, Math.ceil(game.timeLeft));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    el.hudTimer.textContent = `${mm}:${ss}`;
    el.hudTimerBox.classList.toggle('urgent', secs <= 15);
  }

  if (game.dayCfg && !game.tutorialActive) {
    el.hudGoal.hidden = false;
    el.hudGoal.textContent = `🫓 ${game.arepasServed}/${game.dayCfg.goalArepas}`;
    el.hudGoal.classList.toggle('met', game.arepasServed >= game.dayCfg.goalArepas);
  } else {
    el.hudGoal.hidden = true;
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
  } else if (game.baseballLeft > 0) {
    el.hudBoost.hidden = false;
    el.hudBoost.textContent =
      game.baseballLeft > 100 ? '⚾ LVBP x1.5' : `⚾ LVBP x2 ${Math.ceil(game.baseballLeft)}s`;
  } else if (game.rainLeft > 0) {
    el.hudBoost.hidden = false;
    el.hudBoost.textContent = '🌧️ +30%';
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

      let animClass = '';
      if (c.anim === 'leaving-happy' || c.anim === 'leaving-angry') {
        animClass = c.anim;
      } else if ((c.anim === 'entering-left' || c.anim === 'entering-right') && !c.enterConsumed) {
        animClass = c.anim;
        c.enterConsumed = true;
      }

      // Cliente especial: El Vivo del Fiado
      if (c.isVivo) {
        const ratio = Math.max(0, Math.min(1, c.patience / c.maxPatience));
        return `
          <div class="customer-spot" data-customer-slot="${idx}" role="button" tabindex="0">
            <div class="customer-actor ${animClass}">
              <div class="order-bubble vivo-bubble">
                <div class="bubble-header">
                  <span class="order-recipe-name">😏 ¡Quiere fiado!</span>
                </div>
                <div class="customer-quote">${c.line}</div>
                <button class="vivo-btn" data-bust-vivo="${idx}" type="button">🚫 ¡Fiao no hay!</button>
                <div class="patience-track" style="margin-top:5px;">
                  <div class="patience-fill" data-patience-bar="${idx}" style="width:${(ratio * 100).toFixed(1)}%; background:#D93829"></div>
                </div>
              </div>
              <div class="customer-body-wrap">
                ${renderCustomerAvatar(c.template, 'warn', 102, 110)}
                <span class="customer-nameplate">El Vivo</span>
              </div>
            </div>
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
            ${renderDrinkSVG(c.drink, 32)}
            ${hasDrink ? '<span class="drink-check">✓</span>' : ''}
          </span>`
        : '';

      const hasTeq = Boolean(c.wantsTequenos && game.board.hasTequenos);
      const teqHtml = c.wantsTequenos
        ? `<span class="order-teq-badge ${hasTeq ? 'done' : ''}" title="Tequeños" aria-label="Tequeños">
            ${renderTequenoIcon(28)}
            ${hasTeq ? '<span class="drink-check">✓</span>' : ''}
          </span>`
        : '';

      const tagExtra = c.template.isVip ? ' · x2' : c.template.isDelivery ? ' · x1.8' : '';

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
                <span class="order-extras-row">${teqHtml}${drinkHtml}</span>
              </div>
              <div class="customer-quote">${c.line}</div>
              <div class="order-chips">${chipsHtml}</div>
              <div class="patience-track">
                <div class="patience-fill" data-patience-bar="${idx}" style="width:${(ratio * 100).toFixed(1)}%; background:${barColor}"></div>
              </div>
            </div>

            <div class="customer-body-wrap">
              ${renderCustomerAvatar(c.template, mood, 108, 118)}
              <span class="customer-nameplate">${c.template.name}${tagExtra}</span>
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
  el.budareGrid.classList.toggle('gold-skin', Boolean(progress.goldBudare));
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
  const { hasArepa, ingredients, drink, hasTequenos } = game.board;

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

  const hasExtras = Boolean(drink || hasTequenos);
  el.boardDrinkSlot.classList.toggle('has-drink', hasExtras);
  if (hasExtras) {
    const parts = [];
    if (drink) parts.push(renderDrinkSVG(drink, hasTequenos ? 30 : 42));
    if (hasTequenos) parts.push(renderTequenoIcon(drink ? 28 : 38));
    el.boardDrinkSlot.innerHTML = parts.join('');
  } else {
    el.boardDrinkSlot.innerHTML = `<span class="slot-placeholder-sm">Extras</span>`;
  }

  el.ingredientsGrid.querySelectorAll('[data-ingredient]').forEach((btn) => {
    const id = btn.dataset.ingredient;
    btn.classList.toggle('added', hasArepa && ingredients.has(id));
  });
  el.drinksGrid.querySelectorAll('[data-drink]').forEach((btn) => {
    const id = btn.dataset.drink;
    btn.classList.toggle('selected', drink === id);
  });

  renderFryer();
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
  setTimeout(() => div.remove(), 1150);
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
  if (!game.board.hasArepa && !game.board.drink && !game.board.hasTequenos) return;
  game.board.hasArepa = false;
  game.board.ingredients.clear();
  game.board.drink = null;
  game.board.hasTequenos = false;
  sound.playTrash();
  renderBoard();
}

function bustVivo(slotIdx) {
  if (!game || !game.running || game.paused) return;
  const c = game.customers[slotIdx];
  if (!c || !c.isVivo || c.leaving) return;

  const spotEl = el.customersRow.querySelector(`[data-customer-slot="${slotIdx}"]`);
  const line = VIVO_CUSTOMER.bustedLines[Math.floor(Math.random() * VIVO_CUSTOMER.bustedLines.length)];
  game.score += 15;
  game.coinsEarned += 6;
  sound.playBusted();
  showToastFX(`+15 pts · ${line}`, 'good', spotEl);

  const runRef = game;
  const uid = c.uid;
  c.leaving = true;
  c.anim = 'leaving-angry';
  renderHUD();
  renderCustomers();

  setTimeout(() => {
    if (!game || game !== runRef) return;
    if (game.customers[slotIdx] && game.customers[slotIdx].uid === uid) {
      game.customers[slotIdx] = null;
      renderCustomers();
    }
  }, 560);
}

function deliverToCustomer(slotIdx) {
  if (!game || !game.running || game.paused) return;
  const customer = game.customers[slotIdx];
  if (!customer || customer.leaving) return;

  if (customer.isVivo) {
    bustVivo(slotIdx);
    return;
  }

  const spotEl = el.customersRow.querySelector(`[data-customer-slot="${slotIdx}"]`);

  if (!doesBoardMatchCustomer(customer)) {
    if (!game.board.hasArepa) {
      showToastFX('¡Primero saca y arma la arepa!', 'bad', spotEl);
    } else {
      const expected = new Set(customer.recipe.ingredients);
      if (customer.wantsGuasacaca) expected.add('guasacaca');
      const fillingsOk =
        game.board.ingredients.size === expected.size &&
        [...expected].every((id) => game.board.ingredients.has(id));
      if (fillingsOk && customer.wantsTequenos && !game.board.hasTequenos) {
        showToastFX('¡Faltan los Tequeños!', 'bad', spotEl);
      } else if (fillingsOk && customer.drink && game.board.drink !== customer.drink) {
        showToastFX(`¡Falta ${DRINKS[customer.drink].short}!`, 'bad', spotEl);
      } else {
        showToastFX('¡Faltan o sobran ingredientes!', 'bad', spotEl);
      }
    }
    sound.playTrash();
    return;
  }

  animateFlyingArepa([...game.board.ingredients], el.boardArepaSlot, spotEl);

  const patienceRatio = game.tutorialActive ? 1 : customer.patience / customer.maxPatience;
  const speedBonus = patienceRatio > 0.55 ? 8 : patienceRatio > 0.3 ? 4 : 0;
  const teqBonus = customer.wantsTequenos ? 10 * (1 + (progress.upgrades.freidoraTurbo || 0) * 0.25) : 0;
  const extraBonus = (customer.wantsGuasacaca ? 5 : 0) + (customer.drink ? 7 : 0) + teqBonus;

  if (!game.tutorialActive) {
    game.combo += 1;
    game.maxCombo = Math.max(game.maxCombo, game.combo);
    game.arepasServed += 1;
  }

  const comboMult = 1 + Math.min(Math.max(0, game.combo - 1), 8) * 0.15;
  const viralMult = game.viralBoostLeft > 0 ? 2 : 1;
  const baseballMult = game.baseballLeft > 0 && game.baseballLeft < 100 ? 2 : 1;
  const rainMult = game.rainLeft > 0 ? 1.3 : 1;
  const dailyMult = game.daily ? game.daily.scoreMult : 1;

  const rawPoints =
    (customer.recipe.reward + extraBonus + speedBonus) *
    customer.template.tipBonus *
    comboMult *
    viralMult *
    baseballMult *
    rainMult *
    dailyMult;
  const points = game.tutorialActive ? 20 : Math.round(rawPoints);
  const coins = game.tutorialActive
    ? 10
    : Math.max(4, Math.round((points / 4.2) * getTipMultiplier()));

  game.score += points;
  game.coinsEarned += coins;

  // Desbloquear tarjetas del álbum
  if (!game.tutorialActive) {
    if (RECIPES.some((r) => r.id === customer.recipe.id)) {
      unlockCard(`recipe_${customer.recipe.id}`);
    }
    unlockCard(`char_${customer.template.id}`);
    if (customer.wantsTequenos) {
      progress.totals.tequenosServed = (progress.totals.tequenosServed || 0) + 1;
      unlockCard('item_tequenos');
    }
  }

  if (!game.tutorialActive && customer.template.isVip && patienceRatio > 0.48) {
    game.viralBoostLeft = 14;
    showEventBanner('📱 ¡BOOM EN TIKTOK! Puntos x2 durante 14s', 3500);
  }

  const happyLine =
    customer.template.happyLines[Math.floor(Math.random() * customer.template.happyLines.length)];
  showToastFX(`+${points} pts · 🪙+${coins} ${happyLine}`, 'good', spotEl);
  sound.playServe(Math.max(1, game.combo));

  // Consumir bandeja (solo consume bebida/tequeños si el cliente los pidió)
  game.board.hasArepa = false;
  game.board.ingredients.clear();
  if (customer.drink) game.board.drink = null;
  if (customer.wantsTequenos) game.board.hasTequenos = false;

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
        game.nextSpawnIn = Math.min(game.nextSpawnIn, remaining === 0 ? 1.0 : 2.5);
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
    if (c && !c.leaving && !c.isVivo && doesBoardMatchCustomer(c) && c.patience < lowestPatience) {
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

// ==================== EVENTOS MODO VENEZUELA ====================
function triggerRandomEvent() {
  if (!game || !game.allowedEvents.length) return;
  const pick = game.allowedEvents[Math.floor(game.rng() * game.allowedEvents.length)];

  if (pick === 'blackout') {
    triggerBlackout();
  } else if (pick === 'rain') {
    game.rainLeft = 16;
    applyEnvironmentalOverlays();
    showEventBanner('🌧️ ¡PALO DE AGUA! Oleada de clientes y +30% propinas', 3600);
  } else if (pick === 'baseball') {
    game.baseballLeft = 18;
    applyEnvironmentalOverlays();
    sound.playBaseball();
    showEventBanner('⚾ ¡CARACAS VS. MAGALLANES! Puntos x2 durante 18s', 3600);
  }
}

function triggerBlackout() {
  if (!game) return;
  const plantaLvl = progress.upgrades.plantaElectrica || 0;

  if (plantaLvl >= 2 && !game.daily?.alwaysBlackout) {
    game.blackoutsSurvived += 1;
    game.score += 25;
    unlockCard('event_blackout');
    showEventBanner('🔋 ¡Planta Eléctrica activada! Bajón bloqueado (+25 pts)', 3200);
    sound.playPowerBack();
    renderHUD();
    return;
  }

  game.blackoutLeft = game.daily?.alwaysBlackout ? 999 : plantaLvl === 1 ? 4.5 : 6.2;
  el.blackoutOverlay.classList.toggle('partial', plantaLvl >= 1);
  el.blackoutOverlay.hidden = false;
  applyEnvironmentalOverlays();
  sound.playBlackout();
}

function endBlackout() {
  if (!game) return;
  game.blackoutLeft = 0;
  game.blackoutsSurvived += 1;
  game.score += 20;
  unlockCard('event_blackout');
  el.blackoutOverlay.hidden = true;
  applyEnvironmentalOverlays();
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
  // 1. Budare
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
        if (bar) bar.style.width = `${Math.min(100, (slot.timer / cookDur) * 100).toFixed(1)}%`;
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

  if (budareChanged) renderBudare();

  // 2. Freidora de Tequeños
  if (game.fryer.state === 'frying') {
    const fryDur = getFryDuration();
    game.fryer.timer += dt;
    if (game.fryer.timer >= fryDur) {
      game.fryer.state = 'ready';
      game.fryer.timer = 0;
      sound.playArepaReady();
      renderFryer();
    } else {
      el.fryerProgressFill.style.width = `${Math.min(100, (game.fryer.timer / fryDur) * 100).toFixed(1)}%`;
    }
  }

  if (game.tutorialActive) {
    renderHUD();
    return;
  }

  game.elapsed += dt;

  // 3. Reloj
  if (game.mode !== 'survival') {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      if (game.dayCfg) {
        const passed = game.arepasServed >= game.dayCfg.goalArepas;
        finishGame(passed ? `🎉 ¡${game.dayCfg.title} Superado!` : '⏱ ¡Casi! No alcanzaste la meta');
      } else {
        finishGame(game.mode === 'daily' ? '📅 ¡Reto Diario Completado!' : '⏱ ¡Se acabó el turno!');
      }
      return;
    }
  }

  // 4. Boosts y eventos
  if (game.viralBoostLeft > 0) game.viralBoostLeft = Math.max(0, game.viralBoostLeft - dt);

  if (game.rainLeft > 0 && game.rainLeft < 100) {
    game.rainLeft -= dt;
    if (game.rainLeft <= 0) {
      game.rainLeft = 0;
      applyEnvironmentalOverlays();
    }
  }

  if (game.baseballLeft > 0 && game.baseballLeft < 100) {
    game.baseballLeft -= dt;
    if (game.baseballLeft <= 0) {
      game.baseballLeft = 0;
      applyEnvironmentalOverlays();
    }
  }

  if (game.blackoutLeft > 0 && game.blackoutLeft < 100) {
    game.blackoutLeft -= dt;
    if (game.blackoutLeft <= 0) endBlackout();
  } else if (
    !game.daily?.alwaysBlackout &&
    game.blackoutLeft === 0 &&
    game.elapsed >= game.nextEventAt &&
    game.arepasServed >= 2 &&
    (game.mode === 'survival' || game.timeLeft > 16)
  ) {
    triggerRandomEvent();
    game.nextEventAt = game.elapsed + 26 + game.rng() * 12;
  }

  // El Vivo del Fiado
  if (game.allowVivo && game.elapsed >= game.nextVivoAt && game.arepasServed >= 2) {
    spawnVivoCustomer();
    game.nextVivoAt = game.elapsed + 36 + game.rng() * 16;
  }

  // 5. Spawn de clientes
  const activeCount = game.customers.filter(Boolean).length;
  const maxSimultaneous =
    game.arepasServed < 1 && game.elapsed < 10
      ? 1
      : game.arepasServed < 3 && game.elapsed < 22
        ? 2
        : CUSTOMER_SLOTS;

  game.nextSpawnIn -= dt;
  if (activeCount < maxSimultaneous && game.nextSpawnIn <= 0) {
    spawnCustomer();
    const rainBoost = game.rainLeft > 0 ? 0.72 : 1;
    const baseGap = Math.max(2.6, (6.0 - game.elapsed * 0.024) * rainBoost);
    game.nextSpawnIn = activeCount === 0 ? 1.6 : baseGap;
  }

  // 6. Paciencia de clientes
  const tvCalm = (progress.upgrades.tvBeisbol || 0) >= 1 ? 0.82 : 1.0;
  let customersChanged = false;

  for (let i = 0; i < game.customers.length; i++) {
    const c = game.customers[i];
    if (!c || c.leaving) continue;

    if (c.isVivo) {
      c.patience -= dt;
      if (c.patience <= 0) {
        const spotEl = el.customersRow.querySelector(`[data-customer-slot="${i}"]`);
        game.coinsEarned = Math.max(0, game.coinsEarned - 8);
        showToastFX('😏 ¡Se escapó sin pagar! -8🪙', 'bad', spotEl);
        sound.playAngry();

        const runRef = game;
        const uid = c.uid;
        c.leaving = true;
        c.anim = 'leaving-angry';
        customersChanged = true;

        setTimeout(() => {
          if (!game || game !== runRef) return;
          if (game.customers[i] && game.customers[i].uid === uid) {
            game.customers[i] = null;
            renderCustomers();
          }
        }, 560);
        continue;
      }
      const bar = el.customersRow.querySelector(`[data-patience-bar="${i}"]`);
      if (bar) bar.style.width = `${Math.max(0, (c.patience / c.maxPatience) * 100).toFixed(1)}%`;
      continue;
    }

    const drainRate = (game.blackoutLeft > 0 ? 0.65 : 1) * tvCalm;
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
        if (!game.reviveUsed) {
          offerRevive();
        } else {
          finishGame('😡 ¡Se fueron 3 clientes!');
        }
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
      if (bar) bar.style.width = `${(ratio * 100).toFixed(1)}%`;
    }
  }

  if (customersChanged) renderCustomers();
  syncMusicMood();
  renderHUD();
}

// ==================== FLUJO DE PANTALLAS ====================
function startGame(mode, { forceTutorial = false, campaignDay = null } = {}) {
  closeAllModals();
  el.blackoutOverlay.hidden = true;
  el.eventBanner.hidden = true;

  lastStartOpts = { mode, campaignDay };
  const shouldTutorial = forceTutorial || (!progress.tutorialDone && mode !== 'daily');
  game = createGameState(mode, { withTutorial: shouldTutorial, campaignDay });
  lastTs = 0;

  el.screenHome.classList.remove('active');
  el.screenGame.classList.add('active');

  renderStaticKitchenControls();
  renderBudare();
  renderFryer();
  renderBoard();
  applyEnvironmentalOverlays();
  renderHUD();

  if (shouldTutorial) {
    spawnTutorialCustomer();
  } else {
    if (game.daily) {
      showEventBanner(`${game.daily.icon} ${game.daily.title}: ${game.daily.desc}`, 4200);
      if (game.daily.alwaysBlackout) {
        triggerBlackout();
      }
    } else if (game.dayCfg) {
      showEventBanner(`🗺️ ${game.dayCfg.title} · Meta: ${game.dayCfg.goalArepas} arepas`, 3600);
    }
    spawnCustomer();
    game.nextSpawnIn = 6.5;
  }

  cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(step);
  if (!progress.musicMuted) sound.startMusic();
  syncMusicMood();
}

function offerRevive() {
  if (!game || game.over) return;
  game.paused = true;
  if (progress.isVip) {
    el.reviveDesc.innerHTML =
      'Como eres <strong>👑 VIP</strong>, tienes <strong>1 revive gratis sin anuncios</strong> por turno para salvar tu racha.';
    el.btnReviveAd.textContent = '👑 Revivir GRATIS (+1 ❤️)';
  } else {
    el.reviveDesc.innerHTML =
      'Perdiste 3 clientes, pero todavía puedes salvar el turno con <strong>+1 vida extra</strong> y mantener tu puntaje.';
    el.btnReviveAd.textContent = '🎬 Ver anuncio y Revivir (+1 ❤️)';
  }
  openModal(el.modalRevive);
}

function executeRevive() {
  if (!game || game.over) return;
  game.reviveUsed = true;
  game.lives = 1;
  // Renovar paciencia de los clientes activos para que el jugador tenga aire al volver
  game.customers.forEach((c) => {
    if (c && !c.leaving && !c.isVivo) {
      c.patience = Math.max(c.patience, c.maxPatience * 0.72);
    }
  });
  el.modalRevive.hidden = true;
  game.paused = false;
  lastTs = performance.now();
  sound.playUnlock();
  renderCustomers();
  renderHUD();
  showEventBanner('❤️ ¡Segunda oportunidad! ¡Dale duro al budare!', 3000);
}

function finishGame(title) {
  if (!game || game.over) return;
  game.over = true;
  game.running = false;
  cancelAnimationFrame(rafId);
  el.blackoutOverlay.hidden = true;
  el.rainOverlay.hidden = true;
  el.tutorialBar.hidden = true;
  clearTutorialSpotlights();
  sound.playGameOver();

  let bonusCoins = 0;
  let campaignInfo = '';
  if (game.dayCfg) {
    const met = game.arepasServed >= game.dayCfg.goalArepas;
    if (met) {
      const stars =
        game.lives === MAX_LIVES && game.arepasServed >= game.dayCfg.goalArepas + 3
          ? 3
          : game.lives >= 2
            ? 2
            : 1;
      const prevStars = progress.campaignStars[game.dayCfg.day] || 0;
      progress.campaignStars[game.dayCfg.day] = Math.max(prevStars, stars);
      if (prevStars === 0) {
        bonusCoins = game.dayCfg.rewardCoins;
      }
      if (game.dayCfg.day >= (progress.campaignDayUnlocked || 1) && game.dayCfg.day < CAMPAIGN_DAYS.length) {
        progress.campaignDayUnlocked = game.dayCfg.day + 1;
      }
      campaignInfo = ` · ${'⭐'.repeat(stars)}`;
    }
  }

  if (game.daily?.alwaysBlackout && game.arepasServed >= 3) {
    game.blackoutsSurvived += 1;
    unlockCard('event_blackout');
  }

  const totalCoins = game.coinsEarned + bonusCoins;
  lastRunTotalCoins = totalCoins;
  doubledCoinsThisRun = false;
  progress.coins += totalCoins;
  progress.totals.gamesPlayed += 1;
  progress.totals.arepasServed += game.arepasServed;
  progress.totals.blackoutsSurvived += game.blackoutsSurvived;

  // Guardar récord según modo
  let isNewRecord = false;
  if (game.mode === 'daily') {
    const key = game.daily.dateKey;
    const prevToday = progress.dailyBest[key];
    if (!prevToday || game.score > prevToday.score) {
      progress.dailyBest[key] = { score: game.score, arepas: game.arepasServed };
      isNewRecord = game.score > 0;
    }
    if (game.score > (progress.best.daily?.score || 0)) {
      progress.best.daily = { score: game.score, arepas: game.arepasServed, maxCombo: game.maxCombo };
    }
  } else if (game.mode === 'rush' || game.mode === 'survival') {
    const prevBest = progress.best[game.mode];
    if (game.score > prevBest.score && game.score > 0) {
      isNewRecord = true;
      progress.best[game.mode] = {
        score: game.score,
        arepas: game.arepasServed,
        maxCombo: game.maxCombo,
      };
    }
  }
  saveProgress(progress);

  // Sumar a Guerra de Ciudades
  recordCityContribution(progress.city, game.arepasServed, game.score);

  const city = getSelectedCity();
  const nick = (progress.nickname || '').trim();
  el.resultsTitle.textContent = title + campaignInfo;
  el.resultsRecordBadge.hidden = !isNewRecord;
  el.resultsCityTag.textContent = nick
    ? `${nick} · ${city.name} (+${game.arepasServed} a tu ciudad)`
    : `Representando a ${city.name} (+${game.arepasServed} a tu ciudad)`;
  el.resultsScore.textContent = String(game.score);
  el.statArepas.textContent = String(game.arepasServed);
  el.statCombo.textContent = `x${game.maxCombo}`;
  el.statCoins.textContent = bonusCoins > 0 ? `+${totalCoins} (+${bonusCoins} bono)` : `+${totalCoins}`;
  el.statBlackouts.textContent = String(game.blackoutsSurvived);

  if (totalCoins > 0) {
    el.btnDoubleCoins.hidden = false;
    el.btnDoubleCoins.disabled = false;
    el.btnDoubleCoins.textContent = progress.isVip
      ? `🎬 Ver anuncio para +${totalCoins} 🪙 extra`
      : `🎬 Ver anuncio y duplicar monedas (+${totalCoins} 🪙)`;
  } else {
    el.btnDoubleCoins.hidden = true;
  }

  const modeTag =
    game.mode === 'daily'
      ? `Reto Diario (${game.daily.title})`
      : game.dayCfg
        ? game.dayCfg.title
        : game.mode === 'rush'
          ? 'Modo Rush 90s'
          : 'Turno Infinito';
  const blackoutBit =
    game.blackoutsSurvived > 0
      ? ` y sobreviví ${game.blackoutsSurvived} bajón${game.blackoutsSurvived > 1 ? 'es' : ''} ⚡`
      : '';
  const isLocal =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';
  const playUrlBit = isLocal ? '' : ` 👉 ${window.location.origin}${window.location.pathname}`;
  const whoBit = nick ? `¡${nick} sirvió` : '¡Serví';
  const shareText = `🫓 ${whoBit} ${game.arepasServed} arepas (${game.score} pts, combo x${game.maxCombo})${blackoutBit} en Arepera Rush — ${modeTag}! Sumando para ${city.name} 🇻🇪 ¿Quién me supera?${playUrlBit}`;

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
  el.rainOverlay.hidden = true;
  el.screenGame.classList.remove('active');
  el.screenHome.classList.add('active');
  syncMusicMood();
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
  el.btnAddMasa.addEventListener('dragstart', (ev) => {
    dragPayload = { type: 'masa' };
    ev.dataTransfer.setData('text/plain', 'masa');
    ev.dataTransfer.effectAllowed = 'move';
  });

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

  el.ingredientsGrid.addEventListener('dragstart', (ev) => {
    const btn = ev.target.closest('[data-ingredient]');
    if (!btn) return;
    dragPayload = { type: 'ingredient', id: btn.dataset.ingredient };
    ev.dataTransfer.setData('text/plain', `ing:${btn.dataset.ingredient}`);
    ev.dataTransfer.effectAllowed = 'copy';
  });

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

  el.budareGrid.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'masa') {
      ev.preventDefault();
      el.budareGrid.classList.add('drop-hover');
    }
  });
  el.budareGrid.addEventListener('dragleave', () => el.budareGrid.classList.remove('drop-hover'));
  el.budareGrid.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.budareGrid.classList.remove('drop-hover');
    if (dragPayload?.type === 'masa') {
      const slotBtn = ev.target.closest('[data-budare-slot]');
      addMasaToSlot(slotBtn ? Number(slotBtn.dataset.budareSlot) : -1);
    }
  });

  el.prepBoardDrop.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'budare-arepa' || dragPayload?.type === 'ingredient') {
      ev.preventDefault();
      el.prepBoardDrop.classList.add('drop-hover');
    }
  });
  el.prepBoardDrop.addEventListener('dragleave', () => el.prepBoardDrop.classList.remove('drop-hover'));
  el.prepBoardDrop.addEventListener('drop', (ev) => {
    ev.preventDefault();
    el.prepBoardDrop.classList.remove('drop-hover');
    if (dragPayload?.type === 'budare-arepa') {
      interactBudareSlot(dragPayload.idx);
    } else if (dragPayload?.type === 'ingredient') {
      toggleIngredient(dragPayload.id, true);
    }
  });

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

  el.btnTrashBoard.addEventListener('dragover', (ev) => {
    if (dragPayload?.type === 'board-arepa' || dragPayload?.type === 'budare-arepa') {
      ev.preventDefault();
      el.btnTrashBoard.classList.add('drop-hover');
    }
  });
  el.btnTrashBoard.addEventListener('dragleave', () => el.btnTrashBoard.classList.remove('drop-hover'));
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
  el.nicknameInput.addEventListener('input', () => {
    progress.nickname = el.nicknameInput.value.replace(/\s+/g, ' ').trimStart().slice(0, 16);
    saveProgress(progress);
  });

  el.citySelect.addEventListener('change', () => {
    progress.city = el.citySelect.value;
    saveProgress(progress);
  });

  // Registro PWA (Service Worker + botón Instalar App en Android/Chrome)
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    deferredInstallPrompt = ev;
    el.btnInstallPwa.hidden = false;
  });

  el.btnInstallPwa.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch {
      // ignorar
    }
    deferredInstallPrompt = null;
    el.btnInstallPwa.hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    el.btnInstallPwa.hidden = true;
  });

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  el.btnOpenCampaign.addEventListener('click', () => {
    renderCampaignModal();
    openModal(el.modalCampaign);
  });

  el.campaignDaysList.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-start-campaign-day]');
    if (!btn) return;
    startGame('campaign', { campaignDay: Number(btn.dataset.startCampaignDay) });
  });

  el.btnPlayDaily.addEventListener('click', () => startGame('daily'));
  el.btnPlayRush.addEventListener('click', () => startGame('rush'));
  el.btnPlaySurvival.addEventListener('click', () => startGame('survival'));
  el.btnOpenTutorial.addEventListener('click', () => startGame('rush', { forceTutorial: true }));
  el.btnSkipTutorial.addEventListener('click', () => finishTutorialAndBeginShift(true));

  el.btnOpenAlbum.addEventListener('click', () => {
    renderAlbumModal();
    openModal(el.modalAlbum);
  });

  el.btnOpenCities.addEventListener('click', () => {
    openModal(el.modalCities);
    renderCitiesModal();
  });

  const openAudioModal = () => {
    if (game && !game.over && el.screenGame.classList.contains('active')) {
      game.paused = true;
    }
    el.modalPause.hidden = true;
    updateMuteButtons();
    openModal(el.modalAudio);
  };
  el.btnHomeMute.addEventListener('click', openAudioModal);
  el.btnGameMute.addEventListener('click', openAudioModal);
  el.btnPauseAudio.addEventListener('click', openAudioModal);

  el.sliderMusic.addEventListener('input', () => {
    const val = Number(el.sliderMusic.value) / 100;
    progress.musicVolume = val;
    progress.musicMuted = val <= 0;
    sound.setMusicVolume(val);
    if (val > 0) {
      sound.startMusic();
      syncMusicMood();
    }
    saveProgress(progress);
    updateMuteButtons();
  });

  el.sliderSfx.addEventListener('input', () => {
    const val = Number(el.sliderSfx.value) / 100;
    progress.sfxVolume = val;
    progress.muted = val <= 0;
    sound.setSfxVolume(val);
    saveProgress(progress);
    updateMuteButtons();
  });

  el.sliderSfx.addEventListener('change', () => {
    if (!progress.muted && progress.sfxVolume > 0) {
      sound.playServe(2);
    }
  });

  el.btnTestSfx.addEventListener('click', () => {
    if (progress.muted || progress.sfxVolume <= 0) {
      progress.muted = false;
      progress.sfxVolume = 0.85;
      sound.setSfxVolume(0.85);
      saveProgress(progress);
      updateMuteButtons();
    }
    sound.playServe(3);
  });

  el.btnMuteAll.addEventListener('click', () => {
    const allOff =
      (progress.muted || (progress.sfxVolume ?? 0.85) <= 0) &&
      (progress.musicMuted || (progress.musicVolume ?? 0.85) <= 0);
    if (allOff) {
      progress.muted = false;
      progress.musicMuted = false;
      if ((progress.sfxVolume ?? 0) <= 0) progress.sfxVolume = 0.85;
      if ((progress.musicVolume ?? 0) <= 0) progress.musicVolume = 0.85;
      sound.setSfxVolume(progress.sfxVolume);
      sound.setMusicVolume(progress.musicVolume);
      sound.startMusic();
      syncMusicMood();
    } else {
      progress.muted = true;
      progress.musicMuted = true;
      sound.setMuted(true);
      sound.setMusicMuted(true);
    }
    saveProgress(progress);
    updateMuteButtons();
  });

  const toggleMusic = () => {
    progress.musicMuted = !progress.musicMuted;
    if (!progress.musicMuted && (progress.musicVolume ?? 0) <= 0) {
      progress.musicVolume = 0.85;
      sound.setMusicVolume(0.85);
    }
    sound.setMusicMuted(progress.musicMuted);
    if (!progress.musicMuted) {
      sound.startMusic();
      syncMusicMood();
    }
    saveProgress(progress);
    updateMuteButtons();
  };
  el.btnHomeMusic.addEventListener('click', toggleMusic);
  el.btnGameMusic.addEventListener('click', toggleMusic);

  // Iniciar música suavemente en el primer gesto del usuario (requisito autoplay móvil)
  const unlockAudioOnce = () => {
    if (!progress.musicMuted) {
      sound.startMusic();
      syncMusicMood();
    }
  };
  window.addEventListener('pointerdown', unlockAudioOnce, { once: true });
  window.addEventListener('keydown', unlockAudioOnce, { once: true });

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
  el.btnRestart.addEventListener('click', () => startGame(lastStartOpts.mode, { campaignDay: lastStartOpts.campaignDay }));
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
      el.shopVipList.hidden = activeShopTab !== 'vip';
    });
  });

  el.modalShop.addEventListener('click', async (ev) => {
    const freeAdBtn = ev.target.closest('[data-shop-free-ad]');
    if (freeAdBtn) {
      const ok = await runRewardedAd('shop_bonus', `Ganando +${MONETIZATION_CONFIG.shopBonusCoins} monedas gratis...`);
      if (ok) {
        progress.coins += MONETIZATION_CONFIG.shopBonusCoins;
        progress.lastShopAdAt = Date.now();
        saveProgress(progress);
        sound.playBuy();
        renderShopModal();
        refreshHomeUI();
        showToastFX(`🪙 +${MONETIZATION_CONFIG.shopBonusCoins} monedas recibidas`, 'good');
      }
      return;
    }

    const premBtn = ev.target.closest('[data-buy-premium]');
    if (premBtn) {
      const id = premBtn.dataset.buyPremium;
      const product = PREMIUM_PRODUCTS.find((p) => p.id === id);
      if (!product) return;
      if (product.oneTime && isProductOwned(progress, id)) return;

      const checkoutUrl = MONETIZATION_CONFIG.checkoutLinks[id];
      if (checkoutUrl) {
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      // Modo Demo: abrir modal de vista previa para probar la activación
      pendingCheckoutProductId = id;
      el.checkoutPreviewTitle.textContent = `${product.icon} ${product.name} (${product.price})`;
      el.checkoutPreviewDesc.textContent = product.desc;
      openModal(el.modalCheckoutPreview);
      return;
    }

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

  el.btnPlayAgain.addEventListener('click', () =>
    startGame(lastStartOpts.mode, { campaignDay: lastStartOpts.campaignDay })
  );

  el.btnDoubleCoins.addEventListener('click', async () => {
    if (doubledCoinsThisRun || lastRunTotalCoins <= 0) return;
    const ok = await runRewardedAd('double_coins', `Duplicando tus +${lastRunTotalCoins} monedas...`);
    if (ok) {
      doubledCoinsThisRun = true;
      progress.coins += lastRunTotalCoins;
      saveProgress(progress);
      sound.playBuy();
      el.statCoins.textContent = `+${lastRunTotalCoins * 2} (x2!)`;
      el.btnDoubleCoins.disabled = true;
      el.btnDoubleCoins.textContent = '✓ ¡Monedas duplicadas!';
      showToastFX(`🪙 +${lastRunTotalCoins} monedas extra`, 'good');
    }
  });

  el.btnReviveAd.addEventListener('click', async () => {
    if (progress.isVip) {
      executeRevive();
      return;
    }
    el.modalRevive.hidden = true;
    const ok = await runRewardedAd('revive', 'Cargando segunda oportunidad (+1 ❤️)...');
    if (ok) {
      executeRevive();
    } else {
      finishGame('😡 ¡Se fueron 3 clientes!');
    }
  });

  el.btnReviveSkip.addEventListener('click', () => {
    el.modalRevive.hidden = true;
    finishGame('😡 ¡Se fueron 3 clientes!');
  });

  el.btnAdCancel.addEventListener('click', () => {
    if (typeof activeDemoAdCancel === 'function') activeDemoAdCancel();
  });

  el.btnCheckoutSimulate.addEventListener('click', () => {
    if (!pendingCheckoutProductId) return;
    const msg = grantProductEntitlement(progress, pendingCheckoutProductId);
    pendingCheckoutProductId = null;
    saveProgress(progress);
    sound.playUnlock();
    el.modalCheckoutPreview.hidden = true;
    renderShopModal();
    refreshHomeUI();
    if (msg) showToastFX(msg, 'good');
  });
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
  el.btnFryer.addEventListener('click', interactFryer);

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
    const vivoBtn = ev.target.closest('[data-bust-vivo]');
    if (vivoBtn) {
      bustVivo(Number(vivoBtn.dataset.bustVivo));
      return;
    }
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

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      sound.stopMusic();
      if (game && game.running && !game.paused && !game.over) {
        pauseGame();
      }
    } else if (!progress.musicMuted) {
      sound.startMusic();
      syncMusicMood();
    }
  });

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
    if (k === 'f') {
      ev.preventDefault();
      interactFryer();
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
const paidMessage = consumePaidQueryParam(progress);
if (paidMessage) {
  saveProgress(progress);
  setTimeout(() => showToastFX(paidMessage, 'good'), 350);
}
refreshHomeUI();
