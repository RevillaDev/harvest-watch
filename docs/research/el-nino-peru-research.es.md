# El Niño en Perú: impacto por región, precios y fuentes de datos para una web de monitoreo

*Investigación al 12 de diciembre de 2026. Fuentes validadas técnicamente ese mismo día (ver sección 6).*

---

## 1. Situación actual (diciembre 2026)

| Indicador | Estado | Fuente |
|---|---|---|
| Alerta nacional | **Alerta de El Niño Costero** vigente | ENFEN, Comunicado Oficial N.° 21-2026 (30-nov-2026) |
| Magnitud en la costa peruana (Niño 1+2) | **Extraordinaria hasta febrero 2027**, luego fuerte hasta mayo; El Niño costero duraría hasta julio 2027 | ENFEN |
| Pacífico central (Niño 3.4) | Muy fuerte hasta febrero 2027 | ENFEN / NOAA |
| NOAA (EE. UU.) | Mantiene "El Niño Advisory" (10-dic-2026); 96 % de probabilidad de evento muy fuerte en nov–ene | NOAA CPC (vía prensa) |
| Próximo comunicado ENFEN | **Lunes 14 de diciembre de 2026** | ENFEN |
| Inflación | El BCRP proyecta un 3,8 % al cierre de 2026, por encima de su meta (1 %–3 %). El Niño y el diésel presionan al alza | BCRP (vía prensa) |

**Qué significa:** se esperan lluvias intensas, huaicos y desbordes en la costa norte durante el verano 2027 (enero–abril), mar caliente que afecta la pesca, y posible **déficit de lluvias o sequía en la sierra sur**.

---

## 2. Cómo afecta El Niño a cada región y a qué alimentos

> El patrón típico de El Niño Costero, según los eventos de 1983, 1998, 2017 y 2023, es **"norte inundado, sur seco"**. Cada evento es distinto: valida siempre con los avisos de SENAMHI y los escenarios de CENEPRED.

| Zona | Regiones | Riesgo principal | Alimentos que producen | Efecto esperado en precios |
|---|---|---|---|---|
| **Costa norte** | Tumbes, Piura, Lambayeque, La Libertad | Lluvias extremas, desborde de ríos (Piura, Chira, Tumbes, La Leche), calor | **Limón** (Piura concentra la mayor parte), **arroz**, mango, plátano, banano orgánico, maíz amarillo duro, caña | **Limón:** el alza más fuerte. En 2017 subió un 133 % en un mes. En agosto de 2026, la floración en Piura estaba en ~30 % de lo normal. **Arroz:** riesgo de siembra o cosecha perdida y vías cortadas |
| **Costa central** | Áncash, Lima, Ica | Huaicos en quebradas (Rímac, Chillón, Cañete, Pisco), calor | Hortalizas, tomate, cebolla, uva, palta, espárrago, papa de costa | Cortes de la Carretera Central y la Panamericana encarecen los fletes hacia Lima |
| **Sierra norte** | Cajamarca, sierra de Piura y La Libertad | Lluvias intensas, deslizamientos | Papa, maíz, menestras, leche, arroz (Jaén, San Ignacio) | Pérdida de cultivos y aislamiento de zonas productoras |
| **Sierra centro** | Junín, Huánuco, Pasco, Huancavelica | Lluvias irregulares, heladas, sequía localizada (CENEPRED: 28 distritos de Huánuco en riesgo alto de sequía) | **Papa** (Junín y Huánuco son grandes proveedores de Lima), maíz amiláceo, haba, olluco | **Papa:** muy sensible. Ya hay alzas fuertes reportadas en 2026 |
| **Sierra sur** | Puno, Cusco, Apurímac, Ayacucho, Arequipa, Moquegua, Tacna | **Sequía o déficit hídrico** y heladas | Papa, quinua, cebada, maíz, leche, carne de alpaca y vacuno, arroz (Arequipa costa), cebolla (Arequipa) | Menor producción en la agricultura de secano y ganado debilitado |
| **Selva** | San Martín, Amazonas, Loreto, Ucayali | Variable: lluvias irregulares, crecidas | **Arroz** (San Martín es el primer productor nacional), plátano, café, cacao, yuca | Arroz más estable si la selva compensa al norte |
| **Mar** | Todo el litoral | Mar caliente, oleajes anómalos | Anchoveta, pota, bonito, perico | El bonito y el perico ya registraron alzas en Lima (oct-2026) |

