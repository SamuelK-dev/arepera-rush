const HD_RECIPE_SPRITES = {
  'carne,quesoAmarillo': { src: './assets/arepa-pelua.webp', alt: 'Arepa Pelúa' },
  'caraotas,quesoBlanco': { src: './assets/arepa-domino.webp', alt: 'Arepa Dominó' },
  'aguacate,pollo': { src: './assets/arepa-reina.webp', alt: 'Arepa Reina Pepiada' },
  'pollo,quesoAmarillo': { src: './assets/arepa-catira.webp', alt: 'Arepa Catira' },
  'aguacate,pollo,quesoAmarillo': { src: './assets/arepa-sifrina.webp', alt: 'Arepa Sifrina' },
  'caraotas,carne,quesoBlanco,tajadas': { src: './assets/arepa-pabellon.webp', alt: 'Arepa Pabellón' },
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
};

export function renderIngredientIcon(id, size = 38) {
  const hd = HD_INGREDIENT_SPRITES[id];
  if (hd) {
    return `<img src="${hd.src}" style="width:${size}px;height:${Math.round(size * 0.8)}px;" class="sprite-img ing-sprite" alt="${hd.alt}" draggable="false" />`;
  }

  // SVGs 2.5D ilustrados con sombreado y contornos cálidos para los 4 ingredientes restantes
  const icons = {
    aguacate: `<svg width="${size}" height="${Math.round(size * 0.84)}" viewBox="0 0 64 54" class="ing-sprite" aria-hidden="true">
      <defs>
        <radialGradient id="avoFlesh" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#E7F89F"/>
          <stop offset="68%" stop-color="#96D64B"/>
          <stop offset="100%" stop-color="#4F962B"/>
        </radialGradient>
        <radialGradient id="avoPit" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#C9874B"/>
          <stop offset="55%" stop-color="#87481D"/>
          <stop offset="100%" stop-color="#4A240B"/>
        </radialGradient>
      </defs>
      <path d="M27 5 C37 5 44 19 44 33 C44 45 36.5 51 27 51 C17.5 51 10 45 10 33 C10 19 17 5 27 5 Z" fill="#2F6618" stroke="#3D1F0D" stroke-width="2.6"/>
      <path d="M27 8.5 C34.5 8.5 40.5 20.5 40.5 32.5 C40.5 42.5 34.5 47.5 27 47.5 C19.5 47.5 13.5 42.5 13.5 32.5 C13.5 20.5 19.5 8.5 27 8.5 Z" fill="url(#avoFlesh)"/>
      <circle cx="27" cy="34" r="8.5" fill="url(#avoPit)" stroke="#3D1F0D" stroke-width="2"/>
      <ellipse cx="24.5" cy="31" rx="2.6" ry="1.8" fill="#F2C89B" opacity="0.65" transform="rotate(-25 24.5 31)"/>
      <path d="M40 24 Q55 21 58 37 Q48 49 35 45 Q42 36 40 24 Z" fill="#8CD447" stroke="#3D1F0D" stroke-width="2.4"/>
      <path d="M41 28 Q51 26 54 37" stroke="#E8F9A6" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`,
    caraotas: `<svg width="${size}" height="${Math.round(size * 0.84)}" viewBox="0 0 64 54" class="ing-sprite" aria-hidden="true">
      <defs>
        <radialGradient id="beanGrad" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#6B5A68"/>
          <stop offset="45%" stop-color="#2D222B"/>
          <stop offset="100%" stop-color="#140D13"/>
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="37" rx="26" ry="13" fill="#2A1D24" stroke="#1A0E12" stroke-width="2.2"/>
      <g stroke="#140B10" stroke-width="1.8">
        <ellipse cx="18" cy="34" rx="7.5" ry="5" fill="url(#beanGrad)" transform="rotate(-18 18 34)"/>
        <ellipse cx="32" cy="38" rx="8" ry="5.2" fill="url(#beanGrad)" transform="rotate(8 32 38)"/>
        <ellipse cx="46" cy="34" rx="7.5" ry="5" fill="url(#beanGrad)" transform="rotate(20 46 34)"/>
        <ellipse cx="24" cy="25" rx="7.8" ry="5.1" fill="url(#beanGrad)" transform="rotate(14 24 25)"/>
        <ellipse cx="40" cy="25" rx="7.8" ry="5.1" fill="url(#beanGrad)" transform="rotate(-15 40 25)"/>
        <ellipse cx="32" cy="18" rx="7.6" ry="5" fill="url(#beanGrad)" transform="rotate(-6 32 18)"/>
        <ellipse cx="14" cy="26" rx="6.5" ry="4.5" fill="url(#beanGrad)" transform="rotate(-28 14 26)"/>
        <ellipse cx="50" cy="26" rx="6.5" ry="4.5" fill="url(#beanGrad)" transform="rotate(26 50 26)"/>
      </g>
      <g fill="#FFFFFF" opacity="0.55">
        <ellipse cx="30" cy="16.5" rx="2.4" ry="1.1" transform="rotate(-10 30 16.5)"/>
        <ellipse cx="22" cy="23.5" rx="2.2" ry="1" transform="rotate(10 22 23.5)"/>
        <ellipse cx="38" cy="23.5" rx="2.2" ry="1" transform="rotate(-15 38 23.5)"/>
        <ellipse cx="30" cy="36.5" rx="2.5" ry="1.1"/>
      </g>
    </svg>`,
    tajadas: `<svg width="${size}" height="${Math.round(size * 0.84)}" viewBox="0 0 64 54" class="ing-sprite" aria-hidden="true">
      <defs>
        <linearGradient id="tajGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFE066"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
      </defs>
      <g stroke="#4A2108" stroke-width="2.4" stroke-linejoin="round">
        <path d="M8 31 Q18 11 38 14 Q36 33 13 39 Z" fill="url(#tajGold)"/>
        <path d="M22 41 Q35 19 56 21 Q52 42 27 48 Z" fill="url(#tajGold)"/>
      </g>
      <path d="M16 28 Q24 19 33 20" stroke="#FFF4B8" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8"/>
      <path d="M31 38 Q41 28 50 28" stroke="#FFF4B8" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.8"/>
      <ellipse cx="19" cy="33" rx="3" ry="1.6" fill="#78350F" opacity="0.55" transform="rotate(-15 19 33)"/>
      <ellipse cx="42" cy="38" rx="4" ry="2" fill="#78350F" opacity="0.5" transform="rotate(-12 42 38)"/>
    </svg>`,
    guasacaca: `<svg width="${size}" height="${Math.round(size * 0.84)}" viewBox="0 0 64 54" class="ing-sprite" aria-hidden="true">
      <defs>
        <linearGradient id="guasaBottle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#229944"/>
          <stop offset="45%" stop-color="#52D669"/>
          <stop offset="100%" stop-color="#1E7A38"/>
        </linearGradient>
      </defs>
      <path d="M29 3 L35 3 L37 13 L27 13 Z" fill="#86EFAC" stroke="#264D21" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="23" y="12" width="18" height="5" rx="2" fill="#166534" stroke="#1E293B" stroke-width="2"/>
      <rect x="19" y="17" width="26" height="33" rx="8" fill="url(#guasaBottle)" stroke="#1E3A1E" stroke-width="2.5"/>
      <rect x="23" y="25" width="18" height="16" rx="4" fill="#FEFCE8" stroke="#166534" stroke-width="1.6"/>
      <path d="M26 35 Q32 27 38 35" stroke="#22A047" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M23 22 L23 44" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>
      <path d="M48 39 C48 39 56 46 56 49.5 C56 52.5 52.5 54 48 54 C43.5 54 40 52.5 40 49.5 C40 46 48 39 48 39 Z" fill="#4ADE80" stroke="#166534" stroke-width="2"/>
    </svg>`,
  };
  return icons[id] || '';
}

