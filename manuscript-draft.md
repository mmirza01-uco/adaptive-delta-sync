> **Assembly note (remove before submission).** This file merges
> `07-abstract-draft.md`, `05-introduction-motivation-draft.md`,
> `06-methods-design-draft.md`, `02-results-section-draft.md`,
> `03-discussion-limitations-draft.md`, and `08-future-work-draft.md` into
> one continuously numbered manuscript, with the References list compiled
> from `04-literature-citations.md`. Section numbering has been unified
> (Introduction = §1, Algorithm Design = §2, Simulation Methodology = §3,
> Results = §4, Discussion = §5, Limitations = §6, Future Work = §7); the
> two data/parameter tables have been renumbered Table 1 (connectivity
> scenarios) and Table 2 (summary metrics) accordingly. Inline pointers
> like `` `prototype/network-sim.js` `` are intentional reproducibility
> references to the code in this research folder, not broken links — keep
> them if this is submitted alongside the code, or convert to a footnote/
> Code Availability citation style if the venue expects that instead. A
> Title/Author block and a formal Code & Data Availability statement are
> inserted as placeholders below; fill in before submission. Every
> in-text citation here traces to `04-literature-citations.md`, which
> records how each source was verified — do not add new citations to this
> file without the same verification step.

---

# [Title placeholder] Adaptive Delta-Sync for Intermittent-Connectivity Educational Platforms: A Simulation-Based Evaluation Against Full-State Synchronization

**[Author name(s) placeholder]**
**[Affiliation placeholder]**
**[Corresponding author email placeholder]**

---

## Abstract

Educational platforms deployed in geographically remote, infrastructure-
limited regions face a failure mode distinct from low bandwidth:
intermittent connectivity, in which a device repeatedly loses and regains
its connection entirely rather than merely transferring data slowly. This
study examines that problem in a deployed junior-secondary mathematics
certification platform (MLU) serving schools in Eastern Indonesia, whose
existing architecture tolerates disconnection while a student is answering
a timed, 40-question assessment but concentrates all risk into a single,
untried final submission at the end of the session — precisely the moment
when a shared classroom uplink is most contended. We design an adaptive
delta-synchronization algorithm that transmits only coalesced, per-question
answer changes since the last acknowledged sync, using an idempotent,
sequence-stamped update rule to tolerate retries under a flaky connection,
and evaluate it through a discrete-event simulation against two full-state
baselines — one replicating the platform's current end-of-session-only
behavior, one representing a naive periodic full re-synchronization — under
five connectivity scenarios modeled as genuine disconnect/reconnect cycles
rather than bandwidth throttling alone (450 simulated sessions total).
Delta-sync matched the naive periodic baseline's data-preservation
guarantee — recovering 100% of a student's answered questions server-side
even when final grading itself failed to complete — while transmitting
3.6–4.3 times a single end-of-session submission's payload, versus the
naive periodic baseline's 28–121 times. Decomposition across the two
baselines shows the resilience gain stems from synchronizing periodically
at all, while the transfer-efficiency gain is specifically attributable to
coalescing changes rather than resending full state. The design is scoped
to single-session resilience, consistent with the platform's account-free
architecture, and its results are simulation-based; field validation and
resolution of the server-side statelessness tradeoff required for
production deployment remain future work.

**Keywords:** delta synchronization; intermittent connectivity; offline-first
systems; educational technology; conflict-free replicated data types;
resource-constrained deployment; disconnection-tolerant computing

---

## 1. Introduction

### 1.1 Background: intermittent connectivity is a distinct problem from low bandwidth

Educational technology deployed in geographically dispersed, infrastructure-
limited regions is routinely discussed in terms of bandwidth — slow
connections, limited data plans, expensive mobile data. This framing
understates a second, distinct failure mode that matters just as much in
practice: **intermittent connectivity**, where a device does not merely
transfer data slowly but repeatedly loses and regains its connection
entirely, on timescales ranging from seconds to several minutes. Indonesian
schools illustrate both problems simultaneously and unevenly: documented
reviews of information-technology-based learning in Indonesia report
persistent gaps in device availability and internet access that are markedly
worse in regions such as Kalimantan and Sulawesi than in Java (Rasimin et
al., 2024), and the broader literature on information and communication
technology for development has long treated intermittent, delay-tolerant
connectivity in rural and remote areas as an engineering constraint distinct
from bandwidth scarcity, worth designing around rather than merely
tolerating (Galati et al., 2014). A synchronization mechanism tuned only for
"slow" networks — one that assumes a connection is present but sluggish —
can behave arbitrarily badly under "on-again, off-again" conditions if it
was never tested against that failure mode specifically. This distinction
motivates the present paper's choice, developed in the Methods section, to
simulate connectivity as a genuine UP/DOWN state machine rather than as
bandwidth throttling alone.

