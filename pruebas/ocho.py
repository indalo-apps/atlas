# 8.0 · Lo que falló en la auditoría de la 7.4 y las funciones nuevas. Con el servidor local: python3 pruebas/ocho.py → «TOTAL ERRORES: 0»
import asyncio, json, sys
from playwright.async_api import async_playwright
U = "http://localhost:8765/"
fallos = []
def ok(nombre, bien, dato=""):
    print(("✓ " if bien else "✗ ") + nombre + ("" if bien else f" → {dato}"))
    if not bien: fallos.append(nombre)
FL = "const fl=()=>pending.splice(0).forEach(clearTimeout);"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def nueva(mapa="provincias", ls=None, w=390, h=844, movil=True, **k):
            c = await b.new_context(viewport={"width": w, "height": h}, has_touch=movil, is_mobile=movil, accept_downloads=True, **k)
            ini = {"atlas-version": '"99"', "atlas:mode": '"find"', "atlas:avisoZoom": "true", "atlas:avisoMundo": "true"}; ini["atlas-version"] = "99"; ini.update(ls or {})
            await c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;" + "".join(f"localStorage.setItem({json.dumps(a)},{json.dumps(v)});" for a, v in ini.items()) + "}")
            pg = await c.new_page(); pg.errores = []
            pg.on("pageerror", lambda e: (pg.errores.append(str(e)), fallos.append("error de la página: " + str(e)), print("✗", e)))
            await pg.goto(U + "?mapa=" + mapa); await pg.wait_for_timeout(1300); return c, pg
        # 1 · la explicación se ve en el móvil y la tableta, sin salirse, y no mueve el mapa
        for w, h in [(390, 844), (390, 664), (820, 1180), (844, 390)]:
            c, pg = await nueva("fisico", w=w, h=h); await pg.evaluate("()=>elegirModo('find')"); await pg.wait_for_timeout(900)
            r = await pg.evaluate("async()=>{const a=$('#stage').offsetHeight;$('#howto').hidden=true;await new Promise(r=>setTimeout(r,400));const a1=$('#stage').offsetHeight;answer(S.cur);await new Promise(r=>setTimeout(r,300));const f=$('#feedback').getBoundingClientRect(),s=$('#stage').getBoundingClientRect();return {alto:f.height,dentro:f.left>=s.left&&f.right<=s.right+1&&f.top>=s.top&&f.bottom<=s.bottom+1,t:$('#feedback').textContent,cap:P[S.cur][2],igual:Math.abs($('#stage').offsetHeight-a1)<2,b:$('#skip2').textContent}}")
            ok(f"1 explicación a la vista {w}×{h}", r["alto"] > 10 and r["dentro"] and r["cap"] in r["t"] and r["igual"] and r["b"] == "Siguiente", r); await c.close()
        c, pg = await nueva()
        # 2 y 3
        r = await pg.evaluate("()=>{" + FL + "store.set('atlas:largo',0);S.mode='find';newGame();fl();let g=0;while($('#endcard').hidden&&g++<300){const c=S.cur;S.requeued[c]?answer(c):reveal();fl();next();fl()}return [S.score,document.querySelectorAll('.prov.r-bad').length>=50,document.querySelectorAll('.prov.r-meh').length]}")
        ok("2 pedir la respuesta no puntúa como saberla", r[0] == 104, r); ok("3 lo que se pidió ver queda «Para repasar»", r[1] and r[2] == 0, r); await c.close()
        # 4
        c, pg = await nueva("europa", {"atlas:eu:sinPeq": "true", "atlas:eu:repaso": '{"find":{"MT":{"b":0,"due":1}}}'})
        r = await pg.evaluate("()=>{$('#m-due').click();onMapClick('MT');return [S.hits, S.cur]}"); ok("4 el repaso deja tocar un país quitado", r == [1, "MT"], r); await c.close()
        # 5, 6 y 27
        c, pg = await nueva(ls={"atlas:region": '"Andalucía"', "atlas:practica": '"find"', "atlas:repaso": '{"cap":{"01":{"b":0,"due":1},"33":{"b":0,"due":1}},"name":{"04":{"b":0,"due":1}},"flagca":{"02":{"b":0,"due":1}}}'})
        r = await pg.evaluate("()=>{" + FL + "const o=[$('#m-due').hidden,$('#dueTxt').textContent];$('#m-due').click();fl();const m=[];while($('#endcard').hidden&&m.length<9){m.push(modoK());answer(S.cur);fl();next();fl()}return {o,m:m.sort(),n:S.hits,z:S.region,mem:store.get('atlas:repaso')}}")
        ok("5 el repaso junta todos los juegos", not r["o"][0] and "4 pendientes de 3 juegos" == r["o"][1] and r["m"] == ["cap", "cap", "flagca", "name"], r)
        ok("5 cada acierto sube de caja en su juego", all(x["b"] == 1 for j in r["mem"].values() for x in j.values()), r["mem"]); ok("6 al acabar se vuelve a la zona", r["z"] == "Andalucía", r["z"]); await c.close()
        # 7
        for modo in ["find", "name", "duel"]:
            c, pg = await nueva(); await pg.evaluate("(m)=>{" + FL + "store.set('atlas:largo',20);elegirModo(m);cerrarOpciones();closeSheet();for(let i=0;i<5;i++){m==='duel'?answerDuel(S.cur):answer(S.cur);fl();next();fl()}}", modo)
            a = await pg.evaluate("()=>[S.cur,S.score,S.n0,S.hits,S.pts,S.qn,S.queue.length]"); await pg.reload(); await pg.wait_for_timeout(1300)
            d = await pg.evaluate("()=>[S.cur,S.score,S.n0,S.hits,S.pts,S.qn,S.queue.length]"); v = await pg.evaluate("()=>!$('#resumeCard').hidden")
            ok(f"7 la partida sigue al volver a abrir ({modo})", a == d and v, [a, d, v])
            await pg.evaluate("()=>elegirModo('explore')"); await pg.evaluate("()=>{openSheet();seguirPartida()}"); e = await pg.evaluate("()=>[S.cur,S.score,S.n0,S.hits,S.pts,S.qn,S.queue.length]")
            ok(f"7 y tras explorar ({modo})", a == e, [a, e]); await c.close()
        # 8 · sin conexión: banderas de un mapa no abierto
        c, pg = await nueva(); await pg.wait_for_timeout(9000)
        n = await pg.evaluate("async()=>(await (await caches.open('atlas-banderas-1')).keys()).length"); await c.set_offline(True)
        await pg.goto(U + "?mapa=europa"); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("async()=>{S.mode='flag';newGame();await new Promise(r=>setTimeout(r,900));return $('#flagImg').naturalWidth}"); ok("8 banderas sin conexión", n > 200 and r > 0, [n, r])
        await c.close()
        c, pg = await nueva("europa", service_workers="block"); await c.route("**/banderas/*.*", lambda r: r.abort()); await pg.evaluate("()=>{S.mode='flag';store.set('atlas:largo',0);newGame()}"); await pg.wait_for_timeout(4500)
        ok("8 si faltan, no se pregunta a ciegas", await pg.evaluate("()=>S.mode") == "find", await pg.evaluate("()=>[S.mode,S.sinImg]")); await c.close()
        # 9 · Caribe: tocar un punto apiñado acerca; el segundo toque acierta
        c, pg = await nueva("america"); await pg.evaluate("()=>{store.set('atlas:largo',0);elegirModo('find')}"); await pg.wait_for_timeout(900); malas = []
        for i in ["KN", "VC", "LC", "AG", "BB", "GD", "DM", "TT"]:
            await pg.evaluate("i=>{pending.splice(0).forEach(clearTimeout);zoomReset();S.queue=[i,'AR','CL'];next()}", i); await pg.wait_for_timeout(600)
            for _ in range(3):
                x, y = await pg.evaluate("i=>{const r=dotById[i].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", i); await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(600)
                if await pg.evaluate("()=>S.locked"): break
            if not await pg.evaluate("i=>S.locked&&S.tries===0&&S.cur===i", i): malas.append(i)
        ok("9 las islas del Caribe se aciertan con el dedo", not malas, malas); await c.close()
        # 10
        c = await b.new_context(); await c.add_init_script("localStorage.setItem('zapatos:x','1')"); pg = await c.new_page(); await pg.goto(U); await pg.wait_for_timeout(1800)
        ok("10 sin novedades a quien entra por primera vez", not await pg.evaluate("()=>!!document.getElementById('ik-sheet')")); await c.close()
        # 11 y 13
        c, pg = await nueva("europa")
        r = await pg.evaluate("()=>{const k=[];for(const l of [10,20,0])for(const s of [true,false]){store.set('atlas:largo',l);store.set(KP+'sinPeq',s);S.mode='find';newGame();k.push([S.clave,S.n0])}return k}")
        ok("11 récord aparte sin países pequeños y por número de preguntas", len({x[0] for x in r}) == 6 and [x[1] for x in r] == [10, 10, 20, 20, 38, 45], r); await c.close()
        # 12
        c, pg = await nueva(); y = await pg.evaluate("()=>[$('#practicarTit').getBoundingClientRect().top,$('#setcard').scrollHeight]"); ok("12 los juegos asoman en la primera pantalla", y[0] < 700 and y[1] < 1400, y)
        # 14
        await pg.click("#m-cap"); await pg.wait_for_timeout(500)
        ok("14 Capitales enseña sus opciones antes de empezar", await pg.evaluate("()=>!$('#optSheet').hidden&&$('#capOnlyRow').offsetHeight>0")); await pg.click("#optGo"); await pg.wait_for_timeout(500)
        ok("14 y empieza", await pg.evaluate("()=>S.mode==='cap'&&!document.body.classList.contains('sheet-open')"))
        # 15
        await pg.evaluate("()=>{elegirModo('find');reveal()}"); a = await pg.evaluate("()=>S.cur"); await pg.wait_for_timeout(5000); ok("15 tras un fallo espera a «Siguiente»", await pg.evaluate("()=>S.cur") == a and await pg.evaluate("()=>S.esperando>0"))
        await pg.click("#skip2"); ok("15 «Siguiente» pasa", await pg.evaluate("()=>S.cur") != a); await c.close()
        # 16
        for m in ["provincias", "comunidades", "america", "oceania", "fisico", "montes"]:
            c, pg = await nueva(m); await pg.evaluate("()=>elegirModo('explore')"); await pg.wait_for_timeout(900)
            r = await pg.evaluate("async()=>{const h=$('#stage').offsetHeight;let mal=[];for(const id of ALL){showInfo(id);if(Math.abs($('#stage').offsetHeight-h)>1)mal.push(P[id][0])}return mal}"); ok(f"16 en Explorar el mapa no salta ({m})", not r, r); await c.close()
        # 17
        for h in (664, 844):
            c, pg = await nueva(h=h); await pg.evaluate("()=>{" + FL + "store.set('atlas:largo',0);S.mode='find';newGame();closeSheet();for(let g=0;$('#endcard').hidden&&g<200;g++){const c=S.cur;g%3?answer(c):reveal();fl();next();fl()}}"); await pg.wait_for_timeout(1300)
            r = await pg.evaluate("()=>['#e-review','#e-again','#e-share','#e-map'].map(s=>Math.round($(s).getBoundingClientRect().bottom))"); ok(f"17 botones del final a la vista ({h})", max(r) <= h, r); await c.close()
        # 19 y 20
        for w, mov, t in [(390, True, 17), (390, True, 23), (390, True, 32), (1280, False, 16)]:
            c, pg = await nueva(w=w, h=844, movil=mov); await pg.add_style_tag(content="html{font-size:%dpx!important}" % t); await pg.wait_for_timeout(300)
            r = await pg.evaluate("()=>{const m=[];document.querySelectorAll('.mapseg button,.largo button,#setcard .modes button').forEach(b=>{if(b.offsetParent&&b.scrollWidth>b.clientWidth+1)m.push(b.textContent)});const q=[...document.querySelectorAll('.mapseg button')].map(b=>b.getBoundingClientRect());for(let i=1;i<q.length;i++)if(q[i].top<q[i-1].bottom-2&&q[i].left<q[i-1].right-1&&q[i].top>q[i-1].top-2)m.push('pisado '+i);if($('#setcard').scrollWidth>$('#setcard').clientWidth+1)m.push('portada ancha');return m}"); ok(f"19 letra de {t} px a {w}", not r, r); await c.close()
        # 21 y 22
        c, pg = await nueva("montes"); await pg.evaluate("()=>elegirModo('find')"); await pg.wait_for_timeout(900); ok("22 el mundo se abre ampliado en vertical", await pg.evaluate("()=>curK") > 1.5); await c.close()
        c, pg = await nueva("europa"); r = await pg.evaluate("()=>{closeSheet();return [...document.querySelectorAll('.pais')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>parseFloat(e.style.fontSize)*svg.node().getScreenCTM().a)}"); ok("21 rótulos de 9 px o más", r and min(r) >= 9, r); await c.close()
        # 26
        c, pg = await nueva(); r = await pg.evaluate("()=>{" + FL + "store.set('atlas:largo',10);S.mode='find';newGame();fl();const v=[];for(let i=0;i<3;i++){v.push(S.cur);answer(S.cur);fl();next();fl()}const m=S.cur;reveal();verProgreso('find');return {c:[...document.querySelectorAll('.pg-cifras b')].map(b=>+b.textContent),ok:document.querySelectorAll('#pgMapa .r-ok').length,mal:document.querySelectorAll('#pgMapa .r-bad').length}}")
        ok("26 Mi progreso cuenta y pinta", r["c"] == [3, 1, 48] and r["ok"] >= 3 and r["mal"] >= 1, r)
        await pg.click("#pgIr"); await pg.wait_for_timeout(300); await pg.evaluate("()=>{const b=document.getElementById('cpOtra');if(b)b.click()}"); await pg.wait_for_timeout(300)
        ok("26 practicar lo que falta", await pg.evaluate("()=>S.n0===10&&S.review&&S.mode==='find'")); await c.close()
        # 28
        c, pg = await nueva("montes")
        r = await pg.evaluate("()=>[corrige('andes','s-andes'),corrige('cordillera de los andes','s-andes'),corrige('himalya','s-himalaya'),corrige('ural','s-urales'),corrige('rio azul','r-yangtse'),corrige('nilo','r-congo'),corrige('  ','r-congo'),corrige('patata','r-congo')]")
        ok("28 corrige con criterio", [bool(x.get("bien")) for x in r] == [True, True, True, False, True, False, False, False] and r[5]["otro"] == "r-nilo" and r[3]["otro"] == "r-ural", r); await c.close()
        c, pg = await nueva("africa"); r = await pg.evaluate("()=>[corrige('nigeria','NE'),corrige('niger','NE'),corrige('Congo','CD'),corrige('rd del congo','CD'),corrige('guinea','GQ'),corrige('burkina fasso','BF'),corrige('mali','ML')]")
        ok("28 no confunde países parecidos", [bool(x.get("bien")) for x in r] == [False, True, False, True, False, True, True], r)
        await pg.click("#m-write"); await pg.wait_for_timeout(700); n = await pg.evaluate("()=>name(S.cur)"); await pg.fill("#escribeIn", n.lower()); await pg.click("#escribeOk"); ok("28 se juega escribiendo", await pg.evaluate("()=>S.hits") == 1, n); await c.close()
        malas = {}
        for m in ["provincias", "comunidades", "fisico", "mundo", "montes", "europa", "america", "asia", "africa", "oceania"]:
            c, pg = await nueva(m); r = await pg.evaluate("()=>ALL.filter(id=>!nombresDe(id).every(n=>corrige(n,id).bien)).map(id=>P[id][0]+' / '+P[id][1])"); await c.close()
            if r: malas[m] = r
        ok("28 todo nombre correcto se da por bueno", not malas, malas)
        # 29
        c, pg = await nueva(); r = await pg.evaluate("()=>{" + FL + "store.set(EXAMEN_KEY,{region:'all',juegos:['find','cap'],fecha:diaDe(Date.now()+11*DIA)});renderExamen();const t=$('#examTxt').textContent,q=quedanHoy(store.get(EXAMEN_KEY)).length;q&&($('#m-exam').click(),$('#exIr').click());fl();const n=S.n0;answer(S.cur);fl();next();return {t,q,n,d:quedanHoy(store.get(EXAMEN_KEY)).length,m:$('#tbMode').textContent}}")
        ok("29 el examen reparte y descuenta", r["q"] == 6 and r["n"] == 6 and r["d"] == 5 and r["m"] == "Examen" and "11 días" in r["t"], r); await c.close()
        # 30
        c, pg = await nueva("europa"); await pg.evaluate("()=>elegirModo('explore')"); await pg.fill("#buscaIn", "burkina"); await pg.wait_for_timeout(700); await pg.click("#buscaRes button"); await pg.wait_for_timeout(2500)
        ok("30 el buscador lleva a otro mapa", await pg.evaluate("()=>MAPA+$('#i-name').textContent") == "afBurkina Faso", await pg.evaluate("()=>MAPA+$('#i-name').textContent")); await c.close()
        # 31
        c, pg = await nueva(ls={"atlas:visto": '{"find":{"04":1}}', "atlas:find:all": '{"score":500,"ms":9}'}); await pg.evaluate("()=>$('#verLine').click()")
        await pg.evaluate("()=>{const f=new File([JSON.stringify({app:'atlas',datos:{'atlas:visto':'{\"find\":{\"01\":1}}','atlas:find:all':'{\"score\":300,\"ms\":1}','zapatos:x':'9','atlas:eu:visto':'{\"cap\":{\"FR\":1}}'}})],'c.json');const d=new DataTransfer();d.items.add(f);$('#ajFichero').files=d.files;$('#ajFichero').dispatchEvent(new Event('change'))}"); await pg.wait_for_timeout(700)
        r = await pg.evaluate("()=>[store.get('atlas:visto'),store.get('atlas:find:all').score,localStorage.getItem('zapatos:x'),store.get('atlas:eu:visto')]"); ok("31 la copia se suma y no pisa", r == [{"find": {"04": 1, "01": 1}}, 500, None, {"cap": {"FR": 1}}], r); await c.close()
        await b.close()
    print("TOTAL ERRORES:", len(fallos)); return len(fallos)
sys.exit(1 if asyncio.run(main()) else 0)
