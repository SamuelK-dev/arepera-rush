export const INGREDIENTS = {
  carne: {
    id: 'carne',
    name: 'Carne Mechada',
    short: 'Carne',
    color: '#8B3A2B',
    accent: '#C25A42',
    key: '1',
  },
  pollo: {
    id: 'pollo',
    name: 'Pollo Desmechado',
    short: 'Pollo',
    color: '#E6B87A',
    accent: '#F5D4A3',
    key: '2',
  },
  quesoAmarillo: {
    id: 'quesoAmarillo',
    name: 'Queso Amarillo',
    short: 'Q. Amarillo',
    color: '#F5A623',
    accent: '#FFD15C',
    key: '3',
  },
  quesoBlanco: {
    id: 'quesoBlanco',
    name: 'Queso Blanco',
    short: 'Q. Blanco',
    color: '#FFFDF7',
    accent: '#EAE2D0',
    key: '4',
  },
  aguacate: {
    id: 'aguacate',
    name: 'Aguacate',
    short: 'Aguacate',
    color: '#5CA63B',
    accent: '#A3D96C',
    key: '5',
  },
  caraotas: {
    id: 'caraotas',
    name: 'Caraotas Negras',
    short: 'Caraotas',
    color: '#2C232A',
    accent: '#544552',
    key: '6',
  },
  tajadas: {
    id: 'tajadas',
    name: 'Tajadas',
    short: 'Tajadas',
    color: '#D97B1E',
    accent: '#F7B94B',
    key: '7',
  },
  guasacaca: {
    id: 'guasacaca',
    name: 'Guasacaca',
    short: 'Guasacaca',
    color: '#3B9C4E',
    accent: '#7EE081',
    key: '8',
    isSauce: true,
  },
};

export const INGREDIENT_LIST = Object.values(INGREDIENTS);

export const DRINKS = {
  malta: {
    id: 'malta',
    name: 'Malta Fría',
    short: 'Malta',
    color: '#4E2614',
    accent: '#C96D24',
    key: 'Q',
  },
  papelon: {
    id: 'papelon',
    name: 'Papelón c/ Limón',
    short: 'Papelón',
    color: '#B5631B',
    accent: '#74C244',
    key: 'E',
  },
};

export const DRINK_LIST = Object.values(DRINKS);

export const RECIPES = [
  {
    id: 'pelua',
    name: 'Pelúa',
    ingredients: ['carne', 'quesoAmarillo'],
    reward: 18,
    minDifficulty: 1,
    tagline: 'Carne mechada y queso amarillo rallado',
  },
  {
    id: 'domino',
    name: 'Dominó',
    ingredients: ['caraotas', 'quesoBlanco'],
    reward: 16,
    minDifficulty: 1,
    tagline: 'Caraotas negras con queso blanco rallado',
  },
  {
    id: 'reina',
    name: 'Reina Pepiada',
    ingredients: ['pollo', 'aguacate'],
    reward: 20,
    minDifficulty: 1,
    tagline: 'Pollo desmechado cremoso con aguacate',
  },
  {
    id: 'catira',
    name: 'Catira',
    ingredients: ['pollo', 'quesoAmarillo'],
    reward: 18,
    minDifficulty: 1,
    tagline: 'Pollo mechado con queso amarillo',
  },
  {
    id: 'sifrina',
    name: 'Sifrina',
    ingredients: ['pollo', 'aguacate', 'quesoAmarillo'],
    reward: 26,
    minDifficulty: 2,
    tagline: 'Reina Pepiada coronada con queso amarillo',
  },
  {
    id: 'pabellon',
    name: 'Pabellón',
    ingredients: ['carne', 'caraotas', 'tajadas', 'quesoBlanco'],
    reward: 34,
    minDifficulty: 2,
    tagline: 'El clásico criollo completo dentro del budare',
  },
];

// Combinaciones populares extra que también pueden salir o reconocerse en la tabla
export const NAMED_COMBOS = [
  { name: 'Solo Carne', ingredients: ['carne'] },
  { name: 'Solo Pollo', ingredients: ['pollo'] },
  { name: 'Solo Queso Blanco', ingredients: ['quesoBlanco'] },
  { name: 'Solo Queso Amarillo', ingredients: ['quesoAmarillo'] },
  { name: 'Mixta (Pollo y Carne)', ingredients: ['carne', 'pollo'] },
  { name: 'Tajada con Queso', ingredients: ['tajadas', 'quesoBlanco'] },
  { name: 'Carne con Queso', ingredients: ['carne', 'quesoBlanco'] },
  { name: 'Pollo con Queso', ingredients: ['pollo', 'quesoBlanco'] },
  { name: 'Carne con Tajadas', ingredients: ['carne', 'tajadas'] },
  { name: 'Caraotas c/ Tajadas', ingredients: ['caraotas', 'tajadas'] },
  { name: 'Pollo con Aguacate y Q. Blanco', ingredients: ['pollo', 'aguacate', 'quesoBlanco'] },
  { name: 'Mixta con Queso', ingredients: ['carne', 'pollo', 'quesoAmarillo'] },
];

