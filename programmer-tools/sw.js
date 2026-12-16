/* MZEKO service worker: network-first for pages, cache-first for assets */
var CACHE='mz-pwa-v1';
var CORE=['./','index.html','offline.html','assets/site.css','assets/site.js','assets/tools.json','assets/icon-192.png','manifest.webmanifest'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'reload'})).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    }).catch(function(){
      return caches.match(r).then(function(m){return m||caches.match('offline.html')});
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function(m){
    if(m)return m;
    return fetch(r).then(function(res){
      if(res&&res.ok&&res.type==='basic'){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    });
  }));
});
