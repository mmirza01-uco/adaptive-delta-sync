# Future Work (Draft, §7)

> Expands the brief bullet list previously in `03-discussion-limitations-draft.md`
> §7 into full prose, each item tied back to the specific limitation in §6
> that motivates it. That file's §7 has been trimmed to a pointer here to
> avoid two diverging copies. Ordered roughly near-term (extends this
> paper's own evaluation) to longer-term (extends its scope).

## 7.1 Calibrate connectivity scenarios against a measured trace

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

## 7.2 Instrument request frequency and energy cost independently of bytes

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

## 7.3 Parameter sensitivity sweep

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

## 7.4 Model incomplete student sessions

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

## 7.5 Resolve the stateless-backend tradeoff for production adoption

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

## 7.6 Extend to genuine cross-session, multi-writer conflict resolution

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

## 7.7 Field pilot, if the above are addressed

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
