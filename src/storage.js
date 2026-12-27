const STORAGE_KEY = 'arepera_rush_v1';

const DEFAULT_STATE = {
  city: 'caracas',
  coins: 60,
  muted: false,
  tutorialDone: false,
  theme: 'clasica',
  unlockedThemes: ['clasica'],
  upgrades: {
    budareSlots: 0,
    budareSpeed: 0,
    plantaElectrica: 0,
    salsaSecreta: 0,
  },
  best: {
    rush: { score: 0, arepas: 0, maxCombo: 0 },
    survival: { score: 0, arepas: 0, maxCombo: 0 },
  },
  totals: {
    gamesPlayed: 0,
    arepasServed: 0,
    blackoutsSurvived: 0,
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
      },
      totals: {
        ...DEFAULT_STATE.totals,
        ...(parsed.totals || {}),
      },
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? Array.from(new Set(['clasica', ...parsed.unlockedThemes]))
        : ['clasica'],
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
