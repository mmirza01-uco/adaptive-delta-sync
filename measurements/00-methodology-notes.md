# Methodology Notes — Delta-Sync vs Full-Sync Measurement

Companion to `results.csv` and `summary.md`. Read alongside
`../01-algorithm-design.md` for the algorithm rationale.

## How the harness works

Everything runs as a **discrete-event, virtual-clock simulation in plain
Node.js** — there are no real network calls and no real `setTimeout` delays.
For a given `(scenario, seed)` pair:

1. `network-sim.buildTrace()` precomputes a full connectivity trace (a list
   of UP/DOWN segments with start/end times and bandwidth) covering the
   65-minute window (60 min exam + 5 min grace) using a seeded log-normal
   duration sampler.
2. `student-sim.buildAnswerSchedule()` precomputes when each of the 40
   questions gets answered (and ~25% get a later revision), using a
   separate seeded RNG.
3. The **same trace and the same answer schedule** are then run through all
   three algorithms (`delta`, `baselineA_endonly_full`,
   `baselineB_periodic_full`) via `network-sim.attemptSend()`, a pure
   function that, given a send time and payload size, deterministically
   returns success/failure/bytes-consumed by walking the precomputed trace.

Because nothing depends on wall-clock time, the harness ran 450 full
simulated exam attempts (30 seeds x 5 scenarios x 3 algorithms) in well
under a second. Re-run with `node run-experiment.js` from `prototype/` —
seeds are fixed (1..30 per scenario), so results are reproducible.

## Parameters used for this run

| Parameter | Value |
|---|---|
| Exam duration | 60 minutes |
| Grace period (post-deadline retry window) | 5 minutes |
| Periodic sync interval (delta, baseline B) | 15 seconds |
| Questions per level | 40 (25 direct + 15 story, matching MLU's real generator output) |
| Seeds per scenario | 30 |
| Scenarios | stable, throttled_only, intermittent_frequent, intermittent_long, degrading (see `prototype/scenarios.js`) |

Byte-size model (`prototype/encoding.js`) is an estimate of JSON body size,
not a captured real payload — envelope ~60 B, ~28 B per delta change, ~22 B
per full-snapshot answer, ~90 B final metadata, ~20 B acks, ~220 B signed
certificate. These constants are held identical across all three algorithms,
so relative comparisons (which is the paper's claim) are unaffected by the
exact constants chosen; only absolute byte counts would shift.

## What the results show (see `summary.md` for full tables)

- **Baseline A (today's actual MLU behavior)** is cheapest in bytes when it
  works (~1 attempt, ~1KB) but is genuinely all-or-nothing: in the
  `degrading` scenario, ~6.7% of simulated attempts never get the final
  submission through within the grace window, and **0% of that student's
  answers are preserved server-side** in those cases.
- **Baseline B (naive periodic full-sync)** gets partial resilience (never
  fully empty-handed) but at 30-100x the uplink bytes of delta-sync, because
  every periodic attempt resends all previously-answered questions again,
  changed or not.
- **Delta-sync** gets the resilience of periodic syncing (100% of answered
  questions preserved server-side in every scenario tested, even the ~6.7%
  of `degrading` runs where the final grading call itself never lands) at a
  fraction of Baseline B's bytes, and only modestly more than Baseline A's
  best case.

## Known simplifications / limitations (for the paper's limitations section)

- **The synthetic student always answers all 40 questions** within the exam
  window. Real students may run out of time before finishing; the harness
  doesn't currently model an incomplete answer set. This would be a natural
  extension (and would likely make delta-sync's resilience advantage *more*
  pronounced, since baseline A's loss would then include the completed
  fraction of an unfinished attempt too — but that's a claim to *test*, not
  assume).
- **Local durability (the localStorage/IndexedDB checkpoint layer) is
  assumed perfect** — the harness simulates the *network* leg of delta-sync,
  not a browser crash/reload cycle on the same device. That's a reasonable
  simplification (disk writes fail far less often than rural mobile
  networks drop), but it means the harness measures "resilience against
  network interruption," not "resilience against device failure," and the
  paper should be precise about which claim the data supports.
- **Bandwidth is fixed at the value available when a request starts**, even
  under the `degrading` scenario where bandwidth drifts within a single
  in-flight transfer's segment boundary. A more precise model would
  re-derive throughput continuously; this is noted as a simplification in
  `network-sim.js`.
- **Single-writer only.** No multi-session conflict scenario is exercised
  here, consistent with the chosen scope (single-session resilience, not
  cross-session resumability) — see `../00-orientation-findings.md`.
