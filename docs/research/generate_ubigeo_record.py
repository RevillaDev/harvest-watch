"""Generate the record of Peru's provinces and districts from INEI's UBIGEO list.

Downloads the INEI open data file "Ubigeos (Códigos de Ubicación Geográfica)", edition 2022
(1 891 districts), with one request, reads the latin-1 `;` CSV inside the zip, keeps the rows
whose IDDIST is a 6-digit code (the file ends with footnotes), checks the counts and writes the
record that the region profile reads (ADR 0020).

Usage:
    python -I docs/research/generate_ubigeo_record.py \
        --output app/features/region-profile/infrastructure/records/inei-ubigeo-2022.json

Data: Instituto Nacional de Estadística e Informática (INEI), Plataforma Nacional de Datos
Abiertos.
"""

import argparse
import csv
import datetime
import email.utils
import io
import json
import pathlib
import re
import sys
import urllib.request
import zipfile

SOURCE_URL = "https://www.inei.gob.pe/media/DATOS_ABIERTOS/UBIGEOS/UBIGEOS_2022_1891_distritos.zip"
CSV_NAME = "UBIGEOS_2022_1891_distritos.csv"
EXPECTED_DISTRICTS = 1891
EXPECTED_PROVINCES = 196
EXPECTED_DEPARTMENTS = 25
DISTRICT_CODE = re.compile(r"^\d{6}$")


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "HarvestWatch/1.0"})
    with urllib.request.urlopen(request, timeout=60) as response:
        last_modified = response.headers.get("Last-Modified")
        return response.read(), last_modified


def read_districts(zipped):
    text = zipfile.ZipFile(io.BytesIO(zipped)).read(CSV_NAME).decode("latin-1")
    rows = list(csv.reader(io.StringIO(text), delimiter=";"))
    header = rows[0]
    if header[:4] != ["IDDIST", "NOMBDEP", "NOMBPROV", "NOMBDIST"]:
        sys.exit(f"Unexpected header: {header}")
    districts = [
        {
            "code": row[0],
            "department": row[1].strip(),
            "province": row[2].strip(),
            "district": row[3].strip(),
        }
        for row in rows[1:]
        if row and DISTRICT_CODE.match(row[0])
    ]
    return sorted(districts, key=lambda district: district["code"])


def check_counts(districts):
    provinces = {district["code"][:4] for district in districts}
    departments = {district["code"][:2] for district in districts}
    counts = (len(districts), len(provinces), len(departments))
    expected = (EXPECTED_DISTRICTS, EXPECTED_PROVINCES, EXPECTED_DEPARTMENTS)
    if counts != expected:
        sys.exit(f"Counts {counts} differ from {expected}")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--output", required=True, type=pathlib.Path)
    arguments = parser.parse_args()

    zipped, last_modified = download(SOURCE_URL)
    if not last_modified:
        sys.exit("The INEI answer has no Last-Modified date")
    published_on = email.utils.parsedate_to_datetime(last_modified).date().isoformat()
    districts = read_districts(zipped)
    check_counts(districts)

    record = {
        "source": "INEI, Ubigeos 2022",
        "url": SOURCE_URL,
        "publishedOn": published_on,
        "retrievedOn": datetime.date.today().isoformat(),
        "districts": districts,
    }
    arguments.output.write_text(
        json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )
    print(f"{len(districts)} districts written to {arguments.output}")


if __name__ == "__main__":
    main()
