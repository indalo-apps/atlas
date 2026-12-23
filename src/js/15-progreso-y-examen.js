// ---------- 8.0 · Mi progreso ----------
const distintas = ids => ids.filter(id => M.capIgual ? !M.capIgual.includes(id) : !P[id][2].startsWith(P[id][0]));
// Los lugares que se preguntan en un juego
function baseDe(k, ids = poolFor("all")) {
  if (k === "gent") return ids.filter(id => (CA ? GENT_CA : GENT)[id]);
  if (k === "shape") return ids.filter(id => !NO_SHAPE.includes(id));
  if (k === "flag" && !EU && !CA) return ids.filter(id => !SIN_BANDERA.includes(id) && !NO_SE_PREGUNTA.includes(id));
  if (k === "cap") { const b = ids.filter(id => !(M.sinCap || []).includes(id)); return capOnly() ? distintas(b) : b; }
  return ids;
}
function resumen(k) {
  const mem = store.get(MEM_KEY), vis = store.get(VISTO_KEY), g = { sabe: [], repaso: [], nuevo: [] };
  baseDe(k).forEach(id => g[estadoDe(k, id, mem, vis)].push(id));
  return g;
}
const OTROS_MAPAS = { es: "Provincias", ca: "Comunidades", fi: "Ríos y relieve", eu: "Europa", am: "América", as: "Asia", af: "África", oc: "Oceanía", mu: "Océanos y mares", mo: "Ríos y montañas" };
function pendientesDeMapa(m) {
  const mem = store.get((m === "es" ? "atlas:" : "atlas:" + m + ":") + "repaso") || {}, ya = Date.now() + 60e3;
  return Object.values(mem).reduce((s, x) => s + Object.values(x || {}).filter(y => y && y.due <= ya).length, 0);
}
const plural = (n, a, b) => n + " " + (n === 1 ? a : b);
function verProgreso(k) {
  k = PRACTICA.includes(k) ? k : ultimaPractica;
  const g = resumen(k), n = g.sabe.length + g.repaso.length + g.nuevo.length, faltan = g.repaso.concat(shuffle(g.nuevo.slice()));
  const otros = Object.keys(OTROS_MAPAS).filter(m => m !== MAPA).map(m => [m, pendientesDeMapa(m)]).filter(x => x[1]);
  IK.hoja(`<div class="aj prog-sheet"><h2>Mi progreso</h2>
    <p class="ik-muted">${OTROS_MAPAS[MAPA]}</p>
    <label class="field" for="pgModo">Juego<select id="pgModo">${PRACTICA.map(m => `<option value="${m}"${m === k ? " selected" : ""}>${nombreK(m)}</option>`).join("")}</select></label>
    <div class="pg-mapa" id="pgMapa"></div>
    <ul class="pg-cifras"><li class="sw-ok"><b>${g.sabe.length}</b> Te ${U.art === "el" ? "los" : "las"} sabes</li><li class="sw-bad"><b>${g.repaso.length}</b> En repaso</li><li class="sw-no"><b>${g.nuevo.length}</b> Sin ver</li></ul>
    ${g.repaso.length ? `<h3>En repaso</h3><div class="fails">${g.repaso.map(id => `<span>${P[id][0]}</span>`).join("")}</div>` : ""}
    ${faltan.length ? `<button class="ik-btn pg-ir" id="pgIr">Practicar lo que falta</button>` : `<p><b>¡Te ${U.art === "el" ? "los" : "las"} sabes ${U.art === "el" ? "todos" : "todas"}!</b></p>`}
    <h3>Todos los juegos</h3>
    <div class="pg-juegos">${PRACTICA.map(m => { const r = resumen(m), t = r.sabe.length + r.repaso.length + r.nuevo.length; return `<button type="button" data-k="${m}"${m === k ? ' aria-current="true"' : ""}><span>${nombreK(m)}</span><i class="pg-barra"><i style="width:${t ? Math.round(r.sabe.length / t * 100) : 0}%"></i></i><b>${r.sabe.length}/${t}</b></button>`; }).join("")}</div>
    ${otros.length ? `<h3>Pendiente hoy en otros mapas</h3><div class="pg-otros">${otros.map(([m, c]) => `<button type="button" class="ik-btn ik-ghost" data-m="${m}">${OTROS_MAPAS[m]} · ${c}</button>`).join("")}</div>` : ""}
    <p class="ik-muted">«Te ${U.art === "el" ? "los" : "las"} sabes»: ${U.art === "el" ? "acertados" : "acertadas"} a la primera y sin repaso pendiente. Contrarreloj y Duelo no cuentan.</p></div>`, "Mi progreso");
  const c = copiaMapa($("#pgMapa")), pon = (ids, cl) => ids.forEach(id => c.querySelectorAll(`.prov[data-id="${id}"], .prov[data-dot="${id}"]`).forEach(e => e.classList.add(cl)));
  pon(g.sabe, "r-ok"); pon(g.repaso, "r-bad");
  $("#pgModo").onchange = e => { verProgreso(e.target.value); $("#pgModo").focus(); };
  document.querySelectorAll(".pg-juegos button").forEach(b => b.onclick = () => verProgreso(b.dataset.k));
  document.querySelectorAll(".pg-otros button").forEach(b => b.onclick = () => { IK.cerrar(); cambiarMapa(b.dataset.m); });
  if ($("#pgIr")) $("#pgIr").onclick = () => { IK.cerrar(); conPermiso(() => {
    if (S.zonaAntes) { S.region = S.zonaAntes; S.zonaAntes = null; }
    S.mezcla = false; S.mode = ultimaPractica = k; pressMode(k); store.set("atlas:mode", k); store.set(KP + "practica", k); renderModeExtras();
    newGame(largo() ? faltan.slice(0, largo()) : faltan); closeSheet();
  }); };
}
$("#m-prog").addEventListener("click", () => verProgreso(ultimaPractica));

