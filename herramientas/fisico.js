// Genera fisico.js: el mapa «Ríos y relieve» de España (ESO).
// Uso: node herramientas/fisico.js <carpeta con los GeoJSON de Natural Earth>
//   (necesita npm: topojson-client d3-geo; y de https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
//    ne_10m_rivers_lake_centerlines.geojson y ne_10m_rivers_europe.geojson)
// · Ríos grandes y afluentes: Natural Earth 1:10m (dominio público), unidos por río y simplificados.
// · Ríos cortos que Natural Earth no trae (cantábricos, catalanes, andaluces…), sistemas montañosos, mesetas y depresiones:
//   trazado aproximado dibujado para la app (pocos puntos, a escala de mapa escolar).
// · Picos, cabos, mares y golfos: un punto con sus coordenadas.
// · Islas: los polígonos de las provincias de Baleares y Canarias de es-atlas (IGN), separados isla por isla.
const fs = require("fs"), path = require("path"), topo = require("topojson-client"), d3 = require("d3-geo");
const NE = process.argv[2] || "../ne";
const ne = n => JSON.parse(fs.readFileSync(path.join(NE, n + ".geojson"), "utf8")).features;
const r3 = x => Math.round(x * 1000) / 1000;

// ---------- Simplificación (Douglas-Peucker) ----------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((p, i) => keep[i]).map(p => [r3(p[0]), r3(p[1])]);
}
const lineas = g => g.type === "LineString" ? [g.coordinates] : g.coordinates;

// ---------- Ríos de Natural Earth ----------
const RNE = ne("ne_10m_rivers_lake_centerlines").concat(ne("ne_10m_rivers_europe"));
const enEspana = l => l.some(p => p[0] > -9.6 && p[0] < 3.4 && p[1] > 36 && p[1] < 43.9);
// nombre del río en la app → filtro sobre los tramos de Natural Earth
const DE_NE = {
  "r-mino": f => ["Mio", "Minho"].includes(f.properties.name),
  "r-sil": f => f.properties.name === "Sil",
  "r-duero": f => f.properties.name === "Duero",
  "r-esla": f => f.properties.name === "Esla",
  "r-orbigo": f => f.properties.name === "Luna",
  "r-pisuerga": f => f.properties.name === "Pisuerga",
  "r-tormes": f => f.properties.name === "Tormes",
  "r-adaja": f => f.properties.name === "Adaja",
  "r-tajo": f => ["Tajo", "Tejo"].includes(f.properties.name),
  "r-henares": f => f.properties.name === "Henares",
  "r-alberche": f => f.properties.name === "Alberche",
  "r-tietar": f => f.properties.name === "Tiétar",
  "r-alagon": f => f.properties.name === "Alagón" && f.properties.name_es === "Alagón",
  "r-guadiana": f => f.properties.name === "Guadiana",
  "r-zancara": f => /^Z.?ncara$/.test(f.properties.name),
  "r-zujar": f => f.properties.name === "Zújar",
  "r-guadalquivir": f => f.properties.name === "Guadalquivir",
  "r-genil": f => f.properties.name === "Genil",
  "r-guadalimar": f => f.properties.name === "Guadalimar",
  "r-guadianamenor": f => f.properties.name === "Guadiana Menor",
  "r-ebro": f => f.properties.name === "Ebro",
  "r-aragon": f => f.properties.name_es === "Aragón",
  "r-segre": f => f.properties.name === "Segre",
  "r-cinca": f => f.properties.name === "Cinca",
  "r-jiloca": f => f.properties.name === "Jiloca",
  "r-mijares": f => f.properties.name === "Mijares",
  "r-turia": f => f.properties.name === "Turia",
  "r-jucar": f => f.properties.name === "Júcar",
  "r-cabriel": f => f.properties.name === "Cabriel",
  "r-segura": f => f.properties.name === "Segura",
  "r-nalon": f => f.properties.name === "Narcea", // en Natural Earth el tramo «Narcea» es el Nalón (de Tarna al mar)
};
// Recortes: el tramo «Henares» de Natural Earth sigue por el Jarama hasta el Tajo; el Henares acaba en el Jarama
const RECORTE = { "r-henares": p => p[1] >= 40.415 };

