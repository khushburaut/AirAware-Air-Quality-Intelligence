from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database.db import get_db, UserSettings, AQISnapshot
from models.schemas import SettingsPayload, SettingsResponse

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get("", response_model=SettingsResponse)
def get_settings(db: Session = Depends(get_db)):
    row = db.query(UserSettings).first()
    if not row:
        row = UserSettings()
        db.add(row)
        db.commit()
        db.refresh(row)
    return {
        "user_name": row.user_name,
        "sensitivity_profile": row.sensitivity_profile,
        "aqi_alert_threshold": row.aqi_alert_threshold,
        "demo_mode": row.demo_mode,
        "preferred_unit_temp": row.preferred_unit_temp,
        "default_city": row.default_city,
        "default_lat": row.default_lat,
        "default_lon": row.default_lon,
        "updated_at": row.updated_at.isoformat() if row.updated_at else datetime.now(timezone.utc).isoformat(),
    }


@router.put("", response_model=SettingsResponse)
def update_settings(payload: SettingsPayload, db: Session = Depends(get_db)):
    row = db.query(UserSettings).first()
    if not row:
        row = UserSettings()
        db.add(row)
    row.user_name = payload.user_name
    row.sensitivity_profile = payload.sensitivity_profile
    row.aqi_alert_threshold = payload.aqi_alert_threshold
    row.demo_mode = payload.demo_mode
    row.preferred_unit_temp = payload.preferred_unit_temp
    row.default_city = payload.default_city
    row.default_lat = payload.default_lat
    row.default_lon = payload.default_lon
    row.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(row)
    return {
        "user_name": row.user_name,
        "sensitivity_profile": row.sensitivity_profile,
        "aqi_alert_threshold": row.aqi_alert_threshold,
        "demo_mode": row.demo_mode,
        "preferred_unit_temp": row.preferred_unit_temp,
        "default_city": row.default_city,
        "default_lat": row.default_lat,
        "default_lon": row.default_lon,
        "updated_at": row.updated_at.isoformat(),
    }


@router.get("/history-snapshots")
def get_saved_snapshots(limit: int = 12, db: Session = Depends(get_db)):
    rows = db.query(AQISnapshot).order_by(AQISnapshot.recorded_at.desc()).limit(limit).all()
    return {
        "snapshots": [
            {
                "id": r.id,
                "city_name": r.city_name,
                "aqi": r.aqi,
                "category": r.category,
                "pm25": r.pm25,
                "is_demo": r.is_demo,
                "data_source": r.data_source,
                "recorded_at": r.recorded_at.isoformat() if r.recorded_at else "",
            }
            for r in rows
        ]
    }
