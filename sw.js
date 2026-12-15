const CACHE_NAME = 'farz-pwa-v6-3ce57a7e30a8';
const CORE_ASSETS = [
  "./",
  "./assets/cairo-arabic-400-normal-CAYwymWN.woff",
  "./assets/cairo-arabic-400-normal-DN15VWMM.woff2",
  "./assets/cairo-arabic-600-normal-B3EOalmC.woff",
  "./assets/cairo-arabic-600-normal-rkrvveqO.woff2",
  "./assets/cairo-arabic-700-normal-CyOqhaeK.woff",
  "./assets/cairo-arabic-700-normal-D3nDedWX.woff2",
  "./assets/cairo-arabic-800-normal-CVTPwINa.woff",
  "./assets/cairo-arabic-800-normal-G1qvPr6G.woff2",
  "./assets/cairo-arabic-900-normal-DNm2WYV7.woff2",
  "./assets/cairo-arabic-900-normal-dTOb6H7Y.woff",
  "./assets/cairo-latin-400-normal-Dh7otpdh.woff2",
  "./assets/cairo-latin-400-normal-b1R3q6Pf.woff",
  "./assets/cairo-latin-600-normal-buYOP1M3.woff",
  "./assets/cairo-latin-600-normal-mGS0uvCM.woff2",
  "./assets/cairo-latin-700-normal-6fcUy4Rc.woff",
  "./assets/cairo-latin-700-normal-C3GYtKbV.woff2",
  "./assets/cairo-latin-800-normal-BBdTpBXf.woff2",
  "./assets/cairo-latin-800-normal-ReWrxM5E.woff",
  "./assets/cairo-latin-900-normal-CZYZHNME.woff2",
  "./assets/cairo-latin-900-normal-YbAqUPRv.woff",
  "./assets/cairo-latin-ext-400-normal-C_BIE9Qe.woff",
  "./assets/cairo-latin-ext-400-normal-xCL67Y2R.woff2",
  "./assets/cairo-latin-ext-600-normal-DAfLYaOC.woff",
  "./assets/cairo-latin-ext-600-normal-DuRnqffh.woff2",
  "./assets/cairo-latin-ext-700-normal-Cscux539.woff2",
  "./assets/cairo-latin-ext-700-normal-htXca11Z.woff",
  "./assets/cairo-latin-ext-800-normal-ChnkP8hn.woff2",
  "./assets/cairo-latin-ext-800-normal-RObK5hVW.woff",
  "./assets/cairo-latin-ext-900-normal-BVFDAocv.woff",
  "./assets/cairo-latin-ext-900-normal-B_6SsW4a.woff2",
  "./assets/checking-Ckh1sT_t.js",
  "./assets/core-6YPuIw2P.css",
  "./assets/core-C_vYj1zx.js",
  "./assets/main-C_QIov0q.js",
  "./checking/index.html",
  "./fakhr-sm.jpg",
  "./icon-192.png",
  "./icon-512.png",
  "./index.html",
  "./manifest.json",
  "./robots.txt",
  "./sitemap.xml"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.searchParams.has('_vercheck')) {
    event.respondWith(fetch(event.request));
    return;
  }

  const isHtmlOrManifest =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('manifest.json');

  if (isHtmlOrManifest) {
    // Network-first for HTML & manifest so deployed updates appear immediately when online
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((cached) => {
          if (cached) return cached;
          return url.pathname.includes('/checking')
            ? caches.match('./checking/index.html')
            : caches.match('./index.html');
        }))
    );
    return;
  }

  // Cache-first with background update for static assets (icons, etc.)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
