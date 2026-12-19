// Çevrimdışı çalışma: uygulama doğrudan önbellekten açılır, ağ beklenmez.
// Neden: modeme bağlı ama internet yokken istekler hata vermez, askıda kalır; önce ağı denemek
// uygulamanın hiç açılmamasına yol açıyordu.
// Yeni sürüm, bu dosya değişince arka planda kurulur ve bir sonraki açılışta görünür.
// VERSION'ı elle değiştirme: yayinla.py dosya içeriklerinden hesaplar. Yayın hep onunla yapılmalı.
const VERSION = "228254c44e2e";
// Aynı alan adındaki diğer uygulamaların önbelleğine dokunmamak için ad siteye göre ayrılır.
const PREFIX = "sudoku:" + new URL(self.registration.scope).pathname + ":";
const CACHE = PREFIX + VERSION;
const CORE = ["index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png",
  "icons/favicon.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // HTTP önbelleğini (reload) ve GitHub'ın ara sunucusunu (?v=) atla: eski dosya yeni sürüme karışmasın
    await Promise.all(CORE.map(async (u) => {
      const res = await fetch(new Request(u + "?v=" + VERSION, { cache: "reload" }));
      if (!res.ok) throw new Error(u + " alınamadı: " + res.status);
      await c.put(u, res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.startsWith(PREFIX)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req.mode === "navigate" ? "index.html" : req, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});
