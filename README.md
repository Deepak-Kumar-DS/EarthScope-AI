# EarthScope AI
**Environmental Intelligence & Prediction Platform**

EarthScope AI is a full-stack starter application for exploring environmental indicators, reviewing regional conditions, and running transparent baseline forecasts. It is designed as a maintainable foundation—not a collection of mock buttons.

## What's included
- Responsive React + Vite dashboard with an editorial, analyst-focused visual system.
- FastAPI backend with typed endpoints for overview metrics, time-series observations, regional risk, and forecast generation.
- Reproducible synthetic sample data so the application runs before external API credentials are configured.
- Baseline forecasting and anomaly flags using NumPy/Pandas; clear labels distinguish sample/demo data from verified live observations.
- API health endpoint, CORS configuration, environment example, and setup instructions.

## Requirements
- Python 3.11+
- Node.js 20+
- npm

## Run locally

### 1. Backend (Ubuntu / WSL)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```
API: http://127.0.0.1:8000  
Swagger docs: http://127.0.0.1:8000/docs

### 2. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite. The frontend expects the API at `http://127.0.0.1:8000` by default. Set `VITE_API_BASE_URL` in `frontend/.env` if needed.

## Data integrity
The bundled dataset is generated for development and UI testing. It is **not** a live AQI feed and must not be used for health, regulatory, or operational decisions. The API labels the source as `DEMO DATA`. Before presenting live intelligence, connect authoritative providers, retain source timestamps and units, validate coverage, and document licensing.

## Suggested next integrations
- Weather: Open-Meteo API (review current terms and attribution requirements).
- Air quality: a currently supported authoritative provider for the target geography.
- Satellite: Sentinel-2 imagery via Copernicus Data Space or Google Earth Engine, subject to account, access, and usage terms.
- Geospatial storage: PostgreSQL + PostGIS once persistent regional data is required.

## Project structure
```text
EarthScope_AI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   └── services.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## License
Choose and add a license before publishing publicly.
