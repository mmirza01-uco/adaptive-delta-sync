# Design Proposal — Adaptive Delta-Sync for MLU-style Exam Sessions

Scope locked in from orientation: **single-session resilience.** MLU has no
accounts and no cross-session resumability by explicit PRD design (refresh =
clean slate). The real, honest connectivity problem in this deployment context
is: a student's in-progress answers, accumulated over a 60-minute exam attempt,
must survive connect/disconnect cycles and browser/tab failures, without adding
persistent student identity or a full backend to the live app. Everything below
targets that problem.

## 1. What gets tracked, and how deltas are represented

**Unit of change:** one answer to one question. MLU's own data shape (from
`generators/common.js` + `index.html`'s `collect()`) is already `{ qid: value }`
for all 40 questions per level — mcq values are a letter, `spr` values are a
normalized string. This maps directly onto a change-event log:

```js
{ qid: "q17", value: "C", seq: 42, clientTs: 1751600000000 }
```

- `seq` — a per-session, monotonically increasing integer, incremented once per
  local mutation (including clearing an answer, `value: null`). Deliberately a
  local logical clock, not wall-clock time, so ordering is deterministic even if
  the device's clock is wrong (common on unmanaged school laptops).
- **Coalescing rule:** only the latest value per `qid` since the last
  acknowledged sync matters. If a student picks "A", then changes to "C" before
  the next sync attempt fires, only `{qid:"q17", value:"C"}` is ever transmitted
  — the intermediate "A" never goes over the wire. This is where most of the
  byte savings comes from in practice (students revise MCQ answers often).

**Client-side truth:** `answers: Map<qid,value>` (current state) +
`dirty: Set<qid>` (changed since last ack) + `lastAckedSeq`. On every DOM
`input`/`change` event (the same hook `index.html` already uses for
`updateProgress()`), update `answers`, add the qid to `dirty`, bump `seq`.

**Local durability (prerequisite layer, not the network delta):** every mutation
is also mirrored to `localStorage` (or IndexedDB) keyed by an opaque session
token, synchronously, before anything is sent over the network. This is what
lets a crashed tab or a closed laptop resume mid-attempt on the *same device* —
it's a separate, cheap concern from network delta-sync and worth stating
explicitly for the paper: **network delta-sync only has something worth
resending because local durability already captured it.** Today's MLU has
neither.

## 2. Sync protocol

A sync attempt (triggered periodically — e.g. every 15s while online — and
immediately on a browser `online` event) does:

1. If `dirty` is empty and this isn't the final grading call → skip (zero
   bytes, not even a heartbeat — no point spending a request on nothing).
2. Otherwise POST `{ sessionToken, baseSeq: lastAckedSeq, changes: [...dirty] }`
   — only the dirty qids, never the full 40.
3. On ack `{ ackedSeq }`: clear from `dirty` only the qids whose value hasn't
   mutated again since this payload was built (protects against a race where
   the student changes an answer again while the request is in flight — that
   qid stays dirty for the next round instead of being incorrectly cleared).
4. On failure/timeout: leave `dirty` untouched; retry next tick or next
   `online` event. No special-casing needed — the coalescing rule means a
   retry after 3 more edits still only sends the current values, not a growing
   backlog of stale intermediate states.
5. Final grading call (`/submit`-equivalent) piggybacks any still-dirty changes
   plus a "grade me now" flag. If everything was already acked incrementally,
   this call is nearly free — which matters because today's single `/submit` is
   heaviest exactly when the exam clock is running out and the network is most
   likely to be contended (30 devices in one classroom all finishing around the
   same time).

## 3. Conflict resolution

This is single-writer (one browser tab, one student, no second device) by
scope, so there's no concurrent-edit conflict in the CRDT sense — but retries
under a flaky link do create a real ordering hazard: the same delta can arrive
twice, or a stale delta can arrive after a newer one if requests race. Resolved
with **idempotent last-write-wins by local `seq`**: the server keeps
`(qid -> {value, seq})` and only applies an incoming change if its `seq` is
greater than what it already has for that `qid`. Applying the same delta twice
is a no-op; an out-of-order retry can't clobber a newer value. This is
deliberately the simplest correct rule for the single-writer case — and it's
worth one sentence in the paper's future-work section that this same
seq-stamped LWW scheme is what would generalize to true cross-session merge
(Option B from orientation), even though it's not needed here.

## 4. Simulating intermittent connectivity

Bandwidth throttling alone doesn't capture the failure mode this paper is
about, so the harness models a connectivity **state machine**, not just a pipe
with added delay:

