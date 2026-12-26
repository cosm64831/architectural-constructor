const prefix = 'designer-preview-'
const version = prefix + '11'
const root = self.registration.scope
const assets = ['./','lab/','lab/alpine.jpg','intro.css','facade.jpg','garden.jpg','locale.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(assets.map(asset => new Request(new URL(asset, root), {cache: 'reload'})))).then(() => self.skipWaiting())
))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(root)) return
  const path = request.url.slice(root.length).split('?')[0].replace(/index\.html$/, '')
  const key = root + (path === 'lab' ? 'lab/' : path)
  if (!assets.some(asset => new URL(asset, root).href === key)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    try {
      const response = await fetch(request, {cache: 'no-cache'})
      if (response.ok && !response.redirected) await cache.put(key, response.clone()).catch(() => {})
      return response
    } catch {
      return (await cache.match(key)) || Response.error()
    }
  })())
})

