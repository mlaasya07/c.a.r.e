# c.a.r.e: Cumulative Activity Recovery Estimator

A non-medical recovery tracker. It turns daily activity, sleep, fatigue and stress into one score (0–100) that shows how strain builds up over days, and projects that score a few days ahead.

The score and forecast are rule-based formulas. No trained machine learning model is used for them.

## Forecast backtest (synthetic data)

I compared the forecast with a simple baseline ("tomorrow = today") on 90 days of synthetic data, with 72 forecasts tested. Error is MAE in score points, so lower is better.

| Days ahead | C.A.R.E forecast | Baseline |
|---|---|---|
| 1 | 0.62 | 0.59 |
| 2 | 0.94 | 0.81 |
| 3 | 1.17 | 0.94 |
| 4 | 1.37 | 1.01 |
| **Overall** | **1.02** | **0.84** |

**The baseline is currently better.** The synthetic inputs are random from day to day, so there is no real trend for the forecast to pick up. This has not been tested on real logs or health outcomes.

![Backtest results](single/results.png)

## How it works

```
daily burden = 0.5×activity + 0.3×fatigue + 0.2×stress − 0.6×sleep   (kept between 0 and 10)
CARE today   = CARE yesterday × 0.85 + daily burden                  (kept between 0 and 100)
```

The forecast applies the same decay, using the average burden of the last 7 days adjusted by its trend (capped at 1.5×). More detail: [docs/FORMULAS.md](docs/FORMULAS.md).

| Zone | Score | Meaning |
|---|---|---|
| 🟢 Green | 0–30 | Healthy |
| 🟡 Amber | 31–60 | Rising strain |
| 🔴 Red | 61–100 | High burden |

## Features

- Daily logging and score trend chart
- Short-range score forecast with alerts
- AI-written insights (Gemini), separate from the score
- Simulated wearable dashboard (heart rate, SpO2, stress, sleep), not real device data
- Opt-in leaderboard
- CSV export and import
- Python module and notebook for offline analysis

**Planned:** Strava, Fitbit, Google Fit and Apple Health integrations.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Recharts, Supabase, Capacitor, Python (pandas, numpy, matplotlib)

## Run the app

Create a `.env` file with your own Supabase project values:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

Then:

```
npm install
npm run dev
```

## Run the backtest

```
cd single
pip install -r requirements.txt
python backtest.py --synthetic
```

---

*c.a.r.e is not a medical device and does not give medical advice.*