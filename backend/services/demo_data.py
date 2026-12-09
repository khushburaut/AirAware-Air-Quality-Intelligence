import math
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Any
import numpy as np
import pandas as pd

from services.aqi_utils import compute_aqi_from_pollutants, classify_aqi

DEMO_CITIES = [
    {"name": "New Delhi", "country": "India", "admin1": "Delhi", "latitude": 28.6139, "longitude": 77.2090, "base_pm25": 98.0},
    {"name": "Mumbai", "country": "India", "admin1": "Maharashtra", "latitude": 19.0760, "longitude": 72.8777, "base_pm25": 54.0},
    {"name": "Bengaluru", "country": "India", "admin1": "Karnataka", "latitude": 12.9716, "longitude": 77.5946, "base_pm25": 34.0},
    {"name": "London", "country": "United Kingdom", "admin1": "England", "latitude": 51.5072, "longitude": -0.1276, "base_pm25": 18.0},
    {"name": "New York", "country": "United States", "admin1": "New York", "latitude": 40.7128, "longitude": -74.0060, "base_pm25": 21.0},
    {"name": "Tokyo", "country": "Japan", "admin1": "Tokyo", "latitude": 35.6762, "longitude": 139.6503, "base_pm25": 19.0},
    {"name": "Singapore", "country": "Singapore", "admin1": "Central Singapore", "latitude": 1.3521, "longitude": 103.8198, "base_pm25": 24.0},
    {"name": "Beijing", "country": "China", "admin1": "Beijing", "latitude": 39.9042, "longitude": 116.4074, "base_pm25": 68.0},
    {"name": "Los Angeles", "country": "United States", "admin1": "California", "latitude": 34.0522, "longitude": -118.2437, "base_pm25": 38.0},
    {"name": "Paris", "country": "France", "admin1": "Île-de-France", "latitude": 48.8566, "longitude": 2.3522, "base_pm25": 23.0},
]


def _city_seed(lat: float, lon: float) -> int:
    return abs(int(round(lat * 1000)) * 31 + int(round(lon * 1000)) * 17) % 100000


def _base_pm25_for_coords(lat: float, lon: float, name: str = "") -> float:
    for city in DEMO_CITIES:
        if city["name"].lower() == name.lower() or (
            abs(city["latitude"] - lat) < 0.35 and abs(city["longitude"] - lon) < 0.35
        ):
            return city["base_pm25"]
    # Realistic latitude-based baseline fallback
    rng = np.random.default_rng(_city_seed(lat, lon))
    return float(rng.uniform(22.0, 76.0))


