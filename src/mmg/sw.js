// MMG grafika: offline cache. Stránka a zoznam assetov idú zo siete (opravy sa prejavia hneď), fotky, písma a logá sa podajú z cache a na pozadí obnovia.
const C='mmg-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mmg-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const put=x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
  const fresh=r.mode==='navigate'||/index\.html$|\/$|assety\.json$|manifest\.webmanifest$/.test(r.url);
  e.respondWith(fresh
    ?fetch(r).then(put).catch(()=>caches.match(r).then(x=>x||caches.match('./index.html')))
    :caches.match(r).then(x=>{const n=fetch(r).then(put).catch(()=>x);return x||n}));
});
