/* Cache hors ligne du site Teintes. Changer VERSION a chaque nouvelle version de index.html. */
var VERSION = "pmx-teintes-redir";
var FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf("pmx-teintes-") === 0 && k !== VERSION; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   /* le script Google passe toujours par le reseau */
  e.respondWith(fetch(e.request).then(function(r){
    var c = r.clone(); caches.open(VERSION).then(function(ca){ ca.put(e.request, c); }); return r;
  }).catch(function(){ return caches.match(e.request).then(function(m){ return m || caches.match("index.html"); }); }));
});
