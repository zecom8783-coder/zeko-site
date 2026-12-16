var C="andiamo-v1.0";
var FILES=["./","./index.html","./style.css","./app.js","./manifest.json","./icon-192.png","./icon-512.png",
"./data/a1.js","./data/a2.js","./data/b1.js","./data/b2.js","./data/c1.js","./data/c2.js","./data/changelog.js","./data/place.js","./data/ext1.js","./data/ext2.js","./data/ext3.js","./data/ext4.js","./data/ext5.js","./data/ext6.js","./data/ext7.js","./data/ext8.js","./data/ext9.js","./data/verbs.js","./data/read.js","./data/phrase.js"];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(C).then(function(c){
  return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}))
 }).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){if(k!==C)return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
 if(e.request.method!=="GET")return;
 e.respondWith(caches.match(e.request).then(function(r){
  return r||fetch(e.request).then(function(res){
   var cp=res.clone();
   caches.open(C).then(function(c){c.put(e.request,cp)});
   return res;
  }).catch(function(){return e.request.mode==="navigate"?caches.match("./index.html"):Promise.reject(new Error("offline"))});
 }));
});
