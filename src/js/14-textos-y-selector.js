// ---------- 5.0 · Textos de cada mapa, sacados de su ficha (M), y selector de mapas ----------
// El HTML trae los textos de las provincias; aquí se ponen los de comunidades o países, uno a uno (nada se cambia a ciegas)
const U = M.pal;
$(".brand").innerHTML = M.brand;
$("#m-find").querySelector("b").textContent = U.busca; $("#m-find").querySelector("span").textContent = U.toca;
$("#shapeSvg").setAttribute("aria-label", "Silueta de " + (U.art === "el" ? "un " : "una ") + U.uno);
$("#i-eyebrow").textContent = U.Uno;
$(".tally").setAttribute("aria-label", "Resultado por " + U.unos);
$("#m-flag").querySelector("span").textContent = "¿De qué " + U.uno + " es?";
if (M.capTxt) $("#capOnlyTxt").textContent = M.capTxt + (M.sinCap ? ". Israel y Palestina no salen: su capital está en disputa" : "");
$("#shareDl").setAttribute("download", M.archivo);
if (EU) {
  $("#m-gent").hidden = true;
  $("#duelReglas").textContent = "Por turnos: cada uno busca el suyo en el mapa y pasa el móvil al otro. Gana quien acierte más.";
  $(".mapwrap").setAttribute("aria-label", "Mapa de " + M.cont);
  $("#map").setAttribute("aria-label", "Mapa de países de " + M.cont + ". Flechas para moverte entre países, Intro para elegir, más y menos para acercar o alejar.");
  $("#regionLabel").textContent = $("#regionChip").textContent = M.cont;
  $("#i-ccaa-l").textContent = "Región";
  $("#infocard .note").textContent = "Pasa el ratón o toca el mapa para ver cada país, su capital y su bandera. Cuando te sientas preparado, elige un modo de juego.";
  $(".zs-note").textContent = "Vale para todos los modos y se recuerda para la próxima vez. El número es cuántos países tiene. Las regiones son las de la ONU.";
}
if (CA) {
  $("#map").setAttribute("aria-label", "Mapa de comunidades. Flechas para moverte entre comunidades, Intro para elegir, más y menos para acercar o alejar.");
  $("#i-ccaa-l").textContent = "Zona";
  $("#infocard .note").textContent = "Pasa el ratón o toca el mapa para ver cada comunidad. Cuando te sientas preparado, elige un modo de juego.";
  $(".zs-note").textContent = "Vale para todos los modos y se recuerda para la próxima vez. El número es cuántas comunidades tiene.";
}
if (FI) { // 6.0 · Ríos y relieve: solo los juegos de tocar en el mapa
  ["#m-name", "#m-cap", "#m-gent", "#m-shape", "#m-flag"].forEach(s => $(s).hidden = true);
  $(".mapwrap").setAttribute("aria-label", MO ? "Mapa de los ríos y montañas del mundo" : MU ? "Mapa de los océanos y mares del mundo" : "Mapa de ríos y relieve de España");
  $("#map").setAttribute("aria-label", (MO ? "Mapa del mundo con sus ríos, cordilleras, picos y desiertos." : MU ? "Mapa del mundo con sus océanos, mares, golfos, estrechos y canales." : "Mapa de ríos, montañas, picos, costas e islas de España.") + " Flechas para moverte entre lugares, Intro para elegir, más y menos para acercar o alejar.");
  $("#i-cap-l").textContent = "Datos"; $("#i-ccaa-l").textContent = "Grupo";
  $("#infocard .note").textContent = "Pasa el ratón o toca el mapa para ver cada " + (MO ? "río, cordillera, pico o desierto" : MU ? "océano, mar, golfo o estrecho" : "río, sierra, pico, cabo o isla") + ". Cuando quieras, pulsa «Empezar a jugar».";
  $(".zs-note").textContent = "Vale para todos los juegos y se recuerda para la próxima vez. El número es cuántos lugares tiene.";
  $("#regionLabel").textContent = $("#regionChip").textContent = M.toda;
} else $("#m-flag").hidden = false;
// 8.0 · Las banderas de TODOS los mapas se guardan en el móvil, con calma y una sola vez, para poder jugar sin conexión (lo hace sw.js)
if ("serviceWorker" in navigator) setTimeout(() => navigator.serviceWorker.ready.then(r => r.active && r.active.postMessage("banderas")).catch(() => {}), 5000);
// Si aun así falta una bandera (sin conexión), no se pregunta a ciegas: se pasa a la siguiente
$("#flagImg").addEventListener("error", () => {
  if (S.mode !== "flag" || !S.cur || S.locked || $("#flagbox").hidden) return;
  S.locked = true; S.n0 = Math.max(0, S.n0 - 1); S.sinImg = (S.sinImg || 0) + 1;
  if (S.sinImg > 3 || !S.queue.length && !Object.keys(S.results).length) { // no hay banderas: a otro juego
    S.sinImg = 0; borrarPartida(); elegirModo("find"); toast(null, "Sin conexión no se pueden ver las banderas de este mapa. Mientras, juega a otra cosa", "warn", 4200); return;
  }
  toast(null, "Sin conexión: falta una bandera. Pasamos a la siguiente", "warn", 1800); later(next, 300);
});
$("#flagImg").addEventListener("load", () => { S.sinImg = 0; });
// 7.4 · Dos grupos con título: España (provincias, comunidades, ríos y relieve) y El mundo (continentes y océanos)
document.querySelectorAll(".mapseg button[data-mapa]").forEach(b => {
  const on = b.dataset.mapa === MAPA;
  b.setAttribute("aria-pressed", on);
  b.addEventListener("click", () => { if (!on) cambiarMapa(b.dataset.mapa); });
});
function cambiarMapa(m) {
  if (m === MAPA) return;
  const ir = () => { // 5.1.1 · se recuerda por dónde ibas en la portada, para que al recargar no salte arriba
    try { sessionStorage.setItem("atlas:scroll", String($("#setcard").scrollTop)); } catch (e) {}
    store.set("atlas:mapa", m); location.replace(location.pathname);
  };
  if (!enCurso() || S.mode !== "time") return ir(); // 8.0 · la partida se queda guardada en su mapa
  IK.hoja(`<div class="aj"><h2>¿Cambiar de mapa?</h2><p>Perderás esta partida de Contrarreloj.</p>
    <div class="ajrow"><button class="ik-btn ik-ghost" data-ik="cerrar">Seguir jugando</button><button class="ik-btn" id="mapaYes">Cambiar de mapa</button></div></div>`, "Cambiar de mapa");
  $("#mapaYes").onclick = ir;
}
if (/[?&]mapa=/.test(location.search)) history.replaceState(history.state, "", location.pathname);

