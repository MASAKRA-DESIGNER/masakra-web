// MMG grafika: offline cache. Stránky, kód (app.js, app.css), zoznam assetov a manifesty idú zo siete a vždy sa overia na serveri
// (no-cache; GitHub Pages inak dovolí telefónu držať starú verziu 10 minút),
// fotky, písma a logá sa podajú z cache a na pozadí obnovia. Videá (outro) sa do cache nevkladajú. Maže len vlastné cache „mmg-“.
const C='mmg-v11';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mmg-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(/\.mp4$/i.test(r.url))return;
  const put=x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
  const fresh=r.mode==='navigate'||/index\.html$|\/$|\.js$|\.css$|assety\.json$|manifest\.webmanifest$|\.pdf$/.test(r.url);
  e.respondWith(fresh
    ?fetch(r,{cache:'no-cache'}).then(put).catch(()=>caches.match(r).then(x=>x||caches.match(r.url.replace(/[^\/]*$/,'')+'index.html')).then(x=>x||caches.match('./index.html')))
    :caches.match(r).then(x=>{const n=fetch(r).then(put).catch(()=>x);return x||n}));
});
