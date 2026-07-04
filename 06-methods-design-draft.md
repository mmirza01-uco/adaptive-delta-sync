# Methods (Draft): Algorithm Design (§2) and Simulation Methodology (§3)

> Bridges Introduction (§1, `05-introduction-motivation-draft.md`) to
> Results (§4, `02-results-section-draft.md`). Synthesized from
> `01-algorithm-design.md` (design rationale) and
> `measurements/00-methodology-notes.md` (simulation parameters), rewritten
> as connected Methods prose rather than the original bulleted design-note
> form. Code references point to `prototype/*.js` for a reviewer who wants
> to inspect the implementation directly.

## 2. Algorithm design

### 2.1 Scope

Consistent with §1.5, the algorithm is scoped to single-session resilience:
surviving disconnection and reconnection within one student's one active
attempt at one 40-question, 60-minute assessment level, not resumability
across accounts, devices, or independent attempts. This scope decision was
made deliberately before implementation, on the grounds that the motivating
platform (§1.2) has no persistent student accounts by design, and follows
directly from that constraint rather than being imposed on it. One
consequence, developed in §2.4, is that conflict resolution in this design
only ever has to arbitrate between a client's own retried messages, not
between two independent writers.

### 2.2 Change representation

The unit of synchronization is a single answer to a single assessment
question. Each local mutation is modeled as a discrete change event:

```
{ qid: string, value: string | null, seq: integer, clientTs: number }
```

`seq` is a per-session, monotonically increasing integer incremented once
per local mutation, including clearing a previously entered answer
(`value: null`). It is deliberately a local logical clock rather than a
wall-clock timestamp, so that ordering remains well-defined even on
devices with an incorrect system clock — a realistic concern for
unmanaged school hardware. The client maintains three pieces of state: a
map of current answers, a map of each question's latest local `seq`, and a
map of the highest `seq` per question that the server has acknowledged. A
question is considered *dirty* — eligible for transmission — whenever its
local `seq` exceeds its last-acknowledged `seq`.

This representation directly encodes the design's central efficiency
mechanism: **coalescing**. If a student selects one answer, reconsiders,
and selects another before the next synchronization opportunity, only the
latest value is ever recorded as dirty for that question; the intermediate
value is never transmitted. Because timed multiple-choice assessments
plausibly involve non-trivial rates of answer revision, coalescing is
expected to account for a meaningful share of the transfer-volume reduction
relative to any full-state approach, which by construction always
transmits the current value of every previously answered question whether
it changed or not.

### 2.3 Synchronization protocol

A synchronization attempt is triggered on a fixed periodic interval while
the session is active, immediately upon detecting that connectivity has
been restored after an outage, and mandatorily once at the session
deadline (with retries continuing into a bounded post-deadline grace
period). At each trigger:

```
on_sync_trigger(is_final):
    dirty ← { qid : local_seq[qid] > acked_seq[qid] }
    if dirty is empty and not is_final:
        return                              # zero-byte no-op
    payload ← { sessionToken, changes: [(qid, value[qid], local_seq[qid])
                                          for qid in dirty] }
    if is_final: payload.metadata ← { name, class, grade_now: true }
    result ← attempt_transmit(payload)
    if result.success:
        for (qid, _, seq) in payload.changes:
            if local_seq[qid] == seq:        # unchanged since payload built
                acked_seq[qid] ← seq
        if is_final: session_graded ← true
    # on failure: dirty state is left untouched for the next trigger
```

The explicit no-op branch when nothing is dirty is a deliberate efficiency
property, not an incidental one: unlike a naive periodic full-state
approach, a delta-sync client incurs zero transfer cost on ticks where the
student has not changed anything, which matters because most of a 60-minute
session's periodic ticks are expected to find no new dirty state (a student
reads a question, thinks, and answers only occasionally relative to the
sync interval).

### 2.4 Conflict resolution

