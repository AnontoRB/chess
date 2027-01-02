// Offline support and fast loading.
// The saved copy is shown at once; a newer version is downloaded for next time.
const CACHE = 'schess-v36';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'book.js', 'practice.js', 'pieces/lichess/wp.svg', 'pieces/lichess/wn.svg', 'pieces/lichess/wb.svg', 'pieces/lichess/wr.svg', 'pieces/lichess/wq.svg', 'pieces/lichess/wk.svg', 'pieces/lichess/bp.svg', 'pieces/lichess/bn.svg', 'pieces/lichess/bb.svg', 'pieces/lichess/br.svg', 'pieces/lichess/bq.svg', 'pieces/lichess/bk.svg', 'pieces/merida/wp.svg', 'pieces/merida/wn.svg', 'pieces/merida/wb.svg', 'pieces/merida/wr.svg', 'pieces/merida/wq.svg', 'pieces/merida/wk.svg', 'pieces/merida/bp.svg', 'pieces/merida/bn.svg', 'pieces/merida/bb.svg', 'pieces/merida/br.svg', 'pieces/merida/bq.svg', 'pieces/merida/bk.svg', 'sounds/sfx-move.mp3', 'sounds/sfx-capture.mp3', 'sounds/piano-move.mp3', 'sounds/piano-capture.mp3', 'sounds/nes-move.mp3', 'sounds/nes-capture.mp3', 'sounds/futuristic-move.mp3', 'sounds/futuristic-capture.mp3', 'sounds/wood-move.wav', 'sounds/wood-capture.wav', 'sounds/tap-move.wav', 'sounds/tap-capture.wav', 'engine.js', 'engine.wasm', 'themes/charcoal.svg', 'themes/midnight.svg', 'themes/forest.svg', 'themes/ocean.svg', 'themes/rose.svg', 'themes/desert.svg', 'themes/obsidian.svg', 'themes/aurora.svg', 'themes/neon.svg', 'themes/volcano.svg'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

// delete copies left by older versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const fresh = fetch(request).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  });
  event.waitUntil(fresh.catch(() => {}));
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((saved) => saved || fresh));
});
