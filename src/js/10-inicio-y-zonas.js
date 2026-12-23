// ---------- 3.3 · Inicio en el móvil: copia del mapa con la zona elegida ----------
const mqHome = matchMedia("(max-width: 599px) and (min-height: 521px)");
// 8.0 · La portada ya no lleva copia del mapa (Explorar está justo debajo); la misma copia sirve para «Mi progreso»
function copiaMapa(box) {
  const c = svg.node().cloneNode(true);
  ["id", "tabindex", "role", "aria-label", "aria-roledescription", "style"].forEach(a => c.removeAttribute(a));
  c.setAttribute("aria-hidden", "true"); c.setAttribute("focusable", "false"); c.classList.remove("zoomed");
  c.querySelectorAll("defs, .linea-hit, .marker, .hintline, .ring, .ripple, .lbl").forEach(e => e.remove());
  c.querySelectorAll(".prov").forEach(e => e.classList.remove("kfocus", "selected", "target", "flash-bad", "flash-ok", "reveal", "done-ok", "r-ok", "r-meh", "r-bad", "p1", "p2", "off", "pop"));
  const g = c.querySelector(":scope > g"); if (g) g.removeAttribute("transform");
  c.setAttribute("viewBox", HOME.join(" ")); c.setAttribute("preserveAspectRatio", "xMidYMid meet");
  box.replaceChildren(c); return c;
}

// ---------- 5.1 · Sin pestañas: una sola lista de juegos, de fácil a difícil, y un botón grande para empezar ----------
// El botón describe y abre el mismo modo que aparece seleccionado.
const nombreJuego = m => { const b = $('.modes button[data-mode="' + m + '"]'); return b ? b.querySelector("b").textContent : ""; };
function cuantas(m) {
  if (m === "time") return "60 segundos";
  const tot = preguntasDe(m).base.length, n = conLargo(m) ? Math.min(largo(), tot) : tot;
  if (m === "duel") { const r = Math.max(1, Math.round(n / 2)); return r + (r === 1 ? " ronda" : " rondas") + " cada uno"; }
  return n < tot ? n + " de " + tot : n + " " + (n === 1 ? U.uno : U.unos);
}
// 3 · Cuántas preguntas tiene cada juego, a la vista antes de empezar
function renderCuantas() {
  document.querySelectorAll(".modes button[data-mode] .dif").forEach(d => {
    const m = d.parentNode.dataset.mode;
    if (d.dataset.base === undefined) d.dataset.base = d.textContent;
    if (m === "time") return; // «60 segundos» ya va en su descripción
    d.textContent = d.dataset.base; const e = document.createElement("em"); e.textContent = (d.dataset.base ? " · " : "") + cuantas(m); if (m === "duel") e.className = "fija"; d.appendChild(e);
  });
  const g = S.mode;
  $("#startBtn .sb-txt b").textContent = g === "explore" ? "Explorar el mapa" : "Empezar a jugar";
  $("#startTxt").textContent = nombreJuego(g) + " · " + ZN(S.region) + " · " + (g === "explore" ? "Sin preguntas" : cuantas(g));
}
function empezarJuego(m) { // el botón grande empieza sin más: usa las últimas opciones
  if (m === S.mode && enCurso() && !S.mezcla) return closeSheet();
  if (m === "explore") { elegirModo(m); return closeSheet(); }
  conPermiso(() => { elegirModo(m); cerrarOpciones(); closeSheet(); });
}
// 8.0 · Cuántas preguntas tiene cada partida
function renderLargo() { document.querySelectorAll(".largo button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.largo === largo())); }
document.querySelectorAll(".largo button").forEach(b => b.addEventListener("click", () => {
  store.set("atlas:largo", +b.dataset.largo); renderLargo();
  if (!enCurso() && PRACTICA.includes(S.mode)) newGame(); else renderCuantas();
  announce(+b.dataset.largo ? "Partidas de " + b.dataset.largo + " preguntas" : "Partidas con todas las preguntas");
}));
renderLargo();
// 8.0 · Opciones del juego antes de empezar (en el móvil; en el ordenador están en la columna)
function colocarOpciones() { const o = $("#modeOpts"); if (mqMobile.matches) $("#optBody").appendChild(o); else document.querySelector("#setcard .menufoot").before(o); }
let optFoco = null;
function abrirOpciones() {
  optFoco = document.activeElement;
  $("#osTitle").textContent = nombreJuego(S.mode); $("#optSheet").hidden = false; $("#zoneBackdrop").hidden = false;
  setTimeout(() => $("#optGo").focus({ preventScroll: true }), 60);
}
function cerrarOpciones() {
  if ($("#optSheet").hidden) return false;
  $("#optSheet").hidden = true; $("#zoneBackdrop").hidden = true;
  if (optFoco && optFoco.focus) optFoco.focus({ preventScroll: true });
  return true;
}
$("#optClose").addEventListener("click", cerrarOpciones);
$("#optGo").addEventListener("click", () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); cerrarOpciones(); closeSheet(); });
$("#optSheet").addEventListener("keydown", e => atrapaFoco(e, $("#optSheet")));
function atrapaFoco(e, caja) {
  if (e.key !== "Tab") return;
  const f = [...caja.querySelectorAll("button, input, select, a[href]")].filter(x => x.offsetParent !== null && !x.disabled), a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
}
// Si el grupo tiene un número impar de juegos a la vista, el último ocupa la fila entera
function cuadrarRejillas() {
  document.querySelectorAll(".modes.lista").forEach(g => { const v = [...g.children].filter(b => !b.hidden && !b.classList.contains("duecard")); v.forEach((b, i) => b.classList.toggle("impar", v.length % 2 === 1 && i === v.length - 1)); });
}
$("#startBtn").addEventListener("click", () => empezarJuego(S.mode));

