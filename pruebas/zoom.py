# Prueba: con el mapa ampliado, si cambia el tamaño del hueco del mapa (p. ej. al salir el mensaje de acierto),
# el zoom NO vuelve a 1. Necesita el servidor local:  python3 -m http.server 8765   →   python3 pruebas/zoom.py
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    err = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mapa in ["europa", "america", "provincias"]:
            for vp in [{"width": 390, "height": 760}, {"width": 1280, "height": 800}]:
                pg = await b.new_page(viewport=vp)
                await pg.goto(f"http://localhost:8765/?mapa={mapa}"); await pg.wait_for_timeout(1500)
                r = await pg.evaluate("""async () => {
                  S.mode = 'map'; pressMode('map'); newGame();
                  svg.call(zoom.transform, d3.zoomIdentity.translate(-(vb[0]+vb[2]/2)*2, -(vb[1]+vb[3]/2)*2).scale(3));
                  const k0 = d3.zoomTransform(svg.node()).k, cambios = [];
                  for (let i = 0; i < 12; i++) {                       // alto del mensaje que va cambiando
                    $('#feedback').style.minHeight = (i * 9) + 'px';
                    await new Promise(r => setTimeout(r, 260));
                    cambios.push(d3.zoomTransform(svg.node()).k);
                  }
                  $('#feedback').style.minHeight = '';
                  return {k0, min: Math.min(...cambios)};
                }""")
                ok = r["min"] > 2.9
                print(mapa, vp["width"], "zoom", r["k0"], "→ mínimo", round(r["min"], 2), "OK" if ok else "FALLO")
                err += not ok
                await pg.close()
        await b.close()
    print("TOTAL ERRORES:", err); sys.exit(1 if err else 0)
asyncio.run(main())