### 1.2 Motivating case: a certification platform for junior secondary mathematics

This paper's design and evaluation are grounded in an existing, deployed
platform — referred to here as MLU — a web application through which junior
secondary (MTs) students in an Eastern Indonesian school complete a
ten-level mathematics certification, each level a 40-question, 60-minute
timed assessment resulting in a digitally signed certificate on passing.
MLU's own architecture already reflects an awareness of the intermittent-
connectivity problem described above: the question set and a random seed
are delivered to the student's device in a single request at the start of
the session, after which the student can continue answering entirely
offline — the exam does not depend on a live connection to proceed. This is
a deliberate and effective mitigation for the *input* side of intermittent
connectivity. It leaves one side of the problem unaddressed: the *output*
side. All forty answers are transmitted in a single request only once, at
the end of the session, and if that single request fails to complete before
a short grace window elapses, none of the completed work is recorded. This
is also structurally the moment of highest risk: a fixed-duration exam
administered to a whole classroom concentrates every student's final
submission attempt into the same few minutes, on a single shared uplink,
which is precisely when contention — and therefore the chance of a drop —
is highest. The platform's own design notes acknowledge the possibility of
unreliable connections during the exam and rely on the front-loaded question
set to work around it; they do not extend the same treatment to submission.
This asymmetry — input synchronized once and safely, output synchronized
once and fragile — is the concrete, motivating gap this paper addresses.

### 1.3 Related approaches to offline-tolerant and disconnection-resilient systems

The general problem of keeping a system usable and eventually consistent
across disconnection is not new. Bayou, an early replicated storage system,
was explicitly designed for devices that continue operating while
disconnected and reconcile changes on reconnection, using application-aware
conflict resolution rather than treating any two updates as either identical
or irreconcilable (Terry et al., 1995). The subsequent formalization of
Conflict-free Replicated Data Types generalized a class of update rules
guaranteed to converge across replicas without coordination (Shapiro et al.,
2011), and "local-first" software design has more recently reframed
offline-tolerant, user-owned data as a first-class design goal for
applications generally, not just a specialized systems-research concern
(Kleppmann et al., 2019). Within education technology specifically, this
concern has been operationalized before: Kolibri, an open-source offline-
first learning platform now deployed across more than thirty countries,
demonstrates that content delivery can be made fully viable without
continuous connectivity at meaningful scale (Learning Equality, n.d.), and
contemporaneous exploratory work continues to target low-connectivity
educational software specifically, including at least one 2026 preprint
proposing an offline-capable architecture for AI-assisted adaptive learning
(Walusimbi et al., 2026, unreviewed preprint). What is comparatively absent
from this literature is a *quantified* treatment of the narrower problem
this paper addresses: not offline content delivery, and not general
multi-writer replicated storage, but the bidirectional, time-boxed,
single-session case of a student's in-progress answers needing to survive
disconnection during a fixed-duration, high-stakes assessment, measured
against a naive full-state-sync alternative under a connectivity model that
includes genuine disconnect/reconnect cycles rather than throttled bandwidth
alone.

### 1.4 Research objectives

This paper designs and evaluates a delta-synchronization mechanism scoped
specifically to that gap, guided by three questions:

1. **(Efficiency)** Relative to naive full-state synchronization — both a
   single end-of-session transmission and a naive periodic full re-send —
   how much data transfer does a coalesced, per-question delta-sync
   mechanism require to achieve equivalent or better resilience?
2. **(Resilience)** Under simulated intermittent connectivity of varying
   severity, what fraction of a student's completed work is recoverable if
   the device becomes permanently unreachable at the exact moment the exam
   window closes, under each synchronization strategy?
3. **(Attribution)** Of any resilience improvement observed, how much is
   attributable simply to synchronizing periodically rather than once at
   the end, versus specifically to transmitting only what changed rather
   than the full answer state on each synchronization attempt?

