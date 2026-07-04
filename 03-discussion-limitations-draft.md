# Discussion and Limitations (Draft)

> Continues the section numbering from `02-results-section-draft.md`
> (Results = §4). Renumber for the final manuscript. Citations in §5.2 are
> now backed by `04-literature-citations.md`, an annotated bibliography
> verified against primary sources (DOI/ACM DL/IEEE Xplore/arXiv/
> institutional repository pages) this session — see that file for
> verification notes and for two sources flagged as non-peer-reviewed
> (used only in the Introduction/motivation register, not here).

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
three algorithms in every scenario (Table 1), because the outcome is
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
per-question change log (§design, Section 1) combined with an idempotent,
sequence-stamped apply rule on the receiving end (§design, Section 3) that
lets a client sync exactly as often as a naive implementation while paying
only for what actually changed since the last acknowledgment. This is a
restatement, in this domain's terms, of the general delta-encoding argument
that transmitting only what changed is cheaper than retransmitting full
state (Tridgell & Mackerras, 1996), combined with the idempotent-update
principle formalized for eventually consistent replicated systems by
Shapiro et al. (2011) and demonstrated for weakly connected,
disconnection-tolerant storage by Terry et al. (1995) in the Bayou system —
a closer historical precedent to this paper's actual problem than CRDT
theory alone, since Bayou was explicitly designed around devices that keep
working through disconnection and reconcile on reconnect. This paper's
scope (§6.4: single-session, single-writer) is a deliberately narrower
problem than Bayou's general weakly-connected replicated storage, which is
what makes the simple sequence-stamped last-write-wins rule sufficient
here rather than a full conflict-resolution framework. What this experiment
adds is a quantified instance of the delta-vs-full-state argument in a
specific, realistic instructional setting (a 40-item timed assessment)
under a connectivity model that includes genuine disconnect/reconnect
cycles rather than bandwidth throttling alone. (See `04-literature-citations.md`
for full verified bibliographic details and additional sources on
local-first design and delay-tolerant connectivity in developing-region
educational contexts.)

### 5.3 Practical implications for MLU and the Eastern Indonesia deployment context

MLU's own architecture notes (`00-orientation-findings.md`, §2) already
anticipated intermittent connectivity and solved the *input* side of the
problem: because the question set and seed are delivered in full at the
start of the session, a student can keep working through a connectivity
outage without needing the network at all. What remains exposed is the
*output* side — the single, all-or-nothing submission at the end, at
precisely the moment (session deadline, whole classroom finishing near
simultaneously) when the shared uplink is most likely to be contended.
The results here suggest that closing that gap does not require adopting
the heavier, byte-expensive naive-periodic pattern; a coalesced delta
approach gets the same worst-case protection at roughly a third to a
quarter of Baseline B's transfer cost, which matters directly in a context
where mobile data is often metered and school infrastructure is shared
across many devices at once.

### 5.4 The stateless-Worker tradeoff this design requires

This benefit is not free of architectural cost, and that cost was flagged,
not resolved, at the design stage (`01-algorithm-design.md`, §7): making
delta-sync meaningful requires *some* server-side accumulation of
partial-session state between the start and end of an attempt, which is a
departure from MLU's deliberately stateless Worker
(`00-orientation-findings.md`, §1–2: "terima jawaban → nilai → ... → lupa").
The prototype sidesteps this by keeping the partial-state buffer entirely
inside the Node.js research harness (`prototype/sim-server.js`), so the
measurements in §4 say nothing about the operational cost, privacy
posture, or attack surface of adding a real ephemeral buffer (e.g., a
TTL'd Cloudflare KV entry) to the production Worker. Any move from this
prototype toward production deployment needs that decision made
explicitly and evaluated on its own terms (auto-expiry correctness, whether
an opaque session token can be correlated with student identity before the
final submit, cost at classroom scale) — it is not automatically justified
by the transfer-efficiency numbers in this paper alone.

### 5.5 A cost the byte metric does not capture

Delta-sync's periodic ticks (§4.2: ~49 non-empty attempts per session in
the stable scenario, more under intermittent conditions) mean more radio/
network activations than Baseline A's single attempt. On the low-cost
Android tablets and shared classroom devices typical of the deployment
context, each network activation has an energy and (on cellular data) a
per-connection latency cost that a pure bytes-transferred metric does not
represent. This experiment did not measure it. A meaningful extension
would instrument attempt *frequency* as its own cost dimension, not folded
into bytes, particularly if the periodic interval (fixed at 15 s here,
§`measurements/00-methodology-notes.md`) were tuned more aggressively for
byte savings at the expense of even more frequent wake-ups.