### Precios reportados recientemente (referenciales y por verificar)

Las cifras varían mucho según el medio, la ciudad y el mercado. **Verifícalas con MIDAGRI, INEI o BCRP** antes de usarlas.

- **Papa blanca:** de S/ 0,64 a S/ 3,48/kg entre dic-2025 y dic-2026 (Infobae, 12-dic-2026). En Arequipa, entre S/ 3 y S/ 4/kg.
- **Limón:** en alza desde octubre en Lima. Comerciantes advierten que podría llegar a S/ 20/kg si cae la oferta. En Arequipa, S/ 6/kg a fines de noviembre.
- **Arroz extra:** casi estable, de S/ 4,59 a S/ 4,66/kg (+1,5 %), aunque hay alertas de disponibilidad.
- **IPC alimentos (INEI):** +1,49 % mensual en octubre de 2026.
- Algunos economistas estiman alzas de **20 % a 100 %** en ciertos alimentos, según los daños.

---

## 3. Dónde obtener los datos (fuentes para tu web)

Leyenda de acceso: 🟢 API o archivo descargable · 🟡 portal web o PDF (requiere scraping o carga manual) · 🔴 por solicitud

### 3.1 Estado de El Niño (nacional)

| Fuente | Qué da | Acceso | URL |
|---|---|---|---|
| **ENFEN** | Comunicado oficial quincenal: estado de alerta y pronóstico | 🟡 PDF | https://enfen.imarpe.gob.pe/comunicados/ |
| **NOAA CPC: índices** | Anomalía de temperatura del mar Niño 1+2 y Niño 3.4 (semanal y mensual) y ONI | 🟢 texto plano | https://www.cpc.ncep.noaa.gov/data/indices/ |
| **NOAA CPC: discusión** | Probabilidades mensuales | 🟡 HTML | https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml |

### 3.2 Temperatura y lluvias por distrito, pueblo o ciudad

| Fuente | Qué da | Acceso | Nota |
|---|---|---|---|
| **Open-Meteo** ⭐ | Pronóstico de 16 días, histórico desde 1940 (ERA5), temperatura, lluvia y humedad **por coordenada** | 🟢 API gratuita sin clave | https://open-meteo.com. **La mejor opción para empezar:** consultas el centroide de cada distrito y obtienes datos diarios para los 1 891 distritos |
| **SENAMHI: estaciones** | Datos observados de ~900 estaciones (temperatura máxima y mínima, lluvia, nivel de río) | 🟡 portal web (descarga con formulario y captcha, sin API documentada) | https://www.senamhi.gob.pe/?p=estaciones · tutorial: https://www.senamhi.gob.pe/mapas/descarga-datos/pdf/tutorial-para-la-descarga-de-datos.pdf |
| **SENAMHI: avisos meteorológicos** | Avisos por lluvias, heladas y calor con mapa por departamento y nivel (amarillo, naranja, rojo) | 🟡 web | https://www.senamhi.gob.pe/?p=aviso-meteorologico |
| **SENAMHI PISCO** | Grilla de lluvia y temperatura de alta resolución para todo Perú (histórica) | 🟢 descarga NetCDF | Ideal para calcular anomalías o "lluvia normal vs. actual" |
| **NASA POWER** | Datos diarios satelitales por coordenada | 🟢 API gratuita | https://power.larc.nasa.gov |
| **CHIRPS** | Lluvia diaria satelital (5 km) | 🟢 descarga | https://www.chc.ucsb.edu/data/chirps |

### 3.3 Ríos y desbordes

| Fuente | Qué da | Acceso | URL |
|---|---|---|---|
| **SENAMHI: Plataforma Phisis** | Niveles y caudales de ríos, alertas hidrológicas, pronóstico por cuenca | 🟡 web | https://www.gob.pe/21711-plataforma-hidrologica-phisis |
| **ANA: Observatorio del Agua** | Caudales, niveles y reservorios | 🟡 web | https://www.ana.gob.pe |
| **COEN / INDECI** | Umbrales de alerta de ríos críticos | 🟡 reportes | https://www.gob.pe/indeci |

