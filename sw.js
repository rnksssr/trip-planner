/* v26: open instantly from cache, refresh in background; libraries/fonts are kept across versions */
const V='trip-v26',L='trip-lib-1',A=['./','config.js','manifest.webmanifest','favicon.png','icon-192.png','apple-touch-icon.png'],
F='https://www.gstatic.com/firebasejs/10.12.2/',LIB=['firebase-app-compat.js','firebase-firestore-compat.js','firebase-auth-compat.js'].map(x=>F+x);
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(A.map(u=>new Request(u,{cache:'reload'})));
 const l=await caches.open(L);await Promise.all(LIB.map(async u=>{if(!await l.match(u))await l.add(new Request(u,{mode:'cors'})).catch(()=>{})}));await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==L&&k.startsWith('trip-'))await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='www.gstatic.com'||u.hostname==='fonts.gstatic.com'){ // versioned files: cache first
  e.respondWith(caches.open(L).then(async c=>{const m=await c.match(r.url);if(m)return m;const x=await fetch(r);if(x.ok)c.put(r.url,x.clone());return x}));return}
 const own=u.origin===location.origin;if(!own&&u.hostname!=='fonts.googleapis.com')return;
 const key=r.mode==='navigate'?'./':r; // app files: cache now, update in background
 e.respondWith(caches.open(own?V:L).then(async c=>{const m=await c.match(key,{ignoreSearch:own});
  const n=fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):own?new Request(r,{cache:'no-cache'}):r).then(async x=>{if(x.ok)await c.put(key,x.clone());return x});
  if(m){e.waitUntil(n.catch(()=>{}));return m}return n}))});
