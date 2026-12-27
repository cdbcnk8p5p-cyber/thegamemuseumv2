const CACHE='game-museum-v3-5-3-shelf-tabs-v63';
const CORE=[
  './',
  './index.html',
  './styles.css?v=2',
  './theme-palette.css?v=5',
  './platform-filter-gold-outline.css?v=3',
  './drawer-layer-fix.css?v=1',
  './bottom-nav-safe-area.css?v=1',
  './app.js?v=3',
  './data.js',
  './platform-standard.js?v=2',
  './haul-update-2026-08-12.js?v=2',
  './nintendo-ds-update.js?v=2',
  './nintendo-sega-update.js?v=1',
  './ps2-update.js?v=1',
  './wishlist-covers.js?v=3',
  './data-integrity.js?v=1',
  './filter-order.js?v=4',
  './collection-platform-filter.js?v=4',
  './shelf-sections.js?v=4',
  './gta3-platinum-display-fix.js?v=2',
  './ps5-update.js?v=1',
  './psp-vita-update.js?v=1',
  './family-guy-ps2-update.js?v=1',
  './wishlist-expansion-2026-08-23.js?v=1',
  './wishlist-dual-membership.js?v=1',
  './haul-update-2026-09-05.js?v=3',
  './forgotten-worlds-haul-2026-09-27.js?v=1',
  './mw4-acquisition-2026-10-23.js?v=1',
  './cex-motherwell-haul-2026-11-28.js?v=1',
  './gta-vi-gift-2026-12-25.js?v=2',
  './assets/covers/grand-theft-auto-vi-xbox-cross-generation-2026-12-25.jpeg',
  './assets/archive/grand-theft-auto-vi-xbox-cross-generation-original-2026-12-25.jpeg',
  './IMG_2426(1).jpeg',
  './IMG_2427.jpeg',
  './wishlist-gallery.js?v=2',
  './wishlist-collection-filter-style.js?v=1',
  './theme-sync.js?v=3',
  './cex-mode-v2.js?v=3',
  './cex-mode-v2.css?v=2',
  './xbox-one-ghosts-standard-fix.js',
  './xbox-original-360-update.js?v=1',
  './xbox-one-update.js?v=1',
  './xbox-final-update.js?v=1',
  './wishlist-gallery.css?v=1',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    self.clients.claim(),
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
  ]));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request, {cache:'no-store'}).then(response => {
      const copy=response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request,copy));
      return response;
    }).catch(() => caches.match(event.request).then(response => response || caches.match('./index.html')))
  );
});
