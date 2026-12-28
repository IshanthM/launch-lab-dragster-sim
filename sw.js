const NAME = 'dragster-50f8bf22b8dc';
const FILES = ["./","./assets/atkinson-hyperlegible-latin-400-normal-DgMneo_T.woff2","./assets/atkinson-hyperlegible-latin-700-normal-BA2dYcgI.woff2","./assets/atkinson-hyperlegible-latin-ext-400-normal-C4goUfpK.woff2","./assets/atkinson-hyperlegible-latin-ext-700-normal-CV1MwbDA.woff2","./assets/index-Blf7UIga.css","./assets/index-bru4yZio.js","./assets/silkscreen-latin-400-normal-DCImcM-d.woff2","./assets/worker-BtzxP4ew.js","./index.html"];
self.addEventListener('install', (e) => {
  // 'reload' skips the browser's own cache, so an update never mixes old and new files.
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // Keep one older version: a page opened before an update may still need its files.
  e.waitUntil(caches.keys().then((all) => {
    const old = all.filter((k) => k.startsWith('dragster-') && k !== NAME);
    // The first versions could not refresh themselves. Refresh their open pages once; the work is autosaved.
    const first = all.filter((k) => k.startsWith('launch-lab-'));
    return Promise.all([...old.slice(0, -1), ...first].map((k) => caches.delete(k)))
      .then(() => self.clients.claim())
      .then(() => (first.length ? self.clients.matchAll({ type: 'window' }) : []))
      .then((pages) => { for (const page of pages) page.navigate(page.url).catch(() => undefined); });
  }));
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
