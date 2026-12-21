import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = [
  "index.html",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  ...(await readdir("dist/assets")).map((x) => "assets/" + x),
];
const hash = createHash("sha256");
for (const file of files) hash.update(await readFile("dist/" + file));
const cache = "bogdanolandia-" + hash.digest("hex").slice(0, 12);
await writeFile(
  "dist/sw.js",
  `const CACHE=${JSON.stringify(cache)}, FILES=${JSON.stringify(files)};
self.addEventListener('install', event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(f=>new URL(f,self.registration.scope).href)))));
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bogdanolandia-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET')return;const requested=new URL(event.request.url), root=new URL(self.registration.scope);if(requested.origin!==root.origin)return;
if(event.request.mode==='navigate'&&requested.pathname.startsWith(root.pathname)){event.respondWith(caches.open(CACHE).then(c=>c.match(new URL('index.html',root).href)));return}
const allowed=FILES.map(f=>new URL(f,root).href);if(allowed.includes(requested.href))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(hit=>hit||fetch(event.request))));
});`,
);
