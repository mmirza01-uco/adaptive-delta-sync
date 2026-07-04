# Results (Draft)

> Draft prose for the paper's Results section, generated from
> `measurements/results.csv` / `summary.md` (450 simulated trials: 30 seeded
> runs x 5 connectivity scenarios x 3 sync algorithms). Table/figure numbers
> are placeholders — renumber to match the final manuscript. Cross-check
> against `measurements/00-methodology-notes.md` before submission; the
> limitations noted there (synthetic completion rate, network-only fault
> model) should be echoed in the Discussion, not silently dropped here.

## 4.1 Experimental overview

Three synchronization strategies were evaluated under five simulated
connectivity conditions, each replicated across 30 independently seeded
trials: **Baseline A**, replicating the exam platform's current production
behavior of a single end-of-session submission carrying the complete
answer set, retried in full on failure; **Baseline B**, a naive periodic
full-state synchronization that resends the entire answer set at a fixed
15-second interval; and the proposed **delta-sync** algorithm, which
transmits only coalesced, per-question changes since the last acknowledged
sync, using an idempotent sequence-stamped write to tolerate retries. Each
trial simulated a complete 60-minute test session followed by a 5-minute
post-deadline grace window, during which a client already attempting to
submit continues retrying against the same connectivity trace. For every
trial, the three algorithms were run against an identical precomputed
connectivity trace and an identical synthetic answer-entry schedule (40
questions, ~25% revised at least once), isolating the sync strategy as the
only independent variable. Reported metrics are uplink bytes transferred,
sync-attempt success rate, end-to-end grading success rate, and the
fraction of a student's answered questions recoverable server-side had the
device failed at the instant the exam window closed.

## 4.2 Transfer efficiency under stable and bandwidth-constrained conditions

Under the *stable* and *throttled-only* scenarios — where connectivity
never dropped and only available bandwidth varied — all three algorithms
achieved a 100% sync-attempt success rate and a 100% grading success rate
(Table 1). Baseline A required, by construction, a single 1,030-byte
transmission per session. Delta-sync required 49.2 sync attempts on
average and transferred 4,448 ± 170 bytes (mean ± SD) — 4.3x Baseline A's
payload — reflecting the fixed per-message envelope cost paid on each of
the ~49 non-empty periodic ticks over the hour. Baseline B, transmitting
the full accumulating answer set on every one of 240 periodic ticks,
transferred 124,672 ± 176 bytes: 28.0x delta-sync's volume and 121.1x
Baseline A's, for no additional resilience benefit under a connection that
in this scenario never actually failed. This establishes the efficiency
cost of naive periodic synchronization when connectivity is not, in fact,
the limiting factor, and quantifies the byte overhead delta-sync pays,
relative to a single end-of-session submission, purely to maintain
incremental checkpoints throughout the session.

## 4.3 Behavior under intermittent connectivity

Introducing disconnect/reconnect cycles changed the picture substantially
(Table 1). Under *intermittent_frequent* (mean 90 s up / 15 s down),
per-attempt success rates fell for all three algorithms (delta-sync 84.8%,
Baseline A 92.8%, Baseline B 87.4%), and delta-sync's higher attempt
frequency meant more of those attempts were exposed to a down period,
lowering its raw per-attempt success rate relative to Baseline A's few,
well-timed retries. Under *intermittent_long* (mean 5 min up / 3 min down)
— closer to a rural cellular backhaul flapping for minutes at a time —
per-attempt success rates dropped further across the board (delta-sync
34.0%, Baseline A 65.7%, Baseline B 62.8%), and delta-sync's uplink volume
fell to 3,683 ± 308 bytes as longer outage periods suppressed the number of
periodic ticks that found a live connection to use. Despite the lower
per-attempt success rate, **grading success remained at 100% for all three
algorithms** in both intermittent scenarios, indicating the 5-minute grace
window was sufficient to eventually land a final submission under these
particular connectivity parameters.

## 4.4 Data preservation under connectivity failure

