// ---------- Explorar ----------
// 8.0 · La ficha reserva desde el principio el alto de la más larga: así el mapa no salta al tocar
function pintaFicha(id) {
  const [nm, alt, cap, ccaa] = P[id];
  $("#i-name").textContent = nm + (alt ? " / " + alt : "");
  $("#i-cap").textContent = cap; $("#i-ccaa").textContent = EU ? ccaa + (P[id][4] && EXTRA ? EXTRA.info : "") : ccaa;
  if (FI) $("#i-flag").hidden = true; // Ríos y relieve: sin banderas
  else if (EU || CA || !SIN_BANDERA.includes(id)) { $("#i-flag").src = flagSrc(id); $("#i-flag").alt = "Bandera de " + nm + ": " + bandera(id); $("#i-flag").hidden = false; }
  else $("#i-flag").hidden = true; // sin bandera provincial oficial
  const nota = !EU && !CA && !FI && (SIN_BANDERA.includes(id) ? "No tiene bandera provincial." : NOTA_BANDERA[id]);
  $("#i-fnote").textContent = nota || ""; $("#i-fnote").hidden = !nota;
}
let fichaAncho = 0;
function fichaVacia() {
  $("#i-name").textContent = tx("Toca una provincia", "Toca un país"); $("#i-cap").textContent = "—"; $("#i-ccaa").textContent = "—"; $("#i-flag").hidden = true; $("#i-fnote").hidden = true;
}
function reservarFicha() {
  const f = $("#ficha"), w = f.clientWidth;
  if (!w || w === fichaAncho) return;
  fichaAncho = w; f.style.minHeight = ""; let m = 0;
  const largos = ALL.slice().sort((a, b) => P[b].slice(0, 4).join("").length - P[a].slice(0, 4).join("").length).slice(0, 14).concat(ALL.filter(id => P[id][0].length > 16), !EU && !CA && !FI ? Object.keys(NOTA_BANDERA) : []);
  largos.forEach(id => { pintaFicha(id); m = Math.max(m, f.offsetHeight); });
  f.style.minHeight = m + "px";
}
function showInfo(id) {
  pintaFicha(id);
  const [nm, , cap, ccaa] = P[id];
  provAll.classed("selected", f => f.id === id);
  gLbl.selectAll("*").remove();
  if (!dotById[id] || FI || (AM && curK < 3.5)) label(id, nm); // en Ríos y relieve los puntos no llevan rótulo fijo // Ceuta y Melilla ya tienen su rótulo junto al punto
  capDots.classed("on", d => d.id === id);
  const cd = capData.find(d => d.id === id);
  if (cd && cap !== nm) {
    const xy = CAN.includes(id) ? tCan(cd.xy) : cd.xy;
    capLbl.attr("x", xy[0] + HOME[2] * 0.009).attr("y", xy[1]).text(cap);
  } else capLbl.text("");
  announce(nm + (FI ? ". " : ". Capital: ") + cap + ". " + ccaa + "." + (EU && P[id][4] && EXTRA ? EXTRA.voz : ""));
}

