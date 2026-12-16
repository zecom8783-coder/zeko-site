const CACHE='musepro-v6342';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./fonts/cairo-local.css','./fonts/cairo-0.woff2','./fonts/cairo-1.woff2','./fonts/cairo-2.woff2','./lib/pdf.min.js','./lib/pdf.worker.min.js','./lib/mammoth.browser.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
)});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.url.includes('generativelanguage.googleapis.com')||e.request.url.includes('integrity.json'))return;
  // network-first so updates arrive on a normal reload; cache is the fallback when the signal is bad
  e.respondWith(
    fetch(e.request).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cp)).catch(()=>{});return res})
      .catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')))
  );
});
