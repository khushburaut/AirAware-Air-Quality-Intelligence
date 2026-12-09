from typing import Tuple, Dict

# 5-tier AQI classification matching AirAware requirements:
# Good, Moderate, Poor, Very Poor, Severe
AQI_CATEGORIES = [
    (0, 50, "Good", "#10b981"),         # Mint / Emerald
    (51, 100, "Moderate", "#06b6d4"),   # Cyan
    (101, 200, "Poor", "#f59e0b"),      # Amber / Orange
    (201, 300, "Very Poor", "#f97316"), # Deep Orange
    (301, 500, "Severe", "#ef4444"),    # Red
]

# Breakpoints aligned with India CPCB 5-tier sub-index bands (Good..Severe)
# Format: [(c_low, c_high, i_low, i_high), ...]
BREAKPOINTS: Dict[str, list] = {
    "pm25": [
        (0, 30, 0, 50),
        (30, 60, 51, 100),
        (60, 90, 101, 200),
        (90, 120, 201, 300),
        (120, 250, 301, 400),
        (250, 500, 401, 500),
    ],
    "pm10": [
        (0, 50, 0, 50),
        (50, 100, 51, 100),
        (100, 250, 101, 200),
        (250, 350, 201, 300),
        (350, 430, 301, 400),
        (430, 600, 401, 500),
    ],
    "no2": [
        (0, 40, 0, 50),
        (40, 80, 51, 100),
        (80, 180, 101, 200),
        (180, 280, 201, 300),
        (280, 400, 301, 400),
        (400, 600, 401, 500),
    ],
    "so2": [
        (0, 40, 0, 50),
        (40, 80, 51, 100),
        (80, 380, 101, 200),
        (380, 800, 201, 300),
        (800, 1600, 301, 400),
        (1600, 2100, 401, 500),
    ],
    "o3": [
        (0, 50, 0, 50),
        (50, 100, 51, 100),
        (100, 168, 101, 200),
        (168, 208, 201, 300),
        (208, 748, 301, 400),
        (748, 1000, 401, 500),
    ],
    # CO in µg/m³ converted to mg/m³ internally (/1000)
    "co_mg": [
        (0.0, 1.0, 0, 50),
        (1.0, 2.0, 51, 100),
        (2.0, 10.0, 101, 200),
        (10.0, 17.0, 201, 300),
        (17.0, 34.0, 301, 400),
        (34.0, 50.0, 401, 500),
    ],
}

POLLUTANT_LABELS = {
    "pm25": "PM2.5",
    "pm10": "PM10",
    "no2": "NO₂",
    "so2": "SO₂",
    "o3": "O₃",
    "co": "CO",
}


def compute_subindex(value: float, bp_key: str) -> int:
    bps = BREAKPOINTS[bp_key]
    v = max(0.0, float(value))
    for c_low, c_high, i_low, i_high in bps:
        if v <= c_high:
            if c_high == c_low:
                return i_high
            sub = ((i_high - i_low) / (c_high - c_low)) * (v - c_low) + i_low
            return int(round(sub))
    return 500


def compute_aqi_from_pollutants(
    pm25: float,
    pm10: float,
    co: float,
    no2: float,
    so2: float,
    o3: float,
) -> Tuple[int, str, str, str]:
    """Return (aqi, category, color, dominant_pollutant_label)."""
    subindices = {
        "pm25": compute_subindex(pm25, "pm25"),
        "pm10": compute_subindex(pm10, "pm10"),
        "no2": compute_subindex(no2, "no2"),
        "so2": compute_subindex(so2, "so2"),
        "o3": compute_subindex(o3, "o3"),
        "co": compute_subindex(co / 1000.0, "co_mg"),
    }
    dominant_key = max(subindices, key=lambda k: subindices[k])
    aqi = max(5, min(500, subindices[dominant_key]))
    category, color = classify_aqi(aqi)
    return aqi, category, color, POLLUTANT_LABELS[dominant_key]


def classify_aqi(aqi: int) -> Tuple[str, str]:
    aqi_clamped = max(0, min(500, int(round(aqi))))
    for low, high, cat, color in AQI_CATEGORIES:
        if low <= aqi_clamped <= high:
            return cat, color
    return "Severe", "#ef4444"
