"""Recognize explicit current-weather searches without inferring a location."""
from datetime import datetime, timezone, timedelta
import json
import re
from urllib.parse import urlencode
from urllib.request import urlopen

PATTERN = re.compile(
    r"(?:(?:what(?: is|'s)|how(?: is|'s)|check(?: for)?|show me) )?"
    r"(?:the )?(?:current |today's )?weather(?: forecast)?(?: today| right now| now)?"
    r"(?:(?: in| for| at)? (.+?))?(?: today| right now| now)?[?.!]*", re.I)


def location(query):
    match = PATTERN.fullmatch(query.strip())
    if not match:
        return None
    city = (match[1] or "").strip()
    if city.lower() in ("near me", "here", "my location", "my area", "in", "for"):
        return ""
    if re.search(r"\b(tomorrow|yesterday|week|weekend|next|history|api|radar|app|report|forecast|news|alerts?)\b|\d",city,re.I):
        return None
    return city


def fetch(url):
    with urlopen(url, timeout=5) as response:
        return json.load(response)


def current(city):
    name, _, region = city.partition(",")
    if not region and name.lower().endswith(" philippines"):
        name, region = name[:-12], "Philippines"
    if name.lower().endswith(" cavite"):
        name, region = name[:-7], "Cavite," + region
    url = "https://geocoding-api.open-meteo.com/v1/search?" + urlencode(dict(name=name.strip(),count=10))
    places = fetch(url).get("results", [])
    for part in region.split(","):
        if part.strip():
            places = [p for p in places if part.strip().casefold() in
                      [p.get(k,"").casefold().removeprefix("province of ") for k in ("country","country_code","admin1","admin2")]]
    if not places:
        return "City not found. Try /web weather in City, Country."
    place = places[0]
    label = ", ".join(dict.fromkeys(place[k] for k in ("name","admin2","admin1","country") if place.get(k)))
    url = "https://api.open-meteo.com/v1/forecast?" + urlencode(dict(
        latitude=place["latitude"], longitude=place["longitude"], timezone="auto",
        current="temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
        daily="temperature_2m_max,temperature_2m_min,precipitation_probability_max",forecast_days=1))
    data = fetch(url)
    c, d = data["current"], data["daily"]
    stamp = datetime.fromisoformat(c["time"]).replace(tzinfo=timezone(timedelta(seconds=data["utc_offset_seconds"])))
    if abs((datetime.now(timezone.utc)-stamp).total_seconds()) > 5400:
        return "The weather feed is out of date. Try again later."
    label = label.replace("Province of ", "")
    return (f"{label} · {stamp:%Y-%m-%d %H:%M} ({data['timezone']})\n"
            f"Estimated {c['temperature_2m']} °C · humidity {c['relative_humidity_2m']}% · "
            f"wind {c['wind_speed_10m']} km/h · precipitation {c['precipitation']} mm in {c['interval']//60} min\n"
            f"Today {d['temperature_2m_min'][0]}–{d['temperature_2m_max'][0]} °C · "
            f"peak precipitation probability {d['precipitation_probability_max'][0]}%\n"
            f"Open-Meteo  {url}")
