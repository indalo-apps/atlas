# Comprueba que selección, descripción y acción del botón principal coinciden.
# Con el servidor local de pruebas: python3 pruebas/inicio.py
import asyncio
import sys
from playwright.async_api import async_playwright

MAPAS = ["provincias", "comunidades", "fisico", "mundo", "montes", "europa", "america", "asia", "africa", "oceania"]


async def main():
    errores = []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for width, height in [(1280, 800), (390, 844)]:
            page = await browser.new_page(viewport={"width": width, "height": height})
            for mapa in MAPAS:
                await page.goto(f"http://localhost:8765/?mapa={mapa}")
                await page.wait_for_function("typeof S !== 'undefined' && !!document.querySelector('#startTxt').textContent")
                result = await page.evaluate("""() => {
                  const errores = [];
                  const modos = [...document.querySelectorAll('.modes button[data-mode]')].filter(b => !b.hidden);
                  for (const b of modos) {
                    b.click();
                    const modo = b.dataset.mode, texto = $('#startTxt').textContent;
                    if (S.mode !== modo || b.getAttribute('aria-pressed') !== 'true' || !texto.startsWith(nombreJuego(modo) + ' · '))
                      errores.push(modo + ': selección y texto no coinciden: ' + texto);
                    if (modo === 'explore' && !texto.includes('Sin preguntas')) errores.push('Explorar muestra preguntas');
                    if (modo === 'time' && !texto.includes('60 segundos')) errores.push('Contrarreloj sin duración');
                    if (modo === 'duel' && !texto.includes('cada uno')) errores.push('Duelo sin rondas');
                    $('#startBtn').click();
                    if (S.mode !== modo) errores.push(modo + ': el botón abrió ' + S.mode);
                  }
                  return errores;
                }""")
                errores.extend(f"{width}/{mapa}: {e}" for e in result)
            # La recarga al cambiar de mapa debe conservar Duelo, sin reutilizar Contrarreloj.
            await page.goto("http://localhost:8765/?mapa=europa")
            await page.wait_for_function("typeof S !== 'undefined' && !!document.querySelector('#startTxt').textContent")
            await page.evaluate("""() => { $('#m-time').click(); $('#m-duel').click(); }""")
            await page.goto("http://localhost:8765/?mapa=america")
            await page.wait_for_function("typeof S !== 'undefined' && !!document.querySelector('#startTxt').textContent")
            state = await page.evaluate("""() => [S.mode, $('#m-duel').getAttribute('aria-pressed'), $('#startTxt').textContent]""")
            if state[0] != "duel" or state[1] != "true" or not state[2].startswith("Duelo · "):
                errores.append(f"{width}/cambio de mapa: {state}")
            await page.close()
        await browser.close()
    for error in errores:
        print("✗", error)
    print("TOTAL ERRORES:", len(errores))
    return len(errores)


sys.exit(1 if asyncio.run(main()) else 0)