// ---------- Trazados propios [longitud, latitud] ----------
const RIOS_PROPIOS = {
  "r-eo": [[-7.24, 43.03], [-7.22, 43.18], [-7.19, 43.35], [-7.10, 43.45], [-7.04, 43.53]],
  "r-navia": [[-7.03, 42.73], [-7.12, 42.86], [-6.98, 42.97], [-6.95, 43.10], [-6.88, 43.20], [-6.80, 43.35], [-6.72, 43.54]],
  "r-nervion": [[-3.03, 42.97], [-3.00, 43.05], [-2.96, 43.14], [-2.89, 43.21], [-2.93, 43.26], [-3.03, 43.33]],
  "r-bidasoa": [[-1.45, 43.18], [-1.51, 43.14], [-1.67, 43.13], [-1.67, 43.18], [-1.69, 43.28], [-1.79, 43.37]],
  "r-tambre": [[-8.03, 43.04], [-8.20, 43.00], [-8.40, 42.97], [-8.55, 42.93], [-8.70, 42.86], [-8.86, 42.81]],
  "r-ulla": [[-7.89, 42.78], [-8.10, 42.81], [-8.30, 42.83], [-8.48, 42.78], [-8.60, 42.73], [-8.72, 42.67]],
  "r-jarama": [[-3.42, 41.16], [-3.40, 41.05], [-3.43, 40.90], [-3.51, 40.78], [-3.51, 40.70], [-3.53, 40.55], [-3.52, 40.42], [-3.52, 40.30], [-3.57, 40.14], [-3.63, 40.04]],
  "r-jalon": [[-2.47, 41.09], [-2.42, 41.17], [-2.27, 41.22], [-2.00, 41.30], [-1.79, 41.33], [-1.64, 41.35], [-1.40, 41.50], [-1.28, 41.60], [-1.12, 41.75]],
  "r-llobregat": [[2.02, 42.27], [1.88, 42.15], [1.85, 42.08], [1.87, 41.95], [1.84, 41.73], [1.85, 41.60], [1.93, 41.47], [2.05, 41.38], [2.14, 41.30]],
  "r-ter": [[2.27, 42.42], [2.36, 42.31], [2.24, 42.22], [2.19, 42.20], [2.27, 42.06], [2.28, 42.00], [2.40, 41.97], [2.56, 41.94], [2.70, 41.96], [2.82, 41.98], [2.96, 42.03], [3.20, 42.05]],
  "r-tinto": [[-6.57, 37.70], [-6.62, 37.55], [-6.66, 37.42], [-6.68, 37.36], [-6.80, 37.26], [-6.92, 37.20]],
  "r-odiel": [[-6.65, 37.88], [-6.80, 37.75], [-6.90, 37.60], [-6.98, 37.45], [-7.00, 37.38], [-6.96, 37.27], [-6.93, 37.18]],
  "r-guadalete": [[-5.37, 36.77], [-5.55, 36.82], [-5.73, 36.82], [-5.81, 36.75], [-5.95, 36.70], [-6.10, 36.66], [-6.23, 36.59]],
  "r-guadalhorce": [[-4.33, 37.05], [-4.45, 37.06], [-4.56, 37.02], [-4.70, 37.03], [-4.77, 36.93], [-4.71, 36.83], [-4.63, 36.72], [-4.52, 36.68], [-4.45, 36.66]],
  "r-andarax": [[-2.89, 36.99], [-2.74, 37.01], [-2.62, 36.98], [-2.57, 36.96], [-2.53, 36.97], [-2.49, 36.94], [-2.44, 36.83]],
  "r-almanzora": [[-2.60, 37.33], [-2.51, 37.34], [-2.44, 37.35], [-2.36, 37.35], [-2.19, 37.35], [-1.97, 37.34], [-1.88, 37.30], [-1.77, 37.25]],
};
const SIERRAS = { // líneas de cumbres, aproximadas
  "s-cantabrica": [[-6.75, 42.95], [-6.40, 43.00], [-5.95, 43.02], [-5.60, 43.05], [-5.20, 43.10], [-4.85, 43.17], [-4.50, 43.05], [-4.10, 43.03], [-3.75, 43.05], [-3.40, 43.07]],
  "s-vascos": [[-3.30, 43.05], [-3.00, 43.00], [-2.75, 43.00], [-2.40, 42.96], [-2.10, 42.97], [-1.85, 43.00]],
  "s-pirineos": [[-1.70, 43.12], [-1.45, 43.03], [-1.15, 42.95], [-0.80, 42.88], [-0.55, 42.80], [-0.15, 42.72], [0.10, 42.68], [0.45, 42.68], [0.70, 42.64], [1.00, 42.62], [1.40, 42.62], [1.75, 42.48], [2.10, 42.42], [2.50, 42.42], [2.90, 42.45], [3.17, 42.43]],
  "s-iberico": [[[-3.30, 42.25], [-3.05, 42.12], [-2.75, 41.98], [-2.35, 41.90], [-1.85, 41.78], [-1.70, 41.35], [-1.75, 40.90], [-1.75, 40.50], [-1.85, 40.15], [-1.95, 39.90]],
    [[-1.70, 41.35], [-1.25, 41.05], [-0.95, 40.65], [-0.70, 40.40], [-0.30, 40.65]]],
  "s-catalana": [[0.85, 41.05], [1.15, 41.30], [1.55, 41.55], [1.85, 41.62], [2.20, 41.70], [2.45, 41.80], [2.75, 41.95], [2.95, 42.15]],
  "s-central": [[-6.95, 40.25], [-6.55, 40.28], [-6.20, 40.45], [-5.85, 40.35], [-5.40, 40.28], [-5.10, 40.25], [-4.75, 40.35], [-4.35, 40.55], [-4.05, 40.78], [-3.90, 40.85], [-3.60, 41.05], [-3.30, 41.20], [-3.00, 41.20]],
  "s-toledo": [[-5.55, 39.40], [-5.10, 39.45], [-4.70, 39.45], [-4.30, 39.45], [-3.95, 39.50], [-3.70, 39.55]],
  "s-morena": [[-7.30, 38.00], [-6.60, 37.92], [-6.10, 38.00], [-5.60, 38.15], [-5.10, 38.25], [-4.60, 38.35], [-4.10, 38.42], [-3.60, 38.40], [-3.10, 38.45], [-2.60, 38.50]],
  "s-subbetica": [[-5.45, 36.78], [-5.00, 37.00], [-4.40, 37.30], [-3.90, 37.55], [-3.45, 37.73], [-2.95, 37.90], [-2.55, 38.05], [-2.00, 38.15], [-1.50, 38.20], [-1.00, 38.50], [-0.50, 38.75], [-0.10, 38.75]],
  "s-penibetica": [[-5.45, 36.40], [-5.10, 36.65], [-4.60, 36.80], [-4.10, 36.90], [-3.70, 37.00], [-3.30, 37.05], [-2.90, 37.10], [-2.50, 37.20], [-2.10, 37.15], [-1.85, 37.20]],
};
const AREAS = { // [polígono, «montana» o «llano»]
  "a-galaico": ["montana", [[-7.60, 43.55], [-7.30, 43.35], [-7.00, 43.05], [-6.60, 42.80], [-6.20, 42.55], [-6.15, 42.25], [-6.50, 42.05], [-7.20, 42.00], [-7.60, 41.90], [-8.10, 41.85], [-8.30, 42.10], [-8.00, 42.40], [-7.90, 42.75], [-7.90, 43.10], [-7.80, 43.45]]],
  "a-mesetanorte": ["llano", [[-6.10, 42.60], [-5.60, 42.80], [-4.60, 42.82], [-3.60, 42.72], [-3.20, 42.40], [-2.90, 42.00], [-2.40, 41.70], [-2.60, 41.40], [-3.10, 41.25], [-3.70, 41.00], [-4.10, 40.85], [-4.50, 40.60], [-5.00, 40.45], [-5.60, 40.45], [-6.20, 40.55], [-6.80, 40.75], [-6.90, 41.40], [-6.50, 41.90], [-6.10, 42.20]]],
  "a-mesetasur": ["llano", [[-6.90, 40.15], [-6.20, 40.22], [-5.50, 40.12], [-4.90, 40.12], [-4.30, 40.42], [-3.70, 40.80], [-3.10, 40.98], [-2.40, 40.90], [-2.10, 40.50], [-2.00, 40.00], [-1.90, 39.50], [-2.10, 39.00], [-2.50, 38.62], [-3.30, 38.57], [-4.20, 38.62], [-5.00, 38.52], [-5.80, 38.37], [-6.60, 38.22], [-7.10, 38.40], [-7.20, 39.00], [-7.30, 39.60], [-7.00, 39.95]]],
  "a-ebro": ["llano", [[-2.90, 42.75], [-2.20, 42.60], [-1.50, 42.45], [-0.80, 42.20], [0.00, 42.05], [0.70, 41.95], [1.20, 41.85], [1.30, 41.55], [0.80, 41.35], [0.30, 41.25], [-0.40, 41.20], [-1.00, 41.40], [-1.50, 41.70], [-2.00, 41.95], [-2.50, 42.25], [-2.90, 42.45]]],
  "a-guadalquivir": ["llano", [[-6.40, 36.85], [-6.90, 37.25], [-6.40, 37.75], [-5.60, 37.90], [-4.90, 38.00], [-4.20, 38.10], [-3.60, 38.15], [-3.10, 38.05], [-3.30, 37.85], [-3.90, 37.65], [-4.50, 37.40], [-5.10, 37.10], [-5.70, 36.85], [-6.20, 36.70]]],
};
const PUNTOS = {
  "p-teide": [-16.642, 28.272], "p-roque": [-17.885, 28.754], "p-mulhacen": [-3.311, 37.053],
  "p-aneto": [0.657, 42.631], "p-perdido": [0.034, 42.675], "p-cerredo": [-4.852, 43.197], "p-almanzor": [-5.105, 40.245],
  "p-penalara": [-3.956, 40.850], "p-moncayo": [-1.839, 41.787], "p-teleno": [-6.353, 42.352], "p-trevinca": [-6.796, 42.243], "p-puigmajor": [2.794, 39.807],
  "c-bares": [-7.686, 43.791], "c-finisterre": [-9.272, 42.885], "c-penas": [-5.850, 43.656], "c-machichaco": [-2.753, 43.455],
  "c-creus": [3.322, 42.319], "c-nao": [0.234, 38.733], "c-palos": [-0.692, 37.635], "c-gata": [-2.193, 36.722],
  "c-trafalgar": [-6.034, 36.183], "c-tarifa": [-5.610, 36.003], "c-formentor": [3.212, 39.962],
  "m-cantabrico": [-4.60, 43.85], "m-atlantico": [-9.90, 43.40], "m-mediterraneo": [1.50, 37.60], "m-alboran": [-3.60, 36.25],
  "m-leon": [3.75, 42.75], "m-valencia": [0.00, 39.50], "m-cadiz": [-7.00, 36.75], "m-almeria": [-2.52, 36.70],
  "m-estrecho": [-5.30, 35.96], "m-riasaltas": [-8.20, 43.58], "m-riasbaixas": [-8.98, 42.40], "m-delta": [0.86, 40.70],
};
const ISLAS = { // centro aproximado de cada isla, para separarlas de su provincia
  "i-mallorca": ["07", [2.95, 39.62]], "i-menorca": ["07", [4.10, 39.95]], "i-ibiza": ["07", [1.42, 38.98]], "i-formentera": ["07", [1.45, 38.70]], "i-cabrera": ["07", [2.94, 39.14]],
  "i-tenerife": ["38", [-16.60, 28.27]], "i-gomera": ["38", [-17.23, 28.11]], "i-palma": ["38", [-17.86, 28.68]], "i-hierro": ["38", [-18.02, 27.74]],
  "i-grancanaria": ["35", [-15.60, 27.95]], "i-fuerteventura": ["35", [-14.02, 28.40]], "i-lanzarote": ["35", [-13.65, 29.03]],
};

