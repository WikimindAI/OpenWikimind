const V="wikimind-v1";
const IDX=new URL("./",self.location).href;
const SHELL=[IDX,"manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","ocr-demo.png","googlelogo.png","mistrallogo.png","openailogo.png","qwenlogo.png","microsoftlogo.png","huggingfacelogo.png","githublogo.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()));
});

self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=new URL(r.url);
  /* Pages : le réseau d'abord (contenu toujours à jour), le cache hors ligne */
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(res=>{
      const copy=res.clone();
      caches.open(V).then(c=>c.put(IDX,copy));
      return res;
    }).catch(()=>caches.match(IDX)));
    return;
  }
  /* Images, polices, manifeste : cache d'abord, mis à jour en arrière-plan */
  if(u.origin===location.origin||/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(V).then(async c=>{
      const hit=await c.match(r);
      const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>hit);
      return hit||net;
    }));
  }
});
