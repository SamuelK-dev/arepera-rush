# Pendientes — Arepera Rush

## Arte & Pulido Visual
- [x] 8/8 iconos de ingredientes en 2.5D HD WebP (`carne, pollo, quesoAmarillo, quesoBlanco, aguacate, caraotas, tajadas, guasacaca`).
- [x] 7/7 personajes venezolanos en 2.5D HD WebP (`pana, oficinista, rumbero, maracucho, influencer, delivery, vivo`).
- [x] Tequeños, Malta, Papelón, Bowl de Masa, Budare, 3 escenarios y 10 arepas HD (`abierta, carne, pollo, mixta, pelua, reina, domino, catira, sifrina, pabellon`).
- [ ] **Arepas "Solo X" en 2.5D HD** (igualar el estilo de `arepa-carne.webp` y `arepa-pollo.webp` cuando vuelva la cuota):
  - `arepa-queso-amarillo.webp` (Solo Queso Amarillo)
  - `arepa-queso-blanco.webp` (Solo Queso Blanco)
  - `arepa-aguacate.webp` (Solo Aguacate)
  - `arepa-caraotas.webp` (Solo Caraotas)
  - `arepa-tajadas.webp` (Solo Tajadas)
- [ ] **Arepas mezcladas en 2.5D HD** (mismo estilo de `arepa-mixta.webp`, ingredientes lado a lado/combinados pintados a mano):
  - `Tajada con Queso`, `Carne con Queso Blanco`, `Pollo con Queso Blanco`, `Carne con Tajadas`, `Caraotas con Tajadas`, `Mixta con Queso`, `Pollo + Aguacate + Queso Blanco`, `Queso + Aguacate`, y variantes random populares.
- [x] Música de fondo criolla opcional (cuatro venezolano, maracas, bajo y melodía sintetizada en Web Audio API, con ritmo dinámico en urgencia y filtro en bajón de luz).

## Fase 2 — Viralidad & Retención
- [x] Modo Campaña progresivo (6 días con metas, estrellas y recompensas).
- [x] Reto Diario determinístico con 7 reglas locas ("El Beta del Día").
- [x] Estación #2: Freidora de Tequeños + mejora Freidora Turbo + TV con Béisbol visible en ventana.
- [x] Nuevos clientes y eventos: El Delivery, El Vivo del Fiado, Palo de Agua y Caracas vs. Magallanes.
- [x] Álbum Coleccionable "Sabores de Venezuela" (14 cartas) y Guerra de Ciudades (lista para Supabase).
- [x] Agregar PWA (`manifest.webmanifest`, `sw.js` offline, iconos 192/512 y botón Instalar) + Apodo del jugador.
- [ ] Conectar proyecto real de **Supabase** en `src/leaderboard.js` para ranking global en tiempo real entre todos los jugadores.

## Monetización & Publicación
- [x] Páginas legales listas (`privacy.html` y `terms.html`) enlazadas en el menú.
- [x] Flujos completos de monetización integrados (`src/monetization.js`): Anuncios con Recompensa (Revivir +1 ❤️, Duplicar Monedas x2, Cofre Gratis en Tienda) + Pestaña **💎 VIP / Packs** con Pase VIP, Pack Diáspora y **Budare de Oro**.
- [ ] Pegar Payment Links reales de **Stripe / LemonSqueezy** en `src/monetization.js` (y opcional Binance Pay / Zinli para pagos locales).
- [ ] Dominio propio (`areperarush.com` o similar) + analíticas básicas (GA4 / Cloudflare Web Analytics) + activar **Google H5 Games Ads**.
- [ ] Empaquetar a Android con **Capacitor** + **Google AdMob** + **Google Play Billing**.
