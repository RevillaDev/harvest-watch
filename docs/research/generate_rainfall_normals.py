"""Generate the 1991-2020 daily rainfall normals of the 25 department capitals.

Downloads ERA5 daily precipitation from the Open-Meteo Historical Weather API, one
request per capital and year, slowly enough to stay inside the free, non-commercial
limits (600 calls a minute, 5 000 an hour, 10 000 a day; a year of one location
weighs about 26 calls). Every answer is kept in --cache-dir, so the script can be
stopped and started again. When every year is downloaded it writes, for each
capital, the average rain of every day of the year (29 February averages the leap
years only) to --output.

Usage:
    python -I docs/research/generate_rainfall_normals.py \
        --cache-dir <folder outside the repository> \
        --output app/features/weather/infrastructure/records/rainfall-normals-1991-2020.json

Data: Open-Meteo.com (CC BY 4.0), ERA5 (Copernicus Climate Change Service).
"""

import argparse
import datetime
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
CLIENT_NAME = "HarvestWatch/1.0"
FIRST_YEAR = 1991
LAST_YEAR = 2020
SECONDS_BETWEEN_REQUESTS = 20
CAPITALS_FILE = pathlib.Path("app/features/weather/domain/value-objects/department-capital.ts")
CAPITAL_PATTERN = re.compile(
    r'departmentCode: "(\d{2})".*?latitude: (-?[\d.]+),\s*longitude: (-?[\d.]+)', re.S
)


def read_capitals():
    capitals = [
        {"departmentCode": code, "latitude": float(latitude), "longitude": float(longitude)}
        for code, latitude, longitude in CAPITAL_PATTERN.findall(CAPITALS_FILE.read_text("utf-8"))
    ]
    if len(capitals) != 25:
        sys.exit(f"Expected 25 capitals in {CAPITALS_FILE}, found {len(capitals)}")
    return capitals


def seconds_until_next(unit):
    now = datetime.datetime.now(datetime.timezone.utc)
    if unit == "minute":
        return 65
    if unit == "hour":
        next_hour = (now + datetime.timedelta(hours=1)).replace(minute=0, second=0, microsecond=0)
        return (next_hour - now).total_seconds() + 60
    tomorrow = (now + datetime.timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
    return (tomorrow - now).total_seconds() + 120


def download_year(capital, year):
    parameters = urllib.parse.urlencode(
        {
            "latitude": capital["latitude"],
            "longitude": capital["longitude"],
            "start_date": f"{year}-01-01",
            "end_date": f"{year}-12-31",
            "daily": "precipitation_sum",
            "timezone": "America/Lima",
            "models": "era5",
        }
    )
    request = urllib.request.Request(
        f"{ARCHIVE_URL}?{parameters}", headers={"User-Agent": CLIENT_NAME}
    )
    while True:
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            reason = json.loads(error.read() or b"{}").get("reason", "")
            unit = "minute" if "Minutely" in reason else "hour" if "Hourly" in reason else "day"
            wait = seconds_until_next(unit)
            print(f"429 ({reason}) - waiting {int(wait)} s", flush=True)
            time.sleep(wait)


def download_everything(capitals, cache_dir):
    for capital in capitals:
        for year in range(FIRST_YEAR, LAST_YEAR + 1):
            cache_file = cache_dir / f"{capital['departmentCode']}-{year}.json"
            if cache_file.exists():
                continue
            answer = download_year(capital, year)
            cache_file.write_text(json.dumps(answer), "utf-8")
            print(f"{capital['departmentCode']} {year} downloaded", flush=True)
            time.sleep(SECONDS_BETWEEN_REQUESTS)


def daily_normals(capital, cache_dir):
    rain_by_month_day = {}
    for year in range(FIRST_YEAR, LAST_YEAR + 1):
        answer = json.loads((cache_dir / f"{capital['departmentCode']}-{year}.json").read_text("utf-8"))
        for date, millimeters in zip(answer["daily"]["time"], answer["daily"]["precipitation_sum"]):
            if millimeters is None:
                sys.exit(f"Missing rain for {capital['departmentCode']} on {date}")
            rain_by_month_day.setdefault(date[5:], []).append(millimeters)
    if len(rain_by_month_day) != 366:
        sys.exit(f"Expected 366 days of the year for {capital['departmentCode']}")
    return {
        month_day: round(sum(values) / len(values), 3)
        for month_day, values in sorted(rain_by_month_day.items())
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache-dir", required=True, type=pathlib.Path)
    parser.add_argument("--output", required=True, type=pathlib.Path)
    arguments = parser.parse_args()
    arguments.cache_dir.mkdir(parents=True, exist_ok=True)

    capitals = read_capitals()
    download_everything(capitals, arguments.cache_dir)
    record = {
        "source": "Open-Meteo, ERA5",
        "licence": "Open-Meteo.com (CC BY 4.0); ERA5, Copernicus Climate Change Service",
        "period": {"firstYear": FIRST_YEAR, "lastYear": LAST_YEAR},
        "generatedOn": datetime.date.today().isoformat(),
        "method": "Average of the ERA5 daily precipitation of each day of the year, 1991-2020, at each department capital (Lima time). 29 February averages the leap years only.",
        "departments": [
            {**capital, "dailyNormalMillimeters": daily_normals(capital, arguments.cache_dir)}
            for capital in capitals
        ],
    }
    arguments.output.parent.mkdir(parents=True, exist_ok=True)
    arguments.output.write_text(json.dumps(record, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"Wrote {arguments.output}", flush=True)


if __name__ == "__main__":
    main()
