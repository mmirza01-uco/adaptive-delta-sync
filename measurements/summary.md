# Measurement Summary — Delta-Sync vs Full-Sync Baselines

Runs: 30 seeds x 5 scenarios x 3 algorithms. Exam window 60 min + 5 min grace, periodic sync interval 15s.

## Scenario: stable — Stable broadband (control)

| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | 
|---|---|---|---|---|---|
| Delta-sync | 4448 | 49.2 | 100.0% | 100.0% | 100.0% |
| Baseline A (end-only full) | 1030 | 1.0 | 100.0% | 100.0% | 100.0% |
| Baseline B (periodic full) | 124672 | 240.0 | 100.0% | 100.0% | 100.0% |

## Scenario: throttled_only — Throttled but steady (bandwidth effect isolated)

| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | 
|---|---|---|---|---|---|
| Delta-sync | 4448 | 49.2 | 100.0% | 100.0% | 100.0% |
| Baseline A (end-only full) | 1030 | 1.0 | 100.0% | 100.0% | 100.0% |
| Baseline B (periodic full) | 124672 | 240.0 | 100.0% | 100.0% | 100.0% |

## Scenario: intermittent_frequent — Frequent short drops (flaky wifi/hotspot)

| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | 
|---|---|---|---|---|---|
| Delta-sync | 4431 | 57.7 | 84.8% | 100.0% | 100.0% |
| Baseline A (end-only full) | 1030 | 1.2 | 92.8% | 100.0% | 100.0% |
| Baseline B (periodic full) | 124178 | 273.3 | 87.4% | 100.0% | 100.0% |

## Scenario: intermittent_long — Long drops (rural cellular backhaul)

| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | 
|---|---|---|---|---|---|
| Delta-sync | 3683 | 110.8 | 34.0% | 100.0% | 100.0% |
| Baseline A (end-only full) | 1030 | 4.1 | 65.7% | 100.0% | 100.0% |
| Baseline B (periodic full) | 80204 | 250.1 | 62.8% | 100.0% | 100.0% |

## Scenario: degrading — Degrading over the exam (classroom contention)

| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | 
|---|---|---|---|---|---|
| Delta-sync | 3536 | 134.8 | 25.8% | 93.3% | 100.0% |
| Baseline A (end-only full) | 961 | 8.8 | 31.0% | 93.3% | 93.3% |
| Baseline B (periodic full) | 52401 | 267.8 | 46.4% | 93.3% | 100.0% |

