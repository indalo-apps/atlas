// © 2026 Adela Moreno Vega y Carlos Moreno Otto. Todos los derechos reservados.
// Service worker del Atlas: guarda el juego para usarlo sin conexión.
// Al subir una versión nueva, cambia el nombre de la caché y se borra la anterior.
const CACHE = "atlas-v8.0-20261223";
const BANDERAS = "atlas-banderas-1"; // aparte y sin borrar entre versiones: son unos 2 MB. Si cambia algún dibujo, súbele el número
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "fuentes/AtkinsonHyperlegible-1.woff2",
  "fuentes/AtkinsonHyperlegible-2.woff2",
  "fuentes/BricolageGrotesque-3.woff2",
  "iconos/apple-touch-icon.png",
  "lib/d3-composite-projections.min.js",
  "lib/d3-parcial.js",
  "datos/espana.js",
  "datos/europa.js",
  "datos/america.js",
  "datos/asia.js",
  "datos/africa.js",
  "datos/oceania.js",
  "datos/fisico.js",
  "datos/mundo.js",
  "datos/montes.js",
  "datos/indice.json",
  "banderas/lista.json",
  "fuentes/fonts.css",
  "iconos/icon-192.png",
  "iconos/icon-512.png",
  "iconos/icon-152.png",
  "iconos/icon-167.png",
  "iconos/icon-maskable-512.png",
  "iconos/favicon-32.png",
  "lib/topojson.min.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(claves => Promise.all(claves.filter(k => k.startsWith("atlas-") && k !== CACHE && k !== BANDERAS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 8.0 · La página lo pide unos segundos después de abrir: baja las banderas que falten, de cuatro en cuatro
self.addEventListener("message", e => {
  if (e.data !== "banderas") return;
  e.waitUntil((async () => {
    try {
      const lista = await (await (await caches.match("banderas/lista.json") || fetch("banderas/lista.json"))).json(), c = await caches.open(BANDERAS);
      const hay = new Set((await c.keys()).map(r => new URL(r.url).pathname)), base = new URL("./", self.registration.scope).pathname;
      const faltan = lista.filter(f => !hay.has(base + f));
      const trae = async () => { while (faltan.length) { const f = faltan.shift(); const r = await fetch(f); if (r.ok) await c.put(f, r); } };
      await Promise.all([trae(), trae(), trae(), trae()]);
    } catch (err) {} // sin conexión: se vuelve a intentar la próxima vez que se abra
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Comprobación de versión nueva: siempre a la red
  if (/[?&]v=\d{10,}/.test(req.url)) return;
  if (req.mode === "navigate") {
    // La página: primero internet (para ver la última versión); sin conexión, la copia guardada
    e.respondWith(fetch(req.url, { cache: "no-store", credentials: "same-origin" }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put("./", copia)); } // solo si ha llegado bien
      return r;
    }).catch(() => caches.match("./", { ignoreSearch: true })));
    return;
  }
  // Librerías, tipografías, iconos y banderas: la copia guardada y, si no está, internet (y se guarda para la próxima vez)
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(r2 => {
    if (r2.ok && /\/banderas\/(es\/)?[a-z0-9-]+\.(svg|webp)$/.test(new URL(req.url).pathname)) { const copia = r2.clone(); caches.open(BANDERAS).then(c => c.put(req, copia)); }
    return r2;
  })));
});
