"""
Valida las fuentes de datos para la web de monitoreo de El Niño en Perú.
Uso:  python validar_fuentes.py
Solo usa la librería estándar de Python 3.9+.
Cada prueba imprime OK / FALLA y una muestra del dato más reciente.
"""
import csv
import io
import json
import re
import urllib.request
from datetime import date, timedelta

UA = "Mozilla/5.0 (monitor-el-nino-peru; validacion de fuentes)"
HOY = date.today()


def get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def limpiar_html(b):
    t = b.decode("utf-8", "ignore")
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", t).strip()


# ---------------------------------------------------------------- pruebas ---

def open_meteo():
    # Varias coordenadas en una sola llamada (Piura, Puno, Lima)
    url = ("https://api.open-meteo.com/v1/forecast?latitude=-5.19,-15.84,-12.05"
           "&longitude=-80.63,-70.02,-77.04&daily=temperature_2m_max,"
           "temperature_2m_min,precipitation_sum&timezone=America/Lima&forecast_days=3")
    d = json.loads(get(url))
    p = d[0]["daily"]
    return f"Piura {p['time'][0]}: max {p['temperature_2m_max'][0]} C, lluvia {p['precipitation_sum'][0]} mm"


def open_meteo_historico():
    ini = (HOY - timedelta(days=12)).isoformat()
    fin = (HOY - timedelta(days=6)).isoformat()
    url = ("https://archive-api.open-meteo.com/v1/archive?latitude=-5.19&longitude=-80.63"
           f"&start_date={ini}&end_date={fin}&daily=precipitation_sum&timezone=America/Lima")
    d = json.loads(get(url))["daily"]
    return f"Piura lluvia {d['time'][0]}..{d['time'][-1]}: {d['precipitation_sum']}"


def nasa_power():
    ini = (HOY - timedelta(days=12)).strftime("%Y%m%d")
    fin = (HOY - timedelta(days=8)).strftime("%Y%m%d")
    url = ("https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,PRECTOTCORR"
           f"&community=AG&longitude=-80.63&latitude=-5.19&start={ini}&end={fin}&format=JSON")
    d = json.loads(get(url))["properties"]["parameter"]["PRECTOTCORR"]
    return f"Piura lluvia: {d}"


def noaa_nino12():
    t = get("https://www.cpc.ncep.noaa.gov/data/indices/wksst9120.for").decode()
    ult = t.strip().splitlines()[-1].split()
    # columnas: semana, Nino1+2 SST, anom, Nino3 SST, anom, Nino34 SST, anom, Nino4 SST, anom
    return f"semana {ult[0]}: Nino1+2 anomalia {ult[2]} C | Nino3.4 anomalia {ult[6]} C"


def noaa_oni():
    t = get("https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt").decode()
    return "ONI ultimo: " + " ".join(t.strip().splitlines()[-1].split())


def bcrp():
    url = ("https://estadisticas.bcrp.gob.pe/estadisticas/series/api/"
           f"PN39445PM-PN01273PM/json/{HOY.year - 1}-1/{HOY.year}-12")
    d = json.loads(get(url))
    ult = d["periods"][-1]
    # El orden de "values" sigue a config.series (no al orden pedido en la URL)
    nombres = [s["name"].split(" - ")[-1] + (" var12m%" if "var%" in s["name"] else " indice")
               for s in d["config"]["series"]]
    return f"{ult['name']}: " + " | ".join(f"{n}={float(v):.2f}" for n, v in zip(nombres, ult["values"]))


def frutidata():
    d = json.loads(get("https://frutidata.agromercado.gob.pe/api/public/cultivos/papa"))
    serie = {}
    for graficos in d["graficosPorCategoria"].values():
        for g in graficos:
            for r in g.get("data", []):
                if r["can_valor"]:
                    serie[r["txt_nombre_serie"]] = (r["txt_etiqueta_valor"], r["can_valor"])
            break
    return "Mayorista Lima: " + ", ".join(f"{k} S/{v[1]} ({v[0]})" for k, v in list(serie.items())[:3])


SISAP = "http://sistemas.midagri.gob.pe/sisap/portal2/ciudades/resumenes/filtrar"
# Codigos de producto SISAP: 0104=Papa, 0401=Arroz, 0611=Limon, 0212=Cebolla, 0228=Tomate, 0629=Platano
# Codigos de region = UBIGEO de departamento + "0000" (200000=Piura, 120000=Junin, 210000=Puno ...)


