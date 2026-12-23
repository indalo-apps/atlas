# 7.4 · Elegir el mapa en dos grupos (España y El mundo) y juegos en tres (Aprender, Practicar, Retos).
# Comprueba que cada botón de mapa lleva a su mapa y queda marcado, que los grupos tienen título,
# que los juegos están en su grupo y que ningún archivo (datos, librerías, fuentes, iconos) da 404.
# Con el servidor local de pruebas: python3 pruebas/selector.py
import asyncio
import sys
from playwright.async_api import async_playwright

GRUPOS = {"España": ["es", "ca", "fi"], "El mundo": ["eu", "am", "as", "af", "oc", "mu", "mo"]}
JUEGOS = {"Aprender": [None, "explore", None, None], "Practicar": ["find", "name", "write", "cap", "gent", "flag", "shape"], "Retos": ["time", "duel"]}


async def main():
    errores = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width, height in [(1280, 800), (390, 844)]:
            ctx = await browser.new_context(viewport={"width": width, "height": height})
            page = await ctx.new_page()
            fallos = []
            page.on("response", lambda r: fallos.append(r.url) if r.status >= 400 else None)
            await page.goto("http://localhost:8765/?mapa=provincias")
            await page.wait_for_function("typeof S !== 'undefined'")
            for k in [k for g in GRUPOS.values() for k in g]:
                await page.evaluate(f"document.querySelector('.mapseg button[data-mapa=\"{k}\"]').click()")
                await page.wait_for_function(f"typeof MAPA !== 'undefined' && MAPA === '{k}' && typeof S !== 'undefined'")
                r = await page.evaluate("""() => {
                  const out = { grupos: {}, juegos: {}, marcados: [] };
                  document.querySelectorAll('.mapseg').forEach(g => {
                    const t = document.getElementById(g.getAttribute('aria-labelledby'));
                    out.grupos[t ? t.textContent : '?'] = [...g.querySelectorAll('button[data-mapa]')].map(b => b.dataset.mapa);
                  });
                  out.marcados = [...document.querySelectorAll('.mapseg button[aria-pressed="true"]')].map(b => b.dataset.mapa);
                  document.querySelectorAll('.modes').forEach(g => {
                    const t = document.getElementById(g.getAttribute('aria-labelledby'));
                    out.juegos[t ? t.textContent : '?'] = [...g.querySelectorAll('button')].map(b => b.dataset.mode || null);
                  });
                  out.tit = [...document.querySelectorAll('.mapgrp, .grupojuegos')].filter(e => e.offsetParent !== null).length;
                  return out;
                }""")
                if r["grupos"] != GRUPOS: errores.append(f"[{width}] {k}: grupos de mapas {r['grupos']}")
                if r["marcados"] != [k]: errores.append(f"[{width}] {k}: marcado {r['marcados']}")
                if r["juegos"] != JUEGOS: errores.append(f"[{width}] {k}: grupos de juegos {r['juegos']}")
                print(f"[{width}] {k}: marcado {r['marcados']} · títulos visibles {r['tit']}")
            # la portada y Ajustes cargan iconos y fuentes de sus carpetas
            await page.evaluate("document.querySelector('#verLine').click()")
            await page.wait_for_timeout(600)
            fallos = [u for u in fallos if "?v=" not in u]
            if fallos: errores.append(f"[{width}] archivos que no se encuentran: {fallos}")
            await ctx.close()
        await browser.close()
    for e in errores: print("ERROR", e)
    print("TOTAL ERRORES:", len(errores))
    sys.exit(1 if errores else 0)


asyncio.run(main())
