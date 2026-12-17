from datetime import date, timedelta
import numpy as np
import pandas as pd

SOURCE = "DEMO DATA — synthetic development observations"

REGIONS = [
    {"name": "Delhi NCR", "country": "India", "aqi": 164, "temperature": 29.4, "rainfall": 2.1, "risk": "Elevated"},
    {"name": "Mumbai", "country": "India", "aqi": 92, "temperature": 30.1, "rainfall": 8.4, "risk": "Moderate"},
    {"name": "Bengaluru", "country": "India", "aqi": 58, "temperature": 25.7, "rainfall": 4.8, "risk": "Low"},
    {"name": "Kolkata", "country": "India", "aqi": 121, "temperature": 31.2, "rainfall": 12.6, "risk": "Moderate"},
    {"name": "Jaipur", "country": "India", "aqi": 137, "temperature": 32.8, "rainfall": 0.4, "risk": "Elevated"},
]

def observations(metric: str = "aqi", days: int = 14) -> list[dict]:
    base = {"aqi": 118, "temperature": 29.0, "rainfall": 4.5}[metric]
    amp = {"aqi": 25, "temperature": 3.2, "rainfall": 2.5}[metric]
    today = date.today()
    result = []
    for i in range(days):
        # Deterministic, smooth demo series; no random values on refresh.
        value = base + amp * np.sin(i * 0.62) + (i * 0.42 if metric == "aqi" else 0)
        if metric == "rainfall":
            value = max(0, base + amp * np.sin(i * 0.62))
        result.append({"date": (today - timedelta(days=days-i-1)).isoformat(), "value": round(float(value), 1)})
    return result

def forecast(metric: str, region: str, horizon: int) -> list[dict]:
    history = pd.Series([p["value"] for p in observations(metric, 21)])
    x = np.arange(len(history))
    slope, intercept = np.polyfit(x, history.to_numpy(), 1)
    residual = history.to_numpy() - (slope*x + intercept)
    spread = max(float(np.std(residual)), 1.0)
    today = date.today()
    points = []
    for step in range(1, horizon + 1):
        value = float(intercept + slope * (len(history) - 1 + step))
        if metric == "rainfall":
            value = max(0.0, value)
        margin = spread * (1.25 + step * 0.08)
        points.append({
            "date": (today + timedelta(days=step)).isoformat(),
            "value": round(value, 1),
            "lower": round(max(0.0, value - margin), 1),
            "upper": round(value + margin, 1),
        })
    return points
