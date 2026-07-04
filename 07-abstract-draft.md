# Abstract (Draft)

> Placed first in the final manuscript, drafted last here because it needs
> to summarize Introduction (05), Methods (06), Results (02), and
> Discussion (03) accurately rather than restate the research plan. Word
> count target for most Scopus-indexed venues is ~200–250 words; current
> draft is within that range. This is an English-only draft — if the
> target venue requires a bilingual (Indonesian/English) abstract with
> optimized keyword sets in both languages, the dedicated `/ars-abstract`
> skill is better suited to that than hand-translating this draft.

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