The third question matters because it is possible to gain resilience
naively (by syncing the full state repeatedly) at a transfer cost that may
be unacceptable in a metered, shared, or bandwidth-constrained deployment
context — the paper is specifically interested in whether delta-sync can
obtain the same resilience at markedly lower cost, not merely in whether
periodic synchronization helps at all.

### 1.5 Scope and contribution

Consistent with the platform's existing design — which deliberately has no
student accounts and treats a page refresh as a full restart, in part as an
anti-cheating measure — this paper scopes its algorithm and evaluation to
**single-session resilience**: surviving disconnection and reconnection
within one student's one active attempt at one assessment level, not
resuming a session across accounts or devices. This is a narrower problem
than the general replicated-storage literature addresses (§1.3), and that
narrowing is what permits a simple, idempotent, sequence-stamped
last-write-wins conflict rule rather than a general-purpose merge framework
— a design choice justified in full in the Methods section. Within that
scope, this paper contributes: (1) a delta-synchronization algorithm design
for timed, single-session educational assessments, including its
representation of change, sync-triggering, and conflict-handling rules;
(2) a discrete-event simulation harness that models intermittent
connectivity as disconnect/reconnect cycles rather than bandwidth
throttling alone, built independently of and without modifying the live
platform that motivated it; and (3) a quantified, decomposed comparison of
delta-sync against two full-sync baselines — one matching the platform's
actual current behavior, one representing a naive periodic alternative —
across five connectivity scenarios, isolating the specific contribution of
delta-coalescing from the more general benefit of syncing at all.

### 1.6 Paper organization

Section 2 details the delta-sync algorithm design and the rationale for
each design choice, including the scope decision separating single-session
resilience from cross-session resumability. Section 3 describes the
simulation methodology: the connectivity and student-behavior models, the
two full-sync baselines, and the metrics collected. Section 4 reports
efficiency and resilience results across five connectivity scenarios.
Section 5 discusses the mechanism behind the observed results, situates
them against the related work introduced above, and states the practical
and architectural implications — including a tradeoff this design requires
that is not resolved within this paper's scope. Section 6 states
limitations, and Section 7 outlines future work.

---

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

