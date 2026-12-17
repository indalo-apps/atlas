// Genera mundo.js: el mapa «Océanos y mares» del mundo (7.0).
// Uso: node herramientas/mundo.js <carpeta con ne_50m_geography_marine_polys.geojson>
//   (necesita npm: world-atlas topojson-client d3-geo; el GeoJSON es de
//    https://github.com/nvkelso/natural-earth-vector/tree/master/geojson)
// · Océanos, mares, golfos y bahías: Natural Earth 1:50m (dominio público). Los mares que no se preguntan se juntan con
//   el océano o el mar del que forman parte (por ejemplo, el mar Jónico con el Mediterráneo), para que no queden huecos.
// · Estrechos y canales: un punto con sus coordenadas.
// · Países de fondo: Natural Earth 1:110m, vía world-atlas.
const fs = require("fs"), path = require("path"), d3 = require("d3-geo");
const NE = process.argv[2] || "../ne";
const MAR = JSON.parse(fs.readFileSync(path.join(NE, "ne_50m_geography_marine_polys.geojson"), "utf8")).features;
const r2 = x => Math.round(x * 100) / 100;

// nombre en Natural Earth → id de la app (lo que no está aquí no se dibuja: ríos y arrecifes)
const DE_NE = {
  "North Pacific Ocean": "o-pacifico", "South Pacific Ocean": "o-pacifico", "Bismarck Sea": "o-pacifico", "Solomon Sea": "o-pacifico",
  "Bay of Plenty": "o-pacifico", "Celebes Sea": "o-pacifico", "Sulu Sea": "o-pacifico", "Banda Sea": "o-pacifico", "Molucca Sea": "o-pacifico",
  "Ceram Sea": "o-pacifico", "Luzon Strait": "o-pacifico", "Makassar Strait": "o-pacifico", "Golfo de Panamá": "o-pacifico", "Java Sea": "o-pacifico",
  "Arafura Sea": "o-pacifico", "Gulf of Carpentaria": "o-pacifico",
  "North Atlantic Ocean": "o-atlantico", "South Atlantic Ocean": "o-atlantico", "Bristol Channel": "o-atlantico", "Inner Seas": "o-atlantico",
  "English Channel": "o-atlantico", "Gulf of Maine": "o-atlantico", "Bay of Fundy": "o-atlantico", "Chesapeake Bay": "o-atlantico",
  "Gulf of Saint Lawrence": "o-atlantico", "Golfo San Jorge": "o-atlantico", "Río de la Plata": "o-atlantico", "Straits of Florida": "o-atlantico",
  "Strait of Gibraltar": "o-atlantico", "Irish Sea": "o-atlantico",
  "INDIAN OCEAN": "o-indico", "Great Australian Bight": "o-indico", "Timor Sea": "o-indico", "Strait of Malacca": "o-indico",
  "Arctic Ocean": "o-artico", "The North Western Passages": "o-artico", "Amundsen Gulf": "o-artico", "Viscount Melville Sound": "o-artico",
  "SOUTHERN OCEAN": "o-antartico", "Bellingshausen Sea": "o-antartico", "Amundsen Sea": "o-antartico", "Scotia Sea": "o-antartico", "Drake Passage": "o-antartico",
  "Caribbean Sea": "m-caribe", "Gulf of Honduras": "m-caribe", "Gulf of Mexico": "m-mexico", "Bahía de Campeche": "m-mexico",
  "North Sea": "m-norte", "Baltic Sea": "m-baltico", "Gulf of Bothnia": "m-baltico", "Gulf of Finland": "m-baltico", "Norwegian Sea": "m-noruega",
  "Labrador Sea": "m-labrador", "Davis Strait": "m-labrador", "Hudson Bay": "m-hudson", "Hudson Strait": "m-hudson", "James Bay": "m-hudson", "Ungava Bay": "m-hudson",
  "Baffin Bay": "m-baffin", "Melville Bay": "m-baffin", "Gulf of Guinea": "m-guinea", "Bay of Biscay": "m-vizcaya", "Sargasso Sea": "m-sargazos",
  "Mediterranean Sea": "m-mediterraneo", "Ionian Sea": "m-mediterraneo", "Balearic Sea": "m-mediterraneo", "Golfe du Lion": "m-mediterraneo",
  "Tyrrhenian Sea": "m-tirreno", "Adriatic Sea": "m-adriatico", "Aegean Sea": "m-egeo", "Black Sea": "m-negro", "Caspian Sea": "m-caspio",
  "Arabian Sea": "m-arabigo", "Laccadive Sea": "m-arabigo", "Gulf of Mannar": "m-arabigo", "Gulf of Kutch": "m-arabigo", "Gulf of Oman": "m-arabigo",
  "Bay of Bengal": "m-bengala", "Red Sea": "m-rojo", "Persian Gulf": "m-persico", "Mozambique Channel": "m-mozambique", "Gulf of Aden": "m-aden", "Andaman Sea": "m-andaman",
  "South China Sea": "m-chinamer", "Gulf of Tonkin": "m-chinamer", "Strait of Singapore": "m-chinamer", "Taiwan Strait": "m-chinamer",
  "East China Sea": "m-chinaor", "Korea Strait": "m-japon", "Yellow Sea": "m-amarillo", "Bo Hai": "m-amarillo", "Sea of Japan": "m-japon", "Inner Sea": "m-japon",
  "Sea of Okhotsk": "m-ojotsk", "Shelikhova Gulf": "m-ojotsk", "Bering Sea": "m-bering", "Bristol Bay": "m-bering",
  "Gulf of Alaska": "m-alaska", "Cook Inlet": "m-alaska", "Philippine Sea": "m-filipinas", "Coral Sea": "m-coral", "Great Barrier Reef": "m-coral",
  "Tasman Sea": "m-tasmania", "Golfo de California": "m-california", "Gulf of Thailand": "m-tailandia",
  "Barents Sea": "m-barents", "White Sea": "m-barents", "Kara Sea": "m-kara", "Laptev Sea": "m-laptev", "Beaufort Sea": "m-beaufort",
  "Chukchi Sea": "m-chukotka", "Greenland Sea": "m-groenlandia", "Weddell Sea": "m-weddell", "Ross Sea": "m-ross",
};
const PUNTOS = {
  "e-gibraltar": [-5.6, 35.95], "e-bosforo": [29.05, 41.12], "e-suez": [32.35, 30.4], "e-panama": [-79.7, 9.1], "e-babelmandeb": [43.4, 12.6],
  "e-ormuz": [56.4, 26.5], "e-malaca": [100.4, 3.3], "e-bering": [-168.9, 65.8], "e-magallanes": [-70.6, -53.4], "e-drake": [-64, -58.5], "e-mancha": [-1.2, 50.1],
};
// sitio para rotular y para el teclado, donde el centro calculado no cae en el agua o cae en el borde
const ANCLA = { "o-pacifico": [-145, 2], "o-atlantico": [-35, 12], "o-indico": [80, -22], "o-artico": [15, 82], "o-antartico": [60, -62],
  "m-sargazos": [-60, 28], "m-mediterraneo": [18, 34.5], "m-bering": [-178, 58], "m-chukotka": [-170, 70], "m-noruega": [2, 68], "m-groenlandia": [-5, 76] };