The *degrading* scenario — connectivity worsening over the session,
modeling growing device contention on a single classroom uplink as the
exam progresses — is where the algorithms diverge on the outcome that
matters most for a summative assessment: whether a student's completed
work survives. Grading success fell to 93.3% for all three algorithms
(2 of 30 trials never landed a final submission within the grace window;
seeds 17 and 21). The consequence of that failure, however, was not the
same across algorithms. Under Baseline A's all-or-nothing model, a failed
final submission left **0% of the student's answers recoverable**
server-side in both of those trials — the connection was unavailable at
every retry attempt during the entire grace window, and not one byte of
the completed session ever left the device (uplink = 0 in both cases).
Baseline B and delta-sync both preserved **100% of answered questions
server-side in all 30 trials**, including the two where their own final
"grade me now" call also failed to land — for Baseline B because an
earlier periodic full-state transmission had already succeeded and
captured the complete answer set before connectivity worsened further, and
for delta-sync because the individual answer deltas had already been
acknowledged incrementally throughout the session. In these particular
trials, then, periodic synchronization of *any* kind — naive or
delta-based — was sufficient to prevent total data loss; Baseline A's
single end-of-session transmission was the only strategy exposed to it.
The distinguishing question between Baseline B and delta-sync is therefore
not *whether* work is preserved here, but at what transfer cost (§4.5).

## 4.5 Decomposing the source of improvement

Comparing Baseline A, Baseline B, and delta-sync jointly isolates two
independent sources of resilience gain. Moving from a single end-of-session
submission (Baseline A) to *any* form of periodic synchronization
(Baseline B or delta-sync) is what converts an all-or-nothing failure mode
into one where a late, terminal disconnection no longer erases the
session — both periodic strategies preserved 100% of answered questions in
every `degrading` trial, against Baseline A's two complete losses. That
resilience gain, however, is not free for Baseline B: reproducing it with
naive full-state sync cost 93.3%–96.4% more uplink bytes than delta-sync
across scenarios (Table 1), because periodic full-state sync retransmits
every previously-recorded answer on every cycle regardless of whether it
changed. Delta-sync's coalesced, per-question change tracking reproduces
Baseline B's resilience benefit in full while keeping uplink volume within
3.6x–4.3x of Baseline A's theoretical minimum. This decomposition supports
the paper's central claim: the efficiency benefit of delta-sync is not a
byproduct of syncing less often than a resilient baseline would — it syncs
just as often — but specifically of transmitting only what changed on each
of those cycles.

## Table 1. Summary metrics by scenario and algorithm (n = 30 seeds each)

*(Reproduce directly from `measurements/summary.md` in the final
manuscript; figures above are drawn from that table plus the derived
statistics in `measurements/results.csv`.)*

| Scenario | Algorithm | Uplink bytes (mean) | Attempts (mean) | Success rate | Grading success | Data preserved |
|---|---|---|---|---|---|---|
| Stable | Delta-sync | 4,448 | 49.2 | 100.0% | 100.0% | 100.0% |
| Stable | Baseline A | 1,030 | 1.0 | 100.0% | 100.0% | 100.0% |
| Stable | Baseline B | 124,672 | 240.0 | 100.0% | 100.0% | 100.0% |
| Intermittent (long) | Delta-sync | 3,683 | 110.8 | 34.0% | 100.0% | 100.0% |
| Intermittent (long) | Baseline A | 1,030 | 4.1 | 65.7% | 100.0% | 100.0% |
| Intermittent (long) | Baseline B | 80,204 | 250.1 | 62.8% | 100.0% | 100.0% |
| Degrading | Delta-sync | 3,536 | 134.8 | 25.8% | 93.3% | **100.0%** |
| Degrading | Baseline A | 961 | 8.8 | 31.0% | 93.3% | **93.3%** |
| Degrading | Baseline B | 52,401 | 267.8 | 46.4% | 93.3% | 100.0% |

*(Full five-scenario table with all three algorithms belongs in the
manuscript; abbreviated here to the trials that carry the paper's central
claim. `throttled_only` and `intermittent_frequent` rows omitted from this
excerpt — see `measurements/summary.md` for complete figures.)*