---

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
over the session. Scenario parameters (Table 1, drawn from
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
algorithm under test against the same precomputed trace
(`prototype/network-sim.js`).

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

**Table 1.** Connectivity scenario parameters (reproduced from `prototype/scenarios.js`).

| Scenario | Mean up / down duration | Bandwidth | Notes |
|---|---|---|---|
| Stable | ~4 h / 1 s (effectively always up) | 2,000,000 B/s | Control condition |
| Throttled-only | ~4 h / 1 s (effectively always up) | 20,000 B/s | Isolates bandwidth from disconnection |
| Intermittent (frequent) | 90 s / 15 s | 100,000 B/s | Flaky wifi/hotspot analogue |
| Intermittent (long) | 5 min / 3 min | 50,000 B/s | Rural cellular backhaul analogue |
| Degrading | 90 s→45 s / 15 s→240 s | 100,000→15,000 B/s | Classroom contention worsening over session |

---

## 4. Results

### 4.1 Experimental overview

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

### 4.2 Transfer efficiency under stable and bandwidth-constrained conditions

Under the *stable* and *throttled-only* scenarios — where connectivity
never dropped and only available bandwidth varied — all three algorithms
achieved a 100% sync-attempt success rate and a 100% grading success rate
(Table 2). Baseline A required, by construction, a single 1,030-byte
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

### 4.3 Behavior under intermittent connectivity

Introducing disconnect/reconnect cycles changed the picture substantially
(Table 2). Under *intermittent_frequent* (mean 90 s up / 15 s down),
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

### 4.4 Data preservation under connectivity failure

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

### 4.5 Decomposing the source of improvement

Comparing Baseline A, Baseline B, and delta-sync jointly isolates two
independent sources of resilience gain. Moving from a single end-of-session
submission (Baseline A) to *any* form of periodic synchronization
(Baseline B or delta-sync) is what converts an all-or-nothing failure mode
into one where a late, terminal disconnection no longer erases the
session — both periodic strategies preserved 100% of answered questions in
every `degrading` trial, against Baseline A's two complete losses. That
resilience gain, however, is not free for Baseline B: reproducing it with
naive full-state sync cost 93.3%–96.4% more uplink bytes than delta-sync
across scenarios (Table 2), because periodic full-state sync retransmits
every previously-recorded answer on every cycle regardless of whether it
changed. Delta-sync's coalesced, per-question change tracking reproduces
Baseline B's resilience benefit in full while keeping uplink volume within
3.6x–4.3x of Baseline A's theoretical minimum. This decomposition supports
the paper's central claim: the efficiency benefit of delta-sync is not a
byproduct of syncing less often than a resilient baseline would — it syncs
just as often — but specifically of transmitting only what changed on each
of those cycles.

**Table 2.** Summary metrics by scenario and algorithm (n = 30 seeds each).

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

*(Throttled-only and intermittent-frequent rows omitted from this excerpt
for space — see `measurements/summary.md` for the complete five-scenario
table.)*

---

## 5. Discussion

### 5.1 What the central finding does and does not show

The headline result (§4.4) is that under a degrading-connectivity scenario,
the platform's current production behavior — a single end-of-session
submission — lost 100% of a student's work in the two trials where that
submission never landed, while both periodic strategies (naive full-sync
and delta-sync) preserved 100%. This is a real and, for a summative
assessment platform, practically important distinction: the difference
between "any progress at all" and "nothing." It is not evidence that
delta-sync improves the *probability* of eventually grading a session — in
these experiments grading success was statistically identical across all
three algorithms in every scenario (Table 2), because the outcome is
dominated by whether the connectivity trace allows *any* successful
transmission within the grace window, not by which algorithm is doing the
transmitting. What delta-sync changes is the *consequence* of an eventual
grading failure, and the *cost* of avoiding that consequence — which is the
paper's actual contribution (§5.2).

### 5.2 Mechanism: why coalescing, not just periodicity, is the contribution

§4.5 decomposed the improvement into two independent effects. Periodicity
alone — syncing repeatedly rather than once — is what converts an
all-or-nothing failure mode into a partial-credit one; a naive
implementation gets this for free by resending the full state on a timer.
But naive periodic full-sync paid for that resilience with 28x delta-sync's
transfer volume in the stable scenario and 93–96% more bytes than
delta-sync across every scenario tested. Delta-sync's contribution is
narrower and more specific than "sync often": it is the coalesced,
per-question change log (§2.2) combined with an idempotent,
sequence-stamped apply rule on the receiving end (§2.4) that lets a client
sync exactly as often as a naive implementation while paying only for what
actually changed since the last acknowledgment. This is a restatement, in
this domain's terms, of the general delta-encoding argument that
transmitting only what changed is cheaper than retransmitting full state
(Tridgell & Mackerras, 1996), combined with the idempotent-update principle
formalized for eventually consistent replicated systems by Shapiro et al.
(2011) and demonstrated for weakly connected, disconnection-tolerant
storage by Terry et al. (1995) in the Bayou system — a closer historical
precedent to this paper's actual problem than CRDT theory alone, since
Bayou was explicitly designed around devices that keep working through
disconnection and reconcile on reconnect. This paper's scope (§6.4:
single-session, single-writer) is a deliberately narrower problem than
Bayou's general weakly-connected replicated storage, which is what makes
the simple sequence-stamped last-write-wins rule sufficient here rather
than a full conflict-resolution framework. What this experiment adds is a
quantified instance of the delta-vs-full-state argument in a specific,
realistic instructional setting (a 40-item timed assessment) under a
connectivity model that includes genuine disconnect/reconnect cycles
rather than bandwidth throttling alone.

### 5.3 Practical implications for MLU and the Eastern Indonesia deployment context

MLU's own architecture already anticipated intermittent connectivity and
solved the *input* side of the problem: because the question set and seed
are delivered in full at the start of the session, a student can keep
working through a connectivity outage without needing the network at all.
What remains exposed is the *output* side — the single, all-or-nothing
submission at the end, at precisely the moment (session deadline, whole
classroom finishing near simultaneously) when the shared uplink is most
likely to be contended. The results here suggest that closing that gap
does not require adopting the heavier, byte-expensive naive-periodic
pattern; a coalesced delta approach gets the same worst-case protection at
roughly a third to a quarter of Baseline B's transfer cost, which matters
directly in a context where mobile data is often metered and school
infrastructure is shared across many devices at once.

### 5.4 The stateless-backend tradeoff this design requires

