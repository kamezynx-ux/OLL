const cacheName='project-l-v19'
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(['./','index.html','game.js','style.css','manifest.webmanifest','192.png','512.png'])).then(()=>self.skipWaiting())))
self.addEventListener('fetch',event=>{
 if(event.request.method==='GET')event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)))
})

self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.delete('project-l-v16'),caches.delete('project-l-v17'),caches.delete('project-l-v18'),self.clients.claim()])))



