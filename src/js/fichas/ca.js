// Ficha del mapa «Comunidades autónomas de España»: lo propio de este mapa (sus datos, en datos/espana.js).
FICHAS.ca = () => ({ espana: true, topo: { type: "Topology", bbox: TOPO_ES.bbox, transform: TOPO_ES.transform, arcs: TOPO_ES.arcs,
      objects: { provinces: TOPO_ES.objects.autonomous_regions, autonomous_regions: TOPO_ES.objects.autonomous_regions } },
    P: P_CA, cap: CAPXY_CA, vecinos: VECINOS_ES, rios: RIOS_ES, pal: PAL_COM, cont: "España", toda: "Toda España",
    dots: ["18", "19"], noShape: [], can: ["05"], islasCentro: "04", kp: "atlas:ca:", archivo: "atlas-comunidades.png",
    capIgual: ["13", "14", "18", "19"], capTxt: "Sin Madrid, Murcia, Ceuta y Melilla, cuya capital se llama como la comunidad",
    brand: 'Atlas · Comunidades<small><span class="num">17</span> comunidades y <span class="num">2</span> ciudades autónomas</small>' });
