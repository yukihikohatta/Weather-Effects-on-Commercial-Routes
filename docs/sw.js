// Keeps the app itself available with a weak or missing signal.
// Weather, alerts, radar and DOT data are never cached: old conditions must not look current.
// When a ?v= number changes in index.html, change VERSION to match.
const VERSION="20261223-1",CACHE="dispatch-"+VERSION;
const LOCAL=["./","./routes.json","./manifest.webmanifest","./icons/icon-192.png",...["style.css","app.js","layout.js","mobile.js"].map(f=>"./"+f+"?v="+VERSION)];
const REMOTE=["https://unpkg.com/leaflet@1.9.4/dist/leaflet.css","https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(LOCAL.map(url=>new Request(url,{cache:"reload"})));
 await Promise.all(REMOTE.map(async url=>cache.put(url,await fetch(url,{mode:"no-cors"}))));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("dispatch-")&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
async function networkFirst(request,key){
 const saved=await caches.match(key);
 try{return await fetch(request,saved?{signal:AbortSignal.timeout(6000)}:undefined);}
 catch(error){if(saved)return saved;throw error;}
}
self.addEventListener("fetch",event=>{
 const {request}=event;if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(request.mode==="navigate"){if(url.origin===location.origin)event.respondWith(networkFirst(request,"./"));return;}
 if(REMOTE.includes(request.url)||(url.origin===location.origin&&url.searchParams.get("v")===VERSION)){
  event.respondWith(caches.match(request.url).then(saved=>saved||fetch(request)));return;
 }
 if(url.origin===location.origin)event.respondWith(networkFirst(request,request.url));
});
