// Capa centralizada de Monetización (Rewarded Ads + Compras In-Game)
// Listo para funcionar en modo 'demo' hoy y enchufar Google H5 Games Ads, Capacitor AdMob y Stripe/LemonSqueezy.

export const MONETIZATION_CONFIG = {
  // 'demo' = simulador de 4s para pruebas locales/GitHub Pages
  // 'h5games' = Google H5 Games Ads (window.adBreak)
  // 'admob' = Capacitor Community AdMob (Android / iOS)
  adProvider: 'demo',

  // En producción, pega aquí tus Payment Links de Stripe o LemonSqueezy
  // Configura la URL de retorno de Stripe como: https://tudominio.com/?paid=<product_id>
  checkoutLinks: {
    remove_ads: '',
    pack_diaspora: '',
    coins_400: '',
    coins_1500: '',
  },

  // IDs de unidades AdMob (cuando empaquetes a Android con Capacitor)
  admobIds: {
    androidRewarded: '',
    androidInterstitial: '',
  },

  // Recompensas de anuncios
  shopBonusCoins: 80,
  shopBonusCooldownMs: 120000, // 2 minutos entre cofres gratis
};

export const PREMIUM_PRODUCTS = [
  {
    id: 'remove_ads',
    name: 'Pase VIP · Sin Anuncios',
    price: '$2.99',
    badge: 'MÁS POPULAR',
    icon: '👑',
    desc: 'Sin anuncios, +50% monedas permanentes en cada partida y 1 revive gratis por turno.',
    oneTime: true,
  },
  {
    id: 'pack_diaspora',
    name: 'Pack Diáspora Fundador',
    price: '$3.99',
    badge: 'MEJOR VALOR',
    icon: '🇻🇪',
    desc: 'Incluye Pase VIP + Budare de Oro exclusivo + Todos los temas + 500 🪙.',
    oneTime: true,
  },
  {
    id: 'coins_400',
    name: 'Bolsita de Monedas',
    price: '$0.99',
    badge: '',
    icon: '🪙',
    desc: '+400 monedas al instante para mejorar tu cocina.',
    coins: 400,
    oneTime: false,
  },
  {
    id: 'coins_1500',
    name: 'Cofre del Budare',
    price: '$2.49',
    badge: '+50% EXTRA',
    icon: '💰',
    desc: '+1,500 monedas para llevar tu arepera al máximo nivel.',
    coins: 1500,
    oneTime: false,
  },
];

export function isProductOwned(progress, productId) {
  if (productId === 'remove_ads') return Boolean(progress.isVip);
  if (productId === 'pack_diaspora') return Boolean(progress.isVip && progress.goldBudare);
  return false;
}

export function grantProductEntitlement(progress, productId) {
  if (productId === 'remove_ads') {
    progress.isVip = true;
    return '👑 ¡Pase VIP activado! +50% monedas y 1 revive gratis por turno.';
  }
  if (productId === 'pack_diaspora') {
    progress.isVip = true;
    progress.goldBudare = true;
    progress.coins += 500;
    progress.unlockedThemes = Array.from(
      new Set([...(progress.unlockedThemes || ['clasica']), 'clasica', 'playera', 'neon'])
    );
    return '🇻🇪 ¡Pack Diáspora activado! VIP + Budare de Oro + Temas + 500 🪙.';
  }
  if (productId === 'coins_400') {
    progress.coins += 400;
    return '🪙 ¡Recibiste +400 monedas!';
  }
  if (productId === 'coins_1500') {
    progress.coins += 1500;
    return '💰 ¡Recibiste +1,500 monedas!';
  }
  return '';
}

// Revisa si el usuario regresa de un Stripe/LemonSqueezy Checkout (?paid=...)
export function consumePaidQueryParam(progress) {
  try {
    const url = new URL(window.location.href);
    const paidId = url.searchParams.get('paid');
    if (!paidId) return null;
    const product = PREMIUM_PRODUCTS.find((p) => p.id === paidId);
    url.searchParams.delete('paid');
    window.history.replaceState({}, '', url.toString());
    if (!product) return null;
    if (product.oneTime && isProductOwned(progress, product.id)) return null;
    return grantProductEntitlement(progress, product.id);
  } catch {
    return null;
  }
}

// Ejecuta un anuncio con recompensa (Google H5 Games / Capacitor AdMob / Demo local)
export function showRewardedAd({ placement = 'reward', onDemoPlayer }) {
  return new Promise((resolve) => {
    // 1. Google H5 Games Ads (Web)
    if (MONETIZATION_CONFIG.adProvider === 'h5games' && typeof window.adBreak === 'function') {
      let rewarded = false;
      window.adBreak({
        type: 'reward',
        name: placement,
        beforeReward: (showAdFn) => showAdFn(),
        adDismissed: () => resolve(false),
        adViewed: () => {
          rewarded = true;
          resolve(true);
        },
        adBreakDone: () => {
          if (!rewarded) resolve(false);
        },
      });
      return;
    }

    // 2. Capacitor AdMob (Android / iOS)
    const capAdMob = window.Capacitor?.Plugins?.AdMob;
    if (MONETIZATION_CONFIG.adProvider === 'admob' && capAdMob && MONETIZATION_CONFIG.admobIds.androidRewarded) {
      capAdMob
        .prepareRewardVideoAd({ adId: MONETIZATION_CONFIG.admobIds.androidRewarded })
        .then(() => capAdMob.showRewardVideoAd())
        .then(() => resolve(true))
        .catch(() => resolve(false));
      return;
    }

    // 3. Modo Demo (simulador visual limpio de 4s para probar el flujo completo hoy)
    if (typeof onDemoPlayer === 'function') {
      onDemoPlayer(placement, resolve);
    } else {
      resolve(true);
    }
  });
}