## 6. Limitations

### 6.1 Simulation, not a field trial

Every number in §4 comes from a discrete-event simulation
(`prototype/run-experiment.js`), not from instrumented devices in an actual
MLU classroom. The connectivity scenarios (`prototype/scenarios.js`) are
researcher-specified parameterizations (e.g., "mean 5 min up / 3 min down"
for `intermittent_long`) chosen to be *plausible* for rural Eastern
Indonesian connectivity based on the qualitative description in MLU's own
design notes, not calibrated against a measured connectivity trace from a
participating school. The relative ordering of the three algorithms
(delta-sync ≪ Baseline B in bytes; Baseline A uniquely exposed to total
loss) is a structural property of the algorithms and should replicate under
different parameters, but the specific percentages in Table 1 should not be
read as predictions of real classroom outcomes.

### 6.2 Synthetic student and answer-entry model

The synthetic student (`prototype/student-sim.js`) always answers all 40
questions within the session window, with a fixed ~25% chance of revising
any given answer. Real students may leave questions blank under time
pressure, revise at different rates, or behave differently under the
stress of a visibly ticking countdown combined with visible connectivity
problems — an interaction this model does not represent. As noted at
prototype-build time, an incomplete-answer scenario would likely widen,
not narrow, the gap between Baseline A and the two periodic strategies,
but that is a hypothesis for follow-up experiments, not a finding of this
one.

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
the `degrading` scenario — a second-order inaccuracy in that one scenario.

### 6.4 Scope is single-session resilience, not cross-session resumability

This was a deliberate, explicit scope decision made before the design
phase (`00-orientation-findings.md`, §3), on the grounds that MLU's PRD has
no accounts and no persistent student identity by design. Consequently,
the conflict-resolution rule evaluated here (idempotent last-write-wins by
local sequence number) is only ever exercised in a single-writer setting —
retries of the same client's own deltas — and no multi-session or
multi-device merge scenario was designed, implemented, or tested. The
paper's conflict-resolution claims should be scoped accordingly; extending
to true cross-session resumability (sketched only as a future-work note in
the design document) would require re-evaluating conflict resolution under
genuine concurrent writers, which this study does not address.

### 6.5 Statistical power and parameter sensitivity

Each scenario was run with 30 seeded trials. This is enough to establish
the qualitative pattern reported in §4 (e.g., Baseline A's two total-loss
trials out of 30 in the `degrading` scenario), but confidence intervals
around the specific percentages were not computed, and neither the
15-second periodic interval nor the 5-minute grace window was varied
systematically. A parameter sweep over sync interval and grace-window
length — trading transfer overhead against resilience more finely than the
single configuration tested here — is a natural next step before treating
any specific interval choice as a recommendation.

## 7. Future work

See `08-future-work-draft.md` for the full section (calibrating connectivity
scenarios against a measured trace; instrumenting request-frequency/energy
cost independently of bytes; a parameter sensitivity sweep over sync
interval and grace window; modeling incomplete student sessions; resolving
the stateless-backend tradeoff from §5.4 before production adoption;
extending to genuine cross-session multi-writer conflict resolution; and a
contingent field pilot). Each item there is tied back to the specific
limitation in §6 that motivates it.
