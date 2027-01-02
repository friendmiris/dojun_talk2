/* Do not cache authenticated pages, API responses, user records or attachments.
   Network-first navigation keeps the existing site current. */
const CACHE='field-guide-install-shell-v1';
const OFFLINE='/offline.html';
const ASSETS=[OFFLINE,'/pwa-192.png','/pwa-512.png','/pwa-maskable.png','/pwa-apple.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()))
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('field-guide-install-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 if(request.mode==='navigate')event.respondWith(fetch(request).catch(async()=>await caches.match(OFFLINE)||new Response('인터넷에 연결한 뒤 다시 시도해 주세요.',{headers:{'Content-Type':'text/plain; charset=utf-8'}})));
 else if(ASSETS.includes(url.pathname))event.respondWith(fetch(request).catch(async()=>await caches.match(url.pathname)||new Response('',{status:503})));
});
