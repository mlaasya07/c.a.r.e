# c.a.r.e — Formulas & Scoring Reference

## Daily Burden Calculation

The daily burden quantifies the net strain-vs-recovery balance for a single day.

### Formula

```
daily_burden = (0.5 × activity_load) + (0.3 × fatigue_level) + (0.2 × stress_level) − (0.6 × sleep_score)
```

### Coefficient Rationale

| Factor | Weight | Direction | Rationale |
|--------|--------|-----------|-----------|
| Activity Load (0–10) | 0.5 | Increases burden | Physical activity is the primary driver of recovery demand |
| Fatigue Level (1–5) | 0.3 | Increases burden | Perceived fatigue reflects incomplete recovery from prior strain |
| Stress Level (1–5) | 0.2 | Increases burden | Psychological stress competes with physical recovery processes |
| Sleep Score (0–10) | 0.6 | Decreases burden | Sleep is the primary recovery mechanism; high weight reflects its importance |

### Boundary Conditions

- **Minimum**: 0 (clamped — burden cannot be negative)
- **Maximum**: 10 (clamped)
- **Best case** (rest day, great sleep): `(0.5×0) + (0.3×1) + (0.2×1) − (0.6×10) = -5.5` → clamped to **0**
- **Worst case** (max effort, no sleep): `(0.5×10) + (0.3×5) + (0.2×5) − (0.6×0) = 7.5`

---

## Cumulative CARE Score

The cumulative score uses exponential decay to model natural recovery over time.

### Formula

```
CARE_today = (CARE_yesterday × 0.85) + daily_burden
```

### Decay Factor: 0.85

- Each day, 15% of accumulated burden dissipates naturally through recovery
- This means without new strain, the score halves roughly every 4.3 days: `0.85^4.3 ≈ 0.5`
- After 7 rest days: score drops to ~32% of peak
- After 14 rest days: score drops to ~10% of peak
- After 28 rest days: score drops to ~1% of peak

### Steady-State Analysis

If daily burden is constant at value `B`, the score converges to:

```
steady_state = B / (1 − 0.85) = B / 0.15 ≈ 6.67 × B
```

| Constant Daily Burden | Steady-State Score | Zone |
|----------------------|-------------------|------|
| 1.0 | ~6.7 | 🟢 Green |
| 3.0 | ~20.0 | 🟢 Green |
| 5.0 | ~33.3 | 🟡 Amber |
| 7.0 | ~46.7 | 🟡 Amber |
| 7.5 | ~50.0 | 🟡 Amber |
| 10.0 | ~66.7 | 🔴 Red |

### Boundary Conditions

- **Minimum**: 0 (clamped)
- **Maximum**: 100 (clamped)

---

## Risk Zone Classification

| Zone | Range | Label | Action |
|------|-------|-------|--------|
| 🟢 Green | 0–30 | Healthy | Maintain current habits |
| 🟡 Amber | 31–60 | Rising Strain | Prioritise rest, reduce intensity |
| 🔴 Red | 61–100 | High Burden | Strongly recommend recovery focus |

---

## Prediction Model

The 5-day forecast uses the same decay model projected forward:

```
predicted_score[d] = (predicted_score[d-1] × 0.85) + projected_burden
```

Where `projected_burden` is the average of the last 7 days' daily burdens, adjusted by a trend factor:

```
trend_factor = recent_avg_burden / older_avg_burden   (capped at 1.5)
projected_burden = avg_burden × trend_factor
```

This captures whether the user's activity load is increasing or decreasing.

---

## Leaderboard Points

```
total_points = max(0, 100 − care_score) + bonus_points + (streak_days × 2)
```

- Lower CARE scores yield higher base points (rewarding recovery)
- Streak days multiply by 2 (rewarding consistency)
- Bonus points can be awarded for achievements

---

## Python Implementation

The companion Python module (`single/model.py`) mirrors these formulas exactly for offline analysis:

```python
def daily_burden(activity_load, fatigue_level, stress_level, sleep_score):
    return max(0, min(10,
        0.5 * activity_load +
        0.3 * fatigue_level +
        0.2 * stress_level -
        0.6 * sleep_score
    ))

def care_score(prev_score, burden):
    return max(0, min(100, prev_score * 0.85 + burden))
```

---

*All formulas are deterministic and reproducible. No randomness or external data sources are involved in score calculation.*
