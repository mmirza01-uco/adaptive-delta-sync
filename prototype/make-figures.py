#!/usr/bin/env python3
"""Generate the tradeoff-surface figure from sweep-results.csv.

Two panels tell the whole design story:
  (a) grading success vs grace window  -> the interval lines collapse onto each
      other: sync interval does NOT buy resilience.
  (b) energy proxy vs sync interval    -> cost falls steeply as the interval
      lengthens, for no resilience loss.
Conclusion: lengthen the grace window (resilience lever); lengthen the sync
interval to the longest that still checkpoints often enough (cost lever).
"""
import csv
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = os.path.dirname(__file__)
CSV = os.path.join(HERE, "..", "measurements", "sweep-results.csv")
OUT = os.path.join(HERE, "..", "measurements", "figures")
os.makedirs(OUT, exist_ok=True)

rows = []
with open(CSV) as f:
    for r in csv.DictReader(f):
        rows.append(r)

def num(r, k):
    return float(r[k])

SCEN = "degrading_severe"           # the more informative failure regime
sub = [r for r in rows if r["scenario"] == SCEN]
def iv_of(r):
    return int(float(r["intervalS"]))

def g_of(r):
    return int(float(r["graceMin"]))

intervals = sorted({iv_of(r) for r in sub})
graces = sorted({g_of(r) for r in sub})

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.6))

# Panel (a): grading success vs grace, one line per interval.
for iv in intervals:
    xs = graces
    ys = [next(num(r, "gradingPct") for r in sub if iv_of(r) == iv and g_of(r) == g) for g in graces]
    ax1.plot(xs, ys, marker="o", label=f"{iv}s")
ax1.set_xlabel("Grace window (min)")
ax1.set_ylabel("Grading success (%)")
ax1.set_title("(a) Resilience lever: grace window")
ax1.set_xticks(graces)
ax1.legend(title="Sync interval", fontsize=8)
ax1.grid(True, alpha=0.3)

# Panel (b): energy vs interval at grace=5min, plus data-preserved twin axis.
g_fixed = 5
xs = intervals
energy = [next(num(r, "energyJ") for r in sub if iv_of(r) == iv and g_of(r) == g_fixed) for iv in intervals]
preserved = [next(num(r, "preservedPct") for r in sub if iv_of(r) == iv and g_of(r) == g_fixed) for iv in intervals]
ax2.plot(xs, energy, marker="s", color="tab:red", label="Energy proxy (J)")
ax2.set_xlabel("Sync interval (s)")
ax2.set_ylabel("Energy proxy (J)", color="tab:red")
ax2.tick_params(axis="y", labelcolor="tab:red")
ax2.set_xticks(intervals)
ax2.set_title("(b) Cost lever: sync interval (grace = 5 min)")
ax2.grid(True, alpha=0.3)
ax2b = ax2.twinx()
ax2b.plot(xs, preserved, marker="^", color="tab:blue", label="Data preserved (%)")
ax2b.set_ylabel("Data preserved (%)", color="tab:blue")
ax2b.tick_params(axis="y", labelcolor="tab:blue")
ax2b.set_ylim(90, 101)

fig.tight_layout()
for ext in ("pdf", "png"):
    fig.savefig(os.path.join(OUT, f"tradeoff-surface.{ext}"), dpi=200, bbox_inches="tight")
print("wrote", os.path.join(OUT, "tradeoff-surface.pdf"))