### 3.4 Zonas afectadas día a día (emergencias)

| Fuente | Qué da | Acceso | Nota |
|---|---|---|---|
| **INDECI: SINPAD / COEN** | Reporte de emergencias **por departamento, provincia y distrito**, con fecha, tipo de peligro (inundación, huaico, lluvia intensa), daños a viviendas, **hectáreas de cultivo perdidas o afectadas**, vías y puentes | 🟡 reportes diarios en PDF y web | https://www.gob.pe/indeci · reportes del COEN, también replicados en el Congreso. No confirmé un dataset abierto diario: probablemente requiera scraping |
| **Declaratorias de emergencia (El Peruano)** | Decretos supremos con la lista de distritos en emergencia | 🟡 PDF / normas legales | https://busquedas.elperuano.pe |
| **CENEPRED: SIGRID** | **Escenarios de riesgo ante El Niño 2026-2027**: distritos en riesgo de inundación, movimientos en masa, sequía y déficit hídrico | 🟢/🟡 visor geoespacial con descarga de capas | https://sigrid.cenepred.gob.pe |
| **INEI** | Resumen mensual de emergencias | 🟡 PDF | https://www.gob.pe/inei |
| **MIDAGRI: daños agrícolas** | Hectáreas perdidas o afectadas por cultivo y región (sistema de monitoreo de daños) | 🟡 reportes | Pedir al SIEA o DGESEP |

### 3.5 Precios de alimentos

| Fuente | Qué da | Frecuencia | Acceso | URL |
|---|---|---|---|---|
| **MIDAGRI SISAP v2 (ciudades)** ⭐ | Precios mayoristas y minoristas **por región** (27 regiones, 45 productos) | Diaria y mensual | 🟢 endpoint HTML validado (ver sec. 6) | http://sistemas.midagri.gob.pe/sisap/portal2/ciudades/ |
| **FrutiData (Agromercado)** | Precios en chacra, mayoristas (diario) y de exportación (semanal) | Diaria | 🟡 observatorio | https://observatorio.agromercado.gob.pe |
| **Reporte diario GMML (Santa Anita)** | Volumen ingresado (t) y precio por producto, **con la región de procedencia** | Diaria | 🟡 PDF | https://www.gob.pe/institucion/midagri/informes-publicaciones |
| **Mercado Mayorista de Frutas N.° 2** | Igual que el anterior, para frutas | Diaria | 🟡 PDF | https://www.gob.pe/institucion/midagri/colecciones/14-reporte-de-ingreso-y-precios-en-el-mercado-mayorista-de-frutas-n-2 |
| **INEI: IPC** | Variación de precios por **ciudad** (26 ciudades) y por producto | Mensual (día 1) | 🟡 PDF / cuadros | https://www.inei.gob.pe |
| **BCRP: BCRPData** | Series de IPC y alimentos, **con API** | Mensual | 🟢 API JSON | Patrón: `https://estadisticas.bcrp.gob.pe/estadisticas/series/api/{CODIGO}/json` (ej. PN39445PM, IPC alimentos y bebidas de Lima) |
| **WFP (HDX)** | Precios por mercado y región | Histórico, desactualizado (hasta 2022) | 🟢 CSV | https://data.humdata.org/dataset/wfp-food-prices-for-peru |

> **Dato clave:** el reporte diario del GMML indica **de qué región viene cada producto** (ej. papa de Huánuco, limón de Piura). Ese es el puente entre "zona afectada" y "precio en Lima".

### 3.6 Qué produce cada región o distrito

| Fuente | Qué da | Acceso | URL |
|---|---|---|---|
| **MIDAGRI SIEA (tableros Power BI)** ⭐ | Siembras, cosechas, producción, impactos climáticos, calendario de siembras | 🟡 Power BI, sin API | https://siea.midagri.gob.pe/herramientas/estadistica-agropecuarias |
| **SIEA GEE** | Mapa de superficie agrícola e identificación de cultivos (satelital) | 🟡 visor | https://siea.midagri.gob.pe/gee/ |
| **Boletín "El Agro en Cifras"** | Producción mensual por cultivo y región | 🟡 PDF / Excel | https://www.gob.pe/institucion/midagri/informes-publicaciones |
| **Calendario de siembras y cosechas (MIDAGRI)** | En qué meses se cosecha cada cultivo en cada región | 🟡 PDF | Clave para saber si el desastre ocurre **en plena cosecha** |
| **INEI: CENAGRO 2012 y ENA (Encuesta Nacional Agropecuaria)** | Microdatos de unidades agropecuarias por distrito | 🟢 descarga de microdatos | https://proyectos.inei.gob.pe/microdatos/ |

