# AirAware – AI-Powered Hyperlocal Air Quality Intelligence

Individual full-stack project for JD CAP Winter School 2026 (Annexure A, Activity 1, Option A).

## 1. Problem statement
City-level AQI hides large differences between neighbourhoods, and people do not know what a number means for their own health. AirAware estimates AQI for saved places, forecasts the next 24 hours and gives health advice grounded in guideline text.

## 2. Requirements
- Users register and log in (JWT); admins see usage stats.
- Users save places found by name search.
- The app fetches current pollutant data and stores each reading.
- The app shows history, a 24-hour forecast and an AQI category.
- Users choose a health group and ask the advisor questions; answers cite guideline snippets.

## 3. Modules
1. Authentication and roles  2. Locations  3. AQI ingestion and hyperlocal estimate  4. Forecast  5. AI health advisor (RAG)  6. Admin stats

## 4. Architecture
React (Vite) -> Express REST API -> MySQL. The API calls Open-Meteo (air quality), Nominatim (geocoding) and, optionally, an LLM API for advisor answers.

## 5. Database design
See `backend/schema.sql`: `users`, `locations`, `aqi_readings`, `chat_logs`.

## 6. API endpoints
| Method | Path | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | no |
| GET/POST/DELETE | /api/locations, /api/locations/:id | user |
| GET | /api/locations/search?q= | user |
| GET | /api/aqi/current, /history, /forecast (`?locationId=`) | user |
| PUT | /api/profile/health | user |
| POST | /api/advisor/chat | user |
| GET | /api/admin/stats | admin |

## 7. Setup
```
# database
mysql -u root -p < backend/schema.sql
# backend
cd backend && cp .env.example .env && npm install && npm run dev
# frontend (new terminal)
cd frontend && npm install && npm run dev
```
Or run `docker compose up --build` for the API and database. To make an admin: `UPDATE users SET role='admin' WHERE email='you@example.com';`

## 8. Testing
`cd backend && npm test` (Jest + Supertest, 25 tests). GitHub Actions runs tests, the frontend build and a Docker build on every push.

## 9. AI usage
RAG-lite retrieval over `backend/src/data/guidelines.json` plus an LLM call (falls back to rule-based text without an API key), and AI coding assistance. See `AI_USAGE_LOG.md`.

## 10. Deployment
Frontend on Vercel (set `VITE_API_URL`), backend on Render or Railway, MySQL on a managed host (Railway, Aiven or TiDB). Add the live URL here.
