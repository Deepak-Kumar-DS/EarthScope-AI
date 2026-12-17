from pydantic import BaseModel, Field
from typing import Literal

class ForecastRequest(BaseModel):
    metric: Literal["aqi", "temperature", "rainfall"] = "aqi"
    region: str = "Delhi NCR"
    horizon_days: int = Field(default=7, ge=3, le=30)

class ForecastPoint(BaseModel):
    date: str
    value: float
    lower: float
    upper: float

class ForecastResponse(BaseModel):
    metric: str
    region: str
    source: str
    method: str
    points: list[ForecastPoint]
    note: str