This benefit is not free of architectural cost, and that cost is flagged,
not resolved, here: making delta-sync meaningful requires *some*
server-side accumulation of partial-session state between the start and
end of an attempt, which is a departure from a deliberately stateless
backend design of the kind MLU currently uses. The prototype sidesteps
this by keeping the partial-state buffer entirely inside the Node.js
research harness (`prototype/sim-server.js`), so the measurements in §4
say nothing about the operational cost, privacy posture, or attack surface
of adding a real ephemeral buffer (e.g., a TTL'd key-value store entry) to
a production backend. Any move from this prototype toward production
deployment needs that decision made explicitly and evaluated on its own
terms (auto-expiry correctness, whether an opaque session token can be
correlated with student identity before the final submit, cost at
classroom scale) — it is not automatically justified by the
transfer-efficiency numbers in this paper alone.

### 5.5 A cost the byte metric does not capture

Delta-sync's periodic ticks (§4.2: ~49 non-empty attempts per session in
the stable scenario, more under intermittent conditions) mean more radio/
network activations than Baseline A's single attempt. On the low-cost
Android tablets and shared classroom devices typical of the deployment
context, each network activation has an energy and (on cellular data) a
per-connection latency cost that a pure bytes-transferred metric does not
represent. This experiment did not measure it. A meaningful extension
would instrument attempt *frequency* as its own cost dimension, not folded
into bytes, particularly if the periodic interval (fixed at 15 s
throughout this study) were tuned more aggressively for byte savings at
the expense of even more frequent wake-ups (§7.2).

---

## 6. Limitations

### 6.1 Simulation, not a field trial

Every number in §4 comes from a discrete-event simulation
(`prototype/run-experiment.js`), not from instrumented devices in an actual
classroom. The connectivity scenarios (`prototype/scenarios.js`) are
researcher-specified parameterizations (e.g., "mean 5 min up / 3 min down"
for the intermittent-long scenario) chosen to be *plausible* for rural
Eastern Indonesian connectivity based on the qualitative description in the
motivating platform's own design notes, not calibrated against a measured
connectivity trace from a participating school. The relative ordering of
the three algorithms (delta-sync ≪ Baseline B in bytes; Baseline A uniquely
exposed to total loss) is a structural property of the algorithms and
should replicate under different parameters, but the specific percentages
in Table 2 should not be read as predictions of real classroom outcomes.

### 6.2 Synthetic student and answer-entry model

The synthetic student (`prototype/student-sim.js`) always answers all 40
questions within the session window, with a fixed ~25% chance of revising
any given answer. Real students may leave questions blank under time
pressure, revise at different rates, or behave differently under the
stress of a visibly ticking countdown combined with visible connectivity
problems — an interaction this model does not represent. As noted at
prototype-build time, an incomplete-answer scenario would likely widen,
not narrow, the gap between Baseline A and the two periodic strategies,
but that is a hypothesis for follow-up experiments (§7.4), not a finding
of this one.

### 6.3 Byte-size and network model are estimates, not measurements

Payload sizes (`prototype/encoding.js`: ~28 B per delta entry, ~22 B per
full-snapshot entry, etc.) are reasoned estimates of JSON body size, not
captured from a real HTTP exchange, and exclude transport-layer overhead
(TCP/TLS handshakes, HTTP headers) entirely. Because the same constants
are applied uniformly to all three algorithms, the *relative* comparisons
in §4 are not sensitive to this simplification, but absolute byte figures
should not be quoted as real-world bandwidth requirements without
recalibrating against captured traffic. Separately, the network model
computes a request's required transfer time once, from the bandwidth
available at the moment it starts (`prototype/network-sim.js`), and does
not re-derive throughput if bandwidth continues to drift mid-transfer in
the degrading scenario — a second-order inaccuracy in that one scenario.

### 6.4 Scope is single-session resilience, not cross-session resumability

This was a deliberate, explicit scope decision made before the design
phase, on the grounds that the motivating platform has no accounts and no
persistent student identity by design. Consequently, the conflict-
resolution rule evaluated here (idempotent last-write-wins by local
sequence number) is only ever exercised in a single-writer setting —
retries of the same client's own deltas — and no multi-session or
multi-device merge scenario was designed, implemented, or tested. The
paper's conflict-resolution claims should be scoped accordingly; extending
to true cross-session resumability would require re-evaluating conflict
resolution under genuine concurrent writers, which this study does not
address (§7.6).

### 6.5 Statistical power and parameter sensitivity

