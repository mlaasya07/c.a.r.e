import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from model import load_csv, recalculate_care_scores, CareEngine

HORIZON = 4 

def forecast(burdens, score, h=HORIZON):
    """Mirrors src/lib/care-predictor.ts"""
    w = list(burdens[-7:])
    avg = np.mean(w)
    recent = np.mean(w[-((len(w) + 1) // 2):])
    older = np.mean(w[: len(w) // 2])
    trend = recent / older if older > 0 else 1.0
    projected = avg * min(trend, 1.5)
    out, s = [], score
    for _ in range(h):
        s = max(0, min(100, s * CareEngine.DECAY_FACTOR + projected))
        out.append(s)
    return np.array(out)

def synthetic(days=90):
    rng = np.random.default_rng(42)
    rows = []
    for d in pd.date_range(end=pd.Timestamp.today().normalize(), periods=days):
        rows.append(dict(date=d, activity_load=rng.integers(3, 9),
                         sleep_score=rng.integers(5, 10),
                         fatigue_level=rng.integers(1, 5),
                         stress_level=rng.integers(1, 4),
                         activity_type="general"))
    return pd.DataFrame(rows)

def zone(x):
    return CareEngine.get_risk_zone(x)

use_syn = "--synthetic" in sys.argv
df = synthetic() if use_syn else load_csv(sys.argv[1])
df = recalculate_care_scores(df)
burden = df["daily_burden_calc"].to_numpy()
score = df["care_score_calc"].to_numpy()
dates = df["date"].to_numpy()
n = len(df)
need = 14 + HORIZON + 5
if n < need:
    sys.exit(f"Only {n} days of data, need at least {need}. Try: python backtest.py --synthetic")

err_m = [[] for _ in range(HORIZON)]
err_b = [[] for _ in range(HORIZON)]
zone_m = zone_b = total = 0
d3, a3, m3, b3 = [], [], [], []

for t in range(14, n - HORIZON):
    pred = forecast(burden[: t + 1], score[t])
    base = np.full(HORIZON, score[t])
    actual = score[t + 1 : t + 1 + HORIZON]
    for h in range(HORIZON):
        err_m[h].append(abs(pred[h] - actual[h]))
        err_b[h].append(abs(base[h] - actual[h]))
    zone_m += zone(pred[-1]) == zone(actual[-1])
    zone_b += zone(base[-1]) == zone(actual[-1])
    total += 1
    d3.append(dates[t + 3]); a3.append(actual[2]); m3.append(pred[2]); b3.append(base[2])

label = "SYNTHETIC" if use_syn else "REAL"
print(f"{label} data: {n} days, {total} forecasts tested")
for h in range(HORIZON):
    print(f"  day +{h+1}: forecast MAE {np.mean(err_m[h]):.2f} | baseline MAE {np.mean(err_b[h]):.2f}")
print(f"  overall MAE: forecast {np.mean(err_m):.2f} | baseline {np.mean(err_b):.2f}")
print(f"  right zone at day +5: forecast {zone_m/total:.0%} | baseline {zone_b/total:.0%}")

fig, ax = plt.subplots(1, 2, figsize=(13, 4.5))
x = np.arange(1, HORIZON + 1)
ax[0].bar(x - 0.2, [np.mean(e) for e in err_m], 0.4, label="C.A.R.E forecast")
ax[0].bar(x + 0.2, [np.mean(e) for e in err_b], 0.4, label="Baseline: tomorrow = today")
ax[0].set_xlabel("Days ahead"); ax[0].set_ylabel("Mean absolute error (score points)")
ax[0].set_title("Forecast error"); ax[0].legend()
ax[1].plot(d3, a3, label="Actual"); ax[1].plot(d3, m3, label="C.A.R.E, 3 days ahead")
ax[1].plot(d3, b3, "--", label="Baseline")
ax[1].set_ylabel("CARE score"); ax[1].set_title("3-day-ahead forecast vs actual"); ax[1].legend()
fig.suptitle(f"{label} data, {n} days")
fig.autofmt_xdate(); fig.tight_layout(); fig.savefig("results.png", dpi=200)
print("Saved results.png")