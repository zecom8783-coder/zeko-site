const C="zeko-v297";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","app.js","langs.js","lic-core.js","lic.js","zeko-ext.js","download/apk-version.txt","revoked.txt","icon.svg","icon-192.png","icon-512.png","icon-maskable.png","manifest.json","owner.html","owner.jpg","CHANGELOG.md"])));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=new URL(e.request.url);
 const cdn=u.origin==="https://cdn.jsdelivr.net"||u.hostname.endsWith("tessdata.projectnaptha.com")||u.hostname.endsWith("github.io")&&u.pathname.includes("tessdata");
 if(cdn){e.respondWith(caches.open(C+"-cdn").then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}))));return}
 if(u.origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok&&r.status===200){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)))});