// ---------- 3.2 · Zona arriba, con su propia ventana para elegirla ----------
const zoneName = ZN;
const zoneCount = r => poolFor(r).length;
REGIONS.forEach(([v]) => {
  const b = document.createElement("button");
  b.type = "button"; b.dataset.zone = v;
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span class="zn"></span><span class="zc"></span><span class="sr-only"></span>';
  b.querySelector(".zn").textContent = zoneName(v);
  b.querySelector(".zc").textContent = zoneCount(v);
  b.querySelector(".sr-only").textContent = EU ? " países" : CA ? " comunidades" : FI ? " lugares" : v === "all" ? " provincias y ciudades" : " provincias";
  b.addEventListener("click", () => {
    if (S.region === v) return closeZones();
    if (enCurso()) { // se perdería lo respondido: se pregunta antes
      const n = Object.keys(S.results).length;
      $("#zcTxt").innerHTML = (n ? "Llevas <b>" + n + "</b> " + (n === 1 ? tx("provincia respondida", "país respondido") : tx("provincias respondidas", "países respondidos")) + " en esta partida." : "Tienes una partida empezada.") + " Si cambias a <b></b>, empieza una partida nueva.";
      $("#zcTxt").querySelector("b:last-child").textContent = zoneName(v);
      zonaPendiente = v; $("#zoneGrid").hidden = true; $("#zoneDone").hidden = true; $("#zoneConfirm").hidden = false; $("#zcYes").focus();
      return;
    }
    cambiarZona(v);
  });
  $("#zoneGrid").appendChild(b);
});
let zonaPendiente = null;
function cambiarZona(v) {
  sel.value = v; sel.dispatchEvent(new Event("change"));
  closeZones();
}
function resetConfirm() { zonaPendiente = null; $("#zoneConfirm").hidden = true; $("#zoneGrid").hidden = false; $("#zoneDone").hidden = false; }
$("#zcYes").addEventListener("click", () => { const v = zonaPendiente; resetConfirm(); cambiarZona(v); });
$("#zcNo").addEventListener("click", () => { resetConfirm(); closeZones(); });
function renderZone() {
  $("#zoneName").textContent = zoneName(S.region);
  $("#tbZoneName").textContent = zoneName(S.region);
  $("#tbZone").setAttribute("aria-label", "Zona: " + zoneName(S.region) + ". Cambiar de zona");
  $("#zoneGrid").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.zone === S.region));
}
let zoneFocus = null;
function openZones() {
  renderZone(); zoneFocus = document.activeElement;
  $("#zoneSheet").hidden = false; $("#zoneBackdrop").hidden = false;
  setTimeout(() => { const b = $('#zoneGrid [aria-pressed="true"]') || $("#zoneGrid button"); if (b) b.focus({ preventScroll: true }); }, 60);
}
function closeZones() {
  if ($("#zoneSheet").hidden) return false;
  resetConfirm();
  $("#zoneSheet").hidden = true; $("#zoneBackdrop").hidden = true;
  if (zoneFocus && zoneFocus.focus) zoneFocus.focus({ preventScroll: true });
  return true;
}
$("#zoneBtn").addEventListener("click", openZones);
if (EU) {
  const lista = DOTS.map(id => P[id] && (id === "VA" ? "Vaticano" : P[id][0])).filter(Boolean);
  $(".zs-peq").hidden = false;
  $("#sinPeqTxt").textContent = "Quita " + lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1] + ". Si la partida ya ha empezado, se nota en la siguiente.";
  $("#sinPeq").checked = sinPeq();
  $("#sinPeq").addEventListener("change", e => {
    store.set(KP + "sinPeq", e.target.checked);
    $("#zoneGrid").querySelectorAll("button").forEach(b => b.querySelector(".zc").textContent = zoneCount(b.dataset.zone));
    if (!enCurso()) newGame(); else renderCuantas();
    announce(e.target.checked ? "Sin países pequeños." : "Con todos los países.");
  });
}
$("#tbZone").addEventListener("click", openZones);
// Barra superior de la partida: «Inicio» vuelve a la pantalla de inicio; al lado, el modo en que estás
$("#tbHome").addEventListener("click", () => openSheet(false));
function renderTopTabs() { $("#tbMode").textContent = S.mezcla ? (S.examen ? "Examen" : "Repaso") : nombreJuego(S.mode); }
// ---------- 3.6 · Partida a medias: tarjeta «Seguir», progreso en su modo y «Empezar de nuevo» con aviso ----------
function progreso() {
  const n = Object.keys(S.results).length;
  if (S.mode === "time") return { txt: S.hits + (S.hits === 1 ? " acierto" : " aciertos"), f: 0 };
  if (S.mode === "duel") return { txt: "Ronda " + Math.min(S.rounds, Math.ceil(S.qn / 2)) + " de " + S.rounds, f: S.rounds ? Math.min(1, Math.ceil(S.qn / 2) / S.rounds) : 0 };
  const done = hechas();
  return { txt: done + "/" + S.n0, f: S.n0 ? done / S.n0 : 0, n };
}
function renderResume() {
  const on = enCurso(), g = on ? null : partidaGuardada(); // 8.0 · también la que se quedó guardada al cerrar la app o al ponerse a explorar
  document.querySelectorAll(".modes .prog").forEach(e => e.remove());
  $("#resumeCard").hidden = !g && (!on || !mqMobile.matches);
  $("#startBtn").hidden = !!g || on && mqMobile.matches; // con una partida a medias, manda «Seguir con tu partida»
  $("#restartLink").hidden = !on || !mqMobile.matches || mqHome.matches; // en el móvil vertical ya está en la barra de arriba
  if (g) {
    $("#resumeTxt").textContent = (g.mezcla ? "Repaso" : nombreJuego(g.mode)) + " · " + zoneName(g.region) + " · " + (g.mode === "duel" ? "Ronda " + Math.max(1, Math.ceil(g.qn / 2)) + " de " + g.rounds : hechasDe(g));
    $("#resumeBar").style.width = Math.round((1 - g.queue.length / Math.max(1, g.total)) * 100) + "%";
    $("#resumeCard").setAttribute("aria-label", "Seguir con tu partida: " + $("#resumeTxt").textContent);
    return;
  }
  if (!on) return;
  const p = progreso(), b = S.mezcla ? null : $('.modes button[data-mode="' + S.mode + '"]'), modo = S.mezcla ? "Repaso" : b ? b.querySelector("b").textContent : "";
  $("#resumeTxt").textContent = modo + " · " + zoneName(S.region) + " · " + p.txt;
  $("#resumeBar").style.width = Math.round(p.f * 100) + "%";
  $("#resumeCard").setAttribute("aria-label", "Seguir con tu partida: " + $("#resumeTxt").textContent);
  if (b) { const t = document.createElement("span"); t.className = "prog"; t.textContent = p.txt + " · Seguir"; b.appendChild(t); }
}
$("#resumeCard").addEventListener("click", seguirPartida);
function pedirReinicio() {
  if (!enCurso()) { newGame(); closeSheet(); return; }
  const p = progreso(), b = $('.modes button[data-mode="' + S.mode + '"]');
  IK.hoja(`<div class="aj"><h2>¿Empezar de nuevo?</h2><p>Perderás lo que llevas en esta partida: <b id="rsInfo"></b>.</p>
    <div class="ajrow"><button class="ik-btn ik-ghost" data-ik="cerrar">Seguir jugando</button><button class="ik-btn" id="rsYes">Empezar de nuevo</button></div></div>`, "Empezar de nuevo");
  $("#rsInfo").textContent = (b ? b.querySelector("b").textContent + ", " : "") + zoneName(S.region) + ", " + p.txt;
  $("#rsYes").onclick = () => { IK.cerrar(); reempezar(); closeSheet(); };
}
$("#tbRestart").addEventListener("click", pedirReinicio);
$("#restartLink").addEventListener("click", pedirReinicio);
// Empezar de nuevo: si era un repaso mezclado, el mismo repaso
function reempezar() {
  if (!S.mezcla) return newGame();
  const it = [...new Set(Object.keys(S.res).concat(S.queue.map((id, i) => S.qm[i] + ":" + id), S.cur ? [K()] : []))].map(k => ({ m: k.slice(0, k.indexOf(":")), id: k.slice(k.indexOf(":") + 1) }));
  it.examen = S.examen; if (S.zonaAntes) { S.region = S.zonaAntes; S.zonaAntes = null; }
  newGame(null, it);
}

// ¿Hay una partida empezada (con alguna respuesta) que se perdería?
function enCurso() { return S.mode !== "explore" && !!S.cur && (Object.keys(S.results).length > 0 || S.tries > 0); }
$("#zoneClose").addEventListener("click", closeZones);
$("#zoneDone").addEventListener("click", closeZones);
$("#zoneBackdrop").addEventListener("click", () => { closeZones(); cerrarOpciones(); });
// La ventana retiene el foco con el tabulador
$("#zoneSheet").addEventListener("keydown", e => {
  if (e.key !== "Tab") return;
  const f = [...$("#zoneSheet").querySelectorAll("button")], first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$("#skip").addEventListener("click", () => { if (S.mode === "time") return skipTimed(); if (S.mode === "duel") { if (!S.locked && S.cur) answerDuel(null); return; } if (!S.locked && S.cur) reveal(); });
$("#restart").addEventListener("click", reempezar);
$("#e-again").addEventListener("click", () => newGame());
document.addEventListener("keydown", e => {
  if (!OPT_MODES.includes(S.mode) || ["SELECT", "INPUT"].includes(e.target.tagName)) return;
  const b = document.getElementById("opt-" + (parseInt(e.key, 10) - 1));
  if (b && !b.disabled) b.click();
});

