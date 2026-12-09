from fastapi import APIRouter, Depends, Query
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from database.db import get_db, UserSettings
from models.schemas import AdvisoryResponse
from services.aqi_service import get_environmental_bundle
from services.advisory_service import build_health_advisory
from services.report_service import generate_markdown_report
from prediction.ml_engine import run_ml_predictions
from prediction.pattern_analyzer import analyze_pollution_patterns

router = APIRouter(prefix="/api/advisory", tags=["Module 3: Health Advisory"])


@router.get("", response_model=AdvisoryResponse)
async def get_advisory(
    lat: float = Query(28.6139),
    lon: float = Query(77.2090),
    city: str = Query("New Delhi"),
    country: str = Query(""),
    admin1: str = Query(""),
    profile: str = Query(None),
    threshold: int = Query(None),
    demo: bool = Query(False),
    db: Session = Depends(get_db),
):
    settings = db.query(UserSettings).first()
    force_demo = demo or (settings.demo_mode if settings else False)
    eff_profile = profile or (settings.sensitivity_profile if settings else "general")
    eff_threshold = threshold if threshold is not None else (settings.aqi_alert_threshold if settings else 150)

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
    return build_health_advisory(
        bundle=bundle,
        hourly_24h=ml_res["hourly_24h"],
        sensitivity_profile=eff_profile,
        alert_threshold=eff_threshold,
    )


@router.get("/report")
async def download_report(
    lat: float = Query(28.6139),
    lon: float = Query(77.2090),
    city: str = Query("New Delhi"),
    country: str = Query(""),
    admin1: str = Query(""),
    profile: str = Query(None),
    demo: bool = Query(False),
    db: Session = Depends(get_db),
):
    settings = db.query(UserSettings).first()
    force_demo = demo or (settings.demo_mode if settings else False)
    eff_profile = profile or (settings.sensitivity_profile if settings else "general")
    eff_threshold = settings.aqi_alert_threshold if settings else 150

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
    pattern_summary, ai_explanations = analyze_pollution_patterns(
        hist_df=ml_res["hist_df"],
        hourly_24h=ml_res["hourly_24h"],
        current_aqi=bundle["aqi"],
        dominant_pollutant=bundle["dominant_pollutant"],
    )
    ml_res["pattern_summary"] = pattern_summary
    ml_res["ai_explanations"] = ai_explanations
    advisory = build_health_advisory(
        bundle=bundle,
        hourly_24h=ml_res["hourly_24h"],
        sensitivity_profile=eff_profile,
        alert_threshold=eff_threshold,
    )
    report_md = generate_markdown_report(bundle, ml_res, advisory)
    safe_city = "".join(ch if ch.isalnum() else "_" for ch in city).strip("_") or "location"
    return PlainTextResponse(
        content=report_md,
        media_type="text/markdown; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="AirAware_Report_{safe_city}.md"'},
    )
