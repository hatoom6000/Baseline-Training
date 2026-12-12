const cache='baseline-training-4'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','app.js','sync.js','app.webmanifest','purple192.png','purple512.png'])))
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
self.addEventListener('activate',e=>e.waitUntil(caches.delete('baseline-purple-2').then(()=>self.clients.claim())))