Because the design is scoped to a single writer (§2.1), the only ordering
hazard is a client's own retries under a flaky connection — for instance,
a delta message that the server actually received, but whose
acknowledgment was lost, prompting the client to resend a duplicate
message; or two messages arriving out of the order in which they were
sent. This is resolved with an idempotent last-write-wins rule keyed on
the local sequence number described in §2.2: the server retains, per
question, only the value with the highest `seq` it has seen, and applies
an incoming change only if its `seq` exceeds what is already stored.
Re-applying an identical message is therefore a no-op, and a stale,
out-of-order message cannot overwrite a value the server has already
recorded from a later edit. This rule is a considerably narrower
instrument than the general conflict-free replicated data type framework
it borrows its idempotence property from (Shapiro et al., 2011), or the
disconnection-tolerant merge behavior of systems such as Bayou (Terry et
al., 1995): it is sufficient here specifically because there is only ever
one writer to reconcile against, not because the underlying problem of
concurrent writes has been solved in general. Extending this design to
resolve genuine concurrent edits from two independent sessions — outside
this paper's scope — is noted as future work (§7) rather than claimed here.

### 2.5 Local durability as a precondition

Network delta-sync is only capable of protecting work that survives a
device- or browser-level interruption long enough to be sent at all. The
design therefore treats client-side local durability — mirroring every
answer mutation to on-device storage synchronously, before any network
transmission is attempted — as a necessary precondition layer beneath the
network protocol described above, not as part of the network delta-sync
contribution itself. This local layer is assumed reliable throughout the
evaluation in §3–4 (browser storage failures are outside this study's
fault model; see Limitations, §6.3) and is not itself the object of
measurement — the experiments in §3–4 isolate and measure only the network
leg of the synchronization problem.

## 3. Simulation methodology

### 3.1 Rationale for a simulation-based evaluation

Evaluating a synchronization algorithm's behavior under intermittent
connectivity by instrumenting real devices in an operating classroom raises
practical and ethical obstacles (interfering with an actual certification
exam) that a controlled, repeatable simulation avoids, at the cost of
external validity that is addressed directly in the Limitations section
(§6.1). All results reported in §4 were produced by a discrete-event
simulation implemented in Node.js, in which every algorithm under test is
evaluated against an identical, precomputed connectivity trace and an
identical synthetic student answer-entry schedule, so that the choice of
synchronization strategy is the only variable that differs between
conditions in a given trial.

### 3.2 Connectivity model

Connectivity is represented as an alternating sequence of UP and DOWN
intervals rather than a constantly-available link with variable bandwidth,
because the motivating failure mode (§1.1) is disconnection itself, not
merely throughput. Interval durations are drawn from a log-normal
distribution parameterized by a configured mean, so that a given scenario
produces varied, non-metronomic disconnect/reconnect timing rather than a
fixed duty cycle. Bandwidth and the up/down duration means may additionally
drift linearly over the course of a session, used to represent a classroom
uplink under growing device contention as an exam progresses. Five
scenarios were defined a priori: a stable-connectivity control, a
throttled-but-steady condition isolating bandwidth effects from
disconnection effects, two intermittent conditions differing in the
timescale of disconnection (frequent short drops versus long drops), and a
degrading condition in which both duration and bandwidth parameters worsen
over the session. Scenario parameters (Table M1, drawn from
`prototype/scenarios.js`) were chosen to be qualitatively consistent with
the connectivity behavior described in the motivating platform's own design
notes and in the developing-region connectivity literature (§1.1, §1.3),
but were not calibrated against a measured connectivity trace from a
participating school; this is stated explicitly as a limitation (§6.1) and
not implied to be more than a plausible approximation.

Given a precomputed trace, whether and how a given transmission attempt
succeeds is determined by a deterministic function of the attempt's start
time and payload size: if the link is down at the moment of transmission,
the attempt fails immediately with no bytes transmitted (a clean pre-flight
rejection); if the link is up but transitions to down before the
transmission — computed from configured latency, jitter, and bandwidth —
would have completed, the attempt fails partway through, with bytes
counted in proportion to elapsed transmission time (a mid-flight drop, and
a real data cost even though the transmission ultimately failed); otherwise
the attempt succeeds. This function is evaluated identically for every
algorithm under test against the same precomputed trace (`prototype/network-sim.js`).