Each scenario was run with 30 seeded trials. This is enough to establish
the qualitative pattern reported in §4 (e.g., Baseline A's two total-loss
trials out of 30 in the degrading scenario), but confidence intervals
around the specific percentages were not computed, and neither the
15-second periodic interval nor the 5-minute grace window was varied
systematically. A parameter sweep over sync interval and grace-window
length — trading transfer overhead against resilience more finely than the
single configuration tested here — is a natural next step (§7.3) before
treating any specific interval choice as a recommendation.

---

## 7. Future work

### 7.1 Calibrate connectivity scenarios against a measured trace

The five connectivity scenarios evaluated in §3–4 were parameterized to be
qualitatively consistent with descriptions of rural Eastern Indonesian
connectivity in the motivating platform's own design notes and in the
developing-region connectivity literature (§1.1, §1.3), not against a
connectivity trace actually captured from a participating school (§6.1).
The most direct next step is to instrument a small number of student
devices — with appropriate consent and without interfering with an actual
graded exam — during a real monthly exam session, logging connectivity
state transitions (not payload content) to produce an empirical up/down
duration distribution. That distribution could then replace the
log-normal approximation used here, either confirming the qualitative
ordering of results reported in §4 or revealing a different regime (for
instance, disconnections clustered at specific times, such as when many
devices attempt their final submission simultaneously, rather than
memoryless across the session) that this paper's model does not capture.

### 7.2 Instrument request frequency and energy cost independently of bytes

Section 5.5 noted that delta-sync's periodic synchronization attempts
(dozens per session, more under intermittent conditions) represent radio
and network activations that a bytes-transferred metric does not capture,
and that this cost is plausibly relevant on the low-cost, shared classroom
devices typical of this deployment context. A direct extension would
instrument request count, and ideally measured energy draw, as its own
reported metric on representative hardware, and would additionally support
a joint optimization question this paper does not address: whether the
periodic interval (fixed at 15 seconds throughout this study) trades
transfer-efficiency and wake-up-frequency costs against each other in a
way that has a defensible optimum, rather than being chosen once and held
constant across all scenarios as it was here.

### 7.3 Parameter sensitivity sweep

Related to §7.2, neither the periodic synchronization interval nor the
five-minute post-deadline grace period was varied systematically in this
study (§6.5); both were fixed to a single configuration across all five
connectivity scenarios. A sensitivity sweep across both parameters —
holding connectivity scenario fixed and varying interval and grace window
— would characterize the tradeoff surface between transfer overhead and
resilience more precisely than the single operating point reported here,
and would be a prerequisite to recommending specific parameter values for
a production deployment rather than the illustrative values used in this
prototype.

### 7.4 Model incomplete student sessions

The synthetic student model in §3.3 always completes all 40 questions
within the session window. Real students under time pressure may leave
questions unanswered when the deadline arrives, which was hypothesized in
§6.2 to widen, not narrow, the gap between Baseline A's all-or-nothing
exposure and the two periodic strategies' partial-credit behavior — an
incomplete session still concentrates Baseline A's entire, larger body of
completed work into the same single fragile transmission. Testing this
hypothesis directly requires extending the student model with a
configurable completion-rate distribution and rerunning the comparison in
§4, rather than treating the claim as self-evident.

### 7.5 Resolve the stateless-backend tradeoff for production adoption

Section 5.4 identified, without resolving, the architectural cost of
adopting delta-sync in the motivating platform's actual production
backend: meaningful mid-session partial-state acknowledgment requires some
server-side accumulation of state between a session's start and its end,
which departs from that backend's current, deliberately stateless design.
Before any production adoption, this requires its own design and security
review — independent of this paper's efficiency and resilience claims —
covering at minimum: the mechanism and correctness of automatic expiry for
any partial-session buffer; whether an opaque per-session token could be
correlated with student identity before a final submission is made; and
the operational cost of the chosen storage mechanism (for example, a
time-to-live-bounded key-value entry) at full classroom and school-wide
scale. This paper's contribution is the algorithm and its quantified
efficiency/resilience tradeoff, not a production security clearance for
deploying it.

### 7.6 Extend to genuine cross-session, multi-writer conflict resolution