### 3.7 Mapas base (límites de distritos)

| Fuente | Qué da | Acceso |
|---|---|---|
| **INEI: límites censales** / **HDX COD-AB Perú** | Polígonos de departamentos, provincias y distritos con código **UBIGEO** | 🟢 Shapefile / GeoJSON |
| **GeoGPS Perú** | Shapefiles de distritos, centros poblados, ríos y vías | 🟢 descarga |
| **INEI: centros poblados** | Coordenadas de pueblos y caseríos | 🟢 |

---

## 4. Cómo cruzar todo: la llave es el UBIGEO

Todas las fuentes peruanas usan el **UBIGEO** (código de 6 dígitos: `DDPPdd`, departamento, provincia y distrito). Ejemplo: `200101` = Piura / Piura / Piura.

```
                 ┌────────────── UBIGEO ──────────────┐
  Clima (Open-Meteo,      Emergencias         Producción         Precios
  SENAMHI) por centroide  (INDECI, SIGRID)    (SIEA)             (SIEA, GMML:
  del distrito            por distrito        por distrito        procedencia
                                              y cultivo           por región)
```

### Modelo de datos sugerido (PostgreSQL + PostGIS)

```sql
distrito        (ubigeo PK, nombre, provincia, departamento, geom, lat, lon, altitud)
clima_diario    (ubigeo, fecha, t_max, t_min, lluvia_mm, anomalia_lluvia, fuente)
aviso_senamhi   (id, fecha_inicio, fecha_fin, tipo, nivel, departamentos[])
emergencia      (id, ubigeo, fecha, peligro, viviendas_afectadas,
                 ha_cultivo_perdidas, ha_cultivo_afectadas, fuente_url)
produccion      (ubigeo, cultivo, anio, mes, ha_sembradas, ha_cosechadas, toneladas)
cultivo         (id, nombre, meses_cosecha[], region_principal)
precio_diario   (producto, mercado, fecha, precio_min, precio_max, precio_prom,
                 volumen_t, region_procedencia)
nino_indice     (fecha, nino12, nino34, estado_enfen)
```

### Indicador de "riesgo de precio" (lógica simple para empezar)

Para cada cultivo:

```
riesgo_precio(cultivo) = Σ distritos afectados [
      participación del distrito en la producción nacional del cultivo
    × severidad del evento (ha perdidas / ha sembradas, o nivel de alerta)
    × factor de temporada (1 si está en cosecha, 0.5 si en crecimiento)
  ]
  + señal de mercado: caída del volumen que entra al GMML desde esa región
  + variación del precio en 7 días
```

**Ejemplo:** si inunda Piura en marzo (cosecha de limón), Piura aporta la mayor parte del limón nacional y el ingreso de limón a Santa Anita cae un 30 %: **alerta roja de precio de limón**.

---

## 5. Propuesta de web (MVP)

**Pantallas**

1. **Mapa nacional:** distritos coloreados por estado (normal, aviso SENAMHI, emergencia INDECI, escenario de riesgo CENEPRED). Capas activables: lluvia de hoy, temperatura, ríos en alerta.
2. **Ficha de distrito o ciudad:** temperatura y lluvia día a día (gráfico de los últimos 30 días y pronóstico a 7 días), historial de emergencias, **qué produce** (top cultivos en toneladas) y si está en temporada de cosecha.
3. **Tablero de precios:** papa, arroz, limón, cebolla, tomate, plátano, pollo y pescado. Precio de hoy, variación semanal y mensual, y semáforo de riesgo.
4. **Panel El Niño:** estado ENFEN, gráfico del índice Niño 1+2 y fecha del próximo comunicado.
5. **Alertas:** suscripción por región o producto (correo o WhatsApp).

**Stack sugerido**