- `UP` / `DOWN` states, each with a duration drawn from a distribution (e.g.
  log-normal) rather than a fixed duty cycle, so runs don't all look like a
  metronome.
- While `UP`: requests succeed after `baseLatencyMs + jitter`, further delayed
  proportional to payload size at a configured `bandwidthBytesPerSec` (throttle).
- While `DOWN`: requests fail. A configurable fraction of these failures are
  **mid-flight drops** (bytes counted as "sent" before the failure, no ack
  received) rather than clean pre-flight rejections — this matters because it's
  the case that actually exercises the idempotent-retry logic, and a harness
  that only ever fails cleanly before sending anything would understate real
  risk.
- Scenario presets, same connectivity trace reused across both algorithms for a
  fair A/B run:
  - `stable` — control, effectively always `UP`.
  - `throttled_only` — always `UP` but low bandwidth, to isolate bandwidth
    effects from disconnect effects.
  - `intermittent_frequent` — short cycles (mean ~90s up / ~15s down): flaky
    wifi/hotspot behavior.
  - `intermittent_long` — long cycles (mean ~5min up / ~3min down): closer to
    rural cellular backhaul dropping for minutes at a time.
  - `degrading` — connectivity gets worse over the 60-minute window, modeling a
    classroom of devices increasingly contending for one weak uplink as the
    exam progresses.
- A synthetic "student" process drives answers into both clients on an
  identical schedule per run (fills ~40 answers at randomized human-like
  intervals across the hour, with a modeled chance of revising an earlier
  answer) — same schedule for delta-sync and baseline in a given run, so the
  only variable being measured is the sync strategy.

## 5. Baseline(s)

To let the paper decompose *where* the improvement comes from, I'll implement
two baseline variants, not one:

- **Baseline A — "current MLU behavior."** A single grading call attempted at
  the 60-minute mark (or manual submit), sending the full 40-answer payload,
  retried wholesale on failure until it succeeds or the hard exam deadline
  passes. This is the truest baseline — it's what the live app does today.
- **Baseline B — "naive periodic full-sync."** Same periodic trigger cadence as
  delta-sync (e.g. every 15s), but each attempt sends the *entire* current
  answer set instead of just the changes. This isolates the bytes effect of
  delta-vs-full independent of the timing effect of periodic-vs-end-only, so
  the results section can say "X% of the improvement comes from syncing
  incrementally at all, Y% comes from sending only deltas."

## 6. Metrics logged per run

- Total bytes transferred (uplink; downlink ack bytes tracked separately).
- Wall-clock time to reach a fully-graded/synced state, or "not reached within
  the exam window" if the deadline passes first.
- Sync attempt count, success count, failure count → success rate.
- **Data-preserved indicator**: how many of the student's answered questions
  are recoverable server-side if the device died at the exact moment the exam
  clock hit zero. This is the resilience story, not just an efficiency one —
  Baseline A can lose 100% of a session's work if the final call never lands;
  delta-sync should have most answers already acked incrementally.

## 7. Why no backend/database decision is needed for this prototype

Because scope is single-session resilience and the prototype is explicitly a
research simulation (not a production integration), the "ephemeral server-side
buffer that acks partial deltas" lives entirely inside the Node.js test
harness — a simulated server, not the real Cloudflare Worker. This satisfies
"isolated module, A/B tested against current behavior, decoupled from
production" without needing any real backend/KV/Durable Object decision right
now. If this ever graduates into the live MLU Worker, that would need a short
paragraph in the paper's implementation-implications discussion (e.g. a
TTL'd Cloudflare KV entry keyed by an opaque session token, holding only
`{level, seed, answers, lastAckedSeq}`, never linked to student identity until
final submit, auto-expiring after ~90 minutes) — but that's future work, not
part of this prototype.

## 8. Prototype file layout (Step 3, next)

```
delta-sync-edtech/
  design/01-algorithm-design.md      (this file)
  prototype/
    delta-client.js                  # dirty-tracking client, coalescing, local durability stub
    full-sync-client.js              # Baseline A + Baseline B clients
    sim-server.js                    # simulated ack/grade server (in-memory, per run)
    network-sim.js                   # UP/DOWN state machine, latency/bandwidth model
    student-sim.js                   # synthetic answer-entry schedule generator
    scenarios.js                     # named scenario presets
    run-experiment.js                # drives N seeds x scenarios x {delta, baselineA, baselineB}
  measurements/
    results.csv                      # raw per-run metrics
    summary.md                       # aggregated comparison table for the paper
```

Nothing here touches `MTs Math Level Up/` — it's a standalone Node package
inside the research subfolder, using MLU's real answer/question data shape as
a faithful model, not MLU's actual code.
