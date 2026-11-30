<div align="center">

<img src="docs/banner.svg" alt="CrudeFlow — real-time crude oil supply-chain intelligence" width="100%"/>

<br/>

**Chart the world's oil routes. Watch the chokepoints. Simulate the storm before it hits.**

<br/>

![React](https://img.shields.io/badge/React_19-0e7490?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_8-0891b2?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-075985?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-0f766e?style=for-the-badge&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-14b8a6?style=for-the-badge&logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-0369a1?style=for-the-badge&logo=scikitlearn&logoColor=white)
![WebSocket](https://img.shields.io/badge/Live_WebSocket-38bdf8?style=for-the-badge)

</div>

---

## 🌊 Overview

**CrudeFlow** is a maritime command-center dashboard for tracking crude oil moving across the world's oceans. A live map of tanker traffic and the five critical oil chokepoints sits at the centre; around it, a streaming commodity ticker, a machine-learning **Global Supply Disruption Risk Index**, an intelligence feed, and a **What-If simulator** that lets you stage a crisis and watch the numbers react.

The backend streams telemetry over WebSocket, and the ML layer flags suspicious vessels, forecasts chokepoint congestion, and scores global risk. If the backend isn't running, the frontend falls back to a built-in mock tick so the dashboard still comes alive.

> **Data note:** vessels, prices, alerts and intelligence briefs are **simulated** for demonstration. The platform is built so real AIS and market feeds can be dropped in behind the same service layer.

---

## Features

| | Feature | What it does |
|---|---|
| **Maritime Map** | Live tanker positions and the five oil chokepoints; click a vessel or a strait to open a detail drawer. |
| **Command Bar** | Streaming **Brent, WTI, Dubai, Henry Hub and BDTI** with sparklines, a risk gauge, a vessel counter and a time-horizon selector. |
| **Risk Index (0–100)** | A 5-pillar composite: Geopolitical, Chokepoint, Supply, Demand, Weather, with top-driver attribution. |
| **Dark-Fleet Detection** | Isolation Forest + kinematic heuristics to spot AIS spoofing, transponder gaps, speed outliers and route deviation. |
| **Congestion Forecasting** | Multi-horizon queue forecasts per chokepoint, plus alternative-route suggestions with delay and cost. |
| **What-If Simulator** | Six crisis scenarios (Hormuz blockade, Red Sea reroute, OPEC+ cut…) that shift Brent, risk and transit delays. |
| **Intel Feed** | A rolling alert stream and generated risk briefs with confidence scores. |
| **Analytics Panel** | Recharts-powered trend views alongside the map. |

---

## Architecture

```
                 ┌──────────────────────────────────────────┐
                 │            React 19 + Vite 8             │
                 │  CommandBar · MaritimeMap · SidePanel    │
                 │  (What-If · Intel · Analytics)           │
                 └──────────────┬───────────────────────────┘
                                │  REST (axios)  +  WebSocket /ws
                                │  falls back to local mock ticks
                 ┌──────────────▼───────────────────────────┐
                 │               FastAPI  (:8000)           │
                 │  routers ─► services ─► mock data        │
                 │  async broadcast loops ─► WS manager     │
                 └──────────────┬───────────────────────────┘
                                │
                 ┌──────────────▼───────────────────────────┐
                 │               ML layer                   │
                 │  anomaly_detector  · IsolationForest     │
                 │  disruption_forecaster · queue + logistic│
                 │  risk_scorer       · 5-pillar index      │
                 │  brief_generator   · intelligence briefs │
                 └──────────────────────────────────────────┘
```

### Live WebSocket channels

The server runs independent async loops and broadcasts typed messages on `/ws`:

| Message type | Default cadence | Payload |
|---|---|---|
| `COMMODITY_TICK` | 3 s | Latest commodity prices |
| `VESSEL_POSITIONS` | 5 s | Fleet positions |
| `RISK_SCORE_UPDATE` | 5 s | Global score, level, pillar components, top drivers |
| `CHOKEPOINT_UPDATE` | 10 s | Throughput, queues, disruption risk |
| `ALERT_NEW` | 18 s | New intelligence alert |
| `HEARTBEAT` | 30 s | Server time |

Send `{"type": "ping"}` and the server answers with a `pong`.

---

## Chokepoints Watched

`Strait of Hormuz` · `Strait of Malacca` · `Bab el-Mandeb` · `Suez Canal` · `Turkish Straits (Bosphorus)`

---

## The ML Layer

**Risk index.** Five pillars are combined into a single 0–100 score with non-linear compounding:

| Pillar | Weight |
|---|---|
| Geopolitical | 28% |
| Chokepoint (throughput-weighted) | 26% |
| Supply | 20% |
| Demand | 14% |
| Weather | 12% |

**Anomaly detector.** An `IsolationForest` over 8 features (speed, speed ratio, excess speed, corridor distance, transponder gap, STS loitering score, flag risk, cargo density), combined with maritime kinematic checks against known shipping-lane waypoints.

**Queue forecaster.** A Ridge regression predicts chokepoint delay from queue size, pressure ratio and throughput.

**Pipeline snapshot** (`v3.2.0-optimized`, from `pipeline_metadata.json`):

| Model | Metric | Score |
|---|---|---|
| Anomaly detector | ROC-AUC | **0.991** |
| | F1 / Accuracy | 0.936 / 0.958 |
| Queue forecaster | R² / MAE | 0.853 / 2.86 h |

> Metrics come from a synthetic, generated training set (450 samples), so treat them as a pipeline sanity check, not production performance.

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and npm
- **Python** 3.11+ (the project's VS Code task targets 3.14)

### 1 · Backend (FastAPI)

```bash
cd crudeflow-server
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

pip install -r requirements.txt
pip install scikit-learn scipy joblib   # used by the ML layer

uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Interactive API docs: **http://localhost:8000/docs** · Health check: **http://localhost:8000/health**

### 2 · Frontend (React + Vite)

```bash
# from the project root
npm install
npm run dev
```

Open **http://localhost:5173**.

### 3 · (Optional) Retrain the models

```bash
cd crudeflow-server
python ml/pipeline/ingest_raw_data.py     # generate raw AIS / chokepoint / commodity data
python ml/pipeline/process_features.py    # build feature sets
python ml/pipeline/train_models.py        # train and save to ml/saved_models/
python test_ml.py                         # smoke-test the ML layer
```

---

## Configuration

**Backend** — `crudeflow-server/.env`

```env
PORT=8000
CORS_ORIGIN=http://localhost:5173
COMMODITY_TICK_MS=3000
VESSEL_TICK_MS=5000
CHOKEPOINT_TICK_MS=10000
ALERT_TICK_MS=18000
HEARTBEAT_MS=30000
```

**Frontend** - optional `.env` in the project root

```env
VITE_API_URL=http://localhost:8000
```

---

## API Reference

Base path: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/telemetry/snapshot` | Combined live snapshot |
| `GET` | `/vessels` · `/vessels/{imo}` | Fleet and single-vessel detail |
| `GET` | `/chokepoints` · `/chokepoints/{id}` | Chokepoint status |
| `GET` | `/alerts` | Recent alerts |
| `GET` | `/refinery` | Refinery data |
| `GET` | `/scenarios` | Available crisis scenarios |
| `POST` | `/scenarios/activate` | Activate a scenario |
| `GET` `DELETE` | `/scenarios/active` | Read or clear the active scenario |
| `GET` | `/ml/anomalies` | Fleet anomaly summary |
| `POST` | `/ml/anomalies/detect` | Run detection |
| `GET` | `/ml/anomalies/vessel/{imo}` | Single-vessel anomaly check |
| `GET` | `/ml/forecasts` · `/ml/forecasts/{chokepoint_id}` | Congestion forecasts |
| `GET` | `/ml/forecasts/{chokepoint_id}/reroute` | Alternative routing |
| `GET` | `/ml/risk-score` | Live 5-pillar risk breakdown |
| `GET` | `/ml/risk-score/scenario/{scenario_id}` | Risk under a scenario |
| `GET` `POST` | `/ml/briefs` · `/ml/briefs/generate` | Intelligence briefs |

---

## What-If Scenarios

| Scenario |
|---|
| Strait of Hormuz 40% Blockade |
| Full Red Sea Reroute (Cape of Good Hope) |
| OPEC+ 1.5 Mbpd Emergency Cut |
| Libya Export Force Majeure |
| Iran / Russia Sanctions Escalation |
| Weather / chokepoint-capacity shock (hurricane, Panama drought) |

Activating one shows a banner with the Brent delta, barrels offline and average transit delay, and lifts the global risk score accordingly.

---

## Project Structure

```
Crude-Flow/
├── src/                        # React frontend
│   ├── components/
│   │   ├── commandbar/         # ticker, risk gauge, vessel counter, horizon selector
│   │   ├── map/                # MaritimeMap, vessel & chokepoint drawers
│   │   ├── layout/             # SidePanel (What-If · Intel · Analytics)
│   │   ├── simulator/          # ScenarioPanel
│   │   ├── intelligence/       # IntelFeed
│   │   ├── analytics/          # AnalyticsPanel
│   │   └── ui/                 # GlassPanel, Sparkline, StatusBadge, LivePulse…
│   ├── hooks/                  # useLiveTelemetry, useWebSocket, useScenarioSimulator…
│   ├── services/               # apiClient, mlClient
│   ├── data/                   # mock fallback data
│   └── utils/                  # formatters, geoProjection
└── crudeflow-server/           # FastAPI backend
    ├── main.py                 # app, routers, WebSocket broadcast loops
    ├── routers/                # REST endpoints
    ├── services/               # vessel, chokepoint, commodity, alert, scenario
    ├── models/                 # Pydantic schemas
    ├── core/                   # settings, WebSocket manager
    ├── data/                   # mock, raw and processed datasets
    └── ml/
        ├── anomaly_detector.py
        ├── disruption_forecaster.py
        ├── risk_scorer.py
        ├── brief_generator.py
        ├── pipeline/           # ingest → process → train
        └── saved_models/       # serialized models and metadata
```

---

## Tech Stack

**Frontend** - React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide, Axios
**Backend** - FastAPI, Uvicorn, WebSockets, Pydantic v2, NumPy, pandas
**ML** - scikit-learn (Isolation Forest, Ridge), SciPy, joblib

---

<div align="center">

*Fair winds and following seas* 🌊

</div>
