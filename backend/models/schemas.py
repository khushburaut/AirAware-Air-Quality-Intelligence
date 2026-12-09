from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class LocationInfo(BaseModel):
    name: str
    country: str = ""
    admin1: str = ""
    latitude: float
    longitude: float
    timezone: str = "auto"


class Pollutants(BaseModel):
    pm25: float = Field(..., description="PM2.5 in µg/m³")
    pm10: float = Field(..., description="PM10 in µg/m³")
    co: float = Field(..., description="CO in µg/m³")
    no2: float = Field(..., description="NO2 in µg/m³")
    so2: float = Field(..., description="SO2 in µg/m³")
    o3: float = Field(..., description="O3 in µg/m³")


class WeatherInfo(BaseModel):
    temperature: float
    humidity: float
    wind_speed: float
    wind_direction: Optional[float] = None


class HotspotMarker(BaseModel):
    id: str
    name: str
    zone_type: str
    latitude: float
    longitude: float
    aqi: int
    category: str
    color: str
    dominant_pollutant: str
    distance_km: float
    is_simulated: bool = True
    source_label: str


class CurrentAirQualityResponse(BaseModel):
    location: LocationInfo
    aqi: int
    category: str
    category_color: str
    dominant_pollutant: str
    pollutants: Pollutants
    weather: WeatherInfo
    hotspots: List[HotspotMarker]
    last_updated: str
    is_demo: bool
    data_source: str
    data_notice: str


class HourlyForecastPoint(BaseModel):
    timestamp: str
    label: str
    predicted_aqi: int
    lower_bound: int
    upper_bound: int
    confidence: int
    category: str
    color: str
    pm25_est: float
    temperature: float
    wind_speed: float
    is_spike: bool = False


class DailyForecastPoint(BaseModel):
    date: str
    day_label: str
    avg_aqi: int
    min_aqi: int
    max_aqi: int
    category: str
    color: str
    confidence: int
    dominant_pollutant: str


class HistoricalPoint(BaseModel):
    timestamp: str
    label: str
    aqi: int
    pm25: float
    pm10: float
    no2: float
    o3: float
    category: str


class SpikeEvent(BaseModel):
    timestamp: str
    label: str
    aqi: int
    baseline_aqi: int
    delta: int
    z_score: float
    severity: str
    probable_cause: str
    source_phase: str  # "historical" or "forecast"


class ContributorItem(BaseModel):
    name: str
    share_percent: float
    impact_level: str
    description: str


class ModelMetadata(BaseModel):
    model_name: str
    training_samples: int
    mae: float
    rmse: float
    r2_score: float
    prediction_mode: str
    is_demo: bool
    data_source: str
    transparency_note: str


class PredictionResponse(BaseModel):
    location: LocationInfo
    current_aqi: int
    hourly_24h: List[HourlyForecastPoint]
    daily_7d: List[DailyForecastPoint]
    historical_trends: List[HistoricalPoint]
    spikes: List[SpikeEvent]
    contributors: List[ContributorItem]
    ai_explanations: List[str]
    pattern_summary: str
    model_metadata: ModelMetadata
    last_updated: str


class ActivityRecommendation(BaseModel):
    activity: str
    status: str  # Recommended, Caution, Avoid
    guidance: str


class SaferWindow(BaseModel):
    start_time: str
    end_time: str
    avg_aqi: int
    category: str
    reason: str


class HealthAlert(BaseModel):
    id: str
    severity: str
    title: str
    message: str
    triggered_at: str


class AdvisoryResponse(BaseModel):
    location: LocationInfo
    current_aqi: int
    category: str
    sensitivity_profile: str
    health_summary: str
    daily_summary: str
    general_advice: List[str]
    precautions: List[str]
    activities: List[ActivityRecommendation]
    safer_windows: List[SaferWindow]
    alerts: List[HealthAlert]
    disclaimer: str
    is_demo: bool
    data_source: str
    last_updated: str


class SettingsPayload(BaseModel):
    user_name: str = "Alex Rivera"
    sensitivity_profile: str = "general"
    aqi_alert_threshold: int = 150
    demo_mode: bool = False
    preferred_unit_temp: str = "C"
    default_city: str = "New Delhi"
    default_lat: float = 28.6139
    default_lon: float = 77.2090


class SettingsResponse(SettingsPayload):
    updated_at: str
