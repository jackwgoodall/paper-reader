// Keeps the reader itself on the phone so it opens with no signal. Books are stored separately by the page.
const V = "reader-v5", CORE = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "vendor/pdf.min.mjs", "vendor/pdf.worker.min.mjs"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("reader-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url), own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  const save = r => { if (r.ok || r.type === "opaque") { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; };
  // the page: newest version when online, saved copy when not or when the signal is poor
  if (e.request.mode === "navigate") e.respondWith(Promise.race([fetch(e.request).then(save), new Promise((_, no) => setTimeout(no, 3000))]).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./"))));
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(save)));
});
