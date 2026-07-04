# Adaptive Delta-Sync for Intermittent-Connectivity Educational Platforms

Research code, design notes, and measurement data for a paper prototyping an
adaptive delta-synchronization algorithm for exam platforms deployed under
intermittent connectivity (motivated by a real deployment, MLU, in Eastern
Indonesia). This is a self-standing research artifact, developed
independently of and without modifying the production platform that
motivated it.

## Contents

- `00-orientation-findings.md` — review of the motivating platform's current
  architecture and sync behavior (Step 1 of the research process).
- `01-algorithm-design.md` — the delta-sync algorithm design proposal.
- `02-results-section-draft.md`, `03-discussion-limitations-draft.md`,
  `05-introduction-motivation-draft.md`, `06-methods-design-draft.md`,
  `07-abstract-draft.md`, `08-future-work-draft.md` — per-section paper
  drafts.
- `04-literature-citations.md` — annotated bibliography; every source
  verified against a primary source page (DOI/ACM DL/IEEE Xplore/arXiv/
  institutional repository).
- `manuscript-draft.md` — all sections assembled into one continuously
  numbered manuscript (Markdown).
- `latex/` — the manuscript converted to LaTeX (`paper.tex`, `paper.pdf`,
  `references.bib`), compiled and visually verified.
- `prototype/` — the simulation code: connectivity model, synthetic student
  model, the delta-sync and baseline (full-sync) clients, and the experiment
  orchestrator. Plain Node.js, no dependencies.
- `measurements/` — raw per-trial output (`results.csv`), aggregated summary
  tables (`summary.md`), and methodology notes.

## Reproducing the results

```bash
cd prototype
node run-experiment.js
```

Runs 30 seeded trials x 5 connectivity scenarios x 3 algorithms (450
simulated exam sessions) and regenerates `measurements/results.csv` and
`measurements/summary.md`. Seeds are fixed, so output is reproducible.

## Compiling the paper

```bash
cd latex
tectonic paper.tex   # or: pdflatex && bibtex && pdflatex && pdflatex
```

## Scope

The algorithm and evaluation are scoped to **single-session resilience**
(surviving disconnection within one exam attempt), not cross-session
resumability — see `00-orientation-findings.md` and `03-discussion-limitations-draft.md`
§6.4 for why that scope was chosen.
