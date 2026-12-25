const VERSION="georgia-together-v6";
const SAFE=path=>path.startsWith("/assets/")||path.startsWith("/_next/static/")||path.startsWith("/vendor/")||path.startsWith("/data/")||path.startsWith("/maps/");
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(VERSION);try{const response=await fetch("/");if(response.status===200&&response.headers.get("Content-Type")?.includes("text/html"))await cache.put("/",response)}catch{}await self.skipWaiting()})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith("georgia-together-")&&name!==VERSION)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener("message",event=>{if(event.data?.type!=="CACHE_PUBLIC_ASSETS")return;const urls=(event.data.urls||[]).filter(raw=>{try{const u=new URL(raw,self.location.origin);return u.origin===self.location.origin&&SAFE(u.pathname)}catch{return false}}).slice(0,60);event.waitUntil((async()=>{const cache=await caches.open(VERSION);for(const url of urls)try{if(await cache.match(url))continue;const response=await fetch(url);if(response.ok)await cache.put(url,response)}catch{}})())});
self.addEventListener("fetch",event=>{const request=event.request,url=new URL(request.url);if(request.method!=="GET"||url.origin!==self.location.origin||url.pathname.startsWith("/api/")||url.pathname.startsWith("/admin")||url.pathname.includes("signin")||url.pathname.includes("signout"))return;
 if(request.mode==="navigate"&&!url.search&&["/","/map"].includes(url.pathname)){event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok){const cache=await caches.open(VERSION);await cache.put(url.pathname,response.clone())}return response}catch{return await caches.match(url.pathname)||new Response("კავშირი გაწყდა. დაუკავშირდი ინტერნეტს. / Offline. Reconnect to load the map.",{status:503,headers:{"Content-Type":"text/plain"}})}})());return}
 if(url.pathname.startsWith("/maps/")&&url.searchParams.has("v")){event.respondWith((async()=>{const cache=await caches.open(VERSION);const hit=await cache.match(request);if(hit)return hit;const response=await fetch(request);if(response.ok)await cache.put(request,response.clone());return response})());return}
 if(SAFE(url.pathname))event.respondWith((async()=>{const cache=await caches.open(VERSION),cached=await cache.match(request);const mutable=url.pathname.startsWith("/maps/")||url.pathname.startsWith("/data/");if(cached&&!mutable)return cached;try{const response=await fetch(request);if(response.status===200)await cache.put(request,response.clone());if(!response.ok&&cached)return cached;return response}catch(error){if(cached)return cached;throw error}})());
});

self.addEventListener("notificationclick",event=>{
 event.notification.close();
 event.waitUntil(self.clients.openWindow(event.notification.data?.scope==="staff"?"/admin":"/map"));
});