// Arranque: recuerda el último modo y zona
const savedMode = store.get("atlas:mode"), savedRegion = store.get(KP + "region");
if (savedMode && document.querySelector('[data-mode="' + savedMode + '"]:not([hidden])')) {
  S.mode = savedMode;
  pressMode(savedMode);
}
if (savedRegion && REGIONS.some(r => r[0] === savedRegion)) { S.region = savedRegion; sel.value = savedRegion; }
// 5.1 · Primera visita, en el móvil y en el ordenador por igual: se empieza explorando el mapa, con «Empezar a jugar» a la vista
if (!savedMode) { S.mode = "explore"; pressMode("explore"); }
renderModeExtras();
const guardada = partidaGuardada(), verLugar = (() => { try { const v = sessionStorage.getItem("atlas:ver"); sessionStorage.removeItem("atlas:ver"); return v; } catch (e) { return null; } })();
if (verLugar && P[verLugar]) { S.mode = "explore"; pressMode("explore"); renderModeExtras(); newGame(); } // se viene del buscador de otro mapa
else if (guardada) { newGame(null, null, guardada); if (!S.mezcla) pressMode(S.mode); renderModeExtras(); }
else newGame();
// En el móvil en vertical la app se abre siempre en la pantalla de inicio; en el resto, solo la primera vez
// 5.1.1 · Al abrir la app (y al cambiar de mapa, que recarga), la portada ya está puesta: sin subir desde abajo
document.body.classList.add("arranque");
if (verLugar && P[verLugar]) setTimeout(() => verEnMapa(verLugar), 300);
else if (mqHome.matches || (!savedMode && mqMobile.matches)) openSheet(true);
else renderResume();
try {
  const y = +sessionStorage.getItem("atlas:scroll"); sessionStorage.removeItem("atlas:scroll");
  if (y) $("#setcard").scrollTop = y;
} catch (e) {}
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("arranque")));
