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

  // Arepas personalizadas / random: composición 2.5D con textura real de arepa-dorada.webp + sprites de cada relleno
  const fillingLayers = [];
  if (has('caraotas')) {
    fillingLayers.push(`<div class="comp-layer layer-caraotas">${renderIngredientIcon('caraotas', Math.round(size * 0.56))}</div>`);
  }
  if (has('carne')) {
    fillingLayers.push(`<div class="comp-layer layer-carne">${renderIngredientIcon('carne', Math.round(size * 0.6))}</div>`);
  }
  if (has('pollo')) {
    fillingLayers.push(`<div class="comp-layer layer-pollo">${renderIngredientIcon('pollo', Math.round(size * 0.58))}</div>`);
  }
  if (has('tajadas')) {
    fillingLayers.push(`<div class="comp-layer layer-tajadas">${renderIngredientIcon('tajadas', Math.round(size * 0.52))}</div>`);
  }
  if (has('aguacate')) {
    fillingLayers.push(`<div class="comp-layer layer-aguacate">${renderIngredientIcon('aguacate', Math.round(size * 0.52))}</div>`);
  }
  if (has('quesoBlanco')) {
    fillingLayers.push(`<div class="comp-layer layer-qblanco">${renderIngredientIcon('quesoBlanco', Math.round(size * 0.52))}</div>`);
  }
  if (has('quesoAmarillo')) {
    fillingLayers.push(`<div class="comp-layer layer-qamarillo">${renderIngredientIcon('quesoAmarillo', Math.round(size * 0.56))}</div>`);
  }
  if (has('guasacaca')) {
    fillingLayers.push(`
      <svg class="comp-layer layer-guasacaca-drip" viewBox="0 0 100 50" aria-hidden="true">
        <path d="M18 24 Q30 12 42 22 T68 18 T84 26" fill="none" stroke="#2D9B46" stroke-width="7" stroke-linecap="round"/>
        <path d="M21 22 Q31 13 42 21 T67 17" fill="none" stroke="#9CF59B" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`);
  }

  return `
    <div class="composed-arepa" style="width:${size}px;height:${Math.round(size * 0.8)}px;">
      <img src="./assets/arepa-dorada.webp" class="comp-back-shell" alt="" draggable="false" />
      <div class="comp-fillings">${fillingLayers.join('')}</div>
      <img src="./assets/arepa-dorada.webp" class="comp-front-lip" alt="Arepa rellena" draggable="false" />
    </div>`;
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
