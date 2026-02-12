# c.a.r.e — Cumulative Activity Recovery Estimator

## What is c.a.r.e?

c.a.r.e is a non-medical recovery tracking system that makes cumulative physical and cognitive strain visible before it becomes damage. Unlike traditional fitness trackers that reset daily, c.a.r.e maintains a rolling recovery burden score (0–100) that reflects the compounding effect of activity, fatigue, sleep deficit, and stress over time.

## Why it Matters

Most people underestimate how physical and mental stressors **accumulate**. A single hard workout is recoverable — five consecutive days of hard training with poor sleep creates a recovery debt that can lead to overtraining syndrome, chronic fatigue, and injury. c.a.r.e makes this invisible accumulation visible and actionable.

## Core Features

### 📊 Recovery Burden Score
A single number (0–100) that tells you how close you are to overreaching, calculated from daily subjective inputs:
- **Activity Load** (0–10) — How intense was your physical activity?
- **Sleep Score** (0–10) — How well did you sleep?
- **Fatigue Level** (1–5) — How tired do you feel?
- **Stress Level** (1–5) — How stressed are you?

### 🔮 Risk Prediction Engine
Projects your CARE score over the next 5 days based on recent activity patterns, alerting you before you enter dangerous zones.

### 📈 Live Wearable Simulation
Simulated real-time vitals dashboard streaming heart rate, SpO2, stress, and sleep data with:
- Live updating charts
- Anomaly detection (elevated heart rate, low SpO2, high stress)
- Risk scoring and categorisation
- Alert trigger system with event history

### 🏆 Leaderboard
Opt-in daily leaderboard rewarding good recovery practices and consistent tracking habits.

### 📱 Activity Categorisation
Supports strength, cardio, HIIT, sports, yoga/mobility, outdoor, rest days, and general activity types.

### 📤 Data Export & Import
Full CSV export/import for offline analysis and data portability.

### 🐍 Python Analysis Tools
Companion Jupyter notebook and Python module for advanced offline data analysis and visualisation.

### 📱 Native Mobile Support
Capacitor-based native iOS and Android deployment with health app integrations (Strava, Fitbit, Google Fit, Apple Health).

## Risk Zones

| Zone | Score | Meaning |
|------|-------|---------|
| 🟢 Green | 0–30 | Healthy — recovery burden is manageable |
| 🟡 Amber | 31–60 | Rising strain — consider prioritising rest |
| 🔴 Red | 61–100 | High burden — strongly recommend recovery focus |

## Target Audience

- **Athletes & Coaches** — Monitor training load and prevent overtraining syndrome
- **Fitness Enthusiasts** — Track recovery between workouts and optimise rest days
- **Health-Conscious Individuals** — Build awareness of how daily habits compound over time
- **Sports Teams** — Team-wide recovery monitoring via the leaderboard system
- **Rehabilitation Patients** — Track recovery burden during return-to-activity programmes

## Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Data Visualisation**: Recharts
- **Backend**: Cloud-hosted with row-level security
- **Mobile**: Capacitor for native iOS/Android
- **Data Analysis**: Python (pandas, numpy, Jupyter)

## Privacy

- All data is stored with strict user-level isolation
- No data shared between users (except opt-in leaderboard names)
- Full data export available at any time
- Users can delete all their data from Settings

---

*c.a.r.e is not a medical device and does not provide medical advice. It is a personal tracking tool designed to help individuals become more aware of their recovery patterns.*
