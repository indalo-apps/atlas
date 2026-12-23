# Atlas

© 2026 **Adela Moreno Vega** y **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App para aprender geografía jugando con el mapa. Se puede instalar en el móvil y funciona sin conexión.

Se publica con GitHub Pages: https://indalo-apps.github.io/atlas/

## Qué tiene

- **España:** Provincias (50 y Ceuta y Melilla), Comunidades autónomas y Ríos y relieve (ríos, cordilleras, mesetas, picos, cabos, mares e islas, nivel ESO).
- **El mundo:** Europa, América, Asia, África y Oceanía (países, capitales y banderas, con las regiones de la ONU como zonas) y Océanos y mares (océanos, mares, golfos, estrechos y canales).
- **Juegos**, en tres grupos: **Aprender** (Explorar con buscador, Mi progreso, Preparar un examen y Repaso del día), **Practicar** (Encuéntralo, ¿Cuál es?, Escríbelo, Capitales, Gentilicios, Banderas y Siluetas, de fácil a difícil) y **Retos** (Contrarreloj y Duelo). En Ríos y relieve y en Océanos y mares, solo los de tocar en el mapa.
- Enlace directo a cada mapa: `?mapa=provincias`, `comunidades`, `fisico`, `europa`, `america`, `asia`, `africa`, `oceania`, `mundo` o `montes`.
- Partidas de 10, 20 o todas las preguntas; la partida se guarda en cada mapa; copia de seguridad en Ajustes.
- Se actualiza sola, sin cortar una partida a medias. Lo que trae cada versión está en [NOVEDADES.md](NOVEDADES.md).

## Cómo está hecha

| Carpeta | Qué hay |
| --- | --- |
| `src/` | Las piezas de la app: `plantilla.html`, `cuerpo.html`, `css/` y `js/` (numerados en el orden en que se cargan). En `src/js/fichas/`, una ficha por mapa (sus textos, zonas, puntos y capitales). |
| `datos/` | Los datos de cada mapa: `espana.js` (provincias y comunidades), `fisico.js` (Ríos y relieve), `europa.js`, `america.js`, `asia.js`, `africa.js`, `oceania.js` `mundo.js` (Océanos y mares) y `montes.js` (Ríos y montañas del mundo); `indice.json` (buscador) y `banderas/lista.json` los hace `construir.js`. Cada mapa carga solo los suyos (`src/js/cargador.js`). |
| `lib/` | Librerías de mapas (d3, topojson y las proyecciones compuestas). |
| `fuentes/` | Tipografías (Atkinson Hyperlegible y Bricolage Grotesque) y su `fonts.css`. |
| `iconos/` | Iconos de la app e imagen para compartir (`og.png`). |
| `banderas/` | Banderas de los países y, en `banderas/es/`, de las provincias y comunidades. |
| `herramientas/` | Programas para construir la app y generar los datos. |
| `pruebas/` | Pruebas automáticas. |

- **No se edita `index.html` a mano**: se construye con `node herramientas/construir.js` (con `--ver` comprueba que está al día).
- **Versión nueva**, en un paso: `node herramientas/version.js 7.4.1 "🛠️ Arreglado…" "✨ Nuevo…"` (cambia `app-version`, `CACHE` de `sw.js`, `NOVEDADES` de la app y `NOVEDADES.md`, y reconstruye).
- **Datos de los mapas** (escriben en `datos/`; necesitan `npm i world-atlas es-atlas topojson-client topojson-server topojson-simplify polygon-clipping d3-geo flag-icons`):
  - Continentes: `node herramientas/continente.js eu 0.2 europa.js EU Europa` (países, capitales y regiones en `herramientas/paises.js`).
  - España: `node herramientas/espana.js` (los ríos se conservan del archivo anterior, porque su fuente no está en npm).
  - Ríos y relieve: `node herramientas/fisico.js <carpeta con ne_10m_rivers_lake_centerlines y ne_10m_rivers_europe>` (Natural Earth, repositorio nvkelso/natural-earth-vector).
  - Océanos y mares: `node herramientas/mundo.js <carpeta con ne_50m_geography_marine_polys>`.
  - Ríos y montañas del mundo: `node herramientas/montes.js <carpeta con ne_50m_ y ne_10m_rivers_lake_centerlines y ne_10m_geography_regions_polys>`; cordilleras y río San Lorenzo, trazado propio.
