# AirAware — AI-Powered Hyperlocal Air Quality Intelligence

> **Breathe Smarter. Live Healthier.**  
> **Core Modules:** Monitor | Predict | Protect

AirAware is a full-stack environmental intelligence platform built with **React, Tailwind CSS, Recharts, Leaflet, Python FastAPI, SQLite, Pandas, NumPy, and Scikit-learn**.

## Core Modules

1. **Module 1: Hyperlocal Air Quality Monitoring (`Monitor`)**
   - Live AQI and 5-tier categorization (`Good`, `Moderate`, `Poor`, `Very Poor`, `Severe`).
   - Full pollutant breakdown (`PM2.5`, `PM10`, `CO`, `NO₂`, `SO₂`, `O₃`) + weather (`Temperature`, `Humidity`, `Wind Speed`).
   - Browser geolocation detection & live city search.
   - Interactive Leaflet + OpenStreetMap hotspot map with severity filters and transparent source labeling.

2. **Module 2: AI Pollution Prediction & Intelligence (`Predict`)**
   - Real **Scikit-learn `RandomForestRegressor`** trained on retrieved hourly telemetry + meteorological & cyclical features.
   - 24-hour AQI forecast with 95% confidence bounds and per-hour confidence indicators.
   - 7-day forecast, filterable historical pollution trends (range, date, pollutant), Z-score spike detection, contributor attribution, and AI-generated pattern explanations.
   - Explicit distinction between live telemetry + ML inference vs. simulated demo mode.

3. **Module 3: Smart Health Advisory & Recommendations (`Protect`)**
   - Personalized recommendations across sensitivity profiles (`General`, `Respiratory`, `Elderly`, `Children`, `Athlete`).
   - Outdoor activity guidance, precautions checklist, threshold alerts, and safer outdoor time windows computed from the 24h forecast.
   - Daily summary and downloadable `.md` / `.json` / printable reports.
   - Clear informational non-medical disclaimer.

## Project Structure

```text
AirAware/
├── backend/
│   ├── database/       # SQLite SQLAlchemy setup & models
│   ├── models/         # Pydantic schemas
│   ├── prediction/     # Scikit-learn ML engine, spike detector, pattern analyzer
│   ├── routes/         # FastAPI endpoints
│   ├── services/       # Open-Meteo / WAQI integration, AQI math, advisory, reports
│   ├── main.py
│   └── requirements.txt
└── frontend/
    └── src/
        ├── assets/     # AirAware SVG logo
        ├── components/ # Sidebar, TopNav, GlassCard, badges, drawers
        ├── hooks/      # Data & geolocation hooks
        ├── modules/    # Monitor, Predictions, Advisory UI modules
        ├── pages/      # Overview, Monitor, Predictions, Advisory, Settings
        └── services/   # FastAPI REST client
```

## Setup & Running Locally

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
