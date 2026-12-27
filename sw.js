const CACHE_NAME = 'shifotop-shell-v2';
const APP_SHELL = ['./index.html','./premium-preview.html','./manifest.json','./icon.svg'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('shifotop-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  const root=new URL(self.registration.scope);
  const file=url.pathname===root.pathname?'index.html':url.pathname.slice(root.pathname.length);
  if(!APP_SHELL.includes('./'+file))return;
  const shell=new URL(file,root);
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match(shell.href)));
  }else{
    event.respondWith(caches.match(shell.href).then(cached=>cached||fetch(request)));
  }
});
