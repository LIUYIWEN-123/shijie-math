
const prefix = 'shijie-math-' + self.registration.scope + '-';
const version = prefix + '4dcd016cdfda4be4';
const home = new URL('./', self.registration.scope).href;
const practiceURL = new URL('practice.js?v=29f9decf2e57b600',self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const store = await caches.open(version);
    const response = await fetch(home, {cache:'no-cache'});
    if (!response.ok || !(await response.clone().text()).includes('const portal =')) throw new Error('Page unavailable');
    await store.put(home, response);
    await store.add(practiceURL);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== version) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method==='GET' && url.href===practiceURL){
    event.respondWith(caches.open(version).then(async store=>(await store.match(practiceURL)) || fetch(event.request)));
    return;
  }
  url.search='';url.hash='';
  if(event.request.mode !== 'navigate' || event.request.method !== 'GET'
    || ![home,home+'index.html'].includes(url.href)) return;
  event.respondWith((async () => {
    const saved = await (await caches.open(version)).match(home);
    return saved || fetch(event.request);
  })());
});
