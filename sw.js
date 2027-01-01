// 電波が切れても開けるように、1度見たページと絵を覚えておく係
const C="yurufire-1",OK=/^\/([\w.-]+\.html)?$|^\/img\//; // 家計ぼっちなど、ほかの物にはさわらない
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
const keep=(e,k,r)=>{if(r.ok&&r.status==200||r.type=="opaque"){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(k,c)).catch(()=>{}))}return r}; // 届くそばから画面に出しつつ、裏で覚える
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);if(q.method!="GET"||q.headers.has("range"))return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(q).then(m=>m||fetch(q).then(r=>keep(e,q,r))));return}
 if(u.origin!=location.origin||!OK.test(u.pathname))return;
 const key=u.origin+(u.pathname=="/"?"/index.html":u.pathname);
 let end;e.waitUntil(new Promise(z=>end=z));const net=fetch(q.mode=="navigate"?q.url:q,{cache:"no-cache"}).then(r=>keep(e,key,r));net.catch(()=>{}).then(()=>setTimeout(end));
 if(u.pathname.startsWith("/img/")&&!u.pathname.endsWith(".json"))e.respondWith(caches.match(key).then(m=>m||net)); // 絵は、覚えている物を先に出して、裏で新しくする
 else e.respondWith((async()=>{const m=await caches.match(key);if(!m)return net;return Promise.race([net.catch(()=>m),new Promise(z=>setTimeout(()=>z(m),4000))])})())}); // ページは新しい物が先。4秒待ってだめなら、覚えている物
