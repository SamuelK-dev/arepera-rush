// Semilla determinística por fecha local (YYYY-MM-DD) para el Reto Diario
export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createSeededRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function nextRandom() {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 7 "Betas del Día" — uno por cada día de la semana (0 = Domingo ... 6 = Sábado)
export const DAILY_MODIFIERS = [
  {
    dayOfWeek: 0,
    id: 'domingo_criollo',
    title: 'Domingo de Pabellón',
    icon: '🥘',
    desc: 'Pedidos criollos cargados y +35% en propinas todo el turno.',
    scoreMult: 1.35,
    forceTeqRate: 0.45,
    alwaysBlackout: false,
    alwaysRain: false,
    alwaysBaseball: false,
    patienceMult: 1.05,
  },
  {
    dayOfWeek: 1,
    id: 'lunes_apagon',
    title: 'Lunes de Bajón Eterno',
    icon: '⚡',
    desc: 'Turno completo con luz de linterna y +40% puntos por aguante.',
    scoreMult: 1.4,
    forceTeqRate: 0.3,
    alwaysBlackout: true,
    alwaysRain: false,
    alwaysBaseball: false,
    patienceMult: 1.12,
  },
  {
    dayOfWeek: 2,
    id: 'martes_tequenos',
    title: 'Martes de Tequeños',
    icon: '🧀',
    desc: '¡Casi todos piden tequeños bien doraditos! Freidora a mil.',
    scoreMult: 1.25,
    forceTeqRate: 0.85,
    alwaysBlackout: false,
    alwaysRain: false,
    alwaysBaseball: false,
    patienceMult: 1.0,
  },
  {
    dayOfWeek: 3,
    id: 'miercoles_palo_agua',
    title: 'Miércoles de Palo de Agua',
    icon: '🌧️',
    desc: 'Llueve duro en la ventana: oleadas rápidas y propinas x1.35.',
    scoreMult: 1.35,
    forceTeqRate: 0.4,
    alwaysBlackout: false,
    alwaysRain: true,
    alwaysBaseball: false,
    patienceMult: 0.96,
  },
  {
    dayOfWeek: 4,
    id: 'jueves_beisbol',
    title: 'Jueves Caracas vs. Magallanes',
    icon: '⚾',
    desc: 'Noche de estadio: clientes eléctricos y puntos x1.5.',
    scoreMult: 1.5,
    forceTeqRate: 0.5,
    alwaysBlackout: false,
    alwaysRain: false,
    alwaysBaseball: true,
    patienceMult: 0.9,
  },
  {
    dayOfWeek: 5,
    id: 'viernes_delivery',
    title: 'Viernes de Delivery Full',
    icon: '🛵',
    desc: 'Llegan motorizados a cada rato con combos completos x1.4.',
    scoreMult: 1.4,
    forceTeqRate: 0.65,
    alwaysBlackout: false,
    alwaysRain: false,
    alwaysBaseball: false,
    patienceMult: 1.0,
  },
  {
    dayOfWeek: 6,
    id: 'sabado_madrugada',
    title: 'Sábado de Rumba 3AM',
    icon: '🌙',
    desc: 'Pura madrugada: mucha paciencia, combos con bebida y propinón.',
    scoreMult: 1.3,
    forceTeqRate: 0.55,
    alwaysBlackout: false,
    alwaysRain: false,
    alwaysBaseball: false,
    patienceMult: 1.2,
  },
];

export function getTodayDailyChallenge() {
  const now = new Date();
  const mod = DAILY_MODIFIERS[now.getDay()] || DAILY_MODIFIERS[0];
  return {
    dateKey: getTodayKey(),
    ...mod,
  };
}
