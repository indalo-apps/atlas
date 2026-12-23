// ---------- 8.0 · Buscador de Explorar: en todos los mapas (datos/indice.json lo hace herramientas/construir.js) ----------
let INDICE = null;
async function cargarIndice() {
  if (INDICE) return INDICE;
  try { const r = await fetch("datos/indice.json"); if (r.ok) INDICE = (await r.json()).map(x => ({ n: x[0], alt: x[1], cap: x[2], m: x[3], id: x[4], b: [x[0], x[1], x[2]].map(sinTildes) })); } catch (e) {}
  return INDICE || [];
}
function buscar(t, lista) {
  const q = sinTildes(t); if (!q) return [];
  const nota = x => { let s = 9; x.b.forEach((c, i) => { if (!c) return; const p = c === q ? 0 : c.startsWith(q) ? 1 : (" " + c).includes(" " + q) ? 2 : q.length > 2 && c.includes(q) ? 3 : 9; if (p < 9) s = Math.min(s, p + (i === 2 ? 0.5 : i * 0.1)); }); return s; };
  return lista.map(x => ({ x, s: nota(x) + (x.m === MAPA ? 0 : 0.2) })).filter(y => y.s < 9).sort((a, b) => a.s - b.s || a.x.n.localeCompare(b.x.n, "es")).slice(0, 6).map(y => y.x);
}
function cerrarBusca() { $("#buscaRes").hidden = true; $("#buscaRes").replaceChildren(); }
$("#buscaIn").addEventListener("focus", cargarIndice);
$("#buscaIn").addEventListener("input", async () => {
  const lista = await cargarIndice(), t = $("#buscaIn").value, r = buscar(t, lista), ul = $("#buscaRes");
  if (!t.trim()) return cerrarBusca();
  ul.replaceChildren(...r.map(x => {
    const li = document.createElement("li"), b = document.createElement("button"), s = document.createElement("small");
    b.type = "button"; b.textContent = x.n;
    s.textContent = OTROS_MAPAS[x.m] + (x.cap && sinTildes(x.cap) !== sinTildes(x.n) ? " · capital: " + x.cap : ""); b.appendChild(s);
    b.onclick = () => irALugar(x); li.appendChild(b); return li;
  }));
  if (!r.length) { const li = document.createElement("li"); li.className = "nada"; li.textContent = lista.length ? "No sale en ningún mapa" : "No se ha podido cargar el buscador"; ul.appendChild(li); }
  ul.hidden = false; announce(r.length ? plural(r.length, "resultado", "resultados") : "Sin resultados");
});
$("#buscaIn").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); const b = $("#buscaRes button"); if (b) b.click(); }
  else if (e.key === "Escape") { e.stopPropagation(); cerrarBusca(); }
  else if (e.key === "ArrowDown") { const b = $("#buscaRes button"); if (b) { e.preventDefault(); b.focus(); } }
});
document.addEventListener("click", e => { if (!e.target.closest(".busca")) cerrarBusca(); });
function irALugar(x) {
  $("#buscaIn").value = ""; $("#buscaIn").blur(); cerrarBusca();
  if (x.m === MAPA) return verEnMapa(x.id);
  try { sessionStorage.setItem("atlas:ver", x.id); } catch (e) {}
  cambiarMapa(x.m);
}
// Lo señala en Explorar y acerca el mapa si es pequeño
function verEnMapa(id) {
  if (!P[id]) return;
  if (S.mode !== "explore") elegirModo("explore");
  if (!S.pool.includes(id)) { S.region = "all"; sel.value = "all"; newGame(); }
  closeSheet(); showInfo(id);
  setTimeout(() => {
    const b = bOf(id), w = Math.max(b[1][0] - b[0][0], 1), h = Math.max(b[1][1] - b[0][1], 1), k = Math.max(1, Math.min(EU ? 6 : 4, 0.3 * Math.min(vb[2] / w, vb[3] / h)));
    if (k < 1.3 && !MU) return;
    const c = C(id), z = Math.max(k, curK);
    svg.transition("z").duration(reduceMotion() ? 0 : 500).call(zoom.transform, d3.zoomIdentity.translate(vb[0] + vb[2] / 2 - z * c[0], vb[1] + vb[3] / 2 - z * c[1]).scale(z));
    showInfo(id);
  }, 700);
}
