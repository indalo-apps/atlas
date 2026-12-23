// Junta las piezas de src/ en index.html (la app que se publica es siempre ese archivo).
//   node herramientas/construir.js         → escribe index.html
//   node herramientas/construir.js --ver   → solo comprueba que index.html está al día (sale con error si no)
// En src/plantilla.html, una línea «@incluir <ruta>» (sola, o dentro de /* */, // o <!-- -->) se cambia por el archivo src/<ruta>.
const fs = require("fs"), path = require("path");
const raiz = path.join(__dirname, ".."), src = path.join(raiz, "src");
const MARCA = /^[ \t]*(?:\/\*|\/\/|<!--)?[ \t]*@incluir[ \t]+(\S+?)[ \t]*(?:\*\/|-->)?[ \t]*$/;
function montar(archivo, pila = []) {
  if (pila.includes(archivo)) throw new Error("Inclusión circular: " + pila.concat(archivo).join(" → "));
  const texto = fs.readFileSync(path.join(src, archivo), "utf8");
  return texto.split(/(?<=\n)/).map(linea => {
    const m = linea.replace(/\r?\n$/, "").match(MARCA);
    if (!m) return linea;
    const dentro = montar(m[1], pila.concat(archivo));
    return dentro.endsWith("\n") ? dentro : dentro + "\n";
  }).join("");
}
const nuevo = montar("plantilla.html"), destino = path.join(raiz, "index.html");
// 8.0 · Dos listas que salen de los archivos: las banderas (para guardarlas sin conexión) y el índice del buscador
const listar = d => fs.readdirSync(path.join(raiz, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(d + "/" + e.name) : /\.(svg|webp)$/.test(e.name) ? [d + "/" + e.name] : []);
function indice() {
  const vm = require("vm"), c = vm.createContext({ window: {} }), lee = f => fs.readFileSync(path.join(raiz, f), "utf8");
  const NOMBRES = { es: "P_ES", ca: "P_CA", fi: "FI_P", eu: "EU_P", am: "AM_P", as: "AS_P", af: "AF_P", oc: "OC_P", mu: "MU_P", mo: "MO_P" }, sinCapital = ["fi", "mu", "mo"], out = [];
  ["src/js/01-datos.js", "datos/fisico.js", "datos/europa.js", "datos/america.js", "datos/asia.js", "datos/africa.js", "datos/oceania.js", "datos/mundo.js", "datos/montes.js"].forEach(f => vm.runInContext(lee(f), c));
  for (const m of Object.keys(NOMBRES)) for (const [id, v] of Object.entries(vm.runInContext(NOMBRES[m], c))) out.push([v[0], v[1], sinCapital.includes(m) ? "" : v[2], m, id]);
  return out;
}
const generados = { "banderas/lista.json": JSON.stringify(listar("banderas").sort()) + "\n", "datos/indice.json": JSON.stringify(indice()) + "\n" };
if (process.argv.includes("--ver")) {
  for (const [f, t] of Object.entries(generados)) if (!fs.existsSync(path.join(raiz, f)) || fs.readFileSync(path.join(raiz, f), "utf8") !== t) { console.error(f + " NO está al día: ejecuta node herramientas/construir.js"); process.exit(1); }
  const actual = fs.existsSync(destino) ? fs.readFileSync(destino, "utf8") : "";
  if (actual !== nuevo) { console.error("index.html NO está al día: ejecuta node herramientas/construir.js"); process.exit(1); }
  console.log("index.html al día (" + nuevo.length + " caracteres)");
} else { for (const [f, t] of Object.entries(generados)) fs.writeFileSync(path.join(raiz, f), t); fs.writeFileSync(destino, nuevo); console.log("index.html construido (" + nuevo.length + " caracteres)"); }