- Recolección: scripts en **Python** (requests, pdfplumber para los PDF del GMML e INDECI, BeautifulSoup) programados cada día (cron o GitHub Actions).
- Base de datos: **PostgreSQL + PostGIS** (o Supabase).
- Backend: FastAPI o Next.js API routes.
- Frontend: **Next.js + MapLibre / Leaflet** para el mapa y Recharts o ECharts para los gráficos.

**Orden recomendado de implementación**

1. Cargar los distritos (UBIGEO + polígonos + centroides).
2. Integrar **Open-Meteo** (temperatura y lluvia para todos los distritos): es lo más fácil y da valor inmediato.
3. Cargar la **producción por distrito (SIEA)** una vez, porque cambia poco.
4. Scraper del **reporte diario GMML**: precios y procedencia.
5. Scraper de los **reportes de emergencias de INDECI/COEN** y de los avisos de SENAMHI.
6. Capas de **escenarios de riesgo de CENEPRED** para El Niño 2026-2027.
7. Indicador de riesgo de precio y alertas.

---

## 6. Validación técnica de las fuentes (probadas el 12-dic-2026)

Se hicieron peticiones reales a cada fuente. El script [validate_data_sources.py](validate_data_sources.py) repite todas las pruebas (`python validate_data_sources.py`, solo usa la librería estándar). **Resultado: 14 de 14 fuentes automatizables respondieron.**

### ✅ Funcionan y se pueden automatizar

| Fuente | Endpoint probado | Formato | Dato obtenido el 12-dic-2026 | Para qué sirve en la web |
|---|---|---|---|---|
| **Open-Meteo: pronóstico** | `api.open-meteo.com/v1/forecast?latitude=..&longitude=..&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` | JSON, sin clave, **varias coordenadas por llamada** | Piura: máx. 31,6 °C, 12,5 mm de lluvia | Temperatura y lluvia de cada distrito (centroide) |
| **Open-Meteo: histórico** | `archive-api.open-meteo.com/v1/archive` | JSON | Piura, 30-nov al 6-dic: 10 a 34 mm/día | Gráfico de los últimos 30 días y anomalías |
| **NASA POWER** | `power.larc.nasa.gov/api/temporal/daily/point` | JSON | Piura, 30-nov: 32,9 mm | Respaldo satelital del clima |
| **NOAA: Niño 1+2 semanal** | `cpc.ncep.noaa.gov/data/indices/wksst9120.for` | Texto de ancho fijo | **Semana del 2-dic-2026: anomalía Niño 1+2 = +6,4 °C**; Niño 3.4 = +3,5 °C | Panel de El Niño |
| **NOAA ONI** | `cpc.ncep.noaa.gov/data/indices/oni.ascii.txt` | Texto | SON 2026: ONI = +2,73 | Intensidad global del evento |
| **ENFEN** | `enfen.imarpe.gob.pe/comunicados/` | HTML con enlaces a PDF | Último: N.° 21-2026 | Estado oficial (alerta o vigilancia) |
| **BCRP** | `estadisticas.bcrp.gob.pe/estadisticas/series/api/PN39445PM-PN01273PM/json/2025-1/2026-12` | JSON | Nov-2026: **IPC de Lima +6,27 % en 12 meses**; índice de alimentos = 130,97 (dic-2021 = 100) | Inflación de alimentos. Ojo: los `values` vienen en el orden de `config.series` |
| **FrutiData (MIDAGRI-Agromercado)** ⭐ | `frutidata.agromercado.gob.pe/api/productos` y `/api/public/cultivos/{papa\|limon\|palta\|mango\|quinua...}` | JSON (API interna, no documentada) | Series **diarias** de 2026 en el mayorista de Lima. Papa blanca: S/ 0,76 (1-ene) → **S/ 3,48 (11-dic)**; canchán: S/ 1,18 → **S/ 5,95**; limón sutil: S/ 1,42/kg | Precios diarios en Lima (11 productos) |
| **SISAP v2 ciudades (MIDAGRI)** ⭐⭐ | `sistemas.midagri.gob.pe/sisap/portal2/ciudades/resumenes/filtrar?region=200000&productos[]=0611&variables[]=may_precio_prom&periodicidad=mensual\|intervalo...` | HTML (tabla) | **Precios mayoristas y minoristas por región**, diarios y mensuales, desde 1997 | **La fuente clave de precios regionales**: 27 regiones y 45 productos |
| **CENEPRED SIGRID: escenarios** | `sigrid.cenepred.gob.pe/sigridv3/escenario-aviso/data-lluvia` | JSON | 869 escenarios. El último tiene vigencia el **15-dic-2026** ("Costa y sierra norte y centro") y su PDF está en `/sigridv3/documento/{id}/descargar` | Zonas en riesgo **hoy** por lluvias |
| **INDECI (datos abiertos)** | `datosabiertos.gob.pe/sites/default/files/BD_2026_Semestre_I.csv` (+ `BD_2003-2025_EMERGENCIAS.csv`) | CSV `;` latin-1 | 9 352 emergencias (1-ene al 30-jun-2026) **con UBIGEO** y **hectáreas de cultivo destruidas o afectadas** | Historial por distrito y entrenamiento del indicador de riesgo |
| **SENAMHI: lista de estaciones** | `senamhi.gob.pe/mapas/mapa-estaciones-2/` (JSON embebido en la página) | JSON dentro de HTML | 988 estaciones con código, coordenadas y estado (383 en tiempo real, 329 automáticas, 276 en diferido) | Ubicar la estación oficial más cercana a cada distrito |
| **HDX COD-AB Perú** | `data.humdata.org/api/3/action/package_show?id=cod-ab-per` | GeoJSON / SHP | Actualizado el 8-dic-2026 | Polígonos de distritos (mapa) |