def generate_demo_timeseries(
    lat: float,
    lon: float,
    city_name: str,
    past_days: int = 14,
    future_days: int = 7,
) -> pd.DataFrame:
    """Generate deterministic simulated hourly air quality & weather data."""
    seed = _city_seed(lat, lon)
    rng = np.random.default_rng(seed)
    base_pm25 = _base_pm25_for_coords(lat, lon, city_name)

    now = datetime.now(timezone.utc).replace(minute=0, second=0, microsecond=0)
    start = now - timedelta(days=past_days)
    end = now + timedelta(days=future_days)
    timestamps = pd.date_range(start=start, end=end, freq="1h", tz="UTC")

    rows: List[Dict[str, Any]] = []
    # Inject 2 realistic transient pollution episodes in historical window
    spike_idx_1 = max(24, len(timestamps) // 3 - 40)
    spike_idx_2 = max(48, len(timestamps) // 2 - 12)

    for idx, ts in enumerate(timestamps):
        hour = ts.hour
        dow = ts.dayofweek
        # Diurnal traffic + nocturnal boundary layer wave
        rush_morning = math.exp(-((hour - 8.5) ** 2) / 5.5)
        rush_evening = math.exp(-((hour - 20.5) ** 2) / 7.0)
        weekend_factor = 0.88 if dow >= 5 else 1.04
        seasonal_wave = 1.0 + 0.14 * math.sin(idx / 36.0)

        spike_boost = 0.0
        if abs(idx - spike_idx_1) <= 3:
            spike_boost += 48.0 * math.exp(-((idx - spike_idx_1) ** 2) / 3.0)
        if abs(idx - spike_idx_2) <= 2:
            spike_boost += 36.0 * math.exp(-((idx - spike_idx_2) ** 2) / 2.2)

        wind_speed = max(2.0, 11.5 - 3.5 * rush_evening + 4.0 * math.sin(idx / 14.0) + float(rng.normal(0, 1.4)))
        temperature = 21.0 + 6.5 * math.sin((hour - 9) * math.pi / 12.0) - abs(lat) * 0.12 + float(rng.normal(0, 0.7))
        humidity = max(25.0, min(94.0, 62.0 - 15.0 * math.sin((hour - 9) * math.pi / 12.0) + float(rng.normal(0, 3.0))))

        dispersion_factor = max(0.65, 1.25 - (wind_speed / 28.0))
        pm25 = max(
            5.0,
            (base_pm25 * weekend_factor * seasonal_wave * dispersion_factor * (0.82 + 0.28 * rush_morning + 0.34 * rush_evening))
            + spike_boost
            + float(rng.normal(0, base_pm25 * 0.05)),
        )
        pm10 = max(pm25 * 1.45, pm25 * 1.72 + float(rng.normal(0, 5.0)))
        no2 = max(6.0, 18.0 + 28.0 * (rush_morning + rush_evening) * weekend_factor + float(rng.normal(0, 3.2)))
        so2 = max(3.0, 9.0 + base_pm25 * 0.16 + float(rng.normal(0, 1.5)))
        co = max(180.0, 350.0 + pm25 * 8.2 + 210.0 * rush_evening + float(rng.normal(0, 28.0)))
        # O3 peaks in afternoon sunlight
        solar_peak = max(0.0, math.sin((hour - 6) * math.pi / 12.0)) if 6 <= hour <= 19 else 0.05
        o3 = max(12.0, 26.0 + 58.0 * solar_peak + float(rng.normal(0, 4.0)))

        aqi, cat, _, dom = compute_aqi_from_pollutants(pm25, pm10, co, no2, so2, o3)
        rows.append(
            {
                "timestamp": ts,
                "pm25": round(pm25, 1),
                "pm10": round(pm10, 1),
                "co": round(co, 1),
                "no2": round(no2, 1),
                "so2": round(so2, 1),
                "o3": round(o3, 1),
                "temperature": round(temperature, 1),
                "humidity": round(humidity, 1),
                "wind_speed": round(wind_speed, 1),
                "wind_direction": float(int((idx * 17 + seed) % 360)),
                "aqi": int(aqi),
                "category": cat,
                "dominant_pollutant": dom,
            }
        )

    return pd.DataFrame(rows)


def generate_hyperlocal_hotspots(
    lat: float,
    lon: float,
    city_name: str,
    base_aqi: int,
    dominant_pollutant: str,
) -> List[Dict[str, Any]]:
    """
    Generate hyperlocal sub-zone hotspot markers around the city center.
    Explicitly marked as simulated estimates derived from city baseline.
    """
    zone_templates = [
        ("Central Traffic Corridor", "Major Arterial Junction", 0.018, 0.014, 1.24, "NO₂ / PM2.5"),
        ("Industrial & Logistics Belt", "Manufacturing & Freight Zone", -0.025, 0.031, 1.32, "PM10 / SO₂"),
        ("Metro Construction Hub", "Infrastructure & Dust Zone", 0.029, -0.022, 1.19, "PM10"),
        ("Riverside / Green Belt", "Vegetated Buffer Park", -0.016, -0.024, 0.74, "O₃"),
        ("Residential Tech District", "Mixed Urban Neighborhood", 0.008, -0.011, 0.94, dominant_pollutant),
        ("Outer Ring Highway", "Heavy Diesel Transit", -0.034, -0.009, 1.27, "PM2.5 / CO"),
    ]

    seed = _city_seed(lat, lon)
    rng = np.random.default_rng(seed + datetime.now(timezone.utc).hour)
    hotspots = []
    for i, (z_name, z_type, dlat, dlon, mult, dom) in enumerate(zone_templates):
        jitter = float(rng.uniform(0.95, 1.05))
        zone_aqi = max(12, min(490, int(round(base_aqi * mult * jitter))))
        cat, color = classify_aqi(zone_aqi)
        # Approximate haversine distance in km
        dist_km = round(math.sqrt((dlat * 111.0) ** 2 + (dlon * 111.0 * math.cos(math.radians(lat))) ** 2), 1)
        hotspots.append(
            {
                "id": f"zone-{i + 1}",
                "name": f"{city_name} — {z_name}",
                "zone_type": z_type,
                "latitude": round(lat + dlat, 5),
                "longitude": round(lon + dlon, 5),
                "aqi": zone_aqi,
                "category": cat,
                "color": color,
                "dominant_pollutant": dom,
                "distance_km": dist_km,
                "is_simulated": True,
                "source_label": "Simulated Hyperlocal Grid (Estimated from City Baseline)",
            }
        )
    hotspots.sort(key=lambda x: x["aqi"], reverse=True)
    return hotspots
