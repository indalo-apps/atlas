// Ficha del mapa «Mundo · Océanos y mares (7.0)»: lo propio de este mapa (sus datos, en datos/mundo.js).
FICHAS.mu = () => ({ fisico: true, mundo: true, capa: { geo: MU_GEO, ancla: MU_ANCLA, pista: MU_PISTA, debajo: true }, topo: MU_TOPO, P: MU_P, cap: {}, pal: PAL_MAR,
    cont: "Mundo", toda: "Todo el mundo", paises: [], dots: MU_GEO.features.filter(f => f.geometry.type === "Point").map(f => f.id), noShape: [], kp: "atlas:mu:",
    archivo: "atlas-oceanos-y-mares.png",
    brand: 'Atlas · Océanos y mares<small><span class="num">' + Object.keys(MU_P).length + '</span> océanos, mares, golfos, estrechos y canales</small>' });