This paper's scope was deliberately narrowed to single-session, single-
writer resilience (§2.1, §6.4), consistent with the motivating platform's
current account-free design. Should that platform's requirements later
change — for instance, to support resuming an interrupted attempt across
devices or after a longer absence than the current grace period
accommodates — the idempotent, sequence-stamped last-write-wins rule
validated here (§2.4) would need to be replaced or extended with a rule
capable of reconciling genuinely concurrent edits from two independent
writers, most naturally by adopting the fuller conflict-free replicated
data type framework this paper's rule only borrows a narrow property from
(Shapiro et al., 2011). That extension was explicitly out of scope here
and would warrant its own design and evaluation rather than being treated
as a minor variation of the present algorithm.

### 7.7 Field pilot, if the above are addressed

Contingent on §7.1–7.5, the natural terminus of this line of work is a
small-scale field pilot — for example, a single school or a subset of
classrooms within one, opted in with appropriate consent — comparing
delta-sync against current platform behavior during an actual monthly
certification exam, to test whether the simulation-based findings in §4
replicate under real device, network, and student behavior rather than
their modeled approximations. This is listed last and explicitly
contingent because it presumes the architectural tradeoff in §7.5 has
already been resolved and accepted for production use; it is not a next
immediate step from the current prototype.

---

## Code and Data Availability [placeholder — confirm before submission]

All simulation code (connectivity model, synthetic student model, the
delta-sync and baseline clients, and the experiment orchestrator), raw
per-trial output, and aggregated summary tables referenced throughout this
paper are contained in a self-standing research folder, independent of and
without modifying the motivating platform's production codebase. Exact
repository/DOI/archival details to be added at submission
(`prototype/`, `measurements/results.csv`, `measurements/summary.md`).

---

## References

Ellis, C. A., & Gibbs, S. J. (1989). Concurrency control in groupware
systems. *ACM SIGMOD Record, 18*(2), 399–407.
https://doi.org/10.1145/67544.66963

Galati, A., Bourchas, T., Siby, S., Frey, S., Olivares, M., & Mangold, S.
(2014). Mobile-enabled delay tolerant networking in rural developing
regions. In *Proceedings of the IEEE Global Humanitarian Technology
Conference* (GHTC 2014, pp. 699–705). IEEE.
https://ieeexplore.ieee.org/document/6970359/

Kleppmann, M., Wiggins, A., van Hardenberg, P., & McGranaghan, M. (2019).
Local-first software: You own your data, in spite of the cloud. In
*Proceedings of the 2019 ACM SIGPLAN International Symposium on New Ideas,
New Paradigms, and Reflections on Programming and Software* (Onward! 2019,
pp. 154–178). ACM. https://doi.org/10.1145/3359591.3359737

Learning Equality. (n.d.). *Kolibri: The offline app for universal
education* [Software]. Retrieved July 4, 2026, from
https://learningequality.org/kolibri/

Rasimin, Semma, A. B., Zakiyuddin, Ali, M., & Helmy, M. I. (2024).
Multi-dimensional challenges in the Indonesian social science information
technology-based learning: A systematic literature review. *Heliyon,
10*(7), Article e28706.
https://www.sciencedirect.com/science/article/pii/S2405844024047376

Shapiro, M., Preguiça, N., Baquero, C., & Zawirski, M. (2011).
Conflict-free replicated data types. In X. Défago, F. Petit, & V. Villain
(Eds.), *Stabilization, Safety, and Security of Distributed Systems* (SSS
2011, Lecture Notes in Computer Science, Vol. 6976, pp. 386–400). Springer.
https://doi.org/10.1007/978-3-642-24550-3_29

Terry, D. B., Theimer, M. M., Petersen, K., Demers, A. J., Spreitzer, M. J.,
& Hauser, C. H. (1995). Managing update conflicts in Bayou, a weakly
connected replicated storage system. In *Proceedings of the Fifteenth ACM
Symposium on Operating Systems Principles* (SOSP '95, pp. 172–182). ACM.
https://doi.org/10.1145/224056.224070

Tridgell, A., & Mackerras, P. (1996). *The rsync algorithm* (Technical
Report TR-CS-96-05). Department of Computer Science, Australian National
University. https://openresearch-repository.anu.edu.au/handle/1885/40765

Walusimbi, J., Oguti, A. M., Ssentongo, J. B., & Ainebyona, K. (2026).
*Arapai: An offline-first LLM architecture for adaptive learning in
low-connectivity environments* (arXiv:2603.03339) [Preprint]. arXiv.
https://arxiv.org/abs/2603.03339
