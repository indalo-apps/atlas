// ---------- 8.0 · «Escríbelo»: se ve el lugar marcado y se escribe su nombre, como en un examen de mapa mudo ----------
// No cuentan mayúsculas, tildes ni artículos, y se perdona una letra; si lo escrito es otro lugar, se dice cuál
const GENERICAS = /^(rio|mar|golfo|cabo|punta|sierra|cordillera|monte|montes|montana|montanas|macizo|isla|islas|pico|oceano|estrecho|canal|bahia|desierto|meseta|region|comunidad|principado|republica|provincia|delta|depresion|paso|glacial)$/;
const sinTildes = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const palabras = t => sinTildes(t).split(" ").filter(w => w && !/^(de|del|la|el|los|las|y|e)$/.test(w));
const llano = t => palabras(t).join(" ") || sinTildes(t);
const corto = t => { const p = palabras(t), q = p.filter(w => !GENERICAS.test(w)); return (q.length ? q : p).join(" "); };
const nombresDe = id => [name(id)].concat(FCA() || !P[id][1] ? [] : P[id][1].replace(/\(.*?\)/g, "").split(",")).map(s => s.trim()).filter(Boolean);
function distancia(a, b) { // cuántas letras hay que cambiar (Levenshtein)
  if (Math.abs(a.length - b.length) > 2) return 9;
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
  return f[b.length];
}
// → { bien, casi } o { otro: id } o {}
function corrige(txt, id) {
  const t = llano(txt), c = corto(txt), nombres = nombresDe(id), conGen = palabras(txt).some(w => GENERICAS.test(w));
  if (!t) return {};
  if (nombres.some(n => llano(n) === t)) return { bien: true };
  const otro = ALL.find(x => x !== id && nombresDe(x).some(n => llano(n) === t));
  if (otro) return { otro };
  if (!conGen && nombres.some(n => corto(n) === c)) return { bien: true };
  const margen = n => n.length >= 9 ? 2 : n.length >= 5 ? 1 : 0;
  if (nombres.some(n => distancia(llano(n), t) <= margen(llano(n)) || (!conGen && distancia(corto(n), c) <= margen(corto(n))))) return { bien: true, casi: true };
  const otro2 = conGen ? null : ALL.find(x => x !== id && nombresDe(x).some(n => corto(n) === c));
  return otro2 ? { otro: otro2 } : {};
}
function pistaLetras(n) { // «Bur____ F___»: la primera mitad de la primera palabra y la inicial de las demás
  return "«" + n.split(" ").map((w, i) => { const v = i ? 1 : Math.ceil(w.length / 2); return w.slice(0, v) + "_".repeat(Math.max(0, w.length - v)); }).join(" ") + "»";
}
function prepararEscribir() {
  const i = $("#escribeIn"); i.value = ""; i.disabled = false; $("#escribeOk").disabled = false;
  if (document.activeElement === i || matchMedia("(hover: hover)").matches && !document.body.classList.contains("sheet-open") && !document.getElementById("ik-sheet")) i.focus({ preventScroll: true });
}
$("#escribe").addEventListener("submit", e => {
  e.preventDefault();
  if (S.esperando) { if (performance.now() - S.esperando > 350) next(); return; }
  const v = $("#escribeIn").value.trim(); if (!v || S.locked || !S.cur) return;
  const r = corrige(v, S.cur), otros = P[S.cur][1] && !FCA() ? "También: " + P[S.cur][1] + "." : "";
  if (r.bien) answer(S.cur, null, r.casi ? "Se escribe «" + name(S.cur) + "»." : sinTildes(v) !== v.toLowerCase() || v === name(S.cur) || sinTildes(name(S.cur)) === name(S.cur).toLowerCase() ? otros : "Con su tilde: «" + name(S.cur) + "».");
  else { answer(r.otro || null); $("#escribeIn").select(); }
});
// En el móvil, el teclado tapa media pantalla: la app se encoge al hueco que queda, para que se siga viendo el mapa
if (window.visualViewport) visualViewport.addEventListener("resize", () => {
  const abierto = document.activeElement === $("#escribeIn") && innerHeight - visualViewport.height > 140;
  document.body.classList.toggle("teclado", abierto);
  document.documentElement.style.setProperty("--alto", abierto ? visualViewport.height + "px" : "100%");
  if (abierto) scrollTo(0, 0);
  onResize();
});