#### Precios regionales obtenidos de SISAP (muestra real)

| Región | Producto | Oct-2026 | Nov-2026 | Dic-2026 (parcial) | Variación |
|---|---|---|---|---|---|
| **Piura** | Limón sutil, mayorista (bolsa de 50 kg) | S/ 100,00 | S/ 100,83 | S/ 123,00 (2-dic), S/ 126,50 (4-dic) | **+25 %** en diciembre |
| Piura | Limón sutil, minorista (kg) | S/ 4,19 | S/ 4,50 | S/ 4,63 | +10 % |
| **Junín** | Papa canchán, mayorista (kg) | S/ 1,17 | S/ 1,51 | **S/ 3,10** | **+165 %** desde octubre |
| Junín | Papa yungay, mayorista (kg) | S/ 1,13 | S/ 1,50 | **S/ 3,67** | **+225 %** |
| Junín | Arroz extra, minorista (kg) | S/ 4,37 | S/ 4,31 | S/ 4,30 | estable |
| Puno | Arroz extra, minorista (kg) | S/ 5,10 | S/ 5,29 | — | +4 % |

> Esto confirma con datos oficiales lo que decía la prensa: **la papa se disparó** y el **arroz está estable**. El limón sube en origen (Piura), aunque en Lima todavía no se refleja fuerte (S/ 1,42/kg en FrutiData).

**Códigos SISAP útiles.** Productos: `0104` papa, `0401` arroz, `0611` limón, `0212` cebolla, `0228` tomate, `0629` plátano, `0105` yuca, `0403` choclo, `0405` quinua, `1104` leche, `1105` huevos. Regiones: UBIGEO del departamento + `0000` (ej. `200000` Piura, `120000` Junín, `210000` Puno, `220000` San Martín). También hay ciudades propias: `030201` Andahuaylas, `060401` Chota, `060801` Jaén.

### ⚠️ Funcionan, pero no se pueden automatizar fácilmente

