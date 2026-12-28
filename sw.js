const NAME = 'launch-lab-ea90453b6cd5';
const FILES = ["./","./assets/archivo-latin-ext-wdth-normal-DoIm6L5f.woff2","./assets/archivo-latin-wdth-normal-BiZWqQLQ.woff2","./assets/index-BoHzDO9W.css","./assets/index-DHn3eHtl.js","./assets/worker-BtzxP4ew.js","./index.html"];
self.addEventListener('install', (e) => {
  // 'reload' skips the browser's own cache, so an update never mixes old and new files.
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Keep one older version: a page opened before an update may still need its files.
  e.waitUntil(caches.keys().then((all) => {
    const old = all.filter((k) => k.startsWith('launch-lab-') && k !== NAME);
    return Promise.all(old.slice(0, -1).map((k) => caches.delete(k)));
  }).then(() => self.clients.claim()));
});
// ignoreVary: some hosts label files 'Vary: Origin', which would hide the stored copies.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(NAME)
    .then((c) => c.match(page ? './' : e.request, { ignoreSearch: page, ignoreVary: true }))
    .then((hit) => hit || (page ? undefined : caches.match(e.request, { ignoreVary: true })))
    .then((hit) => hit || fetch(e.request)));
});