// id → [nombre, también, dato, zona, pista]
const Z = { oc: "Océanos", atl: "Mares del Atlántico", med: "Mediterráneo, Negro y Caspio", ind: "Mares del Índico", pac: "Mares del Pacífico", pol: "Mares del Ártico y del Antártico", est: "Estrechos y canales" };
const P = {
  "o-pacifico": ["Océano Pacífico", "", "El más grande y profundo de la Tierra, entre América, Asia y Oceanía", Z.oc, "está entre América y Asia"],
  "o-atlantico": ["Océano Atlántico", "", "El segundo más grande, entre América, Europa y África. Baña España", Z.oc, "está entre América y Europa"],
  "o-indico": ["Océano Índico", "", "Entre África, Asia y Australia", Z.oc, "está al sur de la India"],
  "o-artico": ["Océano Glacial Ártico", "Ártico", "El más pequeño; alrededor del Polo Norte, helado gran parte del año", Z.oc, "rodea el Polo Norte"],
  "o-antartico": ["Océano Glacial Antártico", "Austral, Antártico", "Rodea la Antártida", Z.oc, "rodea la Antártida"],
  "m-caribe": ["Mar Caribe", "de las Antillas", "Océano Atlántico, entre las Antillas, Centroamérica y Sudamérica", Z.atl, "baña Cuba, Venezuela y Colombia"],
  "m-mexico": ["Golfo de México", "", "Océano Atlántico, entre México, Estados Unidos y Cuba", Z.atl, "baña Texas, Florida y México"],
  "m-norte": ["Mar del Norte", "", "Océano Atlántico, entre Gran Bretaña, Noruega, Dinamarca y los Países Bajos", Z.atl, "está al este de Gran Bretaña"],
  "m-baltico": ["Mar Báltico", "", "Océano Atlántico, casi cerrado, entre Suecia, Finlandia, los países bálticos, Polonia y Alemania", Z.atl, "baña Suecia y Finlandia"],
  "m-noruega": ["Mar de Noruega", "", "Atlántico Norte, frente a la costa de Noruega", Z.atl, "está frente a la costa de Noruega"],
  "m-labrador": ["Mar de Labrador", "", "Océano Atlántico, entre Canadá y Groenlandia", Z.atl, "está entre Canadá y el sur de Groenlandia"],
  "m-hudson": ["Bahía de Hudson", "", "Gran bahía en el norte de Canadá", Z.atl, "está dentro de Canadá"],
  "m-baffin": ["Bahía de Baffin", "", "Entre la isla de Baffin (Canadá) y Groenlandia", Z.atl, "está al oeste de Groenlandia"],
  "m-guinea": ["Golfo de Guinea", "", "Océano Atlántico, en la costa occidental de África; lo cruzan el ecuador y el meridiano de Greenwich", Z.atl, "baña Nigeria, Ghana y Guinea Ecuatorial"],
  "m-vizcaya": ["Golfo de Vizcaya", "", "Océano Atlántico, entre Francia y el norte de España; su parte española es el mar Cantábrico", Z.atl, "baña el norte de España y el oeste de Francia"],
  "m-sargazos": ["Mar de los Sargazos", "", "En medio del Atlántico Norte; es el único mar sin costas, rodeado de corrientes", Z.atl, "no tiene costas: está en medio del Atlántico Norte"],
  "m-mediterraneo": ["Mar Mediterráneo", "", "Entre Europa, África y Asia; se une al Atlántico por el estrecho de Gibraltar", Z.med, "baña España, Italia y Grecia"],
  "m-tirreno": ["Mar Tirreno", "", "Parte del Mediterráneo entre Italia, Córcega, Cerdeña y Sicilia", Z.med, "está al oeste de Italia"],
  "m-adriatico": ["Mar Adriático", "", "Parte del Mediterráneo entre Italia y los Balcanes", Z.med, "está al este de Italia"],
  "m-egeo": ["Mar Egeo", "", "Parte del Mediterráneo entre Grecia y Turquía, lleno de islas", Z.med, "está entre Grecia y Turquía"],
  "m-negro": ["Mar Negro", "", "Entre Europa y Asia; se une al Mediterráneo por el Bósforo y los Dardanelos", Z.med, "baña Turquía, Ucrania y Rumanía"],
  "m-caspio": ["Mar Caspio", "", "El mayor lago de la Tierra: no tiene salida al océano", Z.med, "está entre Europa y Asia, sin salida al mar"],
  "m-arabigo": ["Mar Arábigo", "de Omán", "Océano Índico, entre la península arábiga y la India", Z.ind, "está al oeste de la India"],
  "m-bengala": ["Golfo de Bengala", "Bahía de Bengala", "Océano Índico, entre la India, Bangladés y Birmania", Z.ind, "está al este de la India"],
  "m-rojo": ["Mar Rojo", "", "Océano Índico, entre África y la península arábiga; el canal de Suez lo une al Mediterráneo", Z.ind, "separa Egipto de Arabia Saudí"],
  "m-persico": ["Golfo Pérsico", "Arábigo", "Océano Índico, entre Irán y la península arábiga", Z.ind, "está entre Irán y Arabia Saudí"],
  "m-mozambique": ["Canal de Mozambique", "", "Océano Índico, entre Mozambique y Madagascar", Z.ind, "separa Madagascar de África"],
  "m-aden": ["Golfo de Adén", "", "Océano Índico, entre Yemen y Somalia", Z.ind, "está entre Yemen y Somalia"],
  "m-andaman": ["Mar de Andamán", "", "Océano Índico, al oeste de Birmania y Tailandia", Z.ind, "está al oeste de Tailandia"],
  "m-chinamer": ["Mar de la China Meridional", "", "Océano Pacífico, entre China, Vietnam, Filipinas y Borneo", Z.pac, "está al este de Vietnam"],
  "m-chinaor": ["Mar de la China Oriental", "", "Océano Pacífico, entre China, Taiwán y el sur de Japón", Z.pac, "está entre China y Japón, al norte de Taiwán"],
  "m-amarillo": ["Mar Amarillo", "", "Océano Pacífico, entre China y la península de Corea", Z.pac, "está entre China y Corea"],
  "m-japon": ["Mar del Japón", "", "Océano Pacífico, entre Japón, Corea y Rusia", Z.pac, "está al oeste de Japón"],
  "m-ojotsk": ["Mar de Ojotsk", "", "Océano Pacífico, en el extremo oriental de Rusia", Z.pac, "está al norte de Japón, junto a Rusia"],
  "m-bering": ["Mar de Bering", "", "Océano Pacífico, entre Rusia y Alaska", Z.pac, "está entre Rusia y Alaska, al sur del estrecho"],
  "m-alaska": ["Golfo de Alaska", "", "Océano Pacífico, al sur de Alaska", Z.pac, "está al sur de Alaska"],
  "m-filipinas": ["Mar de Filipinas", "", "Océano Pacífico, al este de Filipinas y Taiwán", Z.pac, "está al este de Filipinas"],
  "m-coral": ["Mar del Coral", "", "Océano Pacífico, al nordeste de Australia; en él está la Gran Barrera de Coral", Z.pac, "está al nordeste de Australia"],
  "m-tasmania": ["Mar de Tasmania", "", "Océano Pacífico, entre Australia y Nueva Zelanda", Z.pac, "está entre Australia y Nueva Zelanda"],
  "m-california": ["Golfo de California", "Mar de Cortés", "Océano Pacífico, entre la península de Baja California y México", Z.pac, "está en México"],
  "m-tailandia": ["Golfo de Tailandia", "", "Océano Pacífico (mar de la China Meridional), entre Tailandia, Camboya y Vietnam", Z.pac, "está al sur de Tailandia"],
  "m-barents": ["Mar de Barents", "", "Océano Ártico, al norte de Noruega y Rusia", Z.pol, "está al norte de Noruega"],
  "m-kara": ["Mar de Kara", "", "Océano Ártico, al norte de Siberia occidental", Z.pol, "está al norte de Rusia, al este del mar de Barents"],
  "m-laptev": ["Mar de Láptev", "", "Océano Ártico, al norte de Siberia", Z.pol, "está al norte de Siberia"],
  "m-beaufort": ["Mar de Beaufort", "", "Océano Ártico, al norte de Alaska y Canadá", Z.pol, "está al norte de Alaska y Canadá"],
  "m-chukotka": ["Mar de Chukotka", "de Chukchi", "Océano Ártico, entre Siberia y Alaska, al norte del estrecho de Bering", Z.pol, "está al norte del estrecho de Bering"],
  "m-groenlandia": ["Mar de Groenlandia", "", "Océano Ártico, entre Groenlandia y Svalbard", Z.pol, "está al este de Groenlandia"],
  "m-weddell": ["Mar de Weddell", "", "Océano Antártico, al sur del océano Atlántico", Z.pol, "está en la Antártida, al sur del Atlántico"],
  "m-ross": ["Mar de Ross", "", "Océano Antártico, al sur de Nueva Zelanda", Z.pol, "está en la Antártida, al sur de Nueva Zelanda"],
  "e-gibraltar": ["Estrecho de Gibraltar", "", "Une el Atlántico y el Mediterráneo; separa España de Marruecos", Z.est, "separa Europa de África"],
  "e-bosforo": ["Estrecho del Bósforo", "", "Une el mar Negro con el de Mármara; lo cruza Estambul", Z.est, "pasa por Estambul"],
  "e-suez": ["Canal de Suez", "", "Canal artificial (1869) que une el Mediterráneo y el mar Rojo, en Egipto", Z.est, "está en Egipto"],
  "e-panama": ["Canal de Panamá", "", "Canal artificial (1914) que une el Atlántico (Caribe) y el Pacífico", Z.est, "está en Centroamérica"],
  "e-babelmandeb": ["Estrecho de Bab el-Mandeb", "", "Une el mar Rojo y el golfo de Adén, entre Yemen y Yibuti", Z.est, "está a la salida sur del mar Rojo"],
  "e-ormuz": ["Estrecho de Ormuz", "", "Une el golfo Pérsico y el golfo de Omán; por él pasa mucho petróleo", Z.est, "está a la salida del golfo Pérsico"],
  "e-malaca": ["Estrecho de Malaca", "", "Une el océano Índico y el mar de la China Meridional, entre Malasia y Sumatra", Z.est, "está entre Malasia y Sumatra"],
  "e-bering": ["Estrecho de Bering", "", "Separa Asia (Rusia) de América (Alaska)", Z.est, "separa Asia de América"],
  "e-magallanes": ["Estrecho de Magallanes", "", "Une el Atlántico y el Pacífico en el sur de Chile; lo cruzó la expedición de Magallanes y Elcano (1520)", Z.est, "está en el extremo sur de América"],
  "e-drake": ["Paso de Drake", "Mar de Hoces", "Une el Atlántico y el Pacífico, entre el cabo de Hornos y la Antártida", Z.est, "está entre América y la Antártida"],
  "e-mancha": ["Canal de la Mancha", "", "Separa Francia de Gran Bretaña; lo cruza un túnel de tren", Z.est, "separa Francia de Gran Bretaña"],
};
for (const id of new Set(Object.values(DE_NE))) if (!P[id]) throw new Error("Sin datos: " + id);

