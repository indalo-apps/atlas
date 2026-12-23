# Prueba de los mapas físicos, «Ríos y relieve» (6.0) y «Océanos y mares» (7.0): cada lugar tiene datos y pista, se dibuja y SE PUEDE TOCAR
# (en el centro de cada río o sierra, en cada punto y en cada isla o llanura, lo que hay encima es ese lugar),
# los puntos de Canarias caen dentro de su recuadro y no se pide ningún archivo que no exista (antes pedía banderas).
# Necesita el servidor local:  python3 -m http.server 8765   →   python3 pruebas/fisico.py   → «TOTAL ERRORES: 0»
import asyncio, sys
from playwright.async_api import async_playwright
JS = r"""
() => {
  const err = [], aviso = [];
  S.mode = 'find'; pressMode('find'); S.region = 'all'; newGame(); pending.forEach(clearTimeout); pending.length = 0;
  svg.interrupt('z'); svg.call(zoom.transform, d3.zoomIdentity); // en el móvil, el mundo se abre ampliado (8.0): aquí se mira entero
  document.body.classList.remove('sheet-open'); if (typeof closeSheet === 'function') closeSheet();
  const enPantalla = (x, y) => { const r = svg.node().getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };
  for (const id of ALL) {
    const p = P[id];
    if (!p || p.length < 4 || !p[0] || !p[2] || !p[3]) err.push('datos incompletos ' + id);
    if (!M.capa.pista[id]) err.push('sin pista ' + id);
    if (!M.capa.ancla[id]) err.push('sin ancla ' + id);
    const f = featById[id]; if (!f) { err.push('sin geometría ' + id); continue; }
    // ¿se puede tocar? Se prueban varios sitios del lugar (a lo largo del río o la sierra, por dentro de la isla o la llanura)
    // y basta con que en alguno lo de encima sea ese lugar (un pico encima de su sierra es normal)
    const hit = document.querySelector('.linea-hit[data-id="' + id + '"]') || document.querySelector('.marker[data-id="' + id + '"]');
    const pts = [], m = svg.node().getScreenCTM(), t = d3.zoomTransform(svg.node());
    const aPantalla = (el, q) => new DOMPoint(q.x, q.y).matrixTransform(el.getScreenCTM());
    if (hit && hit.tagName === 'path') { const L = hit.getTotalLength(); for (let i = 1; i < 20; i++) pts.push(aPantalla(hit, hit.getPointAtLength(L * i / 20))); }
    else if (hit) { const r = hit.getBoundingClientRect(); pts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }
    else { const el = byId[id], bb = el.getBBox();
      const n = bb.width > 300 ? 40 : 8; for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const q = new DOMPoint(bb.x + bb.width * i / n, bb.y + bb.height * j / n); if (el.isPointInFill(q)) pts.push(aPantalla(el, q)); } }
    const dentro = pts.filter(q => enPantalla(q.x, q.y));
    if (!dentro.length) { err.push('fuera de la pantalla ' + id); continue; }
    const tops = dentro.map(q => quienEs(q.x, q.y)); // lo mismo que decide la app al tocar (8.0)
    if (!tops.includes(id)) aviso.push(id + ' → ' + [...new Set(tops)].join(', '));
  }
  // Canarias: sus puntos e islas, dentro del recuadro
  if (insetBox) for (const id of CAN.filter(i => P[i])) {
    const c = C(id), [bx, by] = tCan([insetBox[0], insetBox[1]]), [ex, ey] = tCan([insetBox[0] + insetBox[2], insetBox[1] + insetBox[3]]);
    if (!(c[0] > bx && c[0] < ex && c[1] > by && c[1] < ey)) err.push('fuera del recuadro de Canarias ' + id);
  }
  // Explorar: cada lugar enseña sus datos y no saca bandera
  S.mode = 'explore'; pressMode('explore'); newGame();
  for (const id of ALL) { showInfo(id); if ($('#i-cap').textContent !== P[id][2]) err.push('explorar ' + id); if (!$('#i-flag').hidden) err.push('bandera en ' + id); }
  // Pista tras dos fallos
  S.mode = 'find'; pressMode('find'); newGame(); pending.forEach(clearTimeout); pending.length = 0;
  const cur = S.cur, otro = S.pool.find(i => i !== cur); answer(otro); answer(otro);
  if (!/^Pista: /.test($('#feedback').textContent)) err.push('sin pista tras dos fallos: ' + $('#feedback').textContent);
  pending.forEach(clearTimeout); pending.length = 0;
  return { err, aviso, n: ALL.length };
}
"""
async def main():
    total = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mapa in ["fisico", "mundo", "montes"]:
         for vp in [{"width": 1280, "height": 800}, {"width": 390, "height": 844}]:
            for tema in ["light", "dark"]:
                pg = await b.new_page(viewport=vp, color_scheme=tema); malos = []
                pg.on("response", lambda r: r.status >= 400 and malos.append(str(r.status) + " " + r.url))
                pg.on("pageerror", lambda e: malos.append("pageerror: " + str(e)))
                await pg.goto("http://localhost:8765/?mapa=" + mapa); await pg.wait_for_timeout(1500)
                await pg.evaluate("() => { S.mode = 'find'; pressMode('find'); newGame(); closeSheet(); }"); await pg.wait_for_timeout(900)  # en el móvil se abre en la portada
                r = await pg.evaluate(JS)
                await pg.wait_for_timeout(4500)  # lo que se pide más tarde (antes, las banderas)
                e = r["err"] + malos
                # en el móvil, sin acercar, algunos lugares pequeños quedan debajo de otros: se avisa, no es error
                print(f"[{mapa} {vp['width']} {tema}] {r['n']} lugares · errores {len(e)} · tapados sin acercar {len(r['aviso'])}")
                for x in e[:20]: print("   ✗", x)
                if vp["width"] == 1280 and r["aviso"]:
                    for x in r["aviso"]: print("   · tapado:", x)
                    total += len(r["aviso"])  # en el ordenador, todos deben poder tocarse sin acercar
                total += len(e)
                await pg.close()
        await b.close()
    print("TOTAL ERRORES:", total)
    return total
sys.exit(1 if asyncio.run(main()) else 0)
