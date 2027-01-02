const C='bonjour-v1.17.0';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='bonjour-media').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const put=res=>{if(res&&res.status===200){const c=res.clone();caches.open(C).then(x=>x.put(e.request,c).catch(()=>{}));}return res;};
  if(u.pathname.endsWith('.mp3')){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(put)).catch(()=>new Response('',{status:504,statusText:'offline'})));
    return;
  }
  e.respondWith(fetch(e.request).then(put).catch(()=>caches.match(e.request).then(r=>r||new Response('',{status:504,statusText:'offline'}))));
});