| Fuente | Situación |
|---|---|
| **MIDAGRI SIEA** (producción, siembras, precios, impactos climáticos, calendario) | La URL `siea.midagri.gob.pe/portal/precios` ahora redirige a la portada y `siea_bi/` da **404**. Las estadísticas están en **tableros Power BI** (ej. "Avance de Campaña Agrícola 2025/2026", "Análisis de Impactos Climáticos en la Agricultura", "Calendario de siembras y cosechas"). Se pueden ver, pero no tienen API: hay que descargar a mano o pedir los datos a MIDAGRI-DGESEP |
| **Producción por distrito** | En datos abiertos solo encontré **Cusco** (`DataSet_Estadistica_Agricola_2023_2024_2025.csv`: UBIGEO, cultivo, sembrado, cosechado, producción, precio en chacra, **superficie perdida**). Para las demás regiones, pedir a cada GERAGRI o DRA, o a MIDAGRI por la Ley de Transparencia |
| **Mercado Modelo de Piura** (datos abiertos) | El CSV existe (`mimercado_dataset.csv`) con UBIGEO y precios mayorista y minorista, pero **su último registro es del 13-mar-2026**. Está desactualizado: usar SISAP |
| **SENAMHI: datos por estación** | La lista de estaciones se obtiene, pero los datos de cada estación salen por formulario web. No validé un endpoint automatizable: hay que descargarlos a mano o solicitarlos a SENAMHI |
| **SENAMHI: avisos meteorológicos** | La página carga (incluye nowcasting y aviso de 24 h), pero los avisos van en HTML o imágenes. Se puede hacer scraping; como alternativa automatizable están los escenarios de SIGRID |
| **INDECI en tiempo real** | El CSV abierto llega **solo hasta el 30-jun-2026** (sale por semestre). `sinpad.indeci.gob.pe` responde 404. Para el día a día hay que extraer los reportes del COEN (PDF) o pedir acceso |
| **WFP (HDX) precios** | Los datos llegan solo hasta jun-2022. No sirve para lo actual |
| **SENAMHI PISCO (IRI)** | El repositorio pide iniciar sesión |
| **ANA SNIRH** | `snirh.ana.gob.pe` muestra una página por defecto de IIS. Para ríos, usar la plataforma Phisis de SENAMHI |

### Recomendación de fuentes para el MVP

| Módulo de la web | Fuente principal (automatizable) | Complemento |
|---|---|---|
| Temperatura y lluvia día a día por distrito | **Open-Meteo** | Estación SENAMHI más cercana (referencia) |
| Estado de El Niño | **NOAA Niño 1+2** + comunicado **ENFEN** | — |
| Zonas en riesgo hoy | **SIGRID escenarios** (JSON + PDF) | Avisos SENAMHI (scraping) |
| Zonas afectadas (historial) | **INDECI CSV** (con UBIGEO y hectáreas de cultivo) | Reportes COEN para lo más reciente |
| Precios por región | **SISAP v2 ciudades** | FrutiData (Lima, diario) y BCRP (inflación) |
| Qué produce cada zona | Carga manual única desde SIEA (Power BI) o solicitud a MIDAGRI | CSV de Cusco como modelo |
| Mapa | **HDX COD-AB** (GeoJSON) | — |

---

## 7. Limitaciones y cuidados

- **SISAP y FrutiData no son API públicas oficiales.** Son endpoints internos de sitios del Estado. Conviene consultarlos con moderación (una vez al día, con pausas entre llamadas), guardar copia local y estar listo por si cambian. Si la web va a ser pública, lo ideal es **pedir permiso o acceso formal a MIDAGRI**.
- **INDECI:** no hay dato diario abierto. El CSV sale por semestre. Para el seguimiento diario puedes pedir acceso por la **Ley de Transparencia (Ley 27806)** o procesar los reportes del COEN.
- **Producción por distrito** a nivel nacional no está en formato abierto (solo Cusco): es el dato que más esfuerzo manual requerirá.
- Las cifras de prensa sobre precios son inconsistentes. La web debe mostrar siempre la **fuente y la fecha** de cada dato.

---

## Fuentes consultadas

