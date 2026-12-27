# Pendientes — Arepera Rush

## Arte & Pulido Visual
- [x] 8/8 iconos de ingredientes en 2.5D HD WebP (`carne, pollo, quesoAmarillo, quesoBlanco, aguacate, caraotas, tajadas, guasacaca`).
- [x] 7/7 personajes venezolanos en 2.5D HD WebP (`pana, oficinista, rumbero, maracucho, influencer, delivery, vivo`).
- [x] Tequeños, Malta, Papelón, Bowl de Masa, Budare, 3 escenarios y **24 arepas HD** (abierta, 7/7 "Solo X", 6/6 clásicas y 10 mezcladas).
- [x] **Arepas "Solo X" en 2.5D HD (7/7 completas):** `carne`, `pollo`, `queso-amarillo`, `queso-blanco`, `aguacate`, `caraotas`, `tajadas`.
- [x] **Arepas mezcladas principales en 2.5D HD (100% de `NAMED_COMBOS` + Queso y Aguacate):** `mixta`, `tajada-queso`, `carne-qblanco`, `pollo-qblanco`, `carne-tajadas`, `caraotas-tajadas`, `mixta-queso`, `pollo-aguacate-qblanco`, `aguacate-qblanco`, `aguacate-qamarillo`.
- [ ] **Opcional (próxima ventana de cuota):** Últimos 8 pares random menos frecuentes (`carne+aguacate`, `carne+caraotas`, `pollo+caraotas`, `pollo+tajadas`, `doble queso`, `caraotas+qAmarillo`, `tajadas+qAmarillo`, `aguacate+caraotas`, `aguacate+tajadas`) para cubrir el 100% de las combinaciones de 2 ingredientes.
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
