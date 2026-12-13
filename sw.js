/* دولاب ريحانة — service worker: shell cache, network-first for the app page */
var CACHE='dolab-shell-v5';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./themes/t1.webp','./themes/t2.webp','./themes/t3.webp','./themes/t4.webp','./themes/t5.webp','./themes/t6.webp','./welcome.mp3'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){return k===CACHE?null:caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;
  var isPage=(req.mode==='navigate')||/\/$|\/index\.html$/.test(url.pathname);
  if(isPage){
    e.respondWith(fetch(req).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put('./index.html',copy);});
      return res;
    }).catch(function(){return caches.match('./index.html').then(function(r){return r||caches.match('./');});}));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    return hit||fetch(req).then(function(res){
      if(res&&res.status===200){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy);});}
      return res;
    });
  }));
});
