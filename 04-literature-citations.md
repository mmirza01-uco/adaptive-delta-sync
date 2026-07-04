# Annotated Bibliography — Delta-Sync / CRDT / Offline-First Background

Compiled to replace the placeholder citation marker in
`03-discussion-limitations-draft.md`, §5.2. Every entry below was checked
against at least one primary source page (publisher DOI/ACM DL/IEEE Xplore/
arXiv/institutional repository) via live web search and fetch this session
— none are recalled from memory alone. Verification method is noted per
entry. Two items are explicitly flagged as **not peer-reviewed** — use
them only for the qualified claims noted, not as evidence-tier support for
the core algorithmic argument.

## Delta encoding

**Tridgell, A., & Mackerras, P. (1996). *The rsync algorithm* (Technical
Report TR-CS-96-05). Department of Computer Science, Australian National
University.** https://openresearch-repository.anu.edu.au/handle/1885/40765

- Verified via: ANU Open Research Repository record + Samba project's own
  hosted copy (samba.org/rsync/tech_report/) + CMU course reading list
  cross-reference. 438 citations per Semantic Scholar.
- Use for: the foundational statement that transmitting only the parts of
  a file that differ (a delta) — rather than the whole file — is
  sufficient to reconstruct an identical copy over a low-bandwidth,
  high-latency link. This is the mechanical argument behind §5.2's claim
  that edit logs are cheaper than repeated full snapshots when edits are
  sparse relative to total state size. Rsync itself is a *file*-level
  delta algorithm (block-matching), not a structured per-field delta like
  this paper's `{qid, value, seq}` model — cite it for the general
  principle, not as a direct precedent for the exact encoding used here.

## CRDTs and operational transformation (conflict resolution under eventual consistency)

**Shapiro, M., Preguiça, N., Baquero, C., & Zawirski, M. (2011).
Conflict-free replicated data types. In X. Défago, F. Petit, & V. Villain
(Eds.), *Stabilization, Safety, and Security of Distributed Systems* (SSS
2011, Lecture Notes in Computer Science, Vol. 6976, pp. 386–400).
Springer.** https://link.springer.com/chapter/10.1007/978-3-642-24550-3_29
(also circulated as Inria Research Report RR-7687)

- Verified via: Springer chapter DOI page, Inria HAL repository record, and
  independent researcher personal-page mirror (asc.di.fct.unl.pt), all
  agreeing on authors/venue/year.
- Use for: the formal argument that certain data-update rules guarantee
  replicas converge without coordination (Strong Eventual Consistency).
  This paper's single-writer, idempotent last-write-wins-by-seq rule
  (`01-algorithm-design.md`, §3) is a much narrower special case of this
  general framework — cite Shapiro et al. as the theoretical grounding for
  *why* idempotent, order-independent application of updates is a
  principled way to handle retries, and as the explicit pointer for the
  future-work direction toward genuine multi-writer merge.

**Ellis, C. A., & Gibbs, S. J. (1989). Concurrency control in groupware
systems. *ACM SIGMOD Record, 18*(2), 399–407.**
https://dl.acm.org/doi/10.1145/67544.66963

- Verified via: ACM Digital Library DOI page (exact DOI confirmed), cross-
  referenced with Semantic Scholar and ResearchGate listings agreeing on
  venue/pages.
- Use for: the historical origin of operational transformation as an
  alternative conflict-resolution strategy to CRDTs — worth one sentence
  in the discussion distinguishing "transform conflicting operations to
  preserve intent" (OT) from "make operations commute/idempotent by
  construction" (CRDT/this paper's approach), so the choice of the latter
  is presented as a choice, not the only option.

**Terry, D. B., Theimer, M. M., Petersen, K., Demers, A. J., Spreitzer,
M. J., & Hauser, C. H. (1995). Managing update conflicts in Bayou, a
weakly connected replicated storage system. In *Proceedings of the
Fifteenth ACM Symposium on Operating Systems Principles* (SOSP '95, pp.
172–182). ACM.** https://dl.acm.org/doi/10.1145/224056.224070

- Verified via: ACM Digital Library DOI page (exact DOI confirmed),
  Recurse Center summary, Semantic Scholar record all agreeing on
  authors/venue/year/pages.
- Use for: Bayou is the closest historical precedent to this paper's
  actual problem — a system explicitly designed for "weakly connected"
  devices that must keep working through disconnection and reconcile on
  reconnect, with application-specific conflict resolution rather than a
  generic merge rule. Strong citation for framing §5.1–5.2: this paper's
  scope (single-session, single-writer) is a deliberately narrower problem
  than Bayou's general weakly-connected replicated storage, and that
  narrowing is exactly what makes the simple seq-stamped LWW rule
  sufficient here.

## Local-first / offline-first software design