// ---------- Nombres, datos, zona y pista ----------
// id → [nombre, también, dato (Explorar y al responder), zona, pista (tras el segundo fallo)]
const Z = { can: "Ríos cantábricos", atl: "Ríos atlánticos", med: "Ríos mediterráneos", rel: "Relieve", pic: "Picos", cab: "Cabos", mar: "Mares y golfos", isl: "Islas" };
const P = {
  "r-eo": ["Eo", "", "Vertiente cantábrica. Desemboca en la ría de Ribadeo", Z.can, "hace de frontera entre Galicia y Asturias"],
  "r-navia": ["Navia", "", "Vertiente cantábrica. Nace en Lugo y desemboca en Navia (Asturias)", Z.can, "desemboca en el occidente de Asturias"],
  "r-nalon": ["Nalón", "", "Vertiente cantábrica. El río más largo de Asturias; el Narcea es su afluente", Z.can, "pasa por la cuenca minera de Asturias"],
  "r-nervion": ["Nervión", "", "Vertiente cantábrica. Su ría llega hasta Bilbao", Z.can, "pasa por Bilbao"],
  "r-bidasoa": ["Bidasoa", "", "Vertiente cantábrica. En su tramo final hace de frontera con Francia", Z.can, "desemboca entre Irun y Hendaya"],
  "r-tambre": ["Tambre", "", "Vertiente atlántica. Desemboca en la ría de Muros e Noia", Z.atl, "es un río de Galicia que desemboca en una ría"],
  "r-ulla": ["Ulla", "", "Vertiente atlántica. Desemboca en la ría de Arousa", Z.atl, "es un río de Galicia que pasa cerca de Padrón"],
  "r-mino": ["Miño", "", "Vertiente atlántica. Nace en Lugo; al final hace de frontera con Portugal", Z.atl, "pasa por Lugo y Ourense"],
  "r-sil": ["Sil", "", "Afluente del Miño por la izquierda", Z.atl, "pasa por Ponferrada"],
  "r-duero": ["Duero", "", "Vertiente atlántica. Nace en los Picos de Urbión y desemboca en Oporto (Portugal)", Z.atl, "pasa por Soria y Zamora"],
  "r-esla": ["Esla", "", "Afluente del Duero por la derecha", Z.atl, "pasa por la provincia de León y Zamora"],
  "r-orbigo": ["Órbigo", "Luna (curso alto)", "Afluente del Esla; en su curso alto se llama Luna", Z.atl, "pasa por la provincia de León"],
  "r-pisuerga": ["Pisuerga", "", "Afluente del Duero por la derecha", Z.atl, "pasa por Valladolid"],
  "r-tormes": ["Tormes", "", "Afluente del Duero por la izquierda; nace en Gredos", Z.atl, "pasa por Salamanca"],
  "r-adaja": ["Adaja", "", "Afluente del Duero por la izquierda", Z.atl, "pasa por Ávila"],
  "r-tajo": ["Tajo", "", "Vertiente atlántica. Nace en los Montes Universales y desemboca en Lisboa (Portugal). El más largo de la península", Z.atl, "pasa por Aranjuez y Toledo"],
  "r-jarama": ["Jarama", "", "Afluente del Tajo por la derecha", Z.atl, "pasa al este de Madrid"],
  "r-henares": ["Henares", "", "Afluente del Jarama", Z.atl, "pasa por Guadalajara y Alcalá de Henares"],
  "r-alberche": ["Alberche", "", "Afluente del Tajo por la derecha; nace en Gredos", Z.atl, "desemboca en el Tajo en Talavera de la Reina"],
  "r-tietar": ["Tiétar", "", "Afluente del Tajo por la derecha", Z.atl, "corre al sur de la sierra de Gredos"],
  "r-alagon": ["Alagón", "", "Afluente del Tajo por la derecha", Z.atl, "pasa por Coria (Cáceres)"],
  "r-guadiana": ["Guadiana", "", "Vertiente atlántica. Nace en las lagunas de Ruidera y desemboca en el golfo de Cádiz; al final hace de frontera con Portugal", Z.atl, "pasa por Mérida y Badajoz"],
  "r-zancara": ["Záncara", "", "Afluente del Guadiana en La Mancha", Z.atl, "corre por La Mancha, en Cuenca y Ciudad Real"],
  "r-zujar": ["Zújar", "", "Afluente del Guadiana por la izquierda", Z.atl, "corre por el este de Badajoz"],
  "r-guadalquivir": ["Guadalquivir", "", "Vertiente atlántica. Nace en la sierra de Cazorla y desemboca en Sanlúcar de Barrameda; navegable hasta Sevilla", Z.atl, "pasa por Córdoba y Sevilla"],
  "r-genil": ["Genil", "", "Afluente del Guadalquivir por la izquierda; nace en Sierra Nevada", Z.atl, "pasa por Granada"],
  "r-guadalimar": ["Guadalimar", "", "Afluente del Guadalquivir por la derecha", Z.atl, "corre por el norte de Jaén"],
  "r-guadianamenor": ["Guadiana Menor", "", "Afluente del Guadalquivir por la izquierda", Z.atl, "baja de Granada a Jaén"],
  "r-tinto": ["Tinto", "", "Vertiente atlántica. Sus aguas son rojizas por los minerales", Z.atl, "nace en las minas de Riotinto (Huelva)"],
  "r-odiel": ["Odiel", "", "Vertiente atlántica. Desemboca junto al Tinto, en Huelva", Z.atl, "desemboca en Huelva"],
  "r-guadalete": ["Guadalete", "", "Vertiente atlántica. Desemboca en El Puerto de Santa María", Z.atl, "pasa cerca de Jerez de la Frontera"],
  "r-ebro": ["Ebro", "", "Vertiente mediterránea. Nace en Fontibre (Cantabria) y desemboca en el delta del Ebro. El más caudaloso de España", Z.med, "pasa por Logroño y Zaragoza"],
  "r-aragon": ["Aragón", "", "Afluente del Ebro por la izquierda", Z.med, "pasa por Jaca"],
  "r-segre": ["Segre", "", "Afluente del Ebro por la izquierda", Z.med, "pasa por Lleida"],
  "r-cinca": ["Cinca", "", "Afluente del Segre; baja de los Pirineos", Z.med, "corre por Huesca"],
  "r-jalon": ["Jalón", "", "Afluente del Ebro por la derecha", Z.med, "pasa por Calatayud"],
  "r-jiloca": ["Jiloca", "", "Afluente del Jalón", Z.med, "baja de Teruel hasta Calatayud"],
  "r-llobregat": ["Llobregat", "", "Vertiente mediterránea. Desemboca junto a Barcelona", Z.med, "pasa por Manresa"],
  "r-ter": ["Ter", "", "Vertiente mediterránea. Nace en los Pirineos", Z.med, "pasa por Girona"],
  "r-mijares": ["Mijares", "Millars", "Vertiente mediterránea. Desemboca cerca de Castellón", Z.med, "corre por Teruel y Castellón"],
  "r-turia": ["Turia", "", "Vertiente mediterránea. Desemboca en Valencia; su antiguo cauce es hoy un jardín", Z.med, "pasa por Teruel y Valencia"],
  "r-jucar": ["Júcar", "Xúquer", "Vertiente mediterránea. Nace en los Montes Universales y desemboca en Cullera", Z.med, "pasa por Cuenca"],
  "r-cabriel": ["Cabriel", "", "Afluente del Júcar", Z.med, "hace de límite entre Cuenca y Valencia"],
  "r-segura": ["Segura", "", "Vertiente mediterránea. Nace en la sierra de Segura y desemboca en Guardamar", Z.med, "pasa por Murcia y Orihuela"],
  "r-guadalhorce": ["Guadalhorce", "", "Vertiente mediterránea. Pasa por el desfiladero de los Gaitanes", Z.med, "desemboca en Málaga"],
  "r-andarax": ["Andarax", "", "Vertiente mediterránea. Baja de Sierra Nevada", Z.med, "desemboca en Almería"],
  "r-almanzora": ["Almanzora", "", "Vertiente mediterránea. Desemboca en Villaricos", Z.med, "corre por el norte de Almería"],
  "s-cantabrica": ["Cordillera Cantábrica", "", "Separa la Meseta del mar Cantábrico. Incluye los Picos de Europa", Z.rel, "está en el norte, junto al mar Cantábrico"],
  "s-vascos": ["Montes Vascos", "", "Unen la Cordillera Cantábrica con los Pirineos", Z.rel, "están en el País Vasco"],
  "s-pirineos": ["Pirineos", "", "Frontera con Francia y Andorra. Pico más alto: el Aneto", Z.rel, "hacen de frontera con Francia"],
  "s-iberico": ["Sistema Ibérico", "", "Va del noroeste al sureste, de la sierra de la Demanda al Maestrazgo. Pico más alto: el Moncayo", Z.rel, "es el borde este de la Meseta"],
  "s-catalana": ["Cordillera Costero-Catalana", "", "Paralela a la costa de Cataluña: Montseny y Montserrat", Z.rel, "va paralela a la costa de Cataluña"],
  "s-central": ["Sistema Central", "", "Divide la Meseta en dos. Sierras de Gredos y Guadarrama", Z.rel, "separa la Submeseta Norte de la Sur"],
  "s-toledo": ["Montes de Toledo", "", "Separan las cuencas del Tajo y del Guadiana", Z.rel, "están en el centro de la Submeseta Sur"],
  "s-morena": ["Sierra Morena", "", "Borde sur de la Meseta. El paso de Despeñaperros la cruza", Z.rel, "separa la Meseta de Andalucía"],
  "s-subbetica": ["Cordillera Subbética", "", "Cordilleras Béticas, parte interior: sierras de Cazorla y Segura", Z.rel, "va de Cádiz a Alicante por el interior"],
  "s-penibetica": ["Cordillera Penibética", "", "Cordilleras Béticas, junto a la costa. Incluye Sierra Nevada", Z.rel, "va junto a la costa de Andalucía"],
  "a-galaico": ["Macizo Galaico-Leonés", "", "Montañas antiguas y redondeadas del noroeste. Incluye los Montes de León", Z.rel, "está en Galicia y el oeste de León"],
  "a-mesetanorte": ["Submeseta Norte", "", "Llanura alta del interior. La recorre el Duero", Z.rel, "es la parte norte de la Meseta Central"],
  "a-mesetasur": ["Submeseta Sur", "", "Llanura alta del interior. La recorren el Tajo y el Guadiana", Z.rel, "es la parte sur de la Meseta Central"],
  "a-ebro": ["Depresión del Ebro", "", "Llanura entre los Pirineos y el Sistema Ibérico", Z.rel, "la recorre el río Ebro"],
  "a-guadalquivir": ["Depresión del Guadalquivir", "", "Llanura entre Sierra Morena y las Cordilleras Béticas", Z.rel, "la recorre el río Guadalquivir"],
  "p-teide": ["Teide", "", "3715 m. El pico más alto de España; es un volcán", Z.pic, "está en Tenerife"],
  "p-roque": ["Roque de los Muchachos", "", "2426 m. El más alto de La Palma", Z.pic, "está en La Palma"],
  "p-mulhacen": ["Mulhacén", "", "3479 m. El más alto de la península, en Sierra Nevada", Z.pic, "está en Sierra Nevada"],
  "p-aneto": ["Aneto", "", "3404 m. El más alto de los Pirineos", Z.pic, "está en los Pirineos de Huesca"],
  "p-perdido": ["Monte Perdido", "", "3355 m. En el parque nacional de Ordesa", Z.pic, "está en los Pirineos de Huesca"],
  "p-cerredo": ["Torre Cerredo", "", "2648 m. El más alto de la Cordillera Cantábrica, en los Picos de Europa", Z.pic, "está en los Picos de Europa"],
  "p-almanzor": ["Almanzor", "", "2591 m. El más alto del Sistema Central, en Gredos", Z.pic, "está en la sierra de Gredos"],
  "p-penalara": ["Peñalara", "", "2428 m. El más alto de la sierra de Guadarrama", Z.pic, "está en la sierra de Guadarrama"],
  "p-moncayo": ["Moncayo", "", "2314 m. El más alto del Sistema Ibérico", Z.pic, "está entre Soria y Zaragoza"],
  "p-teleno": ["Teleno", "", "2188 m. En los Montes de León", Z.pic, "está en los Montes de León"],
  "p-trevinca": ["Peña Trevinca", "", "2127 m. El más alto de Galicia", Z.pic, "está entre Ourense y León"],
  "p-puigmajor": ["Puig Major", "", "1445 m. El más alto de Baleares, en la sierra de Tramontana", Z.pic, "está en Mallorca"],
  "c-bares": ["Estaca de Bares", "", "El punto más al norte de la península", Z.cab, "está en el norte de A Coruña"],
  "c-finisterre": ["Cabo Finisterre", "Fisterra", "En la Costa da Morte (A Coruña)", Z.cab, "está en el oeste de Galicia"],
  "c-penas": ["Cabo de Peñas", "", "El punto más al norte de Asturias", Z.cab, "está en Asturias"],
  "c-machichaco": ["Cabo Machichaco", "Matxitxako", "En la costa de Bizkaia", Z.cab, "está en el País Vasco"],
  "c-creus": ["Cabo de Creus", "Cap de Creus", "El punto más al este de la península", Z.cab, "está en Girona"],
  "c-nao": ["Cabo de la Nao", "", "Separa el golfo de Valencia del resto del Mediterráneo", Z.cab, "está en Alicante"],
  "c-palos": ["Cabo de Palos", "", "Junto al Mar Menor", Z.cab, "está en Murcia"],
  "c-gata": ["Cabo de Gata", "", "En el parque natural de Cabo de Gata-Níjar", Z.cab, "está en Almería"],
  "c-trafalgar": ["Cabo de Trafalgar", "", "Famoso por la batalla naval de 1805", Z.cab, "está en Cádiz, en el Atlántico"],
  "c-tarifa": ["Punta de Tarifa", "", "El punto más al sur de la península", Z.cab, "está junto al estrecho de Gibraltar"],
  "c-formentor": ["Cabo de Formentor", "", "En el norte de Mallorca", Z.cab, "está en Mallorca"],
  "m-cantabrico": ["Mar Cantábrico", "", "Baña la costa norte, de Galicia al País Vasco", Z.mar, "está al norte de la península"],
  "m-atlantico": ["Océano Atlántico", "", "Baña Galicia, el oeste de la península, Andalucía occidental y Canarias", Z.mar, "está al oeste de la península"],
  "m-mediterraneo": ["Mar Mediterráneo", "", "Baña la costa este y sur, y las islas Baleares", Z.mar, "está al este de la península"],
  "m-alboran": ["Mar de Alborán", "", "La parte más occidental del Mediterráneo", Z.mar, "está entre Andalucía y Marruecos"],
  "m-leon": ["Golfo de León", "", "Entre Cataluña y la costa sur de Francia", Z.mar, "está al norte del cabo de Creus"],
  "m-valencia": ["Golfo de Valencia", "", "Del delta del Ebro al cabo de la Nao", Z.mar, "está frente a Valencia"],
  "m-cadiz": ["Golfo de Cádiz", "", "Del cabo de San Vicente (Portugal) al estrecho de Gibraltar", Z.mar, "está frente a Huelva y Cádiz"],
  "m-almeria": ["Golfo de Almería", "", "Junto al cabo de Gata", Z.mar, "está frente a Almería"],
  "m-estrecho": ["Estrecho de Gibraltar", "", "Une el Atlántico y el Mediterráneo; separa Europa de África por 14 km", Z.mar, "separa la península de África"],
  "m-riasaltas": ["Rías Altas", "", "Rías del norte de Galicia: Ferrol, A Coruña, Betanzos…", Z.mar, "están en el norte de Galicia"],
  "m-riasbaixas": ["Rías Baixas", "", "Rías del sur de Galicia: Muros, Arousa, Pontevedra y Vigo", Z.mar, "están en el sur de Galicia"],
  "m-delta": ["Delta del Ebro", "", "Llanura que forma el Ebro al llegar al mar", Z.mar, "está en el sur de Tarragona"],
  "i-mallorca": ["Mallorca", "", "La isla más grande de Baleares", Z.isl, "es la mayor de las Baleares"],
  "i-menorca": ["Menorca", "", "Islas Baleares; la más al este", Z.isl, "es la isla más al este de Baleares"],
  "i-ibiza": ["Ibiza", "Eivissa", "Islas Baleares (Pitiusas)", Z.isl, "es una de las Pitiusas, en Baleares"],
  "i-formentera": ["Formentera", "", "Islas Baleares (Pitiusas); la más al sur", Z.isl, "está al sur de Ibiza"],
  "i-cabrera": ["Cabrera", "", "Islas Baleares; parque nacional marítimo-terrestre", Z.isl, "está al sur de Mallorca"],
  "i-tenerife": ["Tenerife", "", "Islas Canarias; la más grande, con el Teide", Z.isl, "es la isla del Teide"],
  "i-grancanaria": ["Gran Canaria", "", "Islas Canarias, provincia de Las Palmas", Z.isl, "está en el centro de las Canarias"],
  "i-lanzarote": ["Lanzarote", "", "Islas Canarias; la más al norte y al este de las grandes", Z.isl, "es la isla más al nordeste de Canarias"],
  "i-fuerteventura": ["Fuerteventura", "", "Islas Canarias; la más cercana a África", Z.isl, "es la más cercana a África"],
  "i-palma": ["La Palma", "", "Islas Canarias; volcán de Tajogaite (2021)", Z.isl, "es la isla más al noroeste de Canarias"],
  "i-gomera": ["La Gomera", "", "Islas Canarias, junto a Tenerife", Z.isl, "está al oeste de Tenerife"],
  "i-hierro": ["El Hierro", "", "Islas Canarias; la más pequeña y al oeste", Z.isl, "es la isla más al suroeste de Canarias"],
};
const TIPO = id => ({ r: "rio", s: "sierra", a: AREAS[id] ? AREAS[id][0] : "", p: "pico", c: "cabo", m: "mar", i: "isla" })[id[0]];

