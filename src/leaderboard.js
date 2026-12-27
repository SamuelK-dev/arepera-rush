import { CITIES } from './data.js';

// Opcional: para activar el ranking online en tiempo real con Supabase,
// coloca aquí tu URL y Anon Key (tabla `city_war` y `daily_scores`).
export const SUPABASE_CONFIG = {
  url: '',
  anonKey: '',
};

const CITY_WAR_KEY = 'arepera_city_war_v1';

// Base semanal realista para que el marcador tenga vida incluso sin backend configurado aún
const BASE_CITY_AREPAS = {
  caracas: 1480,
  maracaibo: 1520,
  valencia: 1190,
  diaspora: 1610,
  barquisimeto: 940,
  merida: 880,
  margarita: 820,
  pzo: 760,
  sancristobal: 790,
};

function getWeekKey() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${week}`;
}

function loadLocalCityWar() {
  const week = getWeekKey();
  try {
    const raw = localStorage.getItem(CITY_WAR_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.week === week && parsed.contributions) {
        return parsed;
      }
    }
  } catch {
    // ignorar
  }
  return {
    week,
    contributions: {},
  };
}

function saveLocalCityWar(data) {
  try {
    localStorage.setItem(CITY_WAR_KEY, JSON.stringify(data));
  } catch {
    // ignorar
  }
}

export async function recordCityContribution(cityId, arepasServed, score) {
  if (!cityId || arepasServed <= 0) return;

  const local = loadLocalCityWar();
  local.contributions[cityId] = (local.contributions[cityId] || 0) + arepasServed;
  saveLocalCityWar(local);

  // Hook listo para Supabase Edge Function / RPC cuando se configure
  if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
    try {
      await fetch(`${SUPABASE_CONFIG.url}/rest/v1/rpc/add_city_score`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_CONFIG.anonKey,
          Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
        },
        body: JSON.stringify({
          p_city: cityId,
          p_arepas: arepasServed,
          p_score: score,
          p_week: getWeekKey(),
        }),
      });
    } catch {
      // Fallback silencioso a local
    }
  }
}

export async function fetchCityStandings() {
  const local = loadLocalCityWar();

  // Si Supabase está configurado, intentar traer el marcador global en vivo
  if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
    try {
      const res = await fetch(
        `${SUPABASE_CONFIG.url}/rest/v1/city_war?week=eq.${encodeURIComponent(getWeekKey())}&select=city_id,arepas`,
        {
          headers: {
            apikey: SUPABASE_CONFIG.anonKey,
            Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
          },
        }
      );
      if (res.ok) {
        const rows = await res.json();
        const map = Object.fromEntries(rows.map((r) => [r.city_id, r.arepas]));
        return CITIES.map((city) => ({
          ...city,
          arepas: map[city.id] || 0,
          userContribution: local.contributions[city.id] || 0,
          isLive: true,
        })).sort((a, b) => b.arepas - a.arepas);
      }
    } catch {
      // Continuar con marcador local
    }
  }

  return CITIES.map((city) => {
    const userAdd = local.contributions[city.id] || 0;
    return {
      ...city,
      arepas: (BASE_CITY_AREPAS[city.id] || 700) + userAdd,
      userContribution: userAdd,
      isLive: false,
    };
  }).sort((a, b) => b.arepas - a.arepas);
}
