// Ficha del mapa «Ríos y relieve de España (6.0)»: lo propio de este mapa (sus datos, en datos/espana.js y datos/fisico.js).
FICHAS.fi = () => ({ espana: true, fisico: true, capa: { geo: FI_GEO, ancla: FI_ANCLA, pista: FI_PISTA }, topo: TOPO_ES, P: FI_P, cap: {}, vecinos: VECINOS_ES, pal: PAL_FIS, cont: "España", toda: "Todo el mapa",
    dots: FI_GEO.features.filter(f => f.geometry.type === "Point").map(f => f.id), noShape: [], kp: "atlas:fi:", archivo: "atlas-rios-y-relieve.png",
    can: ["i-tenerife", "i-grancanaria", "i-lanzarote", "i-fuerteventura", "i-palma", "i-gomera", "i-hierro", "p-teide", "p-roque"],
    brand: 'Atlas · Ríos y relieve<small><span class="num">' + Object.keys(FI_P).length + '</span> ríos, montañas, picos, costas e islas</small>' });