const BASE_FILLING_IDS = [
  'carne',
  'pollo',
  'quesoAmarillo',
  'quesoBlanco',
  'aguacate',
  'caraotas',
  'tajadas',
];

const CUSTOM_ORDER_TITLES = ['Al Gusto', 'A mi manera', 'Combinada', 'Especial'];

export function generateOrderRecipe(arepasServed = 0) {
  const difficulty = arepasServed < 3 ? 1 : 2;
  const roll = Math.random();

  // ~45% clásicas famosas del recetario
  if (roll < 0.45) {
    const pool = RECIPES.filter((r) => r.minDifficulty <= difficulty);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ~28% simples / populares (solo pollo, solo carne, pollo y carne, tajada con queso, etc.)
  if (roll < 0.73) {
    const simplePool = NAMED_COMBOS.filter((c) =>
      difficulty === 1 ? c.ingredients.length <= 2 : true
    );
    const pick = simplePool[Math.floor(Math.random() * simplePool.length)];
    return {
      id: `named_${pick.ingredients.join('_')}`,
      name: pick.name,
      ingredients: [...pick.ingredients],
      reward: 11 + pick.ingredients.length * 5,
    };
  }

  // ~27% combinación completamente aleatoria (1 a 3 ingredientes según progreso)
  const countRoll = Math.random();
  let count = 2;
  if (countRoll < 0.25) count = 1;
  else if (difficulty >= 2 && countRoll > 0.65) count = 3;

  const shuffled = [...BASE_FILLING_IDS].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, count);
  const known = findKnownName(picked);

  return {
    id: `custom_${picked.slice().sort().join('_')}`,
    name: known || CUSTOM_ORDER_TITLES[Math.floor(Math.random() * CUSTOM_ORDER_TITLES.length)],
    ingredients: picked,
    reward: 11 + picked.length * 5,
  };
}

function findKnownName(ingredientsArr) {
  const sorted = [...ingredientsArr].sort();
  for (const r of RECIPES) {
    const req = [...r.ingredients].sort();
    if (req.length === sorted.length && req.every((v, i) => v === sorted[i])) {
      return r.name;
    }
  }
  for (const c of NAMED_COMBOS) {
    const req = [...c.ingredients].sort();
    if (req.length === sorted.length && req.every((v, i) => v === sorted[i])) {
      return c.name;
    }
  }
  return null;
}

export const CUSTOMERS = [
  {
    id: 'pana',
    name: 'El Pana',
    archetype: 'Clásico',
    patienceSec: 40,
    tipBonus: 1.0,
    skin: '#D69E72',
    shirt: '#1A4D8F',
    hair: '#221C1A',
    hat: 'cap',
    lines: ['¡Épale mi pana!', '¡Mándame esa con calma!', '¡Qué hambre tengo!'],
    happyLines: ['¡Brutal, chamo!', '¡Esa sí está buena!', '¡Qué nota!'],
    angryLines: ['¡Chamo, me quedé seco!', '¡Me voy pa otra arepera!'],
  },
  {
    id: 'oficinista',
    name: 'La Apurada',
    archetype: 'Poca paciencia · +25% propina',
    patienceSec: 31,
    tipBonus: 1.25,
    skin: '#E6B692',
    shirt: '#D93829',
    hair: '#3A2318',
    hat: 'none',
    lines: ['¡Voy tarde a la oficina!', '¡Sin perder tiempo, porfa!', '¡Para llevar ya!'],
    happyLines: ['¡Me salvaste el día!', '¡Rápido y sabroso!', '¡Mil gracias!'],
    angryLines: ['¡Imposible esperar tanto!', '¡Ya perdí el metro!'],
  },
  {
    id: 'rumbero',
    name: 'El Rumbero 3AM',
    archetype: 'Mucha paciencia · Propinón',
    patienceSec: 46,
    tipBonus: 1.4,
    skin: '#B97B52',
    shirt: '#7A2E8E',
    hair: '#1A1615',
    hat: 'shades',
    lines: ['¡Vengo de la rumba!', '¡Resuelve esta noche, papá!', '¡La madrugada pega!'],
    happyLines: ['¡Eres el rey del budare!', '¡Reviví, hermano!', '¡Toma tu propinón!'],
    angryLines: ['¡Chamo, me dio sueño ya!', '¡No aguanté la espera!'],
  },
  {
    id: 'maracucho',
    name: 'El Maracucho',
    archetype: 'Exigente · +30% propina',
    patienceSec: 36,
    tipBonus: 1.3,
    skin: '#CE9268',
    shirt: '#F5B727',
    hair: '#2B1F19',
    hat: 'visor',
    lines: ['¡Qué molleja de hambre!', '¡Dámela bien resuelta!', '¡Vergación, qué olor!'],
    happyLines: ['¡Qué molleja de buena!', '¡Mundial, primo!', '¡Te botaste!'],
    angryLines: ['¡No joda, demasiado lento!', '¡Me fui pa otro lado!'],
  },
  {
    id: 'influencer',
    name: 'La Influencer',
    archetype: 'Activa x2 Puntos si la atiendes en verde',
    patienceSec: 34,
    tipBonus: 1.35,
    isVip: true,
    skin: '#E9BEA0',
    shirt: '#2E8B57',
    hair: '#5A321F',
    hat: 'beret',
    lines: ['¡Grabando TikTok en vivo!', '¡Que quede fotogénica!', '¡Mis seguidores esperan!'],
    happyLines: ['¡SE HIZO VIRAL! 🔥', '¡10/10 en TikTok!', '¡Etiquetados!'],
    angryLines: ['¡Cero estrellas en el story!', '¡Qué mal servicio!'],
  },
];

