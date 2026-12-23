// ---------- Zoom: rueda con Ctrl/⌘ o pellizco en el ordenador, dos dedos en el móvil, botones y teclado ----------
let curK = 1;
const zoom = d3.zoom().scaleExtent([1, 8]).clickDistance(6)
  .extent(() => [[vb[0], vb[1]], [vb[0] + vb[2], vb[1] + vb[3]]])
  .filter(e => {
    if (e.type === "wheel") return e.ctrlKey || e.metaKey;
    if (e.type === "touchstart") return e.touches.length > 1 || curK > 1.01; // con un dedo y sin zoom, la página se desplaza
    return !e.button;
  })
  .on("zoom", e => {
    gZoom.attr("transform", e.transform);
    curK = e.transform.k;
    gLbl.selectAll("text").style("font-size", lblSize() + "px");
    svg.classed("zoomed", curK >= 1.8);
    if (curK >= 1.8 && document.body.classList.contains("mode-explore")) { placeNames(); sizePaises(); }
    sizePaises();
    $("#z-out").disabled = curK <= 1.01; $("#z-reset").disabled = curK <= 1.01; $("#z-in").disabled = curK >= 7.99;
  });
svg.call(zoom).on("dblclick.zoom", null);
sizePaises();
function zoomBy(f) { svg.transition("z").duration(reduceMotion() ? 0 : 250).call(zoom.scaleBy, f); }
function zoomReset() { svg.transition("z").duration(reduceMotion() ? 0 : 300).call(zoom.transform, d3.zoomIdentity); }
$("#z-in").addEventListener("click", () => zoomBy(1.6));
$("#z-out").addEventListener("click", () => zoomBy(1 / 1.6));
$("#z-reset").addEventListener("click", zoomReset);

function sizePaises() {
  if (!HOME || !vb) return;
  const f = fontSize();
  // 8.0 · En pantallas pequeñas los rótulos no bajan de 9,5 px; los de sitios diminutos esperan a que se acerque el mapa
  const st = document.getElementById("stage"), px = Math.max(1e-6, Math.min(st.clientWidth / vb[2], st.clientHeight / vb[3] || Infinity)) * curK;
  const minimo = u => Math.max(u, 9.5 / px);
  paisText.style("font-size", d => minimo(f * 0.62 * (d[2] || 1)) + "px")
    .style("visibility", d => f * 0.62 * (d[2] || 1) * px < 6.8 && (d[2] || 1) <= 0.7 ? "hidden" : null);
  insetLbl.style("font-size", minimo(f * 0.58) + "px");
  cmLbl.style("font-size", minimo(f * 0.7) + "px");
  if (EU) { // los puntos de las islas y los microestados: visibles de lejos y sin taparse entre ellos de cerca
    cmDots.attr("r", HOME[2] * (px * HOME[2] < 600 * curK ? 0.0075 : 0.0055) * Math.pow(curK, -0.8));
    markers.attr("r", HOME[2] * 0.014 * Math.pow(curK, -0.6));
  }
  cmLbl.style("visibility", AM && curK < 3.5 ? "hidden" : null); // América: las Antillas Menores se rotulan al acercar, si no se amontonan
  rioLbl.style("font-size", minimo(f * 0.62) + "px");
  if (provNames) provNames.style("font-size", minimo(f * 0.62) + "px");
  capLbl.style("font-size", f * 0.78 + "px");
}
// 8.0 · Con el mapa ampliado, lleva la vista a un lugar si no se ve
function irA(id) {
  if (curK <= 1.01 || !id) return;
  const c = C(id), t = d3.zoomTransform(svg.node()), p = t.apply(c), m = 0.14;
  if (p[0] > vb[0] + vb[2] * m && p[0] < vb[0] + vb[2] * (1 - m) && p[1] > vb[1] + vb[3] * m && p[1] < vb[1] + vb[3] * (1 - m)) return;
  svg.transition("z").duration(reduceMotion() ? 0 : 400).call(zoom.translateTo, c[0], c[1]);
}
// 8.0 · El mundo entero en un móvil en vertical era una tira: se abre ampliado para llenar el hueco y se arrastra con un dedo
function vistaMundo() {
  if (!MU || S.region !== "all" || !stageIsPortrait()) return;
  const st = document.getElementById("stage"), k = Math.min(2.4, st.clientHeight / (st.clientWidth * HOME[3] / HOME[2]));
  if (k < 1.2) return;
  const c = projection([5, 15]);
  svg.call(zoom.transform, d3.zoomIdentity.translate(vb[0] + vb[2] / 2 - k * c[0], vb[1] + vb[3] / 2 - k * c[1]).scale(k));
  if (S.mode !== "explore" && !document.body.classList.contains("sheet-open") && !store.get("atlas:avisoMundo")) {
    store.set("atlas:avisoMundo", true); toast(null, "Arrastra el mapa con un dedo para ver el resto del mundo", "ok", 3600);
  }
}
function lblSize() { const st = document.getElementById("stage"); return Math.max(fontSize(), 12.5 / (Math.max(1e-6, Math.min(st.clientWidth / vb[2], st.clientHeight / vb[3] || Infinity)) * curK)); }
function fontSize() { return vb[2] / HOME[2] * 15 / curK; }
function label(id, text, cls, ms) {
  const c = id === M.islasCentro ? path.centroid(featById[id]) : centroidOf(id);
  const t = gLbl.append("text").attr("class", "lbl " + (cls || "")).attr("x", c[0]).attr("y", c[1])
    .style("font-size", lblSize() + "px").text(text);
  if (ms) setTimeout(() => t.remove(), ms);
  return t;
}
function centroidOf(id) {
  // Para provincias con islas, usar el polígono más grande
  const f = featById[id];
  if (FI) { const a = M.capa.ancla[id], c = projection(a) || projVec(a); return CAN.includes(id) ? tCan(c) : c; } // 6.0 · punto de cada lugar, calculado al generar los datos
  if (EU && DOTS.includes(id)) return dotC(f);
  if (EU && id === "RU") return projection([39.5, 56.8]);
  let c;
  if (f.geometry.type !== "MultiPolygon") c = path.centroid(f);
  else {
    let best = null, area = -1;
    f.geometry.coordinates.forEach(poly => { const g = { type: "Polygon", coordinates: poly }; const a = path.area(g); if (a > area) { area = a; best = g; } });
    c = path.centroid(best);
  }
  return CAN.includes(id) ? tCan(c) : c;
}
function clearMarks() {
  provAll.classed("target selected flash-bad flash-ok reveal done-ok r-ok r-meh r-bad", false);
  gHint.selectAll("*").remove(); gLbl.selectAll("*").remove();
}
function cls(id, c, on = true) { if (byId[id]) byId[id].classList.toggle(c, on); if (dotById[id]) dotById[id].classList.toggle(c, on); }