// ---------- Montaje ----------
const feats = [], ancla = {};
// punto a la mitad del recorrido de la línea más larga (para rotular, pistas y teclado)
function mitad(ls) {
  const l = ls.reduce((a, b) => d3.geoLength({ type: "LineString", coordinates: b }) > d3.geoLength({ type: "LineString", coordinates: a }) ? b : a);
  const L = d3.geoLength({ type: "LineString", coordinates: l }); let acc = 0;
  for (let i = 1; i < l.length; i++) { const s = d3.geoDistance(l[i - 1], l[i]); if (acc + s >= L / 2) { const k = (L / 2 - acc) / s; return [r3(l[i - 1][0] + k * (l[i][0] - l[i - 1][0])), r3(l[i - 1][1] + k * (l[i][1] - l[i - 1][1]))]; } acc += s; }
  return l[0];
}
// Une tramos que se tocan para que cada río sea una línea continua cuando se pueda
function unir(ls) {
  ls = ls.map(l => l.slice()); const k = p => p[0].toFixed(3) + "," + p[1].toFixed(3);
  let cambia = true;
  while (cambia) { cambia = false;
    for (let i = 0; i < ls.length && !cambia; i++) for (let j = 0; j < ls.length && !cambia; j++) { if (i === j) continue;
      const a = ls[i], b = ls[j];
      if (k(a[a.length - 1]) === k(b[0])) { ls[i] = a.concat(b.slice(1)); ls.splice(j, 1); cambia = true; }
      else if (k(a[a.length - 1]) === k(b[b.length - 1])) { ls[i] = a.concat(b.slice().reverse().slice(1)); ls.splice(j, 1); cambia = true; } } }
  return ls;
}
for (const id of Object.keys(P)) {
  let geometry;
  if (DE_NE[id]) {
    let ls = RNE.filter(f => f.geometry && DE_NE[id](f)).flatMap(f => lineas(f.geometry)).filter(enEspana);
    if (RECORTE[id]) ls = ls.map(l => l.filter(RECORTE[id])).filter(l => l.length > 1);
    if (!ls.length) throw new Error("Sin tramos en Natural Earth: " + id);
    ls = unir(ls).map(l => dp(l, 0.006)).filter(l => l.length > 1);
    geometry = ls.length === 1 ? { type: "LineString", coordinates: ls[0] } : { type: "MultiLineString", coordinates: ls };
  } else if (RIOS_PROPIOS[id]) geometry = { type: "LineString", coordinates: RIOS_PROPIOS[id] };
  else if (SIERRAS[id]) geometry = Array.isArray(SIERRAS[id][0][0]) ? { type: "MultiLineString", coordinates: SIERRAS[id] } : { type: "LineString", coordinates: SIERRAS[id] };
  else if (AREAS[id]) { const r = AREAS[id][1].slice(); r.push(r[0]); geometry = { type: "Polygon", coordinates: [r] }; }
  else if (PUNTOS[id]) geometry = { type: "Point", coordinates: PUNTOS[id] };
  else if (ISLAS[id]) continue; // después
  else throw new Error("Sin geometría: " + id);
  feats.push({ type: "Feature", id, properties: { t: TIPO(id) }, geometry });
}
// Islas: de los polígonos de las provincias de es-atlas (en espana.js)
{
  const s = fs.readFileSync("datos/espana.js", "utf8"), i = s.indexOf("const TOPO_ES = ") + 16, T = JSON.parse(s.slice(i, s.indexOf(";\n", i)));
  const prov = topo.feature(T, T.objects.provinces).features;
  for (const [id, [pv, c]] of Object.entries(ISLAS)) {
    const f = prov.find(x => x.id === pv), polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    const cerca = p => { const k = d3.geoCentroid({ type: "Polygon", coordinates: p }); return Object.entries(ISLAS).filter(([, v]) => v[0] === pv)
      .map(([i, v]) => [i, Math.hypot(k[0] - v[1][0], k[1] - v[1][1])]).sort((a, b) => a[1] - b[1])[0]; };
    const mias = polys.filter(p => { const [i, d] = cerca(p); return i === id && d < 0.3; }); // cada trozo, a la isla más cercana
    if (!mias.length) throw new Error("Isla no encontrada: " + id);
    const mayor = mias.reduce((a, b) => d3.geoArea({ type: "Polygon", coordinates: b }) > d3.geoArea({ type: "Polygon", coordinates: a }) ? b : a);
    feats.push({ type: "Feature", id, properties: { t: "isla" }, geometry: { type: "Polygon", coordinates: mayor.map(r => r.map(p => [r3(p[0]), r3(p[1])])) } });
  }
}
// Orden de dibujo: llanuras y macizos debajo, luego islas, sierras, ríos y puntos encima
const ORDEN = ["llano", "montana", "isla", "sierra", "rio", "pico", "cabo", "mar"];
feats.sort((a, b) => ORDEN.indexOf(a.properties.t) - ORDEN.indexOf(b.properties.t));
for (const f of feats) {
  const g = f.geometry;
  ancla[f.id] = g.type === "Point" ? g.coordinates : g.type === "Polygon" ? d3.geoCentroid(f).map(r3) : mitad(lineas(g));
}
const FP = {}, PISTA = {};
for (const [id, v] of Object.entries(P)) { FP[id] = v.slice(0, 4); PISTA[id] = v[4]; }
const out = "// © 2026 Adela Moreno Vega y Carlos Moreno Otto. Datos del mapa «Ríos y relieve» de España del Atlas. Se carga solo con ese mapa.\n" +
  "// Ríos grandes: Natural Earth 1:10m (dominio público). Ríos cortos, sistemas montañosos, mesetas y depresiones: trazado aproximado propio.\n" +
  "// Islas: es-atlas (IGN). Generado con herramientas/fisico.js: no se edita a mano.\n" +
  "const FI_P = " + JSON.stringify(FP) + ";\nconst FI_PISTA = " + JSON.stringify(PISTA) + ";\nconst FI_ANCLA = " + JSON.stringify(ancla) + ";\n" +
  "const FI_GEO = " + JSON.stringify({ type: "FeatureCollection", features: feats }) + ";\n";
fs.writeFileSync("datos/fisico.js", out);
const cuenta = {}; Object.values(P).forEach(v => cuenta[v[3]] = (cuenta[v[3]] || 0) + 1);
console.log("fisico.js", out.length, "bytes ·", Object.keys(P).length, "lugares", cuenta);
