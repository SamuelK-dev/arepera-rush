const HD_RECIPE_SPRITES = {
  '': { src: './assets/arepa-abierta.webp', alt: 'Arepa Abierta' },
  // Solo X (7/7 ingredientes base)
  carne: { src: './assets/arepa-carne.webp', alt: 'Arepa Solo Carne' },
  pollo: { src: './assets/arepa-pollo.webp', alt: 'Arepa Solo Pollo' },
  quesoAmarillo: { src: './assets/arepa-queso-amarillo.webp', alt: 'Arepa Solo Queso Amarillo' },
  quesoBlanco: { src: './assets/arepa-queso-blanco.webp', alt: 'Arepa Solo Queso Blanco' },
  aguacate: { src: './assets/arepa-aguacate.webp', alt: 'Arepa Solo Aguacate' },
  caraotas: { src: './assets/arepa-caraotas.webp', alt: 'Arepa Solo Caraotas' },
  tajadas: { src: './assets/arepa-tajadas.webp', alt: 'Arepa Solo Tajadas' },
  // Clásicas venezolanas (6/6)
  'carne,quesoAmarillo': { src: './assets/arepa-pelua.webp', alt: 'Arepa Pelúa' },
  'caraotas,quesoBlanco': { src: './assets/arepa-domino.webp', alt: 'Arepa Dominó' },
  'aguacate,pollo': { src: './assets/arepa-reina.webp', alt: 'Arepa Reina Pepiada' },
  'pollo,quesoAmarillo': { src: './assets/arepa-catira.webp', alt: 'Arepa Catira' },
  'aguacate,pollo,quesoAmarillo': { src: './assets/arepa-sifrina.webp', alt: 'Arepa Sifrina' },
  'caraotas,carne,quesoBlanco,tajadas': { src: './assets/arepa-pabellon.webp', alt: 'Arepa Pabellón' },
  // Combinaciones populares y mezcladas (HD)
  'carne,pollo': { src: './assets/arepa-mixta.webp', alt: 'Arepa Mixta' },
  'quesoBlanco,tajadas': { src: './assets/arepa-tajada-queso.webp', alt: 'Arepa Tajada con Queso' },
  'carne,quesoBlanco': { src: './assets/arepa-carne-qblanco.webp', alt: 'Arepa Carne con Queso Blanco' },
  'pollo,quesoBlanco': { src: './assets/arepa-pollo-qblanco.webp', alt: 'Arepa Pollo con Queso Blanco' },
  'carne,tajadas': { src: './assets/arepa-carne-tajadas.webp', alt: 'Arepa Carne con Tajadas' },
  'caraotas,tajadas': { src: './assets/arepa-caraotas-tajadas.webp', alt: 'Arepa Caraotas con Tajadas' },
  'carne,pollo,quesoAmarillo': { src: './assets/arepa-mixta-queso.webp', alt: 'Arepa Mixta con Queso' },
  'aguacate,pollo,quesoBlanco': { src: './assets/arepa-pollo-aguacate-qblanco.webp', alt: 'Arepa Pollo, Aguacate y Queso Blanco' },
  'aguacate,quesoBlanco': { src: './assets/arepa-aguacate-qblanco.webp', alt: 'Arepa Aguacate con Queso Blanco' },
  'aguacate,quesoAmarillo': { src: './assets/arepa-aguacate-qamarillo.webp', alt: 'Arepa Aguacate con Queso Amarillo' },
  'aguacate,carne': { src: './assets/arepa-carne-aguacate.webp', alt: 'Arepa Carne con Aguacate' },
  'caraotas,carne': { src: './assets/arepa-carne-caraotas.webp', alt: 'Arepa Carne con Caraotas' },
  'caraotas,pollo': { src: './assets/arepa-pollo-caraotas.webp', alt: 'Arepa Pollo con Caraotas' },
  'pollo,tajadas': { src: './assets/arepa-pollo-tajadas.webp', alt: 'Arepa Pollo con Tajadas' },
  'caraotas,quesoAmarillo': { src: './assets/arepa-caraotas-qamarillo.webp', alt: 'Arepa Caraotas con Queso Amarillo' },
  'aguacate,caraotas,carne,pollo,quesoAmarillo,quesoBlanco,tajadas': { src: './assets/arepa-full-equipo.webp', alt: 'Arepa Full Equipo (7 Rellenos)' },
};