- [ENFEN: Comunicados oficiales](https://enfen.imarpe.gob.pe/comunicados/) · [Comunicado N.° 21-2026](https://enfen.imarpe.gob.pe/download/comunicado-oficial-enfen-n-21-2026-2/)
- [Infobae: El ENFEN mantiene alerta por El Niño Costero extraordinario hasta febrero de 2027](https://www.infobae.com/peru/2026/12/01/el-enfen-mantiene-alerta-por-el-nino-costero-extraordinario-hasta-febrero-de-2027-y-preve-mas-lluvias/)
- [NOAA CPC: ENSO Diagnostic Discussion](https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml) · [Watchers: NOAA lowers chance of historic El Niño](https://watchers.news/2026/12/10/noaa-lowers-chance-of-historic-strength-el-nino-to-25-but-very-strong-event-remains-likely/)
- [Infobae: alimentos que subieron por El Niño (oct-2026)](https://www.infobae.com/peru/2026/10/25/estos-son-los-alimentos-que-ya-subieron-y-los-que-podrian-encarecerse-en-los-proximos-meses-por-el-fenomeno-el-nino/) · [Infobae: papa, cebolla y tomate suben (dic-2026)](https://www.infobae.com/peru/2026/12/12/ahora-cocinar-lomo-saltado-cuesta-mas-del-doble-por-el-fenomeno-el-nino-papa-cebolla-y-tomate-suben/)
- [La República: El Niño podría encarecer los alimentos](https://larepublica.pe/economia/2026/08/17/el-nino-podria-encarecer-los-alimentos-en-peru-que-productos-subirian-mas-de-precio-hnews-462927) · [Agrolatam](https://www.agrolatam.com/peru/actualidad-peru/el-nino-golpea-los-mercados-de-peru-alimentos-basicos-registran-fuertes-aumentos/) · [Diario El Pueblo (Arequipa)](https://diarioelpueblo.com.pe/2026/11/29/el-nino-encarece-alimentos-en-los-mercados-de-arequipa/)
- [SENAMHI: Conocer los datos hidrometeorológicos](https://www.gob.pe/institucion/senamhi/pages/9313-conocer-los-datos-hidrometeorologicos-del-peru) · [Tutorial de descarga](https://www.senamhi.gob.pe/mapas/descarga-datos/pdf/tutorial-para-la-descarga-de-datos.pdf) · [Plataforma Phisis](https://www.gob.pe/21711-plataforma-hidrologica-phisis)
- [INDECI: presentación al Congreso (mar-2026)](https://www3.congreso.gob.pe/Docs/comisiones2025/vivienda/files/indeci/indeci-17-03-2026_vf_2.pdf) · [INEI: emergencias mayo 2026](https://www.gob.pe/institucion/inei/noticias/1411357-en-mayo-de-2026-se-registraron-425-emergencias-a-nivel-nacional)
- [CENEPRED: escenarios de riesgo El Niño 2026-2027 (Cajamarca)](https://www.gob.pe/institucion/cenepred/noticias/1414726-cenepred-expone-escenarios-de-riesgo-ante-el-fenomeno-el-nino-2026-2027-en-el-departamento-de-cajamarca) · [SIGRID: escenario de sequía](https://sigrid.cenepred.gob.pe/sigridv3/documento/22312/descargar) · [SIGRID: déficit hídrico](https://sigrid.cenepred.gob.pe/sigridv3/documento/22328/descargar) · [SINIA: Huánuco](https://sinia.minam.gob.pe/metadatos/326959)
- [MIDAGRI: noticias de precios mayoristas](https://www.gob.pe/institucion/midagri/noticias/1415167-midagri-se-mantienen-estables-los-precios-de-frutas-verduras-y-tuberculos-en-los-mercados-mayoristas) · [Reporte Mercado de Frutas N.° 2](https://www.gob.pe/institucion/midagri/colecciones/14-reporte-de-ingreso-y-precios-en-el-mercado-mayorista-de-frutas-n-2) · [FrutiData (El Peruano)](https://elperuano.pe/noticia/308719-frutidata-consulta-los-precios-agricolas-en-chacra-mercados-mayoristas-y-de-exportacion) · [Agraria.pe: FrutiData](https://www.agraria.pe/index.php/noticias/midagri-lanza-frutidata-observatorio-de-precios-de-productos-43455)
- [MIDAGRI: Evaluación mensual de la dinámica agropecuaria](https://cdn.www.gob.pe/uploads/document/file/9396404/6533728-evaluacion-mensual-de-la-dinamica-agropecuaria-octubre-2025.pdf) · [El Agro en Cifras](https://www.gob.pe/institucion/midagri/informes-publicaciones/1763886-boletin-estadistico-mensual-el-agro-en-cifras-2021)
- [BCRPData: IPC alimentos y bebidas Lima](https://estadisticas.bcrp.gob.pe/estadisticas/series/mensuales/resultados/PN39445PM/html) · [INEI: informe de precios oct-2026](https://www.inei.gob.pe/media/principales_indicadores/informe-de-precios-octubre2026.pdf)
- [HDX: WFP Food Prices Peru](https://data.humdata.org/m/dataset/wfp-food-prices-for-peru)