**Kleppmann, M., Wiggins, A., van Hardenberg, P., & McGranaghan, M.
(2019). Local-first software: You own your data, in spite of the cloud.
In *Proceedings of the 2019 ACM SIGPLAN International Symposium on New
Ideas, New Paradigms, and Reflections on Programming and Software*
(Onward! 2019, pp. 154–178). ACM.**
https://dl.acm.org/doi/10.1145/3359591.3359737

- Verified via: ACM DL DOI page (exact DOI confirmed), Kleppmann's own
  publications page, Cambridge repository record, and the original
  Ink & Switch essay hosting page, all agreeing on authors/venue/year.
- Use for: the contemporary articulation of the design philosophy this
  paper's local-durability layer implicitly follows (`01-algorithm-design.md`,
  §1: write to local storage before anything goes over the network) —
  useful for situating the paper within current systems-design discourse,
  not just 1990s-2010s distributed-systems theory.

## Intermittent/delay-tolerant connectivity in developing-region and educational contexts

**Galati, A., Bourchas, T., Siby, S., Frey, S., Olivares, M., & Mangold,
S. (2014). Mobile-enabled delay tolerant networking in rural developing
regions. In *Proceedings of the IEEE Global Humanitarian Technology
Conference* (GHTC 2014, pp. 699–705). IEEE.**
https://ieeexplore.ieee.org/document/6970359/

- Verified via: IEEE Xplore document record, Semantic Scholar record, and
  the lead author's own hosted PDF, all agreeing on authors/venue/year/
  page range.
- Use for: motivating context (not the sync algorithm itself) — a
  concrete precedent for delay-tolerant content/service delivery
  specifically framed around rural, developing-region connectivity
  constraints, including an educational-content delivery use case
  ("cinema-in-a-backpack" content distribution to remote villages). Good
  for the Introduction/motivation section as much as the Discussion.

**Rasimin, Semma, A. B., Zakiyuddin, Ali, M., & Helmy, M. I. (2024).
Multi-dimensional challenges in the Indonesian social science information
technology-based learning: A systematic literature review. *Heliyon,
10*(7), Article e28706.**
https://www.sciencedirect.com/science/article/pii/S2405844024047376
(also indexed at PMC: https://pmc.ncbi.nlm.nih.gov/articles/PMC11004741/)

- Verified via: ScienceDirect (Elsevier) article page and independent PMC
  mirror agreeing on authors, journal, volume/issue, article number, and
  year.
- Use for: general Indonesian educational-technology infrastructure
  context (limited devices, slow internet access, disparities across
  islands including Kalimantan and Sulawesi) — supports the paper's
  motivation that connectivity constraints in Indonesian schools are a
  documented, not assumed, problem. It is about IT-based learning broadly,
  not exam sync specifically — do not overstate its relevance beyond
  motivating context.

### Flagged: use with explicit caveats, not as core evidence

**Walusimbi, J., Oguti, A. M., Ssentongo, J. B., & Ainebyona, K. (2026).
Arapai: An offline-first LLM architecture for adaptive learning in
low-connectivity environments (arXiv:2603.03339) [Preprint]. arXiv.**
https://arxiv.org/abs/2603.03339

- Verified via: direct arXiv abstract page fetch — confirmed as a genuine
  arXiv posting with the stated title/authors/abstract.
- **Caveat: this is an unreviewed preprint**, not a peer-reviewed
  publication, and it is about an offline-first LLM tutoring system, not
  sync algorithms — relevant only as a same-year example that
  low-connectivity-oriented educational software is an active area of
  interest. Do not cite it as validating evidence for this paper's
  algorithmic claims; at most, one sentence in the Introduction noting
  contemporaneous related work.

**Learning Equality. (n.d.). *Kolibri: The offline app for universal
education* [Deployed software system].**
https://learningequality.org/kolibri/ ; https://github.com/learningequality/kolibri

- Verified via: the project's own site, GitHub repository, and independent
  third-party coverage (MIT Solve, UNDP Digital X catalog, hundred.org),
  all agreeing on scope (offline-first content platform, 30+ countries).
- **Caveat: this is a real, verifiable deployed system, not a
  peer-reviewed academic study.** Cite it as an existence proof that
  offline-first educational software is deployed at scale in
  low-connectivity contexts, in the Introduction/motivation section — not
  as scholarly evidence for any specific algorithmic claim.

## Recommended use in `03-discussion-limitations-draft.md` §5.2

Replace the bracketed placeholder with, approximately:

> "...is a restatement, in this domain's terms, of the general
> delta-encoding argument (Tridgell & Mackerras, 1996) that transmitting
> only what changed is cheaper than retransmitting full state, combined
> with the idempotent-update principle formalized for eventually
> consistent replicated systems by Shapiro et al. (2011) and demonstrated
> for weakly connected, disconnection-tolerant storage by Terry et al.
> (1995). What this experiment adds is a quantified instance of that
> argument in a specific, realistic instructional setting..."

This keeps the citation load appropriately scoped: one delta-encoding
source, one CRDT-theory source, one closest-precedent systems source —
rather than citing all eight entries in a single sentence.
