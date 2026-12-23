// Ficha del mapa «Mundo · Ríos y montañas (8.0)»: lo propio de este mapa (sus datos, en datos/montes.js).
FICHAS.mo = () => ({ fisico: true, mundo: true, relieve: true, capa: { geo: MO_GEO, ancla: MO_ANCLA, pista: MO_PISTA }, topo: MO_TOPO, P: MO_P, cap: {}, pal: PAL_MON,
    cont: "Mundo", toda: "Todo el mundo", paises: [], dots: MO_GEO.features.filter(f => f.geometry.type === "Point").map(f => f.id), noShape: [], kp: "atlas:mo:",
    archivo: "atlas-rios-y-montanas.png",
    brand: 'Atlas · Ríos y montañas<small><span class="num">' + Object.keys(MO_P).length + '</span> ríos, cordilleras, picos y desiertos del mundo</small>' });
