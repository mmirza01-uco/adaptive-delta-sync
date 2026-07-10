# Measurement Summary — Delta-Sync vs Full-Sync Baselines

Runs: 200 seeds x 6 scenarios x 3 algorithms. Exam window 60 min + 5 min grace, periodic sync interval 15s, completion rate 100%.

All ± values are 95% confidence-interval half-widths across seeds (normal approx; grading success uses a Bernoulli-proportion CI).

## Scenario: stable — Stable broadband (control)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 4427 ± 30 | 49.0 ± 0.3 | 245 ± 2 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline A (end-only full) | 1030 ± 0 | 1.0 ± 0.0 | 5 ± 0 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline B (periodic full) | 124697 ± 28 | 240.0 ± 0.0 | 1201 ± 0 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |

## Scenario: throttled_only — Throttled but steady (bandwidth effect isolated)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 4427 ± 30 | 49.0 ± 0.3 | 245 ± 2 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline A (end-only full) | 1030 ± 0 | 1.0 ± 0.0 | 5 ± 0 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline B (periodic full) | 124697 ± 28 | 240.0 ± 0.0 | 1201 ± 0 | 100.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |

## Scenario: intermittent_frequent — Frequent short drops (flaky wifi/hotspot)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 4412 ± 31 | 57.8 ± 0.6 | 289 ± 3 | 84.5% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline A (end-only full) | 1037 ± 10 | 1.2 ± 0.1 | 6 ± 0 | 92.0% | 100.0 ± 0.0 | 100.0 ± 0.0 |
| Baseline B (periodic full) | 124622 ± 336 | 274.2 ± 0.5 | 1372 ± 2 | 87.4% | 100.0 ± 0.0 | 100.0 ± 0.0 |

## Scenario: intermittent_long — Long drops (rural cellular backhaul)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 3713 ± 45 | 109.2 ± 2.3 | 546 ± 11 | 35.5% | 96.0 ± 2.7 | 100.0 ± 0.1 |
| Baseline A (end-only full) | 989 ± 28 | 4.5 ± 0.8 | 22 ± 4 | 69.2% | 96.0 ± 2.7 | 96.0 ± 2.7 |
| Baseline B (periodic full) | 82162 ± 1606 | 250.6 ± 0.8 | 1254 ± 4 | 64.1% | 96.0 ± 2.7 | 100.0 ± 0.1 |

## Scenario: degrading — Degrading over the exam (classroom contention)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 3495 ± 31 | 135.9 ± 1.9 | 679 ± 9 | 25.3% | 92.0 ± 3.8 | 99.9 ± 0.1 |
| Baseline A (end-only full) | 948 ± 39 | 8.3 ± 0.9 | 41 ± 5 | 34.4% | 92.0 ± 3.8 | 92.0 ± 3.8 |
| Baseline B (periodic full) | 51466 ± 911 | 267.6 ± 1.0 | 1339 ± 5 | 46.0% | 92.0 ± 3.8 | 99.9 ± 0.1 |

## Scenario: degrading_severe — Severely degrading over the exam (heavy contention collapse)

| Algorithm | Uplink bytes (mean ± CI) | Attempts (wake-ups) | Energy proxy (J) | Success rate | Grading success % (± CI) | Data preserved % (± CI) |
|---|---|---|---|---|---|---|
| Delta-sync | 3022 ± 31 | 166.0 ± 1.7 | 830 ± 9 | 16.2% | 74.5 ± 6.0 | 99.7 ± 0.2 |
| Baseline A (end-only full) | 768 ± 62 | 11.8 ± 1.0 | 59 ± 5 | 20.9% | 74.5 ± 6.0 | 74.5 ± 6.1 |
| Baseline B (periodic full) | 32948 ± 697 | 268.9 ± 1.1 | 1345 ± 5 | 32.9% | 74.5 ± 6.0 | 99.7 ± 0.2 |

