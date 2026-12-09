from fastapi import APIRouter, Query
from services.geocoding_service import search_locations, reverse_geocode

router = APIRouter(prefix="/api/locations", tags=["Locations"])


@router.get("/search")
async def search_city(q: str = Query("", description="City or region query"), limit: int = 8):
    results = await search_locations(q, limit=limit)
    return {"results": results}


@router.get("/reverse")
async def reverse_city(lat: float = Query(...), lon: float = Query(...)):
    info = await reverse_geocode(lat, lon)
    return info
