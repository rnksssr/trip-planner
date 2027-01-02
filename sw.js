/* v32: open instantly from cache, refresh in background; libraries, fonts and pictures are kept across versions */
const V='trip-v32',L='trip-lib-1',G='trip-img-1',A=['./','config.js','manifest.webmanifest','favicon2.png','icon2-192.png','icon2-180.png','logo.webp'],
F='https://www.gstatic.com/firebasejs/10.12.2/',LIB=['firebase-app-compat.js','firebase-firestore-compat.js','firebase-auth-compat.js'].map(x=>F+x),
IMG=['window','viharn','chedi','doi','mistsea','sea','chiangdao','forest','khaoyai','lake','market','khaosoi','cafe','road','room','citynight'].flatMap(x=>['img/'+x+'.webp','img/s/'+x+'.webp']);
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(A.map(u=>new Request(u,{cache:'reload'})));
 const l=await caches.open(L);await Promise.all(LIB.map(async u=>{if(!await l.match(u))await l.add(new Request(u,{mode:'cors'})).catch(()=>{})}));
 const g=await caches.open(G);await Promise.all(IMG.map(async u=>{if(!await g.match(u))await g.add(u).catch(()=>{})}));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==L&&k!==G&&k.startsWith('trip-'))await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='www.gstatic.com'||u.hostname==='fonts.gstatic.com'){ // versioned files: cache first
  e.respondWith(caches.open(L).then(async c=>{const m=await c.match(r.url);if(m)return m;const x=await fetch(r);if(x.ok)c.put(r.url,x.clone());return x}));return}
 const own=u.origin===location.origin;
 if(own&&u.pathname.includes('/img/')){e.respondWith(caches.open(G).then(async c=>{const m=await c.match(r.url);if(m)return m;const x=await fetch(r);if(x.ok)c.put(r.url,x.clone());return x}));return} // pictures never change
if(!own&&u.hostname!=='fonts.googleapis.com')return;
 const key=r.mode==='navigate'?'./':r; // app files: cache now, update in background
 e.respondWith(caches.open(own?V:L).then(async c=>{const m=await c.match(key,{ignoreSearch:own});
  const n=fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):own?new Request(r,{cache:'no-cache'}):r).then(async x=>{if(x.ok)await c.put(key,x.clone());return x});
  if(m){e.waitUntil(n.catch(()=>{}));return m}return n}))});