export function renderDrinkSVG(id, size = 38) {
  if (id === 'malta') {
    return `<img src="./assets/drink-malta.webp" style="height:${size}px;width:auto;" class="sprite-img drink-sprite" alt="Malta Fría" draggable="false" />`;
  }
  return `<img src="./assets/drink-papelon.webp" style="height:${size}px;width:auto;" class="sprite-img drink-sprite" alt="Papelón con Limón" draggable="false" />`;
}

export function renderTequenoIcon(size = 34) {
  return `<svg width="${size}" height="${Math.round(size * 0.84)}" viewBox="0 0 64 54" class="ing-sprite" aria-hidden="true">
    <defs>
      <linearGradient id="teqGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FCE08B"/>
        <stop offset="55%" stop-color="#E59A2B"/>
        <stop offset="100%" stop-color="#A85C10"/>
      </linearGradient>
    </defs>
    <g stroke="#4A2511" stroke-width="2.4" stroke-linejoin="round">
      <rect x="7" y="18" width="38" height="14" rx="6" fill="url(#teqGold)" transform="rotate(-18 26 25)"/>
      <rect x="16" y="24" width="40" height="14" rx="6" fill="url(#teqGold)" transform="rotate(-10 36 31)"/>
      <rect x="13" y="34" width="40" height="13" rx="6" fill="url(#teqGold)" transform="rotate(4 33 40)"/>
    </g>
    <path d="M48 25 Q56 26 55 32 Q51 35 47 32 Z" fill="#FFFDF5" stroke="#D1C7B2" stroke-width="1.5"/>
    <path d="M18 18 L24 25 M29 14 L34 22 M25 27 L31 35 M37 26 L42 34" stroke="#B66B17" stroke-width="1.8" stroke-linecap="round" opacity="0.65"/>
  </svg>`;
}

