from typing import List, Dict, Any
import httpx
from services.demo_data import DEMO_CITIES


async def search_locations(query: str, limit: int = 8) -> List[Dict[str, Any]]:
    q = (query or "").strip()
    if not q:
        return [
            {
                "name": c["name"],
                "country": c["country"],
                "admin1": c["admin1"],
                "latitude": c["latitude"],
                "longitude": c["longitude"],
                "is_demo_fallback": False,
            }
            for c in DEMO_CITIES[:limit]
        ]

    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": q, "count": limit, "language": "en", "format": "json"},
            )
            resp.raise_for_status()
            data = resp.json()
            results = data.get("results") or []
            if results:
                return [
                    {
                        "name": r.get("name", q),
                        "country": r.get("country", ""),
                        "admin1": r.get("admin1", ""),
                        "latitude": float(r["latitude"]),
                        "longitude": float(r["longitude"]),
                        "is_demo_fallback": False,
                    }
                    for r in results
                ]
    except Exception:
        pass

    # Fallback to built-in city list matching substring
    matches = [
        {
            "name": c["name"],
            "country": c["country"],
            "admin1": c["admin1"],
            "latitude": c["latitude"],
            "longitude": c["longitude"],
            "is_demo_fallback": True,
        }
        for c in DEMO_CITIES
        if q.lower() in c["name"].lower() or q.lower() in c["country"].lower()
    ]
    return matches[:limit]


async def reverse_geocode(lat: float, lon: float) -> Dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"lat": lat, "lon": lon, "format": "jsonv2"},
                headers={"User-Agent": "AirAware/1.0 (environmental-dashboard)"},
            )
            resp.raise_for_status()
            data = resp.json()
            addr = data.get("address", {})
            city = (
                addr.get("city")
                or addr.get("town")
                or addr.get("village")
                or addr.get("state_district")
                or addr.get("county")
                or f"Location ({lat:.2f}, {lon:.2f})"
            )
            return {
                "name": city,
                "country": addr.get("country", ""),
                "admin1": addr.get("state", ""),
                "latitude": lat,
                "longitude": lon,
            }
    except Exception:
        # Nearest demo city check
        nearest = min(
            DEMO_CITIES,
            key=lambda c: (c["latitude"] - lat) ** 2 + (c["longitude"] - lon) ** 2,
        )
        dist_sq = (nearest["latitude"] - lat) ** 2 + (nearest["longitude"] - lon) ** 2
        if dist_sq < 0.8:
            return {
                "name": nearest["name"],
                "country": nearest["country"],
                "admin1": nearest["admin1"],
                "latitude": lat,
                "longitude": lon,
            }
        return {
            "name": f"Selected Area ({lat:.2f}, {lon:.2f})",
            "country": "",
            "admin1": "",
            "latitude": lat,
            "longitude": lon,
        }
