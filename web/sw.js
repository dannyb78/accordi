// integrity e revision sono generate da build-web.mjs.
const scope = self.registration.scope
const prefix = 'accordi-v05-'+scope+'|'
const cacheName = prefix+revision
const files = new Map(Object.entries(integrity).map(([path,hash])=>[new URL(path,scope).href,hash]))
const requestFor = url => new Request(url, {
  integrity:files.get(url), cache:'no-store', redirect:'error', mode:'same-origin'
})

self.addEventListener('install', event=>event.waitUntil((async ()=>{
  const cache = await caches.open(cacheName)
  try {
    await cache.addAll([...files.keys()].map(requestFor))
  } catch (error) {
    await caches.delete(cacheName)
    throw error
  }
})()))

self.addEventListener('activate', event=>event.waitUntil((async ()=>{
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
})()))

self.addEventListener('message', event=>{
  if (event.data !== 'offline-check' || !event.ports[0]) return
  event.waitUntil((async ()=>{
    const cache = await caches.open(cacheName)
    const keys = new Set((await cache.keys()).map(req=>req.url))
    event.ports[0].postMessage([...files.keys()].every(url=>keys.has(url)))
  })())
})

self.addEventListener('fetch', event=>{
  if (event.request.method !== 'GET') return
  const url = event.request.url === scope ? scope+'index.html' : event.request.url
  if (!files.has(url)) return
  event.respondWith((async ()=>{
    const cache = await caches.open(cacheName)
    const hit = await cache.match(url)
    if (hit) return hit
    const response = await fetch(requestFor(url))
    if (response.ok) await cache.put(url,response.clone()).catch(()=>{})
    return response
  })())
})
