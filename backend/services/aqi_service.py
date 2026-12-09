import os
import time
import asyncio
from datetime import datetime, timezone
from typing import Dict, Any, Tuple, List, Optional
import httpx
import pandas as pd
from sqlalchemy.orm import Session

from database.db import AQISnapshot
from services.aqi_utils import compute_aqi_from_pollutants, classify_aqi
from services.demo_data import generate_demo_timeseries, generate_hyperlocal_hotspots

# Short-lived in-memory cache: key -> (epoch_seconds, bundle_dict)
_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}
CACHE_TTL_SECONDS = 300


def _cache_key(lat: float, lon: float, force_demo: bool) -> str:
    return f"{round(lat, 3)}:{round(lon, 3)}:{int(force_demo)}"


def _safe_float(val: Any, default: float = 0.0) -> float:
    try:
        if val is None or pd.isna(val):
            return default
        return float(val)
    except Exception:
        return default


async def _fetch_open_meteo_bundle(lat: float, lon: float) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """Fetch live + past 14d + forecast 7d hourly air quality & weather from Open-Meteo."""
    aq_url = "https://air-quality-api.open-meteo.com/v1/air-quality"
    weather_url = "https://api.open-meteo.com/v1/forecast"

    aq_params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone",
        "current": "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone",
        "past_days": 14,
        "forecast_days": 7,
        "timezone": "UTC",
    }
    weather_params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m",
        "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m",
        "past_days": 14,
        "forecast_days": 7,
        "timezone": "UTC",
    }

    async with httpx.AsyncClient(timeout=10.0) as client:
        aq_resp, w_resp = await asyncio.gather(
            client.get(aq_url, params=aq_params),
            client.get(weather_url, params=weather_params),
        )
        aq_resp.raise_for_status()
        w_resp.raise_for_status()
        aq_data = aq_resp.json()
        w_data = w_resp.json()

    aq_h = aq_data.get("hourly", {})
    w_h = w_data.get("hourly", {})
    times = aq_h.get("time", [])
    if not times:
        raise ValueError("Open-Meteo returned empty hourly series")

    df_aq = pd.DataFrame(
        {
            "timestamp": pd.to_datetime(times, utc=True),
            "pm25": aq_h.get("pm2_5", []),
            "pm10": aq_h.get("pm10", []),
            "co": aq_h.get("carbon_monoxide", []),
            "no2": aq_h.get("nitrogen_dioxide", []),
            "so2": aq_h.get("sulphur_dioxide", []),
            "o3": aq_h.get("ozone", []),
        }
    )

    w_times = w_h.get("time", [])
    df_w = pd.DataFrame(
        {
            "timestamp": pd.to_datetime(w_times, utc=True),
            "temperature": w_h.get("temperature_2m", []),
            "humidity": w_h.get("relative_humidity_2m", []),
            "wind_speed": w_h.get("wind_speed_10m", []),
            "wind_direction": w_h.get("wind_direction_10m", []),
        }
    )

    df = pd.merge(df_aq, df_w, on="timestamp", how="inner")
    for col in ["pm25", "pm10", "co", "no2", "so2", "o3", "temperature", "humidity", "wind_speed", "wind_direction"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    df = df.ffill().bfill()

    aqis = []
    cats = []
    doms = []
    for row in df.itertuples(index=False):
        aqi, cat, _, dom = compute_aqi_from_pollutants(
            _safe_float(row.pm25, 15.0),
            _safe_float(row.pm10, 25.0),
            _safe_float(row.co, 300.0),
            _safe_float(row.no2, 15.0),
            _safe_float(row.so2, 5.0),
            _safe_float(row.o3, 35.0),
        )
        aqis.append(aqi)
        cats.append(cat)
        doms.append(dom)

    df["aqi"] = aqis
    df["category"] = cats
    df["dominant_pollutant"] = doms

    cur_aq = aq_data.get("current", {})
    cur_w = w_data.get("current", {})
    current_meta = {
        "pm25": round(_safe_float(cur_aq.get("pm2_5"), df["pm25"].iloc[0]), 1),
        "pm10": round(_safe_float(cur_aq.get("pm10"), df["pm10"].iloc[0]), 1),
        "co": round(_safe_float(cur_aq.get("carbon_monoxide"), df["co"].iloc[0]), 1),
        "no2": round(_safe_float(cur_aq.get("nitrogen_dioxide"), df["no2"].iloc[0]), 1),
        "so2": round(_safe_float(cur_aq.get("sulphur_dioxide"), df["so2"].iloc[0]), 1),
        "o3": round(_safe_float(cur_aq.get("ozone"), df["o3"].iloc[0]), 1),
        "temperature": round(_safe_float(cur_w.get("temperature_2m"), 22.0), 1),
        "humidity": round(_safe_float(cur_w.get("relative_humidity_2m"), 55.0), 1),
        "wind_speed": round(_safe_float(cur_w.get("wind_speed_10m"), 8.0), 1),
        "wind_direction": round(_safe_float(cur_w.get("wind_direction_10m"), 180.0), 1),
        "last_updated": datetime.now(timezone.utc).isoformat(),
    }
    return df, current_meta


async def _fetch_waqi_stations(lat: float, lon: float) -> Optional[List[Dict[str, Any]]]:
    token = os.getenv("WAQI_API_TOKEN", "").strip()
    if not token:
        return None
    try:
        lat1, lon1 = lat - 0.25, lon - 0.25
        lat2, lon2 = lat + 0.25, lon + 0.25
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                "https://api.waqi.info/map/bounds/",
                params={"latlng": f"{lat1},{lon1},{lat2},{lon2}", "token": token},
            )
            resp.raise_for_status()
            payload = resp.json()
            if payload.get("status") != "ok":
                return None
            stations = []
            for idx, item in enumerate(payload.get("data", [])[:8]):
                try:
                    aqi_val = int(item["aqi"])
                except Exception:
                    continue
                cat, color = classify_aqi(aqi_val)
                s_lat = float(item["lat"])
                s_lon = float(item["lon"])
                dist_km = round(((s_lat - lat) ** 2 + (s_lon - lon) ** 2) ** 0.5 * 111.0, 1)
                stations.append(
                    {
                        "id": f"waqi-{idx + 1}",
                        "name": item.get("station", {}).get("name", f"Monitoring Station {idx + 1}"),
                        "zone_type": "Official Ground Station (WAQI)",
                        "latitude": s_lat,
                        "longitude": s_lon,
                        "aqi": aqi_val,
                        "category": cat,
                        "color": color,
                        "dominant_pollutant": "PM2.5",
                        "distance_km": dist_km,
                        "is_simulated": False,
                        "source_label": "Live WAQI Ground Monitoring Station",
                    }
                )
            if stations:
                stations.sort(key=lambda s: s["aqi"], reverse=True)
                return stations
    except Exception:
        return None
    return None


