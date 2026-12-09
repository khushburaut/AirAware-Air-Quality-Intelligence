from datetime import datetime, timezone
from typing import Dict, Any, List
import numpy as np

from services.aqi_utils import classify_aqi

MEDICAL_DISCLAIMER = (
    "Informational Guidance Only: AirAware recommendations are general environmental wellness "
    "suggestions based on ambient air quality indices and do not constitute medical advice, "
    "diagnosis, or treatment. Consult a qualified healthcare professional for personal medical conditions."
)

PROFILE_LABELS = {
    "general": "General Healthy Adult",
    "respiratory": "Asthma / Respiratory Sensitive",
    "elderly": "Older Adults (65+)",
    "children": "Children & Infants",
    "athlete": "Outdoor Endurance Athlete",
}


def _effective_aqi(aqi: int, profile: str) -> int:
    # Sensitive groups experience health impact at lower thresholds
    offsets = {
        "general": 0,
        "athlete": 20,
        "elderly": 30,
        "children": 30,
        "respiratory": 45,
    }
    return min(500, aqi + offsets.get(profile, 0))


def build_health_advisory(
    bundle: Dict[str, Any],
    hourly_24h: List[Dict[str, Any]],
    sensitivity_profile: str = "general",
    alert_threshold: int = 150,
) -> Dict[str, Any]:
    aqi = int(bundle["aqi"])
    category = bundle["category"]
    dominant = bundle["dominant_pollutant"]
    city = bundle["location"]["name"]
    eff_aqi = _effective_aqi(aqi, sensitivity_profile)
    profile_label = PROFILE_LABELS.get(sensitivity_profile, "General Healthy Adult")

    # Summary & Advice
    if eff_aqi <= 50:
        health_summary = f"Air quality in {city} is favorable for the {profile_label} profile. Ambient pollutant load is low."
        general_advice = [
            "Ideal conditions for outdoor walking, running, and natural home cross-ventilation.",
            "Continue routine hydration and standard outdoor schedules.",
        ]
        precautions = [
            "No respiratory mask needed for routine outdoor exposure.",
            "Keep indoor spaces naturally ventilated during morning and afternoon hours.",
        ]
    elif eff_aqi <= 100:
        health_summary = f"Air quality in {city} is moderate ({dominant} primary). Sensitive individuals should pace prolonged exertion."
        general_advice = [
            "Outdoor activities remain generally acceptable; take short breaks during intense cardio.",
            "Monitor symptoms if you experience mild throat or eye irritation near heavy traffic.",
        ]
        precautions = [
            "Avoid exercising directly alongside major highways or busy intersections.",
            "Consider closing street-facing windows during peak rush hours.",
        ]
    elif eff_aqi <= 200:
        health_summary = f"Elevated pollution in {city} (AQI {aqi}, {category}). Exposure risk increases for {profile_label.lower()} groups."
        general_advice = [
            "Shift vigorous outdoor workouts indoors or shorten outdoor exposure duration.",
            "Prioritize low-traffic green corridors or lower-AQI time windows listed below.",
        ]
        precautions = [
            "Wear a well-fitted N95 or KN95 respirator during outdoor commutes.",
            "Run a HEPA air purifier indoors on medium-to-high recirculation mode.",
            "Keep rescue inhalers or prescribed respiratory relief accessible if applicable.",
        ]
    elif eff_aqi <= 300:
        health_summary = f"Very Poor air quality alert in {city} (AQI {aqi}). Minimize outdoor exertion and protect indoor air."
        general_advice = [
            "Avoid prolonged or strenuous outdoor activity; move exercise indoors.",
            "Limit outdoor errands to essential short trips during cleaner forecast windows.",
        ]
        precautions = [
            "Wear a snug N95/FFP2 mask whenever stepping outside.",
            "Seal window gaps, switch HVAC to recirculate, and run HEPA filtration continuously.",
            "Stay well hydrated and rinse nasal passages after outdoor exposure.",
        ]
    else:
        health_summary = f"Severe air pollution episode in {city} (AQI {aqi}). Stay indoors with filtered air."
        general_advice = [
            "Remain indoors as much as possible and suspend all outdoor physical exercise.",
            "Check on elderly neighbors, children, and respiratory-sensitive household members.",
        ]
        precautions = [
            "Mandatory N95/FFP2 mask for any unavoidable outdoor transit.",
            "Operate HEPA purifiers continuously and avoid indoor smoke (candles, incense, frying without exhaust).",
            "Monitor public health advisories for local school or transit updates.",
        ]

    # Activity Recommendations
    activities = _build_activity_matrix(eff_aqi)

    # Safer Outdoor Windows from 24-hour ML forecast
    safer_windows = _find_safer_windows(hourly_24h)

    # Personalized Alerts
    alerts = []
    now_iso = datetime.now(timezone.utc).isoformat()
    if aqi >= alert_threshold:
        alerts.append(
            {
                "id": "threshold-exceeded",
                "severity": "critical" if aqi >= 201 else "warning",
                "title": f"AQI Threshold Alert ({aqi} ≥ {alert_threshold})",
                "message": f"Current AQI in {city} ({aqi} — {category}) exceeds your personalized alert threshold of {alert_threshold}.",
                "triggered_at": now_iso,
            }
        )

    if hourly_24h:
        peak = max(hourly_24h, key=lambda p: p["predicted_aqi"])
        if peak["predicted_aqi"] >= max(alert_threshold, aqi + 25):
            alerts.append(
                {
                    "id": "forecast-surge",
                    "severity": "warning",
                    "title": f"Upcoming Pollution Surge Projected ({peak['predicted_aqi']} AQI)",
                    "message": f"AI forecast indicates AQI may climb to {peak['predicted_aqi']} ({peak['category']}) around {peak['label']} UTC.",
                    "triggered_at": now_iso,
                }
            )

    if sensitivity_profile in ("respiratory", "elderly", "children") and aqi > 100 and not alerts:
        alerts.append(
            {
                "id": "sensitivity-advisory",
                "severity": "info",
                "title": f"Sensitive Group Advisory ({profile_label})",
                "message": f"Although AQI is {aqi}, your {profile_label} profile warrants limiting extended outdoor exposure.",
                "triggered_at": now_iso,
            }
        )

    best_win_text = (
        f"Best projected outdoor window is {safer_windows[0]['start_time']}–{safer_windows[0]['end_time']} UTC (avg AQI {safer_windows[0]['avg_aqi']})."
        if safer_windows
        else ""
    )
    daily_summary = (
        f"Daily Briefing for {city}: Ambient AQI stands at {aqi} ({category}), driven primarily by {dominant} "
        f"({bundle['pollutants']['pm25']} µg/m³ PM2.5). Weather conditions show {bundle['weather']['temperature']}°C, "
        f"{bundle['weather']['humidity']}% humidity, and {bundle['weather']['wind_speed']} km/h winds. {best_win_text}"
    )

    return {
        "location": bundle["location"],
        "current_aqi": aqi,
        "category": category,
        "sensitivity_profile": sensitivity_profile,
        "health_summary": health_summary,
        "daily_summary": daily_summary,
        "general_advice": general_advice,
        "precautions": precautions,
        "activities": activities,
        "safer_windows": safer_windows,
        "alerts": alerts,
        "disclaimer": MEDICAL_DISCLAIMER,
        "is_demo": bundle["is_demo"],
        "data_source": bundle["data_source"],
        "last_updated": bundle["last_updated"],
    }


def _build_activity_matrix(eff_aqi: int) -> List[Dict[str, str]]:
    if eff_aqi <= 50:
        return [
            {"activity": "Outdoor Running & Cardio", "status": "Recommended", "guidance": "Full intensity outdoor training is suitable."},
            {"activity": "Cycling & Active Commute", "status": "Recommended", "guidance": "Clean ambient air supports prolonged cycling."},
            {"activity": "Children's Outdoor Play", "status": "Recommended", "guidance": "Safe for parks and school playgrounds."},
            {"activity": "Natural Window Ventilation", "status": "Recommended", "guidance": "Open windows to refresh indoor oxygen levels."},
        ]
    if eff_aqi <= 100:
        return [
            {"activity": "Outdoor Running & Cardio", "status": "Recommended", "guidance": "Suitable for most people; hydrate well."},
            {"activity": "Cycling & Active Commute", "status": "Caution", "guidance": "Prefer quieter side streets away from diesel traffic."},
            {"activity": "Children's Outdoor Play", "status": "Recommended", "guidance": "Normal outdoor play is fine; watch for sensitivities."},
            {"activity": "Natural Window Ventilation", "status": "Caution", "guidance": "Ventilate during breezy midday periods."},
        ]
    if eff_aqi <= 200:
        return [
            {"activity": "Outdoor Running & Cardio", "status": "Avoid", "guidance": "Move high-ventilation cardio indoors to avoid deep lung deposition."},
            {"activity": "Cycling & Active Commute", "status": "Caution", "guidance": "Wear an N95 mask and reduce riding pace."},
            {"activity": "Children's Outdoor Play", "status": "Caution", "guidance": "Limit outdoor playtime to 30–45 minutes in cleaner windows."},
            {"activity": "Natural Window Ventilation", "status": "Avoid", "guidance": "Keep windows closed during rush hours; rely on HEPA filtration."},
        ]
    return [
        {"activity": "Outdoor Running & Cardio", "status": "Avoid", "guidance": "Strictly move exercise indoors with air filtration."},
        {"activity": "Cycling & Active Commute", "status": "Avoid", "guidance": "Use enclosed transit with recirculated air and N95 protection."},
        {"activity": "Children's Outdoor Play", "status": "Avoid", "guidance": "Keep children indoors with purified air."},
        {"activity": "Natural Window Ventilation", "status": "Avoid", "guidance": "Seal windows and run indoor air purifiers continuously."},
    ]


def _find_safer_windows(hourly_24h: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    if not hourly_24h or len(hourly_24h) < 3:
        return []

    windows = []
    for i in range(0, len(hourly_24h) - 2):
        slice_pts = hourly_24h[i : i + 3]
        avg_aqi = int(round(float(np.mean([p["predicted_aqi"] for p in slice_pts]))))
        avg_wind = round(float(np.mean([p["wind_speed"] for p in slice_pts])), 1)
        cat, _ = classify_aqi(avg_aqi)
        windows.append(
            {
                "idx": i,
                "start_time": slice_pts[0]["label"],
                "end_time": slice_pts[-1]["label"],
                "avg_aqi": avg_aqi,
                "category": cat,
                "reason": f"Projected 3-hour dip with ~{avg_wind} km/h wind dispersion ({cat}).",
            }
        )

    windows.sort(key=lambda w: w["avg_aqi"])
    selected: List[Dict[str, Any]] = []
    for w in windows:
        if all(abs(w["idx"] - s["idx"]) >= 4 for s in selected):
            selected.append(w)
        if len(selected) == 3:
            break

    return [
        {
            "start_time": s["start_time"],
            "end_time": s["end_time"],
            "avg_aqi": s["avg_aqi"],
            "category": s["category"],
            "reason": s["reason"],
        }
        for s in selected
    ]
