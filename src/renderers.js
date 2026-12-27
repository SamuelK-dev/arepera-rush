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

  // Arepa abierta en el mesón con rellenos reales por capas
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

export function renderIngredientIcon(id, size = 34) {
  const icons = {
    carne: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#6F2B1D"/>
      <path d="M8 20 Q16 11 23 18 T36 16" stroke="#A6412A" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M9 24 Q19 16 27 22 T36 22" stroke="#C85D42" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    </svg>`,
    pollo: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#C98A42"/>
      <path d="M8 19 Q16 10 24 17 T36 16" stroke="#F4D399" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M10 24 Q19 16 28 22 T35 22" stroke="#FDE9C4" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    </svg>`,
    quesoAmarillo: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#FFF3C4"/>
      <g stroke="#F59E0B" stroke-width="3" stroke-linecap="round">
        <path d="M10 24 L19 11"/><path d="M17 25 L27 11"/><path d="M24 25 L34 12"/><path d="M10 17 L28 24"/>
      </g>
    </svg>`,
    quesoBlanco: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#EEF2F6"/>
      <g stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round">
        <path d="M10 23 L19 11"/><path d="M18 24 L28 11"/><path d="M26 24 L35 13"/><path d="M11 16 L30 23"/>
      </g>
    </svg>`,
    aguacate: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#D9F2CC"/>
      <path d="M9 22 Q16 10 25 17 Q19 26 9 22 Z" fill="#5CA63B" stroke="#2F6B1A" stroke-width="1.5"/>
      <path d="M20 22 Q28 10 36 18 Q29 26 20 22 Z" fill="#8CD457" stroke="#2F6B1A" stroke-width="1.5"/>
    </svg>`,
    caraotas: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#463744"/>
      <ellipse cx="14" cy="18" rx="4.5" ry="3" fill="#1F161F" transform="rotate(-15 14 18)"/>
      <ellipse cx="23" cy="15" rx="4.5" ry="3" fill="#1F161F" transform="rotate(14 23 15)"/>
      <ellipse cx="31" cy="20" rx="4.5" ry="3" fill="#1F161F" transform="rotate(-8 31 20)"/>
      <ellipse cx="20" cy="23" rx="4.5" ry="3" fill="#2D222D"/>
    </svg>`,
    tajadas: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <rect x="2" y="4" width="40" height="28" rx="7" fill="#D5DEE8" stroke="#475569" stroke-width="2"/>
      <rect x="5" y="7" width="34" height="22" rx="5" fill="#FDE7C2"/>
      <path d="M8 23 Q15 10 26 13 Q22 25 10 26 Z" fill="#E6881E" stroke="#8C410A" stroke-width="1.6"/>
      <path d="M20 23 Q28 11 36 15 Q32 25 22 26 Z" fill="#F4A836" stroke="#8C410A" stroke-width="1.6"/>
    </svg>`,
    guasacaca: `<svg width="${size}" height="${size}" viewBox="0 0 44 36" aria-hidden="true">
      <path d="M19 3 L25 3 L24 9 L20 9 Z" fill="#22C55E" stroke="#14532D" stroke-width="1.5"/>
      <rect x="14" y="9" width="16" height="24" rx="5" fill="#349E4B" stroke="#14532D" stroke-width="2"/>
      <rect x="16" y="15" width="12" height="11" rx="2" fill="#DCFCE7"/>
      <path d="M19 22 Q22 17 25 22" stroke="#15803D" stroke-width="2" fill="none" stroke-linecap="round"/>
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

export function renderCustomerAvatar(customer, mood = 'happy', width = 104, height = 114) {
  const moodEmote =
    mood === 'served'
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