### 3.3 Synthetic student model

A synthetic answer-entry schedule was generated per trial, independent of
the connectivity trace but drawn from the same overall seed, representing
when each of the assessment's 40 questions (25 directly computed items, 15
contextualized word problems, matching the motivating platform's actual
per-level composition) is first answered, spread across the session window
in randomized rather than sequential question order. Approximately 25% of
questions additionally receive a later revision event, representing a
student changing an earlier answer before the session ends
(`prototype/student-sim.js`). The same generated schedule is applied to
every algorithm within a trial, so that differences in outcome are
attributable to synchronization strategy rather than to variation in
student behavior between conditions. The model assumes every synthetic
student completes all 40 questions within the session window; this
simplification, and its likely effect on the comparison, is discussed in
§6.2.

### 3.4 Compared algorithms

Three synchronization strategies were evaluated against the identical
trace and schedule pairs described above:

- **Delta-sync** — the algorithm described in §2.
- **Baseline A (current platform behavior)** — a single full-answer-set
  transmission attempted only at the session deadline, retried in full,
  with no periodic synchronization during the session; matches the
  motivating platform's actual current behavior (§1.2).
- **Baseline B (naive periodic full-sync)** — synchronizes on the same
  periodic schedule as delta-sync, but transmits the complete current
  answer set on every attempt rather than only the changes since the last
  acknowledgment, isolating the transfer-volume effect of coalescing
  (§2.2) from the resilience effect of synchronizing periodically at all.

All three algorithms share a common post-deadline grace period during
which retries continue before a session is considered permanently
unsynchronized (`prototype/full-sync-client.js`, `prototype/delta-client.js`).

### 3.5 Wire-size model

Because no real network capture exists for a protocol that does not yet
operate in production, payload sizes are estimated rather than measured: a
fixed per-message envelope, a fixed per-changed-question cost for delta
messages, a fixed per-answered-question cost for full-snapshot messages,
and fixed costs for final-submission metadata, acknowledgments, and the
signed certificate returned on a passing grade (`prototype/encoding.js`).
These constants are applied identically across all three algorithms, so
relative comparisons between algorithms are not sensitive to the specific
constants chosen, though absolute byte figures should be read as estimates
rather than measured network traffic (§6.3).

### 3.6 Experimental design and metrics

Each of the five connectivity scenarios was run for 30 independently
seeded trials, each trial producing one connectivity trace and one student
answer schedule shared across all three algorithms, yielding 450 simulated
sessions in total. For each run, the following were recorded: total uplink
bytes transmitted (including bytes consumed by failed or partially
completed attempts, since these represent a real data cost even without a
successful outcome); the number of synchronization attempts and their
success/failure counts; whether a final grading submission was
successfully acknowledged within the session deadline plus grace period;
and the proportion of the student's actually-answered questions that were
durably recorded server-side at the conclusion of the trial — the direct
measure of how much completed work would survive a device failure at that
exact moment. All simulation code, scenario definitions, and the
orchestration script producing the reported aggregates are available in
`prototype/` and are fully reproducible from fixed seeds
(`prototype/run-experiment.js`); raw per-trial output is retained in
`measurements/results.csv`.

## Table M1. Connectivity scenario parameters

*(Reproduce from `prototype/scenarios.js` in the final manuscript.)*

| Scenario | Mean up / down duration | Bandwidth | Notes |
|---|---|---|---|
| Stable | ~4 h / 1 s (effectively always up) | 2,000,000 B/s | Control condition |
| Throttled-only | ~4 h / 1 s (effectively always up) | 20,000 B/s | Isolates bandwidth from disconnection |
| Intermittent (frequent) | 90 s / 15 s | 100,000 B/s | Flaky wifi/hotspot analogue |
| Intermittent (long) | 5 min / 3 min | 50,000 B/s | Rural cellular backhaul analogue |
| Degrading | 90 s→45 s / 15 s→240 s | 100,000→15,000 B/s | Classroom contention worsening over session |