def sisap_regional():
    url = (f"{SISAP}?region=200000&variables[]=may_precio_prom&variables[]=min_precio_prom"
           f"&fecha={HOY:%d/%m/%Y}&anios[]={HOY.year}&meses[]={HOY.month}"
           f"&productos[]=0611&periodicidad=mensual&__ajax_carga_final=consulta&ajax=true")
    t = limpiar_html(get(url))
    return t[t.find("Limon"):][:160]


def sisap_diario():
    desde = (HOY - timedelta(days=14)).strftime("%d/%m/%Y")
    url = (f"{SISAP}?region=120000&variables[]=may_precio_prom&fecha={HOY:%d/%m/%Y}"
           f"&desde={desde}&hasta={HOY:%d/%m/%Y}&productos[]=0104&periodicidad=intervalo"
           f"&__ajax_carga_final=consulta&ajax=true")
    t = limpiar_html(get(url))
    return t[t.find("Fecha"):][:200]


def sigrid_escenarios():
    d = json.loads(get("https://sigrid.cenepred.gob.pe/sigridv3/escenario-aviso/data-lluvia"))["data"]
    d.sort(key=lambda x: x["inicio_vigencia"], reverse=True)
    x = d[0]
    return (f"{len(d)} escenarios; ultimo {x['inicio_vigencia'][:10]} '{x['ambito']}' -> "
            f"https://sigrid.cenepred.gob.pe/sigridv3/documento/{x['id_documento']}/descargar")


def indeci_datos_abiertos():
    raw = get(f"https://www.datosabiertos.gob.pe/sites/default/files/BD_{HOY.year}_Semestre_I.csv", 120)
    t = raw.decode("latin-1")
    filas = list(csv.reader(io.StringIO(t), delimiter=";"))
    return f"{len(filas) - 1} emergencias; columnas incluyen COD_UBIGEO, PELIGRO, HAS CULTIVO DESTRUIDO/AFECTADO"


def senamhi_estaciones():
    t = get("https://www.senamhi.gob.pe/mapas/mapa-estaciones-2/").decode("utf-8", "ignore")
    n = len(re.findall(r'\{"nom": "', t))
    return f"{n} estaciones con nombre, coordenadas, codigo y estado (embebidas en la pagina)"


def enfen():
    t = get("https://enfen.imarpe.gob.pe/comunicados/").decode("utf-8", "ignore")
    nums = sorted(set(re.findall(r"comunicado-oficial-enfen-n-(\d+)-(\d{4})", t)), key=lambda x: (x[1], int(x[0])))
    return f"ultimo comunicado listado: N.{nums[-1][0]}-{nums[-1][1]}" if nums else "sin comunicados"


def hdx_limites():
    d = json.loads(get("https://data.humdata.org/api/3/action/package_show?id=cod-ab-per"))["result"]
    geo = [r for r in d["resources"] if "geojson" in r["name"].lower()]
    return f"actualizado {d['last_modified'][:10]}; GeoJSON: {geo[0]['url'] if geo else 'n/d'}"


PRUEBAS = [
    ("Clima    | Open-Meteo pronostico", open_meteo),
    ("Clima    | Open-Meteo historico", open_meteo_historico),
    ("Clima    | NASA POWER", nasa_power),
    ("El Nino  | NOAA Nino 1+2 semanal", noaa_nino12),
    ("El Nino  | NOAA ONI", noaa_oni),
    ("El Nino  | ENFEN comunicados", enfen),
    ("Precios  | BCRP API", bcrp),
    ("Precios  | FrutiData (Lima mayorista)", frutidata),
    ("Precios  | SISAP regional mensual", sisap_regional),
    ("Precios  | SISAP regional diario", sisap_diario),
    ("Riesgo   | CENEPRED SIGRID escenarios", sigrid_escenarios),
    ("Emergen. | INDECI datos abiertos", indeci_datos_abiertos),
    ("Clima    | SENAMHI lista estaciones", senamhi_estaciones),
    ("Mapas    | HDX limites distritales", hdx_limites),
]

if __name__ == "__main__":
    ok = 0
    for nombre, fn in PRUEBAS:
        try:
            muestra = fn()
            ok += 1
            print(f"[OK]    {nombre}\n        {muestra}")
        except Exception as e:  # noqa: BLE001
            print(f"[FALLA] {nombre}\n        {type(e).__name__}: {e}")
    print(f"\n{ok}/{len(PRUEBAS)} fuentes respondieron.")
