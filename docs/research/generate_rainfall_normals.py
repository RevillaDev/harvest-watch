"""Generate the daily rainfall reference of the 25 department capitals.

Downloads ERA5 daily precipitation from the Open-Meteo Historical Weather API, one
request per capital for the whole period, slowly enough to stay inside the free,
non-commercial limits (600 calls a minute, 5 000 an hour, 10 000 a day; a year of one
location weighs about 26 calls, so 2020-2025 weighs about 157). Every answer is kept in
--cache-dir, so the script can be stopped and started again. When every capital is
downloaded it writes, for each capital, the average rain of every day of the year over
the period (29 February averages the leap years only) to --output.

The developer chose the 2020-2025 average (2026-12-14). With 6 years it is not a
climate normal (30 years), so the app calls it "promedio 2020-2025".

Usage:
    python -I docs/research/generate_rainfall_normals.py \
        --first-year 2020 --last-year 2025 \
        --cache-dir <folder outside the repository> \
        --output app/features/weather/infrastructure/records/rainfall-average-2020-2025.json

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


def download_period(capital, first_year, last_year):
    parameters = urllib.parse.urlencode(
        {
            "latitude": capital["latitude"],
            "longitude": capital["longitude"],
            "start_date": f"{first_year}-01-01",
            "end_date": f"{last_year}-12-31",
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


def cache_file_of(capital, cache_dir, first_year, last_year):
    return cache_dir / f"{capital['departmentCode']}-{first_year}-{last_year}.json"


def download_everything(capitals, cache_dir, first_year, last_year):
    for capital in capitals:
        cache_file = cache_file_of(capital, cache_dir, first_year, last_year)
        if cache_file.exists():
            continue
        answer = download_period(capital, first_year, last_year)
        cache_file.write_text(json.dumps(answer), "utf-8")
        print(f"{capital['departmentCode']} {first_year}-{last_year} downloaded", flush=True)
        time.sleep(SECONDS_BETWEEN_REQUESTS)


def daily_averages(capital, cache_dir, first_year, last_year):
    rain_by_month_day = {}
    answer = json.loads(cache_file_of(capital, cache_dir, first_year, last_year).read_text("utf-8"))
    dates = answer["daily"]["time"]
    expected_days = (datetime.date(last_year, 12, 31) - datetime.date(first_year, 1, 1)).days + 1
    if len(dates) != expected_days:
        sys.exit(f"Expected {expected_days} days for {capital['departmentCode']}, got {len(dates)}")
    for date, millimeters in zip(dates, answer["daily"]["precipitation_sum"]):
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
    parser.add_argument("--first-year", required=True, type=int)
    parser.add_argument("--last-year", required=True, type=int)
    parser.add_argument("--cache-dir", required=True, type=pathlib.Path)
    parser.add_argument("--output", required=True, type=pathlib.Path)
    arguments = parser.parse_args()
    arguments.cache_dir.mkdir(parents=True, exist_ok=True)

    capitals = read_capitals()
    first_year, last_year = arguments.first_year, arguments.last_year
    download_everything(capitals, arguments.cache_dir, first_year, last_year)
    record = {
        "source": "Open-Meteo, ERA5",
        "licence": "Open-Meteo.com (CC BY 4.0); ERA5, Copernicus Climate Change Service",
        "period": {"firstYear": first_year, "lastYear": last_year},
        "generatedOn": datetime.date.today().isoformat(),
        "method": f"Average of the ERA5 daily precipitation of each day of the year, {first_year}-{last_year}, at each department capital (Lima time). 29 February averages the leap years only.",
        "departments": [
            {
                **capital,
                "dailyNormalMillimeters": daily_averages(
                    capital, arguments.cache_dir, first_year, last_year
                ),
            }
            for capital in capitals
        ],
    }
    arguments.output.parent.mkdir(parents=True, exist_ok=True)
    arguments.output.write_text(json.dumps(record, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(f"Wrote {arguments.output}", flush=True)


if __name__ == "__main__":
    main()
