const nameTPV = 'tpv-shell-09:' + self.registration.scope;
const files = ['./', './index.html', './style.css', './core.js', './cloud.js',
  './app.js', './icon.svg', './icon-192.png', './icon-512.png', './manifest.webmanifest']
  .map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(nameTPV).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('tpv-shell-08:' + self.registration.scope));
});

async function loadAsset(request) {
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const cached = await caches.match(request, {cacheName: nameTPV});
    if (cached) return cached;
    throw error;
  }
  if (response.status >= 500) {
    return (await caches.match(request, {cacheName: nameTPV})) || response;
  }
  if (response.status === 200 && !response.redirected) {
    try {
      const cache = await caches.open(nameTPV);
      await cache.put(request, response.clone());
    } catch {
      // Storage pressure must not hide a successful network response.
    }
  }
  return response;
}

self.addEventListener('fetch', event => {
  if (event.request.method === 'GET' && files.includes(event.request.url)) {
    event.respondWith(loadAsset(event.request));
  }
});
