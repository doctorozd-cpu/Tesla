var C="wat-v7";
var F=["./","./index.html","./manifest.webmanifest","./icon-180.png","./icon-192.png","./icon-512.png"];
function put(req,res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(req,cp)})}return res}
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){
 return Promise.all(F.map(function(u){return fetch(new Request(u,{cache:"reload"})).then(function(r){if(r.ok)return c.put(u,r)})}))
}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
 var q=e.request;if(q.method!=="GET"||new URL(q.url).origin!==self.location.origin)return;
 if(q.mode==="navigate"){
  /* страница: сначала сеть (свежая версия), без сети или через 4 с — сохранённая копия */
  e.respondWith(new Promise(function(done){
   var fin=false,cached=caches.match(q,{ignoreSearch:true}).then(function(r){return r||caches.match("./index.html")});
   var t=setTimeout(function(){cached.then(function(r){if(r&&!fin){fin=true;done(r)}})},4000);
   fetch(q,{cache:"no-cache"}).then(function(res){put(q,res);put("./index.html",res.clone());if(!fin){fin=true;clearTimeout(t);done(res)}})
    .catch(function(){cached.then(function(r){if(!fin){fin=true;clearTimeout(t);done(r||Response.error())}})});
  }));
  return;
 }
 /* остальное: сразу из кэша, в фоне обновляем */
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(function(r){
  var net=fetch(q,{cache:"no-cache"}).then(function(res){return put(q,res)}).catch(function(){return r});
  return r||net;
 }));
});