// ---------- Eventos ----------
function onMapClick(id) {
  if (!P[id]) return;
  if (S.mode === "explore") return showInfo(id);
  if (TAP_MODES.includes(S.mode)) answer(id);
}
provPaths.on("click", (e, f) => onMapClick(f.id));
// 8.0 · Islas muy juntas (el Caribe en el móvil): si bajo el dedo hay más de un punto, primero se acerca el mapa y luego se elige
function puntosCerca(e, r) {
  return DOTS.filter(id => S.pool.includes(id) && dotById[id]).map(id => { const b = dotById[id].getBoundingClientRect(); return { id, d: Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY) }; })
    .filter(x => x.d <= r).sort((a, b) => a.d - b.d);
}
markers.on("click", (e, f) => {
  if (FI) return onMapClick(quienEs(e.clientX, e.clientY) || f.id);
  const dedo = matchMedia("(pointer: coarse)").matches, c = puntosCerca(e, dedo ? 16 : 6);
  if (EU && dedo && c.length > 1 && curK < 7.9 && (S.mode === "explore" || TAP_MODES.includes(S.mode)) && !S.locked) {
    const m = svg.node().getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m), w = d3.zoomTransform(svg.node()).invert([q.x, q.y]);
    const k = Math.min(8, Math.max(4.5, curK * 2));
    S.zoomAuto = S.mode !== "explore";
    svg.transition("z").duration(reduceMotion() ? 0 : 350).call(zoom.transform, d3.zoomIdentity.translate(vb[0] + vb[2] / 2 - k * w[0], vb[1] + vb[3] / 2 - k * w[1]).scale(k));
    if (S.mode !== "explore") toast(null, "Aquí hay varias islas: <b>toca ahora la tuya</b>", "ok", 2200);
    return;
  }
  onMapClick(c.length ? c[0].id : f.id);
});
// 8.0 · Ríos, sierras, picos y desiertos se cruzan: vale lo que quede más cerca del dedo, no lo que esté dibujado encima
const puntosLinea = {};
function quienEs(x, y) {
  const els = document.elementsFromPoint(x, y).filter(e => e.getAttribute && S.pool.includes(e.getAttribute("data-id")) && !e.classList.contains("off"));
  const id = e => e.getAttribute("data-id"), cerca = matchMedia("(pointer: coarse)").matches ? 9 : 5; let mejor = null, area = null;
  els.forEach(e => {
    let d;
    if (e.tagName === "circle") { const b = e.getBoundingClientRect(); d = Math.max(0, Math.hypot(b.x + b.width / 2 - x, b.y + b.height / 2 - y) - 5); }
    else if (e.classList.contains("linea-hit")) {
      const k = id(e), q = puntosLinea[k] || (puntosLinea[k] = (() => { const L = e.getTotalLength(), n = 160; return Array.from({ length: n + 1 }, (_, i) => { const p = e.getPointAtLength(L * i / n); return [p.x, p.y]; }); })()), m = e.getScreenCTM();
      d = Math.min(...q.map(p => Math.hypot(m.a * p[0] + m.c * p[1] + m.e - x, m.b * p[0] + m.d * p[1] + m.f - y)));
    } else { area = area || id(e); return; }
    if (!mejor || d < mejor.d) mejor = { id: id(e), d };
  });
  return mejor && (mejor.d <= cerca || !area) ? mejor.id : area;
}
lineHits.on("click", (e, f) => onMapClick(quienEs(e.clientX, e.clientY) || f.id));
lineHits.on("mouseenter", (e, f) => { if (S.mode === "explore" && matchMedia("(hover: hover)").matches) showInfo(f.id); });
provPaths.on("mouseenter", (e, f) => { if (S.mode === "explore" && P[f.id] && matchMedia("(hover: hover)").matches) showInfo(f.id); });

function pressMode(m) { document.querySelectorAll(".modes button[data-mode]").forEach(x => x.setAttribute("aria-pressed", x.dataset.mode === m)); }
document.querySelectorAll(".modes button[data-mode]").forEach(b => b.addEventListener("click", () => {
  // El mismo modo con una partida empezada: se sigue jugando, sin reiniciar
  if (b.dataset.mode === S.mode && enCurso() && !S.mezcla) { closeSheet(); return; }
  if (b.dataset.mode === "explore") return elegirModo("explore"); // explorar no borra la partida guardada
  conPermiso(() => elegirModo(b.dataset.mode));
}));
function elegirModo(m) {
  if (S.mezcla) { if (S.zonaAntes) S.region = S.zonaAntes; S.zonaAntes = null; sel.value = S.region; S.mezcla = false; }
  pressMode(m);
  S.mode = m; store.set("atlas:mode", S.mode);
  if (PRACTICA.includes(S.mode)) { ultimaPractica = S.mode; store.set(KP + "practica", S.mode); }
  renderModeExtras(); newGame();
  // En el móvil, tocar un modo lo empieza; los que tienen opciones (Capitales, Banderas de España, Duelo) las enseñan antes
  if (mqMobile.matches && !$("#modeOpts").hidden) abrirOpciones(); else closeSheet();
}
// 8.0 · Si hay una partida a medias, se pregunta antes de perderla
function conPermiso(hacer) {
  const p = enCurso() && S.mode !== "time" ? { m: S.mezcla ? "Repaso" : nombreJuego(S.mode), t: progreso().txt } : (g => g && { m: g.mezcla ? "Repaso" : nombreJuego(g.mode), t: hechasDe(g) })(partidaGuardada());
  if (!p) return hacer();
  IK.hoja(`<div class="aj"><h2>Tienes una partida a medias</h2><p><b id="cpInfo"></b>. Si empiezas otra, se pierde.</p>
    <div class="ajrow"><button class="ik-btn ik-ghost" id="cpSeguir">Seguir con ella</button><button class="ik-btn" id="cpOtra">Empezar otra</button></div></div>`, "Partida a medias");
  $("#cpInfo").textContent = p.m + " · " + p.t;
  $("#cpSeguir").onclick = () => { IK.cerrar(); seguirPartida(); };
  $("#cpOtra").onclick = () => { IK.cerrar(); borrarPartida(); hacer(); };
}
const hechasDe = g => (g.n0 - new Set(g.qm ? g.queue.map((id, i) => g.qm[i] + ":" + id) : g.queue).size) + "/" + g.n0;
function seguirPartida() {
  if (!enCurso()) { const g = partidaGuardada(); if (!g) return; newGame(null, null, g); if (!S.mezcla) pressMode(S.mode); renderModeExtras(); }
  closeSheet();
}
const sel = $("#region");
REGIONS.forEach(([v, t]) => { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); });
sel.addEventListener("change", () => { S.region = sel.value; S.zonaAntes = null; store.set(KP + "region", S.region); newGame(); });