- **Pruebas** (con un servidor local `python3 -m http.server 8765`; deben acabar en «TOTAL ERRORES: 0»): `partidas.py` (juega todos los modos en los 10 mapas), `ocho.py` (lo arreglado y lo nuevo de la 8.0), `selector.py` (mapas y juegos en sus grupos y ningún archivo perdido), `inicio.py` (selección y botón de inicio), `actualizacion.py` (una versión nueva no corta una partida), `zoom.py` (el zoom se conserva al acertar) y `fisico.py` (en Ríos y relieve y en Océanos y mares, todo se puede tocar).
- **Publicar**: al subir a `main`, GitHub Actions (`.github/workflows/publicar.yml`) comprueba `index.html`, pasa las pruebas y, solo si salen bien, publica en GitHub Pages.

## Autores
Adela Moreno Vega y Carlos Moreno Otto.

## Fuentes
- **Provincias y comunidades de España**: [es-atlas](https://github.com/martgnz/es-atlas) (IGN); países vecinos y ríos, [Natural Earth](https://www.naturalearthdata.com/). Banderas de las provincias y comunidades (`banderas/es/`, en WebP): Wikimedia Commons, vía [iso3166-flag-icons](https://github.com/amckenna41/iso3166-flag-icons) de Andrew McKenna (MIT). Alicante, Castellón, Valencia y A Coruña no tienen bandera provincial y no se preguntan; algunas provincias usan la bandera de su diputación.
- **Ríos y relieve**: ríos grandes y afluentes de Natural Earth 1:10m (dominio público); ríos cortos, cordilleras, mesetas y depresiones con trazado aproximado propio; islas de es-atlas (IGN).
- **Europa**: Natural Earth 1:50m (dominio público), vía world-atlas; Crimea dentro de Ucrania y Chipre entero. Kosovo se dibuja aparte y no se pregunta. Regiones: geoesquema de la ONU (M49); Chipre, en Europa del Sur.
- **América**: Natural Earth 1:50m (dominio público), vía world-atlas, sin Hawái. Groenlandia, Guayana Francesa, Puerto Rico, las Malvinas y los demás territorios no independientes se dibujan de fondo y no se preguntan. Regiones: geoesquema de la ONU (M49), con México en América Central. Bolivia: se pregunta Sucre (capital constitucional); el Gobierno está en La Paz.
- **Asia, África y Oceanía**: Natural Earth 1:50m (dominio público), vía world-atlas; Somalilandia dentro de Somalia; Taiwán, el Sáhara Occidental y los territorios no independientes se dibujan de fondo y no se preguntan. Regiones: geoesquema de la ONU (M49). Israel y Palestina no salen en el modo Capitales (capital en disputa). Guinea Ecuatorial: Ciudad de la Paz (capital desde enero de 2026).
- **Océanos y mares**: Natural Earth 1:50m (dominio público); países de fondo de Natural Earth 1:110m vía world-atlas.
- **Ríos y montañas del mundo**: ríos, desiertos y mesetas de Natural Earth 1:50m y 1:10m (dominio público); cordilleras y río San Lorenzo, trazado aproximado propio.
- **Banderas de los países**: [flag-icons](https://github.com/lipis/flag-icons) de Panayiotis Lipiridis, licencia MIT (`banderas/LICENSE-flag-icons.txt`); las 16 con escudo detallado, convertidas a WebP para que pesen menos.

## Licencia
Todos los derechos reservados. Se permite usar la app publicada con fines personales y educativos; no se permite copiar, modificar ni distribuir el código o los contenidos sin autorización de los autores. Texto completo en [LICENSE](LICENSE).

## Aviso
Esta app es una ayuda para repasar y puede contener errores. En caso de error o duda, la fuente fiable es el material oficial de la asignatura (libro de texto y apuntes del profesorado).
