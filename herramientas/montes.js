// Genera datos/montes.js: el mapa «Ríos y montañas» del mundo (8.0).
// Uso: node herramientas/montes.js <carpeta con ne_50m_rivers_lake_centerlines.geojson, ne_10m_rivers_lake_centerlines.geojson y ne_10m_geography_regions_polys.geojson>
//   (necesita npm: world-atlas d3-geo; los GeoJSON son de https://github.com/nvkelso/natural-earth-vector/tree/master/geojson)
// · Ríos, desiertos y mesetas: Natural Earth (dominio público).
// · Cordilleras: línea aproximada propia, a escala de mapa escolar, comprobada contra los polígonos de Natural Earth.
// · Picos: un punto con sus coordenadas.
const fs = require("fs"), path = require("path"), d3 = require("d3-geo");
const NE = process.argv[2] || "../ne", lee = f => JSON.parse(fs.readFileSync(path.join(NE, f + ".geojson"), "utf8")).features;
const RIOS50 = lee("ne_50m_rivers_lake_centerlines"), RIOS10 = lee("ne_10m_rivers_lake_centerlines"), REG = lee("ne_10m_geography_regions_polys");
const prop = (f, k) => f.properties[k] ?? f.properties[k.toUpperCase()] ?? "";
const r2 = x => Math.round(x * 100) / 100;
const Z = { eu: "Ríos de Europa", as: "Ríos de Asia", af: "Ríos de África y Oceanía", am: "Ríos de América", co: "Cordilleras y mesetas", pi: "Picos", de: "Desiertos" };
// id → [nombre, también, dato, zona, pista, nombres en Natural Earth (o coordenadas)]
const L = {
  "r-volga": ["Volga", "", "El río más largo de Europa. Desemboca en el mar Caspio", Z.eu, "corre por Rusia hasta el mar Caspio", ["Volga"]],
  "r-danubio": ["Danubio", "", "Nace en la Selva Negra (Alemania) y desemboca en el mar Negro", Z.eu, "pasa por Viena, Budapest y Belgrado", ["Danube", "Donau"]],
  "r-rin": ["Rin", "", "Nace en los Alpes y desemboca en el mar del Norte", Z.eu, "pasa por Colonia y Róterdam", ["Rhein", "Rhine", "Rhin", "Waal", "Nederrijn", "Lek"]],
  "r-dnieper": ["Dniéper", "", "Atraviesa Bielorrusia y Ucrania y desemboca en el mar Negro", Z.eu, "pasa por Kiev", ["Dnepre", "Dnipro"]],
  "r-elba": ["Elba", "", "Nace en Chequia y desemboca en el mar del Norte", Z.eu, "pasa por Dresde y Hamburgo", ["Elbe"]],
  "r-sena": ["Sena", "", "Desemboca en el canal de la Mancha", Z.eu, "pasa por París", ["Seine"]],
  "r-ural": ["Ural", "", "Desemboca en el mar Caspio. Con los montes Urales, separa Europa de Asia", Z.eu, "corre al este del Volga", ["Ural"]],
  "r-yangtse": ["Yangtsé", "Río Azul, Chang Jiang", "El río más largo de Asia. Desemboca en Shanghái", Z.as, "cruza China por el centro", ["Yangtze", "Chang Jiang", "Jinsha", "Tongtian", "Tuotuo"]],
  "r-amarillo": ["Río Amarillo", "Huang He", "Debe su nombre al color de la tierra que arrastra", Z.as, "corre por el norte de China", ["Huang"]],
  "r-mekong": ["Mekong", "", "Nace en el Tíbet y desemboca en el sur de Vietnam", Z.as, "pasa por Laos, Camboya y Vietnam", ["Mekong", "Lancang", "Za"]],
  "r-ganges": ["Ganges", "", "Río sagrado del hinduismo. Desemboca en el golfo de Bengala", Z.as, "corre por el norte de la India", ["Ganges"]],
  "r-indo": ["Indo", "", "Nace en el Tíbet y desemboca en el mar Arábigo", Z.as, "cruza Pakistán", ["Indus", "Shiquan"]],
  "r-brahmaputra": ["Brahmaputra", "", "Rodea el Himalaya por el este y se une al Ganges", Z.as, "corre por el Tíbet y Bangladés", ["Brahmaputra", "Dihang", "Yarlung", "Maquan"]],
  "r-eufrates": ["Éufrates", "", "Con el Tigris forma Mesopotamia. Desemboca en el golfo Pérsico", Z.as, "pasa por Siria e Irak, al oeste del Tigris", ["Euphrates", "Al Furat", "Firat", "Shatt al Arab"]],
  "r-tigris": ["Tigris", "", "Con el Éufrates forma Mesopotamia", Z.as, "pasa por Bagdad", ["Tigris", "Dicle"]],
  "r-obi": ["Obi", "Ob", "Desemboca en el océano Ártico, al este de los Urales", Z.as, "es el más occidental de los grandes ríos de Siberia", ["Ob"]],
  "r-yenisei": ["Yeniséi", "", "Desemboca en el océano Ártico", Z.as, "corre por el centro de Siberia, entre el Obi y el Lena", ["Yenisey", "Verkhniy Yenisey"]],
  "r-lena": ["Lena", "", "Desemboca en el océano Ártico formando un gran delta", Z.as, "es el más oriental de los grandes ríos de Siberia", ["Lena"]],
  "r-amur": ["Amur", "", "Hace de frontera entre Rusia y China. Desemboca cerca de la isla de Sajalín", Z.as, "separa Rusia de China", ["Amur", "Heilong Jiang"]],
  "r-nilo": ["Nilo", "", "El río más largo de África. Desemboca en el Mediterráneo", Z.af, "pasa por Jartum y El Cairo", ["Nile", "El Bahr el Abyad", "Bahr el Jebel", "Albert Nile", "Victoria Nile", "Rosetta Branch", "Damietta Branch"]],
  "r-congo": ["Congo", "", "El más caudaloso de África. Cruza el ecuador dos veces", Z.af, "corre por el centro de África", ["Congo", "Lualaba"]],
  "r-niger": ["Níger", "", "Hace una gran curva y desemboca en el golfo de Guinea", Z.af, "pasa por Malí, Níger y Nigeria", ["Niger"]],
  "r-zambeze": ["Zambeze", "", "Forma las cataratas Victoria. Desemboca en el océano Índico", Z.af, "pasa entre Zambia y Zimbabue", ["Zambezi"]],
  "r-orange": ["Orange", "", "Nace en Lesoto y desemboca en el Atlántico", Z.af, "corre por Sudáfrica", ["Orange"]],
  "r-murray": ["Murray", "", "El río más largo de Australia", Z.af, "corre por el sudeste de Australia", ["Murray"]],
  "r-darling": ["Darling", "", "Afluente del Murray", Z.af, "corre por el este de Australia y acaba en el Murray", ["Darling", "Barwon"]],
  "r-amazonas": ["Amazonas", "", "El más caudaloso del mundo. Nace en los Andes y desemboca en el Atlántico", Z.am, "cruza la selva de Brasil", ["Amazonas", "Marañón"]],
  "r-misisipi": ["Misisipi", "Mississippi", "Desemboca en el golfo de México", Z.am, "pasa por San Luis y Nueva Orleans", ["Mississippi"]],
  "r-misuri": ["Misuri", "Missouri", "Afluente del Misisipi; nace en las Montañas Rocosas", Z.am, "baja de las Rocosas hasta el Misisipi", ["Missouri"]],
  "r-parana": ["Paraná", "", "Con el Uruguay forma el Río de la Plata", Z.am, "pasa por Brasil, Paraguay y Argentina", ["Paraná"]],
  "r-orinoco": ["Orinoco", "", "Desemboca en el Atlántico formando un gran delta", Z.am, "cruza Venezuela", ["Orinoco"]],
  "r-sanfrancisco": ["São Francisco", "San Francisco", "Corre entero por Brasil y desemboca en el Atlántico", Z.am, "está en el este de Brasil", ["São  Francisco", "São Francisco"]],
  "r-grande": ["Río Grande", "Río Bravo", "Hace de frontera entre Estados Unidos y México", Z.am, "separa Texas de México", ["Rio Grande"]],
  "r-colorado": ["Colorado", "", "Ha excavado el Gran Cañón. Desemboca en el golfo de California", Z.am, "pasa por el Gran Cañón, en Arizona", ["Colorado"]],
  "r-sanlorenzo": ["San Lorenzo", "", "Lleva al Atlántico el agua de los Grandes Lagos", Z.am, "pasa por Montreal y Quebec", [[-76.5, 44.2], [-75, 45], [-73.5, 45.6], [-71.2, 46.8], [-69.3, 48.2], [-66.5, 49.3]]] /* Natural Earth solo trae un tramo corto */,
  "r-mackenzie": ["Mackenzie", "", "El más largo de Canadá. Desemboca en el océano Ártico", Z.am, "corre por el noroeste de Canadá", ["Mackenzie"]],
  "r-yukon": ["Yukón", "", "Nace en Canadá y desemboca en el mar de Bering", Z.am, "cruza Alaska", ["Yukon"]],
  "s-rocosas": ["Montañas Rocosas", "", "Recorren el oeste de Canadá y Estados Unidos", Z.co, "están en el oeste de Norteamérica", [[-128, 58], [-122, 54], [-116, 50.5], [-113, 46.5], [-110, 43.5], [-106.5, 40], [-105.5, 36.5]], /ROCKY/],
  "s-apalaches": ["Montes Apalaches", "", "Montañas antiguas y redondeadas del este de Estados Unidos", Z.co, "están en el este de Norteamérica", [[-86, 34], [-82, 36.5], [-79.5, 39], [-76.5, 41], [-72.5, 44], [-69, 46]], /APPALACH|Adiron|Blue Ridge/],
  "s-sierramadre": ["Sierra Madre Occidental", "", "Recorre el oeste de México", Z.co, "está en México", [[-108.7, 30], [-106.7, 26.5], [-104.8, 23], [-103.8, 21.2]], /SIERRA MADRE OCC/],
  "s-andes": ["Cordillera de los Andes", "", "La cordillera más larga del mundo. Pico más alto: el Aconcagua", Z.co, "recorre toda América del Sur por el oeste", [[-72.5, 9], [-73.5, 6.5], [-76, 3], [-78.3, -1], [-78.5, -6], [-76, -11], [-71.5, -15], [-67.8, -19], [-67.5, -25], [-69.8, -32], [-71, -38], [-72.3, -45], [-73.2, -50]], /ANDES|CORD/],
  "s-pirineos": ["Pirineos", "", "Separan España de Francia. Pico más alto: el Aneto", Z.co, "separan España de Francia", [[-1.7, 43.1], [0.5, 42.7], [3, 42.4]], /PYREN/],
  "s-alpes": ["Alpes", "", "Los más altos de Europa occidental. Pico más alto: el Mont Blanc", Z.co, "están en Suiza, Austria e Italia", [[7, 44.2], [7, 45.9], [9.5, 46.5], [12.5, 47], [15.3, 47.4]], /^ALPS/],
  "s-carpatos": ["Montes Cárpatos", "", "Forman un gran arco en el este de Europa", Z.co, "pasan por Eslovaquia y Rumanía", [[18.5, 49.2], [20, 49.2], [23.5, 48.5], [25.5, 47], [26, 45.6], [23, 45.4]], /CARPATH|Transylv|Tatra/],
  "s-escandinavos": ["Alpes Escandinavos", "", "Recorren Noruega y Suecia", Z.co, "están entre Noruega y Suecia", [[7.5, 60.3], [9, 62], [13, 64.5], [16, 67], [19.5, 68.8]], /KJ/],
  "s-urales": ["Montes Urales", "", "Límite entre Europa y Asia", Z.co, "separan Europa de Asia, en Rusia", [[65, 67.5], [60, 65], [59, 61], [59, 57], [58, 53.5]], /^URAL/],
  "s-caucaso": ["Cáucaso", "", "Entre el mar Negro y el Caspio. Pico más alto: el Elbrús", Z.co, "va del mar Negro al Caspio", [[39.5, 44], [42.5, 43.3], [45, 42.5], [48, 41.3]], /CAUCAS/i],
  "s-atlas": ["Cordillera del Atlas", "", "Va de Marruecos a Túnez", Z.co, "está en el norte de África", [[-9, 30.6], [-6, 32], [-2, 33.5], [2, 34.8], [6, 35.3], [9, 36]], /ATLAS|Atlas/],
  "s-drakensberg": ["Drakensberg", "Montes Drakensberg", "Las montañas más altas de Sudáfrica", Z.co, "están en Sudáfrica y Lesoto", [[27.5, -31.2], [29.3, -29.3], [30, -26.8], [30.5, -24.6]], /DRAKENS/],
  "s-zagros": ["Montes Zagros", "", "Bordean Irán por el oeste", Z.co, "están en Irán", [[45.5, 36], [48, 33.8], [51, 31], [54, 28.8]], /ZAGROS/],
  "s-hindukush": ["Hindú Kush", "", "Entre Afganistán y Pakistán", Z.co, "está en Afganistán", [[66.8, 34.8], [69.5, 35.5], [72.5, 36.5]], /HINDU/],
  "s-himalaya": ["Himalaya", "", "La cordillera más alta del mundo. Pico más alto: el Everest", Z.co, "separa la India del Tíbet", [[75.5, 34.2], [78, 32], [81.5, 30], [85, 28.3], [89, 27.8], [93, 28.1], [95, 29]], /HIMAL/],
  "s-kunlun": ["Montes Kunlun", "", "Bordean la meseta del Tíbet por el norte", Z.co, "están en China, al norte del Tíbet", [[77, 36.6], [82, 35.8], [88, 36.3], [94, 35.7], [99, 34.6]], /KUNLUN/],
  "s-tianshan": ["Tian Shan", "", "Su nombre significa «montañas celestiales»", Z.co, "están entre Kirguistán y China", [[71, 42], [75, 41.8], [80, 42.3], [86, 43.2], [91, 43.3]], /TIAN/],
  "s-altai": ["Macizo de Altái", "", "Donde se juntan Rusia, Kazajistán, China y Mongolia", Z.co, "está en el oeste de Mongolia", [[86.5, 50], [90, 48], [95, 46]], /ALTAY/],
  "s-divisoria": ["Gran Cordillera Divisoria", "", "Recorre la costa este de Australia", Z.co, "está en el este de Australia", [[144.5, -16.5], [145.5, -19], [148, -23.5], [151.8, -28.5], [150, -33], [148, -36.8]], /GREAT DIV|Austral/],
  "s-neozelandeses": ["Alpes Neozelandeses", "Alpes del Sur", "Recorren la isla Sur de Nueva Zelanda", Z.co, "están en Nueva Zelanda", [[168, -44.8], [170.2, -43.6], [172.3, -42.3]], /SOUTHERN ALPS/],
  "a-tibet": ["Meseta del Tíbet", "", "La meseta más alta del mundo: unos 4.500 m de media", Z.co, "está al norte del Himalaya", ["PLATEAU OF TIBET"], 0],
  "a-etiope": ["Macizo Etíope", "", "Montañas del este de África, donde nace el Nilo Azul", Z.co, "está en Etiopía", ["ETHIOPIAN HIGHLANDS"], 0],
  "p-everest": ["Everest", "", "8849 m. El más alto del mundo, en el Himalaya", Z.pi, "está entre Nepal y China", [86.92, 27.99]],
  "p-k2": ["K2", "", "8611 m. El segundo más alto del mundo, en el Karakórum", Z.pi, "está entre Pakistán y China", [76.51, 35.88]],
  "p-aconcagua": ["Aconcagua", "", "6961 m. El más alto de América", Z.pi, "está en los Andes, en Argentina", [-70.01, -32.65]],
  "p-denali": ["Denali", "McKinley", "6190 m. El más alto de América del Norte", Z.pi, "está en Alaska", [-151, 63.07]],
  "p-kilimanjaro": ["Kilimanjaro", "", "5895 m. El más alto de África; es un volcán", Z.pi, "está en Tanzania", [37.35, -3.07]],
  "p-elbrus": ["Elbrús", "", "5642 m. El más alto de Europa, en el Cáucaso", Z.pi, "está en el Cáucaso", [42.44, 43.35]],
  "p-montblanc": ["Mont Blanc", "", "Unos 4806 m. El más alto de los Alpes", Z.pi, "está entre Francia e Italia", [6.86, 45.83]],
  "p-vinson": ["Macizo Vinson", "", "4892 m. El más alto de la Antártida", Z.pi, "está en la Antártida", [-85.6, -78.5]],
  "p-jaya": ["Puncak Jaya", "Pirámide de Carstensz", "4884 m. El más alto de Oceanía", Z.pi, "está en la isla de Nueva Guinea", [137.2, -4.08]],
  "p-fuji": ["Fuji", "", "3776 m. El más alto de Japón; es un volcán", Z.pi, "está en Japón", [138.73, 35.36]],
  "d-sahara": ["Sahara", "", "El desierto cálido más grande del mundo", Z.de, "ocupa el norte de África", ["SAHARA"], 0],
  "d-kalahari": ["Kalahari", "", "En Botsuana, Namibia y Sudáfrica", Z.de, "está en el sur de África, en el interior", ["KALAHARI DESERT"], 0],
  "d-namib": ["Namib", "", "En la costa atlántica del sur de África", Z.de, "está en la costa de Namibia", ["NAMIB DESERT"], 0],
  "d-arabia": ["Rub al-Jali", "Desierto de Arabia", "El mayor desierto de arena seguido del mundo", Z.de, "está en el sur de la península arábiga", ["RUB’ AL KHALI"], 0],
  "d-gobi": ["Gobi", "", "Desierto frío, entre Mongolia y China", Z.de, "está entre Mongolia y China", ["GOBI DESERT"], 0],
  "d-taklamakan": ["Taklamakán", "", "En el oeste de China, rodeado de montañas", Z.de, "está entre el Tian Shan y los Kunlun", ["TAKLIMAKAN DESERT"], 0],
  "d-thar": ["Thar", "", "Entre la India y Pakistán", Z.de, "está al este del río Indo", ["THAR DESERT"], 0],
  "d-atacama": ["Atacama", "", "El desierto no polar más seco del mundo", Z.de, "está en el norte de Chile", ["DESIERTO DE ATACAMA"], 0],
  "d-sonora": ["Sonora", "", "Entre México y Estados Unidos", Z.de, "está junto al golfo de California", ["SONORAN DESERT"], 0],
  "d-victoria": ["Gran Desierto de Victoria", "", "El mayor desierto de Australia", Z.de, "está en el sur de Australia", ["GREAT VICTORIA DESERT"], 0],
};
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, LL = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / LL; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((p, i) => keep[i]);
}
const red = r => r.map(c => [r2(c[0]), r2(c[1])]);
const largo = l => { let s = 0; for (let i = 1; i < l.length; i++) s += d3.geoDistance(l[i - 1], l[i]); return s * 6371; };
const lineas = g => g.type === "LineString" ? [g.coordinates] : g.coordinates;
// une los tramos cuyos extremos se tocan (los ríos vienen troceados)
function unir(ls) {
  ls = ls.map(l => l.slice()); let hay = true; const cerca = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.35;
  while (hay) { hay = false;
    bucle: for (let i = 0; i < ls.length; i++) for (let j = 0; j < ls.length; j++) { if (i === j) continue; const a = ls[i], b = ls[j];
      if (cerca(a[a.length - 1], b[0])) { ls[i] = a.concat(b); ls.splice(j, 1); hay = true; break bucle; }
      if (cerca(a[a.length - 1], b[b.length - 1])) { ls[i] = a.concat(b.slice().reverse()); ls.splice(j, 1); hay = true; break bucle; }
      if (cerca(a[0], b[0])) { ls[i] = b.slice().reverse().concat(a); ls.splice(j, 1); hay = true; break bucle; } } }
  return ls;
}
const CAJA = { "r-colorado": [-125, 25, -100, 45], "r-murray": [130, -45, 155, -25] };
// en Natural Earth, el río Paraguay viene con el nombre de Paraná: es el tramo que empieza en el Mato Grosso
const FUERA = { "r-parana": l => l[0][1] > -16 }, SOLO10 = ["r-parana"];
const feats = [], ancla = {}, FP = {}, PISTA = {};
const pon = (id, t, g, a) => { feats.push({ type: "Feature", id, properties: { t }, geometry: g }); ancla[id] = a.map(r2); };
for (const [id, v] of Object.entries(L)) {
  FP[id] = v.slice(0, 4); PISTA[id] = v[4]; const d = v[5];
  if (id[0] === "p") pon(id, "pico", { type: "Point", coordinates: d }, d);
  else if (id[0] === "s") {
    // comprobación: la mayor parte de la línea cae dentro (o a menos de 150 km) de los polígonos de Natural Earth
    const pol = REG.filter(f => v[6].test(prop(f, "name"))); let n = 0, tot = 0;
    for (let i = 1; i < d.length; i++) for (let k = 0; k <= 10; k++) { const q = [d[i - 1][0] + (d[i][0] - d[i - 1][0]) * k / 10, d[i - 1][1] + (d[i][1] - d[i - 1][1]) * k / 10]; tot++;
      if (pol.some(f => d3.geoContains(f, q) || lineas(f.geometry.type === "Polygon" ? { type: "M", coordinates: f.geometry.coordinates } : { type: "M", coordinates: f.geometry.coordinates.flat() }).some(r => r.some(c => d3.geoDistance(c, q) * 6371 < 150)))) n++; }
    if (n / tot < 0.85) console.log("REVISAR", id, Math.round(100 * n / tot) + " %", "polígonos:", pol.length);
    pon(id, "sierra", { type: "LineString", coordinates: d }, d[d.length >> 1]);
  } else if (id[0] === "r" && Array.isArray(d[0])) pon(id, "rio", { type: "LineString", coordinates: d }, d[d.length >> 1]);
  else if (id[0] === "r") {
    let fs_ = RIOS50.filter(f => d.includes(prop(f, "name")) && f.geometry);
    if (!fs_.length || SOLO10.includes(id)) fs_ = RIOS10.filter(f => d.includes(prop(f, "name")) && f.geometry);
    let ls = fs_.flatMap(f => lineas(f.geometry)); const c = CAJA[id];
    if (c) ls = ls.filter(l => l[0][0] > c[0] && l[0][0] < c[2] && l[0][1] > c[1] && l[0][1] < c[3]);
    if (FUERA[id]) ls = ls.filter(l => !FUERA[id](l));
    if (!ls.length) throw new Error("Sin río: " + id);
    ls = unir(ls).map(l => red(dp(l, 0.06))).filter(l => l.length > 1).sort((a, b) => largo(b) - largo(a));
    const m = largo(ls[0]); ls = ls.filter(l => largo(l) > m * 0.04);
    console.log(id, "tramos", ls.length, "km", Math.round(ls.reduce((s, l) => s + largo(l), 0)), "de", ls[0][0], "a", ls[0][ls[0].length - 1]);
    pon(id, "rio", ls.length === 1 ? { type: "LineString", coordinates: ls[0] } : { type: "MultiLineString", coordinates: ls }, ls[0][ls[0].length >> 1]);
  } else {
    const f = REG.find(f => prop(f, "name") === d[0]); if (!f) throw new Error("Sin polígono: " + id);
    const ps = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => {
      const r = p[0], m = r.length >> 1; let q = red(dp(r.slice(0, m + 1), 0.15).concat(dp(r.slice(m), 0.15).slice(1)));
      if (d3.geoArea({ type: "Polygon", coordinates: [q] }) > 2 * Math.PI) q = q.reverse(); return [q]; });
    const g = ps.length === 1 ? { type: "Polygon", coordinates: ps[0] } : { type: "MultiPolygon", coordinates: ps };
    pon(id, id[0] === "a" ? "montana" : "llano", g, d3.geoCentroid(g));
  }
}
const O = { llano: 0, montana: 1, rio: 2, sierra: 3, pico: 4 }; feats.sort((a, b) => O[a.properties.t] - O[b.properties.t]);
const W = JSON.parse(JSON.stringify(require("world-atlas/countries-110m.json")));
W.objects = { provinces: W.objects.countries };
W.objects.provinces.geometries.forEach((g, i) => { g.id = "w" + (g.id || "x" + i); delete g.properties; });
const out = "// © 2026 Adela Moreno Vega y Carlos Moreno Otto. Datos del mapa «Ríos y montañas» del mundo del Atlas. Se carga solo con ese mapa.\n" +
  "// Ríos, desiertos y mesetas: Natural Earth (dominio público). Cordilleras: línea aproximada propia. Países de fondo: Natural Earth 1:110m vía world-atlas.\n" +
  "// Generado con herramientas/montes.js: no se edita a mano.\n" +
  "const MO_TOPO = " + JSON.stringify(W) + ";\nconst MO_P = " + JSON.stringify(FP) + ";\nconst MO_PISTA = " + JSON.stringify(PISTA) + ";\nconst MO_ANCLA = " + JSON.stringify(ancla) + ";\n" +
  "const MO_GEO = " + JSON.stringify({ type: "FeatureCollection", features: feats }) + ";\n";
fs.writeFileSync(path.join(__dirname, "../datos/montes.js"), out);
const cuenta = {}; Object.values(L).forEach(v => cuenta[v[3]] = (cuenta[v[3]] || 0) + 1);
console.log("montes.js", out.length, "bytes ·", Object.keys(L).length, "lugares", cuenta);
