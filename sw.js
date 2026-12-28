// U22: scope-specific cache, coherent app shell, fresh CSV when online.
const PREFIX='royal-app:'+self.registration.scope+':';
const CACHE=PREFIX+'r137-step2513-exportformula-bs3-1';
const ASSETS=['./ROYAL_56S_4D.html','./tu-thu-ui.js?v=2513exportformula','./tu-thu-engine.js?v=2411','./ROYAL_STL_U23.html','./stl-results.json','./stats-worker.js?v=6930u22','./assets/royal-vietnam.svg','./g7-export.js?v=6930u06','./record-edit.js?v=6930u2482','./filter-pro.js?v=6930u06','./r133.js?v=6930u2513exportformula','./r13-finish.js?v=6930u2513exportformula','./r13.css?v=6930u221','./data-protection.js?v=6930u18','./r13-ui.js?v=6930u2478','./capital-sync.js?v=6930u2482','./lo-r11.js?v=6930u08','./pro29.js?v=6930u10','./ticket-history.js?v=6930u2482','./assets/tet-mai.svg','./assets/tet-quat.svg','./assets/tet-banh.svg','./index.html','./assets/Italianno-Regular.ttf','./compact.css?v=6930', './png-season.js?v=133','./top80-research.js?v=2488','./royal.js?v=6930u2513exportformula','./lock-window.js?v=6930u13', './frequency.js?v=6913', './compact.js?v=6913', './pa-top.js?v=6930u22', './royal-picker.js?v=2423','./xien.js?v=6930u2487', './le-engine.js?v=1', './le-ui.js?v=6930u22', './analytics.js?v=6930u246', './live-source.js?v=1', './upgrade.js?v=6930u2511', './live-mini.js?v=6930u2513exportformula', './final-ui.js?v=6930u10', './compact.css', './xsmb.csv', './manifest.webmanifest?v=6929', './icon-192-v6929.png', './icon-512-v6929.png'];
const scope=new URL(self.registration.scope);
const entry=new URL('./index.html',scope).href;
const assetURLs=new Set(ASSETS.map(p=>new URL(p,scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);await c.addAll(ASSETS.filter(p=>!p.startsWith('./assets/')).map(p=>new Request(new URL(p,scope).href,{cache:'reload'})));await Promise.allSettled(ASSETS.filter(p=>p.startsWith('./assets/')).map(p=>c.add(new URL(p,scope).href)));
})()));
self.addEventListener('message',event=>{if(event.data?.type==='ROYAL_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const appNav=r.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL(entry).pathname);
 if(!appNav&&!assetURLs.has(u.href))return;
 event.respondWith((async()=>{
  const c=await caches.open(CACHE),key=appNav?entry:r;
  // Keep the HTML and its versioned resources from the same install. CSV stays network-first.
  const freshData=['./xsmb.csv','./stl-results.json'].some(p=>u.pathname===new URL(p,scope).pathname);
  if(!freshData){const hit=await c.match(key);if(hit)return hit;}
  try{const res=await fetch(r,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);try{await c.put(key,res.clone());}catch{}return res;}
  catch(e){return await c.match(key)||Response.error();}
 })());
});
