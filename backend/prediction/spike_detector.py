from typing import List, Dict, Any
import numpy as np
import pandas as pd


def detect_pollution_spikes(
    hist_df: pd.DataFrame,
    hourly_24h: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Detect pollution spikes across recent historical hours and the 24-hour forecast
    using rolling baseline Z-score and abrupt AQI jump thresholds.
    """
    spikes: List[Dict[str, Any]] = []

    # 1. Historical spike scan (last 7 days)
    recent = hist_df.tail(168).copy().reset_index(drop=True)
    if len(recent) >= 12:
        roll_mean = recent["aqi"].rolling(12, min_periods=4).mean().shift(1).bfill()
        roll_std = recent["aqi"].rolling(12, min_periods=4).std().shift(1).fillna(8.0).clip(lower=6.0)
        z_scores = (recent["aqi"] - roll_mean) / roll_std

        for i in range(1, len(recent)):
            aqi_val = int(recent.loc[i, "aqi"])
            base_val = int(round(float(roll_mean.loc[i])))
            delta = aqi_val - base_val
            z = float(z_scores.loc[i])
            if (z >= 1.9 and delta >= 18) or delta >= 35:
                # Avoid clustering adjacent hours
                ts = recent.loc[i, "timestamp"]
                if spikes and (ts - pd.to_datetime(spikes[-1]["timestamp"])).total_seconds() < 4 * 3600:
                    continue
                hour = ts.hour
                cause = _infer_spike_cause(hour, float(recent.loc[i, "wind_speed"]), float(recent.loc[i, "humidity"]))
                severity = "Critical" if (delta >= 50 or aqi_val >= 250) else ("High" if delta >= 30 else "Moderate")
                spikes.append(
                    {
                        "timestamp": ts.isoformat(),
                        "label": ts.strftime("%b %d %H:%M"),
                        "aqi": aqi_val,
                        "baseline_aqi": base_val,
                        "delta": delta,
                        "z_score": round(z, 2),
                        "severity": severity,
                        "probable_cause": cause,
                        "source_phase": "historical",
                    }
                )

    # 2. Forecast spike scan (next 24h)
    if hourly_24h:
        pred_vals = [p["predicted_aqi"] for p in hourly_24h]
        base_f = float(np.median(pred_vals))
        std_f = max(6.0, float(np.std(pred_vals)))
        for idx, pt in enumerate(hourly_24h):
            aqi_val = int(pt["predicted_aqi"])
            delta = int(round(aqi_val - base_f))
            z = (aqi_val - base_f) / std_f
            if (z >= 1.5 and delta >= 15) or aqi_val >= 200 and delta >= 10:
                pt["is_spike"] = True
                hour = pd.to_datetime(pt["timestamp"]).hour
                cause = _infer_spike_cause(hour, float(pt["wind_speed"]), 60.0)
                severity = "Critical" if aqi_val >= 250 else ("High" if delta >= 25 else "Moderate")
                spikes.append(
                    {
                        "timestamp": pt["timestamp"],
                        "label": f"Forecast {pt['label']}",
                        "aqi": aqi_val,
                        "baseline_aqi": int(round(base_f)),
                        "delta": delta,
                        "z_score": round(float(z), 2),
                        "severity": severity,
                        "probable_cause": cause,
                        "source_phase": "forecast",
                    }
                )

    # Return most significant recent + forecast spikes
    spikes.sort(key=lambda s: (0 if s["source_phase"] == "forecast" else 1, -abs(s["delta"])))
    return spikes[:8]


def _infer_spike_cause(hour: int, wind_speed: float, humidity: float) -> str:
    if wind_speed < 6.0 and (hour >= 20 or hour <= 7):
        return "Nocturnal boundary-layer inversion with low wind dispersion"
    if 7 <= hour <= 10 or 17 <= hour <= 21:
        return "Peak commute traffic emissions combined with urban canyon accumulation"
    if 12 <= hour <= 16 and wind_speed > 12.0:
        return "Afternoon dust resuspension / photochemical ozone buildup"
    if humidity >= 75.0:
        return "High-humidity hygroscopic particulate growth trapping fine aerosols"
    return "Transient regional plume or localized emission surge"
