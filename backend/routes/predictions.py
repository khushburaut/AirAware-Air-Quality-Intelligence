from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database.db import get_db, UserSettings
from models.schemas import PredictionResponse
from services.aqi_service import get_environmental_bundle
from prediction.ml_engine import run_ml_predictions
from prediction.spike_detector import detect_pollution_spikes
from prediction.pattern_analyzer import analyze_pollution_patterns

router = APIRouter(prefix="/api/predictions", tags=["Module 2: AI Predictions"])


@router.get("", response_model=PredictionResponse)
async def get_predictions(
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
    ml_res = run_ml_predictions(
        timeseries_df=bundle["timeseries_df"],
        current_aqi=bundle["aqi"],
        pollutants=bundle["pollutants"],
        is_demo=bundle["is_demo"],
        data_source=bundle["data_source"],
    )
    spikes = detect_pollution_spikes(
        hist_df=ml_res["hist_df"],
        hourly_24h=ml_res["hourly_24h"],
    )
    pattern_summary, ai_explanations = analyze_pollution_patterns(
        hist_df=ml_res["hist_df"],
        hourly_24h=ml_res["hourly_24h"],
        current_aqi=bundle["aqi"],
        dominant_pollutant=bundle["dominant_pollutant"],
    )

    return {
        "location": bundle["location"],
        "current_aqi": bundle["aqi"],
        "hourly_24h": ml_res["hourly_24h"],
        "daily_7d": ml_res["daily_7d"],
        "historical_trends": ml_res["historical_trends"],
        "spikes": spikes,
        "contributors": ml_res["contributors"],
        "ai_explanations": ai_explanations,
        "pattern_summary": pattern_summary,
        "model_metadata": ml_res["model_metadata"],
        "last_updated": bundle["last_updated"],
    }
