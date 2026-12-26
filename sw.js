// 一度開けば、以後は通信なしで動く。通信できるときは裏で最新版を取り込み、次に開いたときに反映する。BGM は重いので、流した曲だけを残す
const C='paifu',F=['./','model.json','tiles.webp','manifest.webmanifest','icon-192.png','icon-512.png'];
const load=()=>caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'}))));
self.addEventListener('install',e=>e.waitUntil(load().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const page=e.request.mode==='navigate';
  e.respondWith(caches.open(C).then(c=>c.match(page?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(q=>{if(q.status===200&&/\/bgm\/[\w-]+\.mp3$/.test(e.request.url)){const k=q.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{}))}return q})));
  if(page)e.waitUntil(load().catch(()=>{}));
});