export function renderArepaSVG(ingredients = [], state = 'ready', size = 86) {
  const has = (id) => ingredients.includes(id);

  if (state === 'raw') {
    return `<img src="./assets/arepa-raw.webp" width="${size}" height="${Math.round(size * 0.76)}" class="sprite-img arepa-sprite" alt="Masa cruda" draggable="false" />`;
  }

  if (state === 'burned') {
    return `<img src="./assets/arepa-burned.webp" width="${size}" height="${Math.round(size * 0.76)}" class="sprite-img arepa-sprite burned-sprite" alt="Arepa quemada" draggable="false" />`;
  }

  if (state === 'budare') {
    return `<img src="./assets/arepa-dorada.webp" width="${size}" height="${Math.round(size * 0.76)}" class="sprite-img arepa-sprite" alt="Arepa dorada" draggable="false" />`;
  }

  // Si coincide con cualquiera de las 6 clásicas (con o sin guasacaca), lucir su ilustración 2.5D HD
  const recipeKey = ingredients.filter((id) => id !== 'guasacaca').sort().join(',');
  const hdSprite = HD_RECIPE_SPRITES[recipeKey];
  if (hdSprite) {
    return `
      <div class="hd-arepa-wrap" style="width:${size}px;height:${Math.round(size * 0.78)}px;">
        <img src="${hdSprite.src}" class="sprite-img arepa-sprite" alt="${hdSprite.alt}" draggable="false" />
        ${has('guasacaca') ? '<span class="guasacaca-badge" title="Con Guasacaca">🥑</span>' : ''}
      </div>`;
  }

  // Arepa abierta en el mesón con rellenos visibles por capas (hasta generar sprites HD dedicados)
  const layers = [];

  layers.push(`
    <ellipse cx="50" cy="79" rx="36" ry="11" fill="rgba(75,40,12,0.22)"/>
    <path d="M11 61 C11 84, 89 84, 89 61 C89 44, 70 36, 50 36 C30 36, 11 44, 11 61 Z"
      fill="#E5A93B" stroke="#9B5B10" stroke-width="3"/>
    <path d="M17 58 C19 46, 81 46, 83 58 C74 68, 26 68, 17 58 Z" fill="#FBE5AA"/>
  `);

  if (has('caraotas')) {
    layers.push(`
      <g fill="#2A2029" stroke="#161016" stroke-width="1">
        <ellipse cx="32" cy="54" rx="5.5" ry="3.8" transform="rotate(-15 32 54)"/>
        <ellipse cx="43" cy="56" rx="5.5" ry="3.8" transform="rotate(10 43 56)"/>
        <ellipse cx="54" cy="54" rx="5.5" ry="3.8" transform="rotate(-8 54 54)"/>
        <ellipse cx="65" cy="55" rx="5.5" ry="3.8" transform="rotate(15 65 55)"/>
        <ellipse cx="39" cy="49" rx="5" ry="3.5"/>
        <ellipse cx="59" cy="49" rx="5" ry="3.5"/>
        <ellipse cx="49" cy="50" rx="5.2" ry="3.6"/>
      </g>
    `);
  }

  if (has('carne')) {
    layers.push(`
      <g stroke-linecap="round" fill="none">
        <path d="M23 55 Q34 44 45 51 T68 50 T78 55" stroke="#7A2D1E" stroke-width="6.5"/>
        <path d="M27 50 Q38 41 50 47 T73 49" stroke="#A8422B" stroke-width="4.5"/>
        <path d="M31 56 Q44 48 58 54 T74 53" stroke="#5E2014" stroke-width="2.5"/>
      </g>
    `);
  }

  if (has('pollo')) {
    layers.push(`
      <g stroke-linecap="round" fill="none">
        <path d="M24 53 Q37 41 50 48 T76 52" stroke="#D9A05B" stroke-width="7"/>
        <path d="M28 48 Q42 39 55 45 T72 48" stroke="#F4D399" stroke-width="4.5"/>
        <path d="M34 55 Q48 47 64 52" stroke="#C2853F" stroke-width="2.2"/>
      </g>
    `);
  }

  if (has('tajadas')) {
    layers.push(`
      <g>
        <path d="M25 52 Q36 36 49 42 Q43 55 29 56 Z" fill="#F29E2E" stroke="#9C4C0E" stroke-width="1.8"/>
        <path d="M51 43 Q65 36 75 50 Q64 56 50 53 Z" fill="#E6881E" stroke="#8C410A" stroke-width="1.8"/>
      </g>
    `);
  }

  if (has('aguacate')) {
    layers.push(`
      <g>
        <path d="M27 48 Q38 33 52 43 Q42 52 27 48 Z" fill="#78C247" stroke="#3D7A22" stroke-width="1.8"/>
        <path d="M48 43 Q61 32 73 46 Q59 53 48 43 Z" fill="#9BD962" stroke="#3D7A22" stroke-width="1.8"/>
      </g>
    `);
  }

  if (has('quesoBlanco')) {
    layers.push(`
      <g stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round">
        <path d="M28 48 L39 41"/>
        <path d="M36 50 L49 40"/>
        <path d="M46 49 L59 41"/>
        <path d="M56 50 L69 43"/>
        <path d="M33 43 L45 48"/>
        <path d="M51 43 L64 49"/>
      </g>
    `);
  }

  if (has('quesoAmarillo')) {
    layers.push(`
      <g stroke="#FFB81C" stroke-width="3.4" stroke-linecap="round">
        <path d="M24 45 L38 37"/>
        <path d="M35 46 L49 35"/>
        <path d="M46 45 L61 36"/>
        <path d="M57 46 L74 39"/>
        <path d="M32 40 L46 45"/>
        <path d="M50 39 L66 45"/>
      </g>
    `);
  }

  if (has('guasacaca')) {
    layers.push(`
      <path d="M28 43 Q38 34 45 41 T61 39 T73 44"
        fill="none" stroke="#36A64F" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M30 42 Q38 35 45 40 T60 38"
        fill="none" stroke="#9DF29B" stroke-width="1.8" stroke-linecap="round"/>
    `);
  }

  layers.push(`
    <path d="M11 61 C22 76, 78 76, 89 61 C89 80, 11 80, 11 61 Z"
      fill="#F3C15A" stroke="#9B5B10" stroke-width="2.5"/>
    <ellipse cx="36" cy="70" rx="5.5" ry="2.4" fill="#B5651D" opacity="0.5"/>
    <ellipse cx="62" cy="69" rx="6" ry="2.6" fill="#9E5116" opacity="0.48"/>
  `);

  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${layers.join('')}</svg>`;
}

export function renderMasaBowlSVG(size = 64) {
  return `<img src="./assets/masa-bowl.webp" width="${size}" height="${Math.round(size * 0.82)}" class="sprite-img masa-sprite" alt="Bowl de masa" draggable="false" />`;
}

const HD_INGREDIENT_SPRITES = {
  carne: { src: './assets/ing-carne.webp', alt: 'Carne Mechada' },
  pollo: { src: './assets/ing-pollo.webp', alt: 'Pollo Desmechado' },
  quesoAmarillo: { src: './assets/ing-quesoAmarillo.webp', alt: 'Queso Amarillo' },
  quesoBlanco: { src: './assets/ing-quesoBlanco.webp', alt: 'Queso Blanco' },
  aguacate: { src: './assets/ing-aguacate.webp', alt: 'Aguacate' },
  caraotas: { src: './assets/ing-caraotas.webp', alt: 'Caraotas Negras' },
  tajadas: { src: './assets/ing-tajadas.webp', alt: 'Tajadas' },
  guasacaca: { src: './assets/ing-guasacaca.webp', alt: 'Guasacaca' },
};

export function renderIngredientIcon(id, size = 38) {
  const hd = HD_INGREDIENT_SPRITES[id];
  if (!hd) return '';
  return `<img src="${hd.src}" style="width:${size}px;height:${Math.round(size * 0.84)}px;" class="sprite-img ing-sprite" alt="${hd.alt}" draggable="false" />`;
}

export function renderDrinkSVG(id, size = 38) {
  if (id === 'malta') {
    return `<img src="./assets/drink-malta.webp" style="height:${size}px;width:auto;" class="sprite-img drink-sprite" alt="Malta Fría" draggable="false" />`;
  }
  return `<img src="./assets/drink-papelon.webp" style="height:${size}px;width:auto;" class="sprite-img drink-sprite" alt="Papelón con Limón" draggable="false" />`;
}

export function renderTequenoIcon(size = 34) {
  return `<img src="./assets/item-tequenos.webp" style="width:${size}px;height:${Math.round(size * 0.72)}px;" class="sprite-img ing-sprite" alt="Tequeños" draggable="false" />`;
}

export function renderCustomerAvatar(customer, mood = 'happy', width = 104, height = 114) {
  const moodEmote =
    customer.id === 'vivo'
      ? '<span class="char-mood-badge angry">😏</span>'
      : mood === 'served'
        ? '<span class="char-mood-badge served">🤩</span>'
        : mood === 'angry'
          ? '<span class="char-mood-badge angry">💢</span>'
          : mood === 'warn'
            ? '<span class="char-mood-badge warn">⏳</span>'
            : '';

  return `
    <div class="char-sprite-box mood-${mood}" style="width:${width}px;height:${height}px;">
      <img
        src="./assets/char-${customer.id}.webp"
        alt="${customer.name}"
        class="char-sprite-img"
        draggable="false"
      />
      ${moodEmote}
    </div>`;
}
