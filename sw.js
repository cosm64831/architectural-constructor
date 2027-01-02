const prefix = 'architectural-constructor-'
const version = prefix + '46'
const root = self.registration.scope
const assets = ['./','lab/','lab/city.js','alpine.avif','intro.css','facade.avif','garden-light.avif','locale.js','analytics.js','manifest.webmanifest','mark-180.png','mark-192.png','mark-512.png','designer-line.svg','designer-mask.svg']
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(assets.map(asset => new Request(new URL(asset, root), {cache: asset.endsWith('.avif')?'default':'no-cache'})))).then(() => self.skipWaiting())
))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('range') || !request.url.startsWith(root)) return
  const path = request.url.slice(root.length).split(/[?#]/)[0].replace(/(^|\/)index\.html$/, '$1')
  const key = root + (path === 'lab' ? 'lab/' : path)
  if (!['facade.jpg','garden-light.jpg','lab/alpine.jpg'].includes(path) && !assets.some(asset => new URL(asset, root).href === key)) return
  const cacheWrite=[]
  const responsePromise=(async () => {
    const cache = await caches.open(version)
    const image=/\.(avif|jpg)$/.test(key)
    if(image){
      const cached=await cache.match(key)
      if(cached)return cached
    }
    try {
      const response = await fetch(request, {cache: image?'default':'no-cache'})
      if (response.status === 200 && response.type === 'basic' && !response.redirected && !response.headers.has('Content-Range')) cacheWrite.push(cache.put(key, response.clone()).catch(() => {}))
      return response
    } catch {
      return (await cache.match(key)) || Response.error()
    }
  })()
  event.respondWith(responsePromise)
  event.waitUntil(responsePromise.then(()=>Promise.all(cacheWrite)))
})

