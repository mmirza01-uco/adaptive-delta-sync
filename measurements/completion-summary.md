# Completion-Rate Study

200 seeds per cell. Tests whether incomplete sessions change the Baseline A vs periodic gap. Data preserved = fraction of *answered* questions durably recorded server-side; Qs preserved = absolute count. ± = 95% CI.

## intermittent_long — Long drops (rural cellular backhaul)

| Completion | Algorithm | Grading success % (± CI) | Data preserved % (± CI) | Qs preserved (of ~answered) |
|---|---|---|---|---|
| 60% | Delta-sync | 96.0 ± 2.7 | 100.0 ± 0.0 | 24.0 / 24 |
| 60% | Baseline A | 96.0 ± 2.7 | 96.0 ± 2.7 | 23.0 / 24 |
| 60% | Baseline B | 96.0 ± 2.7 | 100.0 ± 0.0 | 24.0 / 24 |
| 80% | Delta-sync | 96.0 ± 2.7 | 100.0 ± 0.1 | 32.0 / 32 |
| 80% | Baseline A | 96.0 ± 2.7 | 96.0 ± 2.7 | 30.7 / 32 |
| 80% | Baseline B | 96.0 ± 2.7 | 100.0 ± 0.1 | 32.0 / 32 |
| 100% | Delta-sync | 96.0 ± 2.7 | 100.0 ± 0.1 | 40.0 / 40 |
| 100% | Baseline A | 96.0 ± 2.7 | 96.0 ± 2.7 | 38.4 / 40 |
| 100% | Baseline B | 96.0 ± 2.7 | 100.0 ± 0.1 | 40.0 / 40 |

## degrading — Degrading over the exam (classroom contention)

| Completion | Algorithm | Grading success % (± CI) | Data preserved % (± CI) | Qs preserved (of ~answered) |
|---|---|---|---|---|
| 60% | Delta-sync | 92.0 ± 3.8 | 99.9 ± 0.1 | 24.0 / 24 |
| 60% | Baseline A | 92.0 ± 3.8 | 92.0 ± 3.8 | 22.1 / 24 |
| 60% | Baseline B | 92.0 ± 3.8 | 99.9 ± 0.1 | 24.0 / 24 |
| 80% | Delta-sync | 92.0 ± 3.8 | 99.9 ± 0.1 | 32.0 / 32 |
| 80% | Baseline A | 92.0 ± 3.8 | 92.0 ± 3.8 | 29.4 / 32 |
| 80% | Baseline B | 92.0 ± 3.8 | 99.9 ± 0.1 | 32.0 / 32 |
| 100% | Delta-sync | 92.0 ± 3.8 | 99.9 ± 0.1 | 40.0 / 40 |
| 100% | Baseline A | 92.0 ± 3.8 | 92.0 ± 3.8 | 36.8 / 40 |
| 100% | Baseline B | 92.0 ± 3.8 | 99.9 ± 0.1 | 40.0 / 40 |

## degrading_severe — Severely degrading over the exam (heavy contention collapse)

| Completion | Algorithm | Grading success % (± CI) | Data preserved % (± CI) | Qs preserved (of ~answered) |
|---|---|---|---|---|
| 60% | Delta-sync | 74.5 ± 6.0 | 99.7 ± 0.2 | 23.9 / 24 |
| 60% | Baseline A | 74.5 ± 6.0 | 74.5 ± 6.1 | 17.9 / 24 |
| 60% | Baseline B | 74.5 ± 6.0 | 99.7 ± 0.2 | 23.9 / 24 |
| 80% | Delta-sync | 74.5 ± 6.0 | 99.7 ± 0.2 | 31.9 / 32 |
| 80% | Baseline A | 74.5 ± 6.0 | 74.5 ± 6.1 | 23.8 / 32 |
| 80% | Baseline B | 74.5 ± 6.0 | 99.7 ± 0.2 | 31.9 / 32 |
| 100% | Delta-sync | 74.5 ± 6.0 | 99.7 ± 0.2 | 39.9 / 40 |
| 100% | Baseline A | 74.5 ± 6.0 | 74.5 ± 6.1 | 29.8 / 40 |
| 100% | Baseline B | 74.5 ± 6.0 | 99.7 ± 0.2 | 39.9 / 40 |