// ---------- 8.0 · Preparar un examen: mapa, zona, juegos y fecha; la app reparte lo que falta entre los días que quedan ----------
const EXAMEN_KEY = KP + "examen";
const diaDe = d => { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const diasHasta = f => Math.round((new Date(f + "T12:00") - new Date(diaDe(Date.now()) + "T12:00")) / DIA);
const fechaCorta = f => new Date(f + "T12:00").toLocaleDateString("es-ES", { day: "numeric", month: "long" });
const temario = ex => ex.juegos.filter(k => PRACTICA.includes(k)).flatMap(k => baseDe(k, poolFor(ex.region)).map(id => ({ m: k, id })));
function planDeHoy(ex) { // se calcula una vez al día: lo que toca repasar y la parte de hoy de lo que no se ha visto
  const hoy = diaDe(Date.now());
  if (ex.hoy && ex.hoy.d === hoy) return ex.hoy;
  const mem = store.get(MEM_KEY) || {}, vis = store.get(VISTO_KEY) || {}, ya = Date.now() + 60e3, dias = diasHasta(ex.fecha), nuevos = [], toca = [];
  temario(ex).forEach(x => { const e = estadoDe(x.m, x.id, mem, vis), m = (mem[x.m] || {})[x.id]; if (e === "nuevo") nuevos.push(x); else if (e === "repaso" && (dias <= 1 || !m || m.due <= ya)) toca.push(x); });
  const cuota = dias <= 1 ? nuevos.length : Math.min(nuevos.length, Math.max(5, Math.ceil(nuevos.length / (dias - 1)))); // el último día, solo repaso
  ex.hoy = { d: hoy, items: toca.concat(shuffle(nuevos).slice(0, cuota)), hechas: [] };
  store.set(EXAMEN_KEY, ex); return ex.hoy;
}
const quedanHoy = ex => { const h = planDeHoy(ex), s = new Set(h.hechas); return h.items.filter(x => !s.has(x.m + ":" + x.id)); };
function examenHecha() {
  const ex = store.get(EXAMEN_KEY); if (!ex || !ex.hoy) return;
  const k = modoK() + ":" + S.cur;
  if (!ex.hoy.hechas.includes(k) && ex.hoy.items.some(x => x.m + ":" + x.id === k)) { ex.hoy.hechas.push(k); store.set(EXAMEN_KEY, ex); renderExamen(); }
}
function renderExamen() {
  const ex = store.get(EXAMEN_KEY), b = $("#m-exam");
  b.classList.toggle("activo", !!ex);
  if (!ex) { $("#examTit").textContent = "Preparar un examen"; $("#examTxt").textContent = "Reparte el repaso por días"; return; }
  const d = diasHasta(ex.fecha);
  $("#examTit").textContent = "Examen: " + fechaCorta(ex.fecha);
  if (d < 0) { $("#examTxt").textContent = "Ya ha pasado"; return; }
  const q = quedanHoy(ex).length;
  $("#examTxt").textContent = (d === 0 ? "Es hoy" : d === 1 ? "Es mañana" : "Quedan " + d + " días") + " · " + (q ? "hoy, " + plural(q, "pregunta", "preguntas") : "hecho por hoy ✓");
}
function verExamen() {
  const ex = store.get(EXAMEN_KEY);
  if (!ex) return editarExamen();
  const d = diasHasta(ex.fecha), t = temario(ex), mem = store.get(MEM_KEY), vis = store.get(VISTO_KEY), s = t.filter(x => estadoDe(x.m, x.id, mem, vis) === "sabe").length, q = d < 0 ? [] : quedanHoy(ex);
  IK.hoja(`<div class="aj"><h2>Examen: ${fechaCorta(ex.fecha)}</h2>
    <p class="ik-muted">${OTROS_MAPAS[MAPA]} · ${ZN(ex.region)} · ${ex.juegos.map(nombreK).join(", ")}</p>
    <p><b>${d < 0 ? "La fecha ya ha pasado" : d === 0 ? "Es hoy: ¡suerte!" : d === 1 ? "Es mañana" : "Quedan " + d + " días"}.</b> Te sabes ${s} de ${t.length}.</p>
    <i class="pg-barra"><i style="width:${t.length ? Math.round(s / t.length * 100) : 0}%"></i></i>
    ${d < 0 ? "" : q.length ? `<button class="ik-btn pg-ir" id="exIr">Empezar lo de hoy (${q.length})</button>` : "<p>✓ Lo de hoy está hecho. Mañana, más.</p>"}
    <div class="ajrow"><button class="ik-btn ik-ghost" id="exCambiar">Cambiar</button><button class="ik-btn ik-ghost" id="exQuitar">Quitar</button></div></div>`, "Examen");
  if ($("#exIr")) $("#exIr").onclick = () => { IK.cerrar(); q.examen = true; conPermiso(() => empezarMezcla(q, "Para el examen")); };
  $("#exCambiar").onclick = () => editarExamen(ex);
  $("#exQuitar").onclick = () => { localStorage.removeItem(EXAMEN_KEY); renderExamen(); IK.cerrar(); };
}
function editarExamen(ex) {
  const man = diaDe(Date.now() + DIA), de = ex || { region: S.zonaAntes || S.region, juegos: FI ? ["find"] : ["find", "cap"], fecha: "" };
  IK.hoja(`<div class="aj"><h2>Preparar un examen</h2><p class="ik-muted">${OTROS_MAPAS[MAPA]}. Cada día te tocará una parte de lo que falta y lo que hayas fallado.</p>
    <form id="exForm"><label class="field" for="exFecha">¿Qué día es?<input type="date" id="exFecha" required min="${man}" value="${de.fecha}"></label>
    <label class="field" for="exZona">¿Qué entra?<select id="exZona">${REGIONS.map(([v]) => `<option value="${v}"${v === de.region ? " selected" : ""}>${ZN(v)}</option>`).join("")}</select></label>
    <fieldset class="ex-juegos"><legend>¿Con qué juegos?</legend>${PRACTICA.map(k => `<label class="check"><input type="checkbox" value="${k}"${de.juegos.includes(k) ? " checked" : ""}><span>${nombreK(k)}</span></label>`).join("")}</fieldset>
    <p class="ik-muted" id="exMsg" role="status"></p>
    <button class="ik-btn pg-ir" type="submit">Hacer el plan</button></form></div>`, "Preparar un examen");
  $("#exForm").onsubmit = e => {
    e.preventDefault();
    const juegos = [...document.querySelectorAll(".ex-juegos input:checked")].map(i => i.value), fecha = $("#exFecha").value;
    if (!juegos.length) { $("#exMsg").textContent = "Elige al menos un juego."; return; }
    if (!fecha || diasHasta(fecha) < 1) { $("#exMsg").textContent = "Elige un día a partir de mañana."; return; }
    const n = { region: $("#exZona").value, juegos, fecha };
    if (!temario(n).length) { $("#exMsg").textContent = "Con esa zona y esos juegos no hay preguntas."; return; }
    store.set(EXAMEN_KEY, n); renderExamen(); verExamen();
  };
}
$("#m-exam").addEventListener("click", verExamen);

// Las ventanas retienen el tabulador, y Escape cierra solo la de encima
function cerrarPantallas() { return !!document.getElementById("ik-sheet"); } // la cierra su propio código (kit.js)
document.addEventListener("keydown", e => { const s = document.querySelector("#ik-sheet .ik-sheet"); if (s) atrapaFoco(e, s); });
