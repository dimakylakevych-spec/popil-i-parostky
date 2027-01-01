/* Спершу свіжа версія з мережі; якщо її немає або вона надто повільна, беремо збережену. */
const CACHE='popil',FILES=['./','manifest.json','css/font.css','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png',...['data','art','world','scene','house','yard','shade','hands','icons','fish','folk','smith','skin','save','audio','game','foes','explore','build','render','story','final','ui'].map(f=>'js/'+f+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
/* версію вибираємо одну на все завантаження: змішані файли різних версій зламали б гру */
let online=Promise.resolve(true);
async function refresh(){const c=await caches.open(CACHE),stop=AbortSignal.timeout(5000);
 const all=await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'no-cache',signal:stop});if(!r.ok)throw Error(f);return[f,r]}));
 for(const[f,r]of all)await c.put(f,r);return true}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nav=e.request.mode==='navigate';if(nav)online=refresh().catch(()=>false);
 e.respondWith(online.then(()=>caches.open(CACHE)).then(c=>c.match(nav?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