async def get_environmental_bundle(
    lat: float,
    lon: float,
    city_name: str,
    country: str = "",
    admin1: str = "",
    force_demo: bool = False,
    db: Optional[Session] = None,
) -> Dict[str, Any]:
    env_force_demo = os.getenv("FORCE_DEMO_MODE", "false").lower() == "true"
    use_demo = force_demo or env_force_demo

    key = _cache_key(lat, lon, use_demo)
    now_epoch = time.time()
    cached = _CACHE.get(key)
    if cached and (now_epoch - cached[0]) < CACHE_TTL_SECONDS:
        bundle = dict(cached[1])
        # Keep requested display name if slightly different
        bundle["location"] = {
            "name": city_name,
            "country": country,
            "admin1": admin1,
            "latitude": lat,
            "longitude": lon,
            "timezone": "UTC",
        }
        return bundle

    is_demo = use_demo
    data_source = "Open-Meteo Air Quality & Weather APIs (CAMS / ECMWF Live)"
    data_notice = "Live atmospheric & weather telemetry retrieved from Open-Meteo APIs."
    df: pd.DataFrame
    current_meta: Dict[str, Any]
    hotspots: Optional[List[Dict[str, Any]]] = None

    if not use_demo:
        try:
            df, current_meta = await _fetch_open_meteo_bundle(lat, lon)
            hotspots = await _fetch_waqi_stations(lat, lon)
        except Exception as exc:
            is_demo = True
            data_source = "Simulated Demo Dataset (Live API Unavailable)"
            data_notice = f"Live API fallback active ({type(exc).__name__}). Displaying clearly labeled simulated telemetry."
            df = generate_demo_timeseries(lat, lon, city_name)
            now_utc = pd.Timestamp.now(tz="UTC").floor("h")
            nearest_idx = (df["timestamp"] - now_utc).abs().idxmin()
            row = df.loc[nearest_idx]
            current_meta = {
                "pm25": float(row["pm25"]),
                "pm10": float(row["pm10"]),
                "co": float(row["co"]),
                "no2": float(row["no2"]),
                "so2": float(row["so2"]),
                "o3": float(row["o3"]),
                "temperature": float(row["temperature"]),
                "humidity": float(row["humidity"]),
                "wind_speed": float(row["wind_speed"]),
                "wind_direction": float(row["wind_direction"]),
                "last_updated": datetime.now(timezone.utc).isoformat(),
            }
    else:
        data_source = "Simulated Demo Dataset (Demo Mode Enabled)"
        data_notice = "Demo Mode is active. Metrics and forecasts reflect simulated environmental scenarios."
        df = generate_demo_timeseries(lat, lon, city_name)
        now_utc = pd.Timestamp.now(tz="UTC").floor("h")
        nearest_idx = (df["timestamp"] - now_utc).abs().idxmin()
        row = df.loc[nearest_idx]
        current_meta = {
            "pm25": float(row["pm25"]),
            "pm10": float(row["pm10"]),
            "co": float(row["co"]),
            "no2": float(row["no2"]),
            "so2": float(row["so2"]),
            "o3": float(row["o3"]),
            "temperature": float(row["temperature"]),
            "humidity": float(row["humidity"]),
            "wind_speed": float(row["wind_speed"]),
            "wind_direction": float(row["wind_direction"]),
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    aqi, category, color, dominant = compute_aqi_from_pollutants(
        current_meta["pm25"],
        current_meta["pm10"],
        current_meta["co"],
        current_meta["no2"],
        current_meta["so2"],
        current_meta["o3"],
    )

    if not hotspots:
        hotspots = generate_hyperlocal_hotspots(lat, lon, city_name, aqi, dominant)

    bundle = {
        "location": {
            "name": city_name,
            "country": country,
            "admin1": admin1,
            "latitude": lat,
            "longitude": lon,
            "timezone": "UTC",
        },
        "aqi": aqi,
        "category": category,
        "category_color": color,
        "dominant_pollutant": dominant,
        "pollutants": {
            "pm25": current_meta["pm25"],
            "pm10": current_meta["pm10"],
            "co": current_meta["co"],
            "no2": current_meta["no2"],
            "so2": current_meta["so2"],
            "o3": current_meta["o3"],
        },
        "weather": {
            "temperature": current_meta["temperature"],
            "humidity": current_meta["humidity"],
            "wind_speed": current_meta["wind_speed"],
            "wind_direction": current_meta["wind_direction"],
        },
        "hotspots": hotspots,
        "last_updated": current_meta["last_updated"],
        "is_demo": is_demo,
        "data_source": data_source,
        "data_notice": data_notice,
        "timeseries_df": df,
    }

    _CACHE[key] = (now_epoch, bundle)

    if db is not None:
        try:
            snap = AQISnapshot(
                location_key=f"{round(lat, 2)}:{round(lon, 2)}",
                city_name=city_name,
                latitude=lat,
                longitude=lon,
                aqi=aqi,
                category=category,
                pm25=current_meta["pm25"],
                pm10=current_meta["pm10"],
                co=current_meta["co"],
                no2=current_meta["no2"],
                so2=current_meta["so2"],
                o3=current_meta["o3"],
                temperature=current_meta["temperature"],
                humidity=current_meta["humidity"],
                wind_speed=current_meta["wind_speed"],
                data_source=data_source,
                is_demo=is_demo,
            )
            db.add(snap)
            db.commit()
        except Exception:
            db.rollback()

    return bundle
