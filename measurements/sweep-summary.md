# Parameter Sweep — Delta-Sync (sync interval x grace window)

200 seeds per cell. Grace window trades against grading success (more time to land the final submit); sync interval trades against wake-ups/energy. Data preserved stays ~100% throughout — the periodic checkpoints protect answered work regardless of interval — so the live tradeoff is grading-success vs cost.

## degrading — Degrading over the exam (classroom contention)

### Grading success % (± CI) by interval x grace

| Interval \ Grace | 2 min | 5 min | 10 min |
|---|---|---|---|
| 5s | 61.0 ± 6.8 | 92.0 ± 3.8 | 98.0 ± 1.9 |
| 10s | 61.0 ± 6.8 | 92.0 ± 3.8 | 98.0 ± 1.9 |
| 15s | 61.0 ± 6.8 | 92.0 ± 3.8 | 98.0 ± 1.9 |
| 30s | 61.0 ± 6.8 | 92.0 ± 3.8 | 98.0 ± 1.9 |
| 60s | 61.0 ± 6.8 | 92.0 ± 3.8 | 98.0 ± 1.9 |

### Cost at grace = 5 min: uplink bytes / wake-ups / energy (J) by interval

| Interval | Uplink bytes | Wake-ups | Energy (J) | Data preserved % |
|---|---|---|---|---|
| 5s | 3564 | 326.4 | 1632 | 99.9 |
| 10s | 3529 | 184.2 | 921 | 99.9 |
| 15s | 3495 | 135.9 | 679 | 99.9 |
| 30s | 3393 | 87.0 | 435 | 99.9 |
| 60s | 3218 | 59.8 | 299 | 99.9 |

## degrading_severe — Severely degrading over the exam (heavy contention collapse)

### Grading success % (± CI) by interval x grace

| Interval \ Grace | 2 min | 5 min | 10 min |
|---|---|---|---|
| 5s | 42.0 ± 6.8 | 74.5 ± 6.0 | 97.5 ± 2.2 |
| 10s | 42.0 ± 6.8 | 74.5 ± 6.0 | 97.5 ± 2.2 |
| 15s | 42.0 ± 6.8 | 74.5 ± 6.0 | 97.5 ± 2.2 |
| 30s | 42.0 ± 6.8 | 74.5 ± 6.0 | 97.5 ± 2.2 |
| 60s | 42.0 ± 6.8 | 74.5 ± 6.0 | 97.5 ± 2.2 |

### Cost at grace = 5 min: uplink bytes / wake-ups / energy (J) by interval

| Interval | Uplink bytes | Wake-ups | Energy (J) | Data preserved % |
|---|---|---|---|---|
| 5s | 3079 | 432.5 | 2163 | 99.7 |
| 10s | 3048 | 233.6 | 1168 | 99.7 |
| 15s | 3022 | 166.0 | 830 | 99.7 |
| 30s | 2940 | 98.5 | 493 | 99.7 |
| 60s | 2813 | 62.4 | 312 | 99.6 |

