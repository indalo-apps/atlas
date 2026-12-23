// 5.0 · El mapa elegido lo decide el cargador de la página (src/js/cargador.js), que solo descarga sus datos
const MAPA = window.ATLAS_MAPA || "es";
// Coordenadas de las capitales [longitud, latitud]
const CAPXY_ES = {
  "01": [-2.672, 42.847], "02": [-1.856, 38.994], "03": [-0.481, 38.345], "04": [-2.464, 36.834], "05": [-4.700, 40.656],
  "06": [-6.970, 38.879], "07": [2.650, 39.570], "08": [2.170, 41.387], "09": [-3.700, 42.344], "10": [-6.372, 39.475],
  "11": [-6.288, 36.527], "12": [-0.038, 39.986], "13": [-3.927, 38.985], "14": [-4.779, 37.888], "15": [-8.411, 43.362],
  "16": [-2.137, 40.070], "17": [2.821, 41.979], "18": [-3.598, 37.177], "19": [-3.167, 40.633], "20": [-1.981, 43.318],
  "21": [-6.945, 37.261], "22": [-0.408, 42.140], "23": [-3.790, 37.779], "24": [-5.567, 42.599], "25": [0.620, 41.617],
  "26": [-2.445, 42.466], "27": [-7.556, 43.012], "28": [-3.704, 40.417], "29": [-4.421, 36.721], "30": [-1.130, 37.992],
  "31": [-1.645, 42.812], "32": [-7.864, 42.336], "33": [-5.849, 43.361], "34": [-4.528, 42.010], "35": [-15.413, 28.124],
  "36": [-8.645, 42.431], "37": [-5.664, 40.970], "38": [-16.252, 28.464], "39": [-3.804, 43.462], "40": [-4.118, 40.948],
  "41": [-5.984, 37.389], "42": [-2.468, 41.764], "43": [1.245, 41.119], "44": [-1.106, 40.344], "45": [-4.027, 39.863],
  "46": [-0.376, 39.470], "47": [-4.724, 41.652], "48": [-2.935, 43.263], "49": [-5.745, 41.503], "50": [-0.889, 41.649],
};

// id INE → [nombre, nombre cooficial/alternativo, capital, comunidad]
const P_ES = {
  "01": ["Álava", "Araba", "Vitoria-Gasteiz", "País Vasco"],
  "02": ["Albacete", "", "Albacete", "Castilla-La Mancha"],
  "03": ["Alicante", "Alacant", "Alicante", "Comunitat Valenciana"],
  "04": ["Almería", "", "Almería", "Andalucía"],
  "05": ["Ávila", "", "Ávila", "Castilla y León"],
  "06": ["Badajoz", "", "Badajoz", "Extremadura"],
  "07": ["Baleares", "Illes Balears", "Palma", "Illes Balears"],
  "08": ["Barcelona", "", "Barcelona", "Cataluña"],
  "09": ["Burgos", "", "Burgos", "Castilla y León"],
  "10": ["Cáceres", "", "Cáceres", "Extremadura"],
  "11": ["Cádiz", "", "Cádiz", "Andalucía"],
  "12": ["Castellón", "Castelló", "Castellón de la Plana", "Comunitat Valenciana"],
  "13": ["Ciudad Real", "", "Ciudad Real", "Castilla-La Mancha"],
  "14": ["Córdoba", "", "Córdoba", "Andalucía"],
  "15": ["A Coruña", "La Coruña", "A Coruña", "Galicia"],
  "16": ["Cuenca", "", "Cuenca", "Castilla-La Mancha"],
  "17": ["Girona", "Gerona", "Girona", "Cataluña"],
  "18": ["Granada", "", "Granada", "Andalucía"],
  "19": ["Guadalajara", "", "Guadalajara", "Castilla-La Mancha"],
  "20": ["Gipuzkoa", "Guipúzcoa", "San Sebastián", "País Vasco"],
  "21": ["Huelva", "", "Huelva", "Andalucía"],
  "22": ["Huesca", "", "Huesca", "Aragón"],
  "23": ["Jaén", "", "Jaén", "Andalucía"],
  "24": ["León", "", "León", "Castilla y León"],
  "25": ["Lleida", "Lérida", "Lleida", "Cataluña"],
  "26": ["La Rioja", "", "Logroño", "La Rioja"],
  "27": ["Lugo", "", "Lugo", "Galicia"],
  "28": ["Madrid", "", "Madrid", "Comunidad de Madrid"],
  "29": ["Málaga", "", "Málaga", "Andalucía"],
  "30": ["Murcia", "", "Murcia", "Región de Murcia"],
  "31": ["Navarra", "Nafarroa", "Pamplona", "Navarra"],
  "32": ["Ourense", "Orense", "Ourense", "Galicia"],
  "33": ["Asturias", "", "Oviedo", "Principado de Asturias"],
  "34": ["Palencia", "", "Palencia", "Castilla y León"],
  "35": ["Las Palmas", "", "Las Palmas de Gran Canaria", "Canarias"],
  "36": ["Pontevedra", "", "Pontevedra", "Galicia"],
  "37": ["Salamanca", "", "Salamanca", "Castilla y León"],
  "38": ["Santa Cruz de Tenerife", "", "Santa Cruz de Tenerife", "Canarias"],
  "39": ["Cantabria", "", "Santander", "Cantabria"],
  "40": ["Segovia", "", "Segovia", "Castilla y León"],
  "41": ["Sevilla", "", "Sevilla", "Andalucía"],
  "42": ["Soria", "", "Soria", "Castilla y León"],
  "43": ["Tarragona", "", "Tarragona", "Cataluña"],
  "44": ["Teruel", "", "Teruel", "Aragón"],
  "45": ["Toledo", "", "Toledo", "Castilla-La Mancha"],
  "46": ["Valencia", "València", "Valencia", "Comunitat Valenciana"],
  "47": ["Valladolid", "", "Valladolid", "Castilla y León"],
  "48": ["Bizkaia", "Vizcaya", "Bilbao", "País Vasco"],
  "49": ["Zamora", "", "Zamora", "Castilla y León"],
  "50": ["Zaragoza", "", "Zaragoza", "Aragón"],
  "51": ["Ceuta", "", "Ceuta", "Ciudad autónoma de Ceuta"],
  "52": ["Melilla", "", "Melilla", "Ciudad autónoma de Melilla"],
};
const VACIO = { type: "FeatureCollection", features: [] };
// id → [nombre, nombre alternativo, capital, zona]
const P_CA = {
  "01": ["Andalucía", "", "Sevilla", "Sur y Canarias"], "02": ["Aragón", "", "Zaragoza", "Este"], "03": ["Principado de Asturias", "Asturias", "Oviedo", "Norte"],
  "04": ["Illes Balears", "Islas Baleares", "Palma", "Este"], "05": ["Canarias", "", "Las Palmas de Gran Canaria y Santa Cruz de Tenerife", "Sur y Canarias"],
  "06": ["Cantabria", "", "Santander", "Norte"], "07": ["Castilla y León", "", "Valladolid", "Centro"], "08": ["Castilla-La Mancha", "", "Toledo", "Centro"],
  "09": ["Cataluña", "Catalunya", "Barcelona", "Este"], "10": ["Comunitat Valenciana", "Comunidad Valenciana", "Valencia", "Este"], "11": ["Extremadura", "", "Mérida", "Centro"],
  "12": ["Galicia", "", "Santiago de Compostela", "Norte"], "13": ["Comunidad de Madrid", "", "Madrid", "Centro"], "14": ["Región de Murcia", "", "Murcia", "Este"],
  "15": ["Navarra", "Comunidad Foral de Navarra", "Pamplona", "Norte"], "16": ["País Vasco", "Euskadi", "Vitoria-Gasteiz", "Norte"], "17": ["La Rioja", "", "Logroño", "Norte"],
  "18": ["Ceuta", "", "Ceuta", "Sur y Canarias"], "19": ["Melilla", "", "Melilla", "Sur y Canarias"] };
const CAPXY_CA = { "01": [-5.984, 37.389], "02": [-0.889, 41.649], "03": [-5.849, 43.361], "04": [2.65, 39.57], "05": [-15.413, 28.124], "06": [-3.804, 43.462],
  "07": [-4.724, 41.652], "08": [-4.027, 39.863], "09": [2.17, 41.387], "10": [-0.376, 39.47], "11": [-6.343, 38.916], "12": [-8.545, 42.878], "13": [-3.704, 40.417],
  "14": [-1.13, 37.992], "15": [-1.645, 42.812], "16": [-2.672, 42.847], "17": [-2.445, 42.466] };
const GENT_CA = { "01": "andaluces", "02": "aragoneses", "03": "asturianos", "04": "baleares", "05": "canarios", "06": "cántabros", "07": "castellanos y leoneses|castellanoleoneses",
  "08": "castellanomanchegos", "09": "catalanes", "10": "valencianos", "11": "extremeños", "12": "gallegos", "13": "madrileños", "14": "murcianos", "15": "navarros",
  "16": "vascos", "17": "riojanos", "18": "ceutíes", "19": "melillenses" };
// 5.0 · Cada mapa es una ficha: sus datos, sus palabras y sus reglas. Solo se monta la del mapa elegido
// (los datos de los demás ni se descargan). Para añadir un mapa basta con añadir su ficha y su archivo de datos.
// Palabras: «uno» y «unos» (provincia/provincias), «la» o «el», y «busca» (Encuéntrala/Encuéntralo)
const PAL_PROV = { uno: "provincia", unos: "provincias", Uno: "Provincia", art: "la", busca: "Encuéntrala", toca: "Toca la provincia" };
const PAL_COM = { uno: "comunidad", unos: "comunidades", Uno: "Comunidad", art: "la", busca: "Encuéntrala", toca: "Toca la comunidad" };
const PAL_FIS = { uno: "lugar", unos: "lugares", Uno: "Lugar", art: "el", busca: "Encuéntralo", toca: "Toca el río, la sierra o el cabo" };
const PAL_MAR = { uno: "lugar", unos: "lugares", Uno: "Lugar", art: "el", busca: "Encuéntralo", toca: "Toca el océano, el mar o el estrecho" };
const PAL_MON = { uno: "lugar", unos: "lugares", Uno: "Lugar", art: "el", busca: "Encuéntralo", toca: "Toca el río, la cordillera o el pico" };
const PAL_PAIS = { uno: "país", unos: "países", Uno: "País", art: "el", busca: "Encuéntralo", toca: "Toca el país" };
// Las fichas de cada mapa están en src/js/fichas/ (una por mapa); aquí solo se declara dónde se guardan
const FICHAS = {};
