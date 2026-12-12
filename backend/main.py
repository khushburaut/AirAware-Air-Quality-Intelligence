import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database.db import init_db
from routes import air_quality, predictions, advisory, locations, settings, auth

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="AirAware API",
    description="AI-Powered Hyperlocal Air Quality Intelligence Platform (Monitor | Predict | Protect)",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in cors_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(locations.router)
app.include_router(air_quality.router)
app.include_router(predictions.router)
app.include_router(advisory.router)
app.include_router(settings.router)
app.include_router(auth.router)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "AirAware Backend",
        "modules": ["monitor", "predict", "protect"],
    }
