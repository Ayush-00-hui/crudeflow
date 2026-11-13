# 🛢️ CrudeFlow

**AI-Powered Global Energy Supply Chain & Maritime Intelligence Platform**

CrudeFlow is a real-time geopolitical and maritime energy analytics terminal designed to monitor global crude oil transit, detect Automatic Identification System (AIS) vessel anomalies, evaluate maritime chokepoint risks, and simulate downstream commodity price and refinery margin shocks.

---

## Why CrudeFlow Exists

Over **60% of the world’s seaborne crude oil** passes through a handful of narrow maritime chokepoints—such as the Strait of Hormuz, Strait of Malacca, and Bab el-Mandeb. Geopolitical flare-ups, dark-fleet AIS spoofing, port congestion, and extreme weather can trigger cascading supply bottlenecks and violent price swings within hours.

CrudeFlow unifies **live maritime telemetry**, **geopolitical intelligence**, and **predictive scenario modeling** into a single mission-control interface, enabling energy analysts, supply chain strategists, and researchers to anticipate disruptions before they hit physical refinery inventories.

---

## Core Capabilities

### 1. Live Commodity & Risk Command Bar
- Real-time ticking telemetry for **Brent Crude**, **WTI**, **Dubai/Oman**, **Henry Hub**, and the **Baltic Dirty Tanker Index (BDTI)** with sparklines and percentage deltas.
- Dynamic **Global Supply Risk Index (`0–100`)** and active VLCC/Suezmax/Aframax tanker tracking counter.
- Time-horizon toggle supporting **Live**, **+24h**, **+7d**, and **+30d** predictive views.

### 2. Interactive Geospatial Maritime Map
- Animated global shipping corridors color-coded by barrel volume (`mbpd`) and risk exposure.
- Live monitoring of critical chokepoints (**Strait of Hormuz**, **Strait of Malacca**, **Bab el-Mandeb**, **Suez Canal**, **Bosporus**, **Panama Canal**) with vessel queue depths, average wait times, and congestion alerts.
- Deep-dive **Vessel & Chokepoint Inspection Drawers** displaying IMO numbers, crude grades (*Arab Light, Urals, Bonny Light, WTI Midland*), origin/destination terminals, ETA, and AI anomaly flags (*AIS dark-gap detection, spoofing, route deviation*).

### 3. AI Disruption Simulator ("What-If" Shock Engine)
- Interactive stress-testing console to simulate supply shocks (e.g., *Strait of Hormuz 40% Blockade*, *Red Sea Reroute via Cape of Good Hope*, *OPEC+ 1.5M bpd Production Cut*).
- Real-time recalculation of projected **Brent/WTI price spikes**, **transit delay days**, **VLCC freight rate surges**, and **regional refinery shortfalls**.

### 4. AI Geopolitical Intelligence Feed & Executive Briefs
- Live correlation stream linking maritime AIS anomalies with geopolitical developments, sanctions enforcement, and severe marine weather.
- AI-synthesized Executive Risk Briefs with confidence scores, affected corridors, and downstream market impact summaries.

### 5. Refinery & Strategic Inventory Analytics
- Regional crude stock tracking (**US SPR**, **OECD Europe**, **Asia-Pacific**), 3-2-1 crack spreads, and import dependency breakdowns.

---

## System Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        CrudeFlow Client (React 19)                   │
│  Command Bar │ Geospatial Maritime Map │ What-If Simulator │ Briefs  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ REST / WebSocket Stream
┌───────────────────────────────▼──────────────────────────────────────┐
│                     API Gateway & Telemetry Broker                   │
│               (Node.js + Express + WebSocket Server)                 │
└───────────────┬───────────────────────────────────┬──────────────────┘
                │                                   │
┌───────────────▼──────────────────┐ ┌──────────────▼──────────────────┐
│   AI / ML Forecasting Engine     │ │      Data & Storage Layer       │
│  • AIS Anomaly Detection         │ │  • Time-Series Telemetry DB     │
```
│  • Chokepoint Congestion Model   │ │  • Vessel & Chokepoint Registry │
│  • LLM Geopolitical Briefs (RAG) │ │  • Redis Live State Cache       │
└──────────────────────────────────┘ └─────────────────────────────────┘
