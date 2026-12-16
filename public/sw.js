// Offline support. The page comes from the network first, so a new deploy shows up on the next load;
// the built files have a hash in their name, so once cached they never go stale.
const CACHE = 'hangwall'
const PAGE = new URL('./', self.location).href
const STATIC = ['favicon.svg', 'manifest.webmanifest', 'icon-192.png']

const assetsOf = (html) => [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], PAGE).href)

/** Stores the page with the files it needs, then drops the files of older builds. */
async function savePage(response) {
  const cache = await caches.open(CACHE)
  const assets = assetsOf(await response.clone().text())
  const missing = []
  for (const url of assets) if (!(await cache.match(url))) missing.push(url)
  await cache.addAll(missing)
  await cache.put(PAGE, response)
  for (const { url } of await cache.keys()) {
    if (url.includes('/assets/') && !assets.includes(url)) await cache.delete(url)
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const page = await fetch(PAGE, { cache: 'no-cache' })
    if (!page.ok) throw new Error(`Page not available: ${page.status}`)
    await savePage(page)
    await (await caches.open(CACHE)).addAll(STATIC)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || !request.url.startsWith(PAGE)) return
  if (request.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok && request.url.split(/[?#]/)[0] === PAGE) e.waitUntil(savePage(response.clone()).catch(() => {}))
        return response
      } catch {
        return (await caches.match(PAGE, { ignoreVary: true })) ?? Response.error()
      }
    })())
  } else {
    e.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit ?? fetch(request)))
  }
})
