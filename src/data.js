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

export function generateOrderRecipe(arepasServed = 0, rng = Math.random) {
  const difficulty = arepasServed < 3 ? 1 : 2;
  const roll = rng();

  // ~45% clásicas famosas del recetario
  if (roll < 0.45) {
    const pool = RECIPES.filter((r) => r.minDifficulty <= difficulty);
    return pool[Math.floor(rng() * pool.length)];
  }

  // ~28% simples / populares (solo pollo, solo carne, pollo y carne, tajada con queso, etc.)
  if (roll < 0.73) {
    const simplePool = NAMED_COMBOS.filter((c) =>
      difficulty === 1 ? c.ingredients.length <= 2 : true
    );
    const pick = simplePool[Math.floor(rng() * simplePool.length)];
    return {
      id: `named_${pick.ingredients.join('_')}`,
      name: pick.name,
      ingredients: [...pick.ingredients],
      reward: 11 + pick.ingredients.length * 5,
    };
  }

  // ~27% combinación completamente aleatoria (1 a 3 ingredientes según progreso)
  const countRoll = rng();
  let count = 2;
  if (countRoll < 0.25) count = 1;
  else if (difficulty >= 2 && countRoll > 0.65) count = 3;

  const poolCopy = [...BASE_FILLING_IDS];
  for (let i = poolCopy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [poolCopy[i], poolCopy[j]] = [poolCopy[j], poolCopy[i]];
  }
  const picked = poolCopy.slice(0, count);
  const known = findKnownName(picked);

  return {
    id: `custom_${picked.slice().sort().join('_')}`,
    name: known || CUSTOM_ORDER_TITLES[Math.floor(rng() * CUSTOM_ORDER_TITLES.length)],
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
  {
    id: 'delivery',
    name: 'El Delivery',
    archetype: 'Combo completo (Arepa + Tequeños + Bebida) · x1.8',
    patienceSec: 42,
    tipBonus: 1.8,
    isDelivery: true,
    skin: '#C78E64',
    shirt: '#EA580C',
    hair: '#1E1A18',
    hat: 'helmet',
    lines: ['¡Retiro pa Las Mercedes!', '¡Pedido urgente de la app!', '¡El cliente está esperando!'],
    happyLines: ['¡5 estrellas en la app! 🛵', '¡Saliendo a toda mecha!', '¡Propinón confirmado!'],
    angryLines: ['¡Cancelaron el pedido!', '¡Demasiada demora, pana!'],
  },
];

export const VIVO_CUSTOMER = {
  id: 'vivo',
  name: 'El Vivo del Fiado',
  lines: ['¡Anótamelo ahí, el viernes te pago!', '¡Fíame esta, somos panas!', '¡Mañana te paso Pago Móvil!'],
  bustedLines: ['¡Epa, era jodiendo! 😂', '¡Qué pilas estás, pana!', '¡Bueno pues, me voy!'],
};

export const CAMPAIGN_DAYS = [
  {
    day: 1,
    title: 'Día 1 · Inauguración',
    subtitle: 'Aprende el ritmo del budare y las arepas clásicas.',
    duration: 70,
    goalArepas: 6,
    rewardCoins: 60,
    allowTequenos: false,
    allowDelivery: false,
    allowVivo: false,
    events: [],
  },
  {
    day: 2,
    title: 'Día 2 · ¡Llegaron los Tequeños!',
    subtitle: 'Se estrena la freidora de tequeños junto a las bebidas.',
    duration: 80,
    goalArepas: 8,
    rewardCoins: 85,
    allowTequenos: true,
    allowDelivery: false,
    allowVivo: false,
    events: ['blackout'],
  },
  {
    day: 3,
    title: 'Día 3 · Palo de Agua y Vivos',
    subtitle: 'Aguanta el aguacero y no dejes que El Vivo te coma fiado.',
    duration: 85,
    goalArepas: 10,
    rewardCoins: 110,
    allowTequenos: true,
    allowDelivery: false,
    allowVivo: true,
    events: ['rain', 'blackout'],
  },
  {
    day: 4,
    title: 'Día 4 · Fiebre de Delivery',
    subtitle: 'Llegan motorizados pidiendo combos completos (x1.8).',
    duration: 90,
    goalArepas: 11,
    rewardCoins: 140,
    allowTequenos: true,
    allowDelivery: true,
    allowVivo: true,
    events: ['rain', 'blackout'],
  },
  {
    day: 5,
    title: 'Día 5 · Caracas vs. Magallanes',
    subtitle: 'Noche de estadio: ráfagas x2 y toda la cocina a millón.',
    duration: 95,
    goalArepas: 13,
    rewardCoins: 180,
    allowTequenos: true,
    allowDelivery: true,
    allowVivo: true,
    events: ['baseball', 'blackout'],
  },
  {
    day: 6,
    title: 'Día 6 · Maestro Arepero 24H',
    subtitle: 'Todos los eventos, combos y clientes al máximo nivel.',
    duration: 105,
    goalArepas: 15,
    rewardCoins: 240,
    allowTequenos: true,
    allowDelivery: true,
    allowVivo: true,
    events: ['rain', 'baseball', 'blackout'],
  },
];

export const ALBUM_CARDS = [
  { id: 'recipe_pelua', title: 'La Pelúa', category: 'Receta', icon: './assets/arepa-pelua.webp', desc: 'Carne mechada jugosa con montaña de queso amarillo rallado.' },
  { id: 'recipe_reina', title: 'Reina Pepiada', category: 'Receta', icon: './assets/arepa-reina.webp', desc: 'Creada en Caracas en los 50 en honor a Susana Duijm, Miss Mundo.' },
  { id: 'recipe_domino', title: 'La Dominó', category: 'Receta', icon: './assets/arepa-domino.webp', desc: 'Blanco y negro como las fichas en una tranca de domingo.' },
  { id: 'recipe_catira', title: 'La Catira', category: 'Receta', icon: './assets/arepa-catira.webp', desc: 'Pollo mechado con queso amarillo — favorita de toda la vida.' },
  { id: 'recipe_sifrina', title: 'La Sifrina', category: 'Receta', icon: './assets/arepa-sifrina.webp', desc: 'Una Reina Pepiada con extra de queso amarillo para lucirse.' },
  { id: 'recipe_pabellon', title: 'La Pabellón', category: 'Receta', icon: './assets/arepa-pabellon.webp', desc: 'El plato nacional completo metido dentro de una arepa dorada.' },
  { id: 'item_tequenos', title: 'Tequeños Crujientes', category: 'Estación', icon: './assets/item-tequenos.webp', desc: 'No existe fiesta venezolana oficial si no salen tequeños calientes.' },
  { id: 'char_pana', title: 'El Pana', category: 'Cliente', icon: './assets/char-pana.webp', desc: 'Siempre buena vibra. Nunca falla en la barra a cualquier hora.' },
  { id: 'char_oficinista', title: 'La Apurada', category: 'Cliente', icon: './assets/char-oficinista.webp', desc: 'Tiene 10 minutos de almuerzo pero paga tremenda propina.' },
  { id: 'char_rumbero', title: 'El Rumbero 3AM', category: 'Cliente', icon: './assets/char-rumbero.webp', desc: 'Llega después de la rumba buscando resurrección en el budare.' },
  { id: 'char_maracucho', title: 'El Maracucho', category: 'Cliente', icon: './assets/char-maracucho.webp', desc: '¡Qué molleja de buen diente! Exigente pero súper generoso.' },
  { id: 'char_influencer', title: 'La Influencer', category: 'Cliente', icon: './assets/char-influencer.webp', desc: 'Si la atiendes en verde, te vuelve viral en TikTok (x2 pts).' },
  { id: 'char_delivery', title: 'El Delivery', category: 'Especial', icon: './assets/char-delivery.webp', desc: 'Pide el combo completo de arepa + tequeños + bebida (x1.8).' },
  { id: 'event_blackout', title: 'Sobreviví al Bajón', category: 'Hazaña', emoji: '⚡', desc: 'Cocinaste a oscuras con linterna y no dejaste enfriar el budare.' },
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
  {
    id: 'freidoraTurbo',
    name: 'Freidora de Tequeños Turbo',
    desc: 'Fríe los tequeños 30% más rápido y da +25% extra por combo con tequeños.',
    maxLevel: 2,
    costs: [110, 240],
    icon: '🧀',
  },
  {
    id: 'tvBeisbol',
    name: 'TV con Béisbol en Vivo',
    desc: 'Aparece en tu ventana y entretiene a los clientes (+18% paciencia global).',
    maxLevel: 1,
    costs: [170],
    icon: '📺',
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
  if (arr.length === BASE_FILLING_IDS.length) {
    return ingredientsSet.has('guasacaca') ? 'Full Equipo + Guasacaca 🔥' : 'Full Equipo 🔥';
  }
  const known = findKnownName(arr);
  if (known) {
    return ingredientsSet.has('guasacaca') ? `${known} + Guasacaca` : known;
  }
  return ingredientsSet.has('guasacaca') ? 'Al Gusto + Guasacaca' : 'Arepa al Gusto';
}
