# c.a.r.e — Cumulative Activity Recovery Estimator

## What is c.a.r.e?

c.a.r.e is a non-medical recovery tracking system that makes cumulative physical and cognitive strain visible before it becomes damage. Unlike traditional fitness trackers that reset daily, c.a.r.e maintains a rolling recovery burden score (0–100) that reflects the compounding effect of activity, fatigue, sleep deficit, and stress over time.

## Why c.a.r.e Exists

Most people are aware of individual bad nights of sleep or hard training sessions, but they underestimate how these stressors **accumulate**. A single hard workout is recoverable. Five consecutive days of hard training with poor sleep creates a recovery debt that can lead to overtraining syndrome, chronic fatigue, and injury.

c.a.r.e was designed to make this invisible accumulation visible and actionable — giving users a single number that tells them how close they are to overreaching.

## The Core Formula

### Daily Burden
Each day, c.a.r.e calculates a **daily burden** score from four subjective inputs:

```
daily_burden = (0.5 × activity_load) + (0.3 × fatigue_level) + (0.2 × stress_level) − (0.6 × sleep_score)
```

| Input | Range | Description |
|-------|-------|-------------|
| Activity Load | 0–10 | How intense was your physical activity today? |
| Sleep Score | 0–10 | How well did you sleep last night? |
| Fatigue Level | 1–5 | How tired do you feel right now? |
| Stress Level | 1–5 | How stressed are you today? |

The daily burden is clamped between 0 and 10.

### Cumulative CARE Score
The cumulative score uses a **time-decay model** that allows recovery over rest days while accumulating strain during intense periods:

```
CARE_today = (CARE_yesterday × 0.85) + daily_burden
```

The 0.85 decay factor means ~15% of accumulated burden naturally dissipates each day through recovery. But if daily burden consistently exceeds recovery, the score climbs.

The CARE score is clamped between 0 and 100.

### Risk Zones

| Zone | Score Range | Meaning |
|------|------------|---------|
| 🟢 Green | 0–30 | Healthy — recovery burden is manageable |
| 🟡 Amber | 31–60 | Rising strain — consider prioritising rest |
| 🔴 Red | 61–100 | High burden — strongly recommend recovery focus |

## Risk Prediction

c.a.r.e includes a forward-looking prediction engine that projects your CARE score over the next 5 days based on your recent activity patterns. It analyses:

- **Rolling burden average**: Your mean daily burden over the past 7 days
- **Trend direction**: Whether your recent burden is increasing or decreasing compared to earlier data
- **Decay projection**: How the 0.85 decay factor will affect your score over time

This generates alerts when:
- You're projected to enter the red zone within 2–3 days
- Your score is rising despite being currently in the green zone
- Your recovery patterns are effectively reducing accumulated burden

## Activity Types

c.a.r.e supports categorisation of daily entries by activity type:

| Type | Description |
|------|-------------|
| 💪 Strength | Weight training, resistance exercises |
| 🏃 Cardio | Running, cycling, swimming |
| ⚡ HIIT | High-intensity interval training |
| ⚽ Sports | Team sports, competitive games |
| 🧘 Yoga/Mobility | Flexibility, stretching, yoga |
| 🌲 Outdoor | Hiking, walking, outdoor activities |
| 😴 Rest Day | Active rest or full rest |
| 🔄 General | Mixed or unspecified activity |

## Data Philosophy

c.a.r.e is designed around **subjective daily inputs** as the primary data source. This is intentional:

1. **Subjective data captures what devices miss** — perceived fatigue, mental stress, and sleep quality are deeply personal and poorly measured by wearables alone.
2. **Daily reflection builds awareness** — the act of rating your own fatigue and stress forces self-assessment, which is itself a recovery tool.
3. **Device data supplements, not replaces** — health platform integrations (Strava, Fitbit, Apple Health, etc.) provide additional context but are secondary to self-reported metrics.

## Leaderboard

Users can optionally participate in a daily leaderboard. Points are calculated as:

```
total_points = max(0, 100 - care_score) + bonus_points + (streak_days × 2)
```

Lower CARE scores earn more points (rewarding good recovery practices), and maintaining daily logging streaks provides bonus multipliers. The leaderboard is updated daily and encourages consistent tracking habits.

## Technical Architecture

- **Frontend**: React with TypeScript, Vite build system, Tailwind CSS
- **Data Visualisation**: Recharts for trend charts and prediction graphs
- **Backend**: Cloud-hosted with row-level security for data isolation
- **Mobile**: Capacitor for native iOS and Android deployment
- **Data Analysis**: Python companion tools (pandas, numpy) for offline analysis and Jupyter-based exploration

## Privacy

- All recovery data is stored with strict user-level data isolation
- No data is shared between users (except opt-in leaderboard display names)
- Users can export their data as CSV at any time
- Users can delete all their data from the Settings page

---

*c.a.r.e is not a medical device and does not provide medical advice. It is a personal tracking tool designed to help individuals become more aware of their recovery patterns.*
