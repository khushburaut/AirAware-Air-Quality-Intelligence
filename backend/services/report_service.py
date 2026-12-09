from datetime import datetime, timezone
from typing import Dict, Any


def generate_markdown_report(
    bundle: Dict[str, Any],
    prediction: Dict[str, Any],
    advisory: Dict[str, Any],
) -> str:
    loc = bundle["location"]
    p = bundle["pollutants"]
    w = bundle["weather"]
    meta = prediction["model_metadata"]
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

    lines = [
        "# AirAware — Hyperlocal Air Quality Intelligence Report",
        "**Tagline:** Breathe Smarter. Live Healthier. | **Generated:** " + generated,
        "",
        f"## 1. Location & Data Provenance",
        f"- **Location:** {loc['name']}, {loc.get('admin1', '')} {loc.get('country', '')} ({loc['latitude']:.4f}, {loc['longitude']:.4f})",
        f"- **Data Source:** {bundle['data_source']}",
        f"- **Mode:** {'SIMULATED DEMO DATA' if bundle['is_demo'] else 'LIVE TELEMETRY'}",
        f"- **Last Updated:** {bundle['last_updated']}",
        "",
        "## 2. Current Air Quality & Meteorology (Monitor)",
        f"- **Current AQI:** {bundle['aqi']} ({bundle['category']})",
        f"- **Dominant Pollutant:** {bundle['dominant_pollutant']}",
        f"- **Pollutants:** PM2.5 `{p['pm25']} µg/m³` | PM10 `{p['pm10']} µg/m³` | CO `{p['co']} µg/m³` | NO₂ `{p['no2']} µg/m³` | SO₂ `{p['so2']} µg/m³` | O₃ `{p['o3']} µg/m³`",
        f"- **Weather:** Temperature `{w['temperature']} °C` | Humidity `{w['humidity']}%` | Wind `{w['wind_speed']} km/h`",
        "",
        "## 3. AI Pollution Prediction & Intelligence (Predict)",
        f"- **Model:** {meta['model_name']}",
        f"- **Prediction Mode:** {meta['prediction_mode']}",
        f"- **Validation Metrics:** MAE `{meta['mae']}` | RMSE `{meta['rmse']}` | R² `{meta['r2_score']}` ({meta['training_samples']} samples)",
        f"- **Pattern Summary:** {prediction['pattern_summary']}",
        "",
        "### Top Pollution Contributors",
    ]
    for c in prediction["contributors"]:
        lines.append(f"- **{c['name']}**: {c['share_percent']}% ({c['impact_level']}) — {c['description']}")

    lines.extend(["", "### 7-Day Air Quality Forecast"])
    for d in prediction["daily_7d"]:
        lines.append(f"- **{d['day_label']}**: Avg AQI {d['avg_aqi']} ({d['category']}, range {d['min_aqi']}–{d['max_aqi']}, confidence {d['confidence']}%)")

    lines.extend([
        "",
        "## 4. Smart Health Advisory & Recommendations (Protect)",
        f"- **Sensitivity Profile:** {advisory['sensitivity_profile']}",
        f"- **Daily Summary:** {advisory['daily_summary']}",
        "",
        "### Safer Outdoor Activity Windows (Next 24h)",
    ])
    for win in advisory["safer_windows"]:
        lines.append(f"- **{win['start_time']}–{win['end_time']} UTC**: Avg AQI {win['avg_aqi']} ({win['category']}) — {win['reason']}")

    lines.extend(["", "### Precautions"])
    for item in advisory["precautions"]:
        lines.append(f"- {item}")

    lines.extend([
        "",
        "---",
        f"> *{advisory['disclaimer']}*",
    ])
    return "\n".join(lines)
