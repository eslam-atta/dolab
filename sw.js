/* دولاب ريحانة — service worker: shell cache, network-first for the app page */
var CACHE='dolab-shell-v11';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./themes/t1.webp','./themes/t2.webp','./themes/t3.webp','./themes/t4.webp','./themes/t5.webp','./themes/t6.webp','./welcome.mp3'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL);}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){return k===CACHE?null:caches.delete(k);}));
  }).then(function(){return self.clients.claim();}).then(function(){
    /* التطبيق ياخد النسخة الجديدة على طول من غير ما حد يعمل ريفريش تاني */
    return self.clients.matchAll({type:'window'}).then(function(cs){
      cs.forEach(function(c){try{c.postMessage({type:'dolab-sw-activated',cache:CACHE});}catch(e){}});
    });
  }));
});
self.addEventListener('message',function(e){
  if(e.data&&e.data.type==='dolab-skip-waiting'){self.skipWaiting();}
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==location.origin)return;
  var isPage=(req.mode==='navigate')||/\/$|\/index\.html$/.test(url.pathname);
  if(isPage){
    /* من غير كاش المتصفح عشان أي نسخة جديدة توصل على طول */
    var fresh=null;
    try{fresh=new Request(req.url,{cache:'reload',credentials:'same-origin',mode:'same-origin'});}catch(err){fresh=req;}
    e.respondWith(fetch(fresh).then(function(res){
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