export const CITIES = [
  { id: 'caracas', name: 'Caracas', badge: 'CCS' },
  { id: 'maracaibo', name: 'Maracaibo', badge: 'MCBO' },
  { id: 'valencia', name: 'Valencia', badge: 'VLN' },
  { id: 'barquisimeto', name: 'Barquisimeto', badge: 'BQTO' },
  { id: 'merida', name: 'Mérida', badge: 'MRD' },
  { id: 'margarita', name: 'Margarita', badge: 'MGTA' },
  { id: 'pzo', name: 'Puerto Ordaz', badge: 'PZO' },
  { id: 'sancristobal', name: 'San Cristóbal', badge: 'SC' },
  { id: 'diaspora', name: 'Diáspora 🌎', badge: 'VZL' },
];

export const UPGRADES = [
  {
    id: 'budareSlots',
    name: 'Budare Más Grande',
    desc: 'Agrega espacios para asar más arepas a la vez (2 → 3 → 4).',
    maxLevel: 2,
    costs: [120, 260],
    icon: '🔥',
  },
  {
    id: 'budareSpeed',
    name: 'Fuego de Alta Presión',
    desc: 'Las arepas se doran 20% más rápido por nivel y tardan más en quemarse.',
    maxLevel: 3,
    costs: [90, 190, 340],
    icon: '⚡',
  },
  {
    id: 'plantaElectrica',
    name: 'Planta Eléctrica',
    desc: 'Reduce el apagón del bajón de luz (Nv.1) o lo bloquea por completo (Nv.2).',
    maxLevel: 2,
    costs: [150, 320],
    icon: '🔋',
  },
  {
    id: 'salsaSecreta',
    name: 'Salsa Secreta de la Casa',
    desc: 'Aumenta +20% las monedas y propinas por cada pedido servido.',
    maxLevel: 3,
    costs: [100, 220, 380],
    icon: '🥑',
  },
];

export const THEMES = [
  {
    id: 'clasica',
    name: 'Arepera Nocturna (Caracas)',
    desc: 'Azulejos crema, barra de acero y El Ávila nocturno.',
    cost: 0,
    preview: ['#1A4D8F', '#FFF8E7', '#F5B727'],
  },
  {
    id: 'playera',
    name: 'Puesto Playero (Margarita)',
    desc: 'Brisa turquesa, arena cálida y ambiente caribeño.',
    cost: 180,
    preview: ['#0E7490', '#FEF3C7', '#F97316'],
  },
  {
    id: 'neon',
    name: 'Arepera 24H Neón',
    desc: 'Madrugada eléctrica con luces de neón y letreros brillantes.',
    cost: 280,
    preview: ['#1F1135', '#F43F5E', '#22D3EE'],
  },
];

export function matchRecipeName(ingredientsSet) {
  const arr = [...ingredientsSet].filter((id) => id !== 'guasacaca').sort();
  if (arr.length === 0) return 'Arepa Sola';
  const known = findKnownName(arr);
  if (known) {
    return ingredientsSet.has('guasacaca') ? `${known} + Guasacaca` : known;
  }
  return ingredientsSet.has('guasacaca') ? 'Al Gusto + Guasacaca' : 'Arepa al Gusto';
}