// ---------- Mares: polígonos juntos por id, simplificados y con los anillos en el sentido que espera d3 ----------
function dp(pts, tol) {
  if (pts.length < 5) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((p, i) => keep[i]);
}
const partes = {};
for (const f of MAR) {
  const id = DE_NE[f.properties.name]; if (!id) continue;
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of polys) {
    // un anillo cerrado se simplifica en dos mitades (si no, empieza y acaba en el mismo punto y se queda en nada)
    const dpAnillo = r => { const m = r.length >> 1; return dp(r.slice(0, m + 1), 0.12).concat(dp(r.slice(m), 0.12).slice(1)); };
    let q = p.map(r => dpAnillo(r).map(c => [r2(c[0]), r2(c[1])])).filter(r => r.length >= 4);
    if (!q.length) continue;
    // d3 quiere el anillo exterior en el sentido de las agujas del reloj: si el área sale de más de media esfera, se invierte
    if (d3.geoArea({ type: "Polygon", coordinates: q }) > 2 * Math.PI) q = q.map(r => r.slice().reverse());
    (partes[id] = partes[id] || []).push(q);
  }
}
const feats = [], ancla = {};
const ORDEN = id => id[0] === "o" ? 0 : id[0] === "m" ? 1 : 2;
for (const id of Object.keys(P).sort((a, b) => ORDEN(a) - ORDEN(b))) {
  let g;
  if (PUNTOS[id]) g = { type: "Point", coordinates: PUNTOS[id] };
  else if (partes[id]) g = partes[id].length === 1 ? { type: "Polygon", coordinates: partes[id][0] } : { type: "MultiPolygon", coordinates: partes[id] };
  else throw new Error("Sin geometría: " + id);
  const t = id[0] === "o" ? "oceano" : id[0] === "m" ? "mares" : "estrecho";
  feats.push({ type: "Feature", id, properties: { t }, geometry: g });
  ancla[id] = ANCLA[id] || (g.type === "Point" ? g.coordinates : (() => { // centro de la parte más grande
    const ps = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    const big = ps.reduce((a, b) => d3.geoArea({ type: "Polygon", coordinates: b }) > d3.geoArea({ type: "Polygon", coordinates: a }) ? b : a);
    return d3.geoCentroid({ type: "Polygon", coordinates: big }).map(r2); })());
}
// ---------- Países de fondo ----------
const W = JSON.parse(JSON.stringify(require("world-atlas/countries-110m.json")));
W.objects = { provinces: W.objects.countries };
W.objects.provinces.geometries.forEach((g, i) => { g.id = "w" + (g.id || "x" + i); delete g.properties; }); // ids de fondo que no chocan con los del juego
const FP = {}, PISTA = {};
for (const [id, v] of Object.entries(P)) { FP[id] = v.slice(0, 4); PISTA[id] = v[4]; }
const out = "// © 2026 Adela Moreno Vega y Carlos Moreno Otto. Datos del mapa «Océanos y mares» del Atlas. Se carga solo con ese mapa.\n" +
  "// Océanos y mares: Natural Earth 1:50m (dominio público). Países de fondo: Natural Earth 1:110m vía world-atlas.\n" +
  "// Generado con herramientas/mundo.js: no se edita a mano.\n" +
  "const MU_TOPO = " + JSON.stringify(W) + ";\nconst MU_P = " + JSON.stringify(FP) + ";\nconst MU_PISTA = " + JSON.stringify(PISTA) + ";\nconst MU_ANCLA = " + JSON.stringify(ancla) + ";\n" +
  "const MU_GEO = " + JSON.stringify({ type: "FeatureCollection", features: feats }) + ";\n";
fs.writeFileSync("datos/mundo.js", out);
const cuenta = {}; Object.values(P).forEach(v => cuenta[v[3]] = (cuenta[v[3]] || 0) + 1);
console.log("mundo.js", out.length, "bytes ·", Object.keys(P).length, "lugares", cuenta);
const sinUsar = MAR.map(f => f.properties.name).filter(n => !DE_NE[n]); console.log("Sin dibujar:", sinUsar.join(", "));
