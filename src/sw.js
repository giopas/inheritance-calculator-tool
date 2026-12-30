// The part of the app that keeps a copy on the device, so that it opens without internet. build.mjs fills in the version, the name of the
// copy and the fingerprint of each file. It asks only for the app's own files, sends nothing, and never sees what a person enters.
const VERSION=/*VERSION*/'',CACHE=/*CACHE*/'',FILES=/*FILES*/{},MINE='inheritance-calculator-tool-';
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
// a new copy is taken whole or not at all: every file must have the fingerprint of this version
addEventListener('install',e=>e.waitUntil((async()=>{const all=[];for(const[u,f]of Object.entries(FILES)){const r=await fetch(new Request(u,{cache:'reload',credentials:'omit',referrerPolicy:'no-referrer'})),b=await r.arrayBuffer();
 if(!r.ok||hex(await crypto.subtle.digest('SHA-256',b))!==f.h)throw new Error('incomplete: '+u);all.push([u,new Response(b,{headers:{'Content-Type':f.t}})])}
 const c=await caches.open(CACHE);for(const[u,r]of all)await c.put(u,r)})()));
// taking the place of an older copy is remembered until the page asks, once, so that it can say that the update has arrived
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(MINE)&&k!==CACHE){await(await caches.open(CACHE)).put('news',new Response('1'));await caches.delete(k)}await clients.claim()})()));
// the page asks which version is waiting, or says that the person pressed the button to change to it
addEventListener('message',e=>{if(e.data==='version')e.ports[0]?.postMessage(VERSION);if(e.data==='news')e.waitUntil(caches.open(CACHE).then(async c=>e.ports[0]?.postMessage(await c.delete('news'))));if(e.data==='go')skipWaiting()});
addEventListener('fetch',e=>{const u=new URL(e.request.url),here=new URL('./',location.href);if(e.request.method!=='GET'||u.origin!==here.origin||!u.pathname.startsWith(here.pathname))return;
 const n=u.pathname.slice(here.pathname.length),k=n===''||n==='index.html'?'./':n;if(!(k in FILES))return;e.respondWith((async()=>await(await caches.open(CACHE)).match(k)||fetch(e.request))())});
