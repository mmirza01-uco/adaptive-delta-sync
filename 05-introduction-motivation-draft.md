# Introduction (Draft)

> Section numbering restarts here as §1 (Introduction), preceding Results
> (§4, `02-results-section-draft.md`) and Discussion (§5,
> `03-discussion-limitations-draft.md`) in the eventual manuscript order —
> a Methods/Design section (§2–3, drawn from `01-algorithm-design.md` and
> `measurements/00-methodology-notes.md`) still needs drafting to sit
> between this and the Results. Citations follow `04-literature-citations.md`;
> do not add citations here that aren't in that file without verifying them
> the same way first.

## 1.1 Background: intermittent connectivity is a distinct problem from low bandwidth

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

## 1.2 Motivating case: a certification platform for junior secondary mathematics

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

## 1.3 Related approaches to offline-tolerant and disconnection-resilient systems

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

## 1.4 Research objectives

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

## 1.5 Scope and contribution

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

## 1.6 Paper organization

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
