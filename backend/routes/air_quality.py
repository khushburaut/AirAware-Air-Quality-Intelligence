from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database.db import get_db, UserSettings
from models.schemas import CurrentAirQualityResponse
from services.aqi_service import get_environmental_bundle

router = APIRouter(prefix="/api/air-quality", tags=["Module 1: Monitoring"])


@router.get("/current", response_model=CurrentAirQualityResponse)
async def get_current_air_quality(
    lat: float = Query(28.6139),
    lon: float = Query(77.2090),
    city: str = Query("New Delhi"),
    country: str = Query(""),
    admin1: str = Query(""),
    demo: bool = Query(False),
    db: Session = Depends(get_db),
):
    settings = db.query(UserSettings).first()
    force_demo = demo or (settings.demo_mode if settings else False)
    bundle = await get_environmental_bundle(
        lat=lat,
        lon=lon,
        city_name=city,
        country=country,
        admin1=admin1,
        force_demo=force_demo,
        db=db,
    )
    return {
        "location": bundle["location"],
        "aqi": bundle["aqi"],
        "category": bundle["category"],
        "category_color": bundle["category_color"],
        "dominant_pollutant": bundle["dominant_pollutant"],
        "pollutants": bundle["pollutants"],
        "weather": bundle["weather"],
        "hotspots": bundle["hotspots"],
        "last_updated": bundle["last_updated"],
        "is_demo": bundle["is_demo"],
        "data_source": bundle["data_source"],
        "data_notice": bundle["data_notice"],
    }
