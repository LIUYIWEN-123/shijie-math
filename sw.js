
const prefix = 'shijie-math-' + self.registration.scope + '-';
const version = prefix + '552442cb3ef4ee82';
const home = new URL('./', self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const store = await caches.open(version);
    const response = await fetch(home, {cache:'reload'});
    if (!response.ok || !(await response.clone().text()).includes('const portal =')) throw new Error('Page unavailable');
    await store.put(home, response);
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
  url.search='';url.hash='';
  if(event.request.mode !== 'navigate' || event.request.method !== 'GET'
    || ![home,home+'index.html'].includes(url.href)) return;
  event.respondWith((async () => {
    const saved = await (await caches.open(version)).match(home);
    try {
      const online = await fetch(event.request);
      return online.ok ? online : saved || online;
    } catch(error) {
      if(saved) return saved;
      throw error;
    }
  })());
});
