const STORAGE_KEY = 'arepera_rush_v1';

const DEFAULT_STATE = {
  nickname: '',
  city: 'caracas',
  coins: 60,
  isVip: false,
  goldBudare: false,
  lastShopAdAt: 0,
  muted: false,
  musicMuted: false,
  musicVolume: 0.85,
  sfxVolume: 0.85,
  tutorialDone: false,
  theme: 'clasica',
  unlockedThemes: ['clasica'],
  campaignDayUnlocked: 1,
  campaignStars: {},
  unlockedCards: [],
  dailyBest: {}, // { 'YYYY-MM-DD': { score, arepas } }
  upgrades: {
    budareSlots: 0,
    budareSpeed: 0,
    plantaElectrica: 0,
    salsaSecreta: 0,
    freidoraTurbo: 0,
    tvBeisbol: 0,
  },
  best: {
    rush: { score: 0, arepas: 0, maxCombo: 0 },
    survival: { score: 0, arepas: 0, maxCombo: 0 },
    daily: { score: 0, arepas: 0, maxCombo: 0 },
  },
  totals: {
    gamesPlayed: 0,
    arepasServed: 0,
    blackoutsSurvived: 0,
    tequenosServed: 0,
  },
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      upgrades: {
        ...DEFAULT_STATE.upgrades,
        ...(parsed.upgrades || {}),
      },
      best: {
        rush: { ...DEFAULT_STATE.best.rush, ...(parsed.best?.rush || {}) },
        survival: { ...DEFAULT_STATE.best.survival, ...(parsed.best?.survival || {}) },
        daily: { ...DEFAULT_STATE.best.daily, ...(parsed.best?.daily || {}) },
      },
      totals: {
        ...DEFAULT_STATE.totals,
        ...(parsed.totals || {}),
      },
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? Array.from(new Set(['clasica', ...parsed.unlockedThemes]))
        : ['clasica'],
      unlockedCards: Array.isArray(parsed.unlockedCards)
        ? Array.from(new Set(parsed.unlockedCards))
        : [],
      campaignStars: parsed.campaignStars || {},
      dailyBest: parsed.dailyBest || {},
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar errores de cuota o modo privado estricto
  }
}
