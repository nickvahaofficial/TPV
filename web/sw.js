const nameTPV='tpv-shell-03:'+self.registration.scope,files=['./','./index.html','./style.css','./core.js','./cloud.js','./app.js','./icon.svg','./manifest.webmanifest'].map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(nameTPV).then(c=>c.addAll(files))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&files.includes(e.request.url))e.respondWith(fetch(e.request).then(async r=>{if(r.ok)(await caches.open(nameTPV)).put(e.request,r.clone());return r}).catch(async()=> (await caches.open(nameTPV)).match(e.request)))});
