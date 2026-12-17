import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from .schemas import ForecastRequest, ForecastResponse
from .services import REGIONS, SOURCE, observations, forecast

load_dotenv()
app = FastAPI(
    title="EarthScope AI API",
    description="Environmental analytics API. Bundled observations are synthetic demo data.",
    version="0.1.0",
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[item.strip() for item in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"name": "EarthScope AI", "version": "0.1.0", "data_source": SOURCE}

@app.get("/api/health")
def health():
    return {"status": "ok", "data_source": SOURCE}

@app.get("/api/overview")
def overview():
    return {
        "source": SOURCE,
        "updated_at": "Development sample",
        "metrics": [
            {"key": "aqi", "label": "Regional AQI index", "value": 118, "unit": "index", "change": "+4.2%", "direction": "up"},
            {"key": "temperature", "label": "Mean temperature", "value": 29.0, "unit": "°C", "change": "+0.8°", "direction": "up"},
            {"key": "rainfall", "label": "Daily precipitation", "value": 4.5, "unit": "mm", "change": "−1.3 mm", "direction": "down"},
            {"key": "coverage", "label": "Regions monitored", "value": len(REGIONS), "unit": "regions", "change": "Sample set", "direction": "flat"},
        ],
        "regions": REGIONS,
    }

@app.get("/api/series/{metric}")
def series(metric: str):
    if metric not in {"aqi", "temperature", "rainfall"}:
        raise HTTPException(status_code=404, detail="Unknown metric. Choose aqi, temperature, or rainfall.")
    return {"metric": metric, "source": SOURCE, "observations": observations(metric)}

@app.post("/api/forecast", response_model=ForecastResponse)
def create_forecast(payload: ForecastRequest):
    if payload.metric not in {"aqi", "temperature", "rainfall"}:
        raise HTTPException(status_code=400, detail="Unsupported metric.")
    return ForecastResponse(
        metric=payload.metric,
        region=payload.region,
        source=SOURCE,
        method="Linear trend baseline with residual-based uncertainty band",
        points=forecast(payload.metric, payload.region, payload.horizon_days),
        note="Exploratory demo forecast only. Not a validated operational prediction.",
    )