export function renderCustomerAvatar(customer, mood = 'happy', width = 104, height = 114) {
  const moodEmote =
    mood === 'served'
      ? '<span class="char-mood-badge served">🤩</span>'
      : mood === 'angry'
        ? '<span class="char-mood-badge angry">💢</span>'
        : mood === 'warn'
          ? '<span class="char-mood-badge warn">⏳</span>'
          : '';

  // Motorizado de Delivery y El Vivo usan ilustración 2.5D dedicada
  if (customer.id === 'delivery') {
    return `
      <div class="char-sprite-box mood-${mood}" style="width:${width}px;height:${height}px;">
        <svg viewBox="0 0 110 120" class="char-sprite-img" aria-hidden="true">
          <path d="M20 120 C22 84, 88 84, 90 120 Z" fill="#EA580C" stroke="#2D160B" stroke-width="3"/>
          <path d="M40 92 L70 92 L65 120 L45 120 Z" fill="#FACC15" opacity="0.9"/>
          <rect x="47" y="68" width="16" height="16" rx="5" fill="#C78E64"/>
          <circle cx="55" cy="48" r="24" fill="#C78E64" stroke="#2D160B" stroke-width="3"/>
          <path d="M27 46 C27 18, 83 18, 83 46 L86 52 L24 52 Z" fill="#F97316" stroke="#2D160B" stroke-width="3"/>
          <path d="M34 36 Q55 24 76 36 L74 47 Q55 43 36 47 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
          <path d="M39 38 Q50 32 61 36" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.7"/>
          <path d="M45 58 Q55 66 65 58" stroke="#2D160B" stroke-width="3" stroke-linecap="round" fill="none"/>
        </svg>
        ${moodEmote}
      </div>`;
  }

  if (customer.id === 'vivo') {
    return `
      <div class="char-sprite-box mood-warn" style="width:${width}px;height:${height}px;">
        <svg viewBox="0 0 110 120" class="char-sprite-img" aria-hidden="true">
          <path d="M20 120 C22 84, 88 84, 90 120 Z" fill="#374151" stroke="#111827" stroke-width="3"/>
          <path d="M38 92 L55 106 L72 92" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
          <circle cx="55" cy="48" r="24" fill="#D29A6E" stroke="#2D160B" stroke-width="3"/>
          <path d="M28 40 C30 22, 80 22, 82 40 Z" fill="#111827"/>
          <path d="M24 39 L88 34 L86 43 L26 44 Z" fill="#D93829" stroke="#111827" stroke-width="2.2"/>
          <circle cx="46" cy="49" r="3" fill="#111"/>
          <circle cx="64" cy="49" r="3" fill="#111"/>
          <path d="M40 43 L52 46 M70 43 L58 46" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M44 60 Q56 64 67 56" stroke="#2D160B" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        </svg>
        <span class="char-mood-badge angry">😏</span>
      </div>`;
  }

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
