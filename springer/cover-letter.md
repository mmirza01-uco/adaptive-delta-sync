[Date]

Dear Editor-in-Chief,

I am pleased to submit my manuscript, **"Adaptive Delta-Sync for Intermittent-Connectivity Educational Platforms: A Simulation-Based Evaluation Against Full-State Synchronization,"** for consideration for publication in *Education and Information Technologies*.

This manuscript addresses a connectivity failure mode distinct from low bandwidth — intermittent, disconnect/reconnect-cycle connectivity — in the context of a deployed junior-secondary mathematics certification platform serving schools in Eastern Indonesia. The platform's current design tolerates disconnection while a student is working through a timed assessment, but concentrates all risk into a single, untried final submission at the moment a shared classroom uplink is most contended. I design an adaptive delta-synchronization algorithm that transmits only coalesced, per-question answer changes using an idempotent update rule, and evaluate it through a 450-trial discrete-event simulation against two full-state baselines — one matching the platform's actual current behavior, one a naive periodic alternative — under five connectivity scenarios modeled as genuine disconnect/reconnect cycles. The central finding is that delta-sync matches the resilience of naive periodic synchronization (100% of a student's answered questions recoverable even when final grading fails) at 3.6–4.3× the bytes of a single end-of-session submission, versus 28–121× for the naive periodic approach.

I believe this work is well suited to *Education and Information Technologies* given the journal's role as the official journal of the IFIP Technical Committee on Education and its engagement with information-technology infrastructure challenges in real educational deployment contexts, particularly in the developing-region setting this paper is grounded in.

I confirm that:

- This manuscript is original, has not been published previously in any form, and is not currently under consideration at any other journal or conference.
- I am the sole author and have approved the manuscript for submission.
- The study received no external funding, and I have no competing interests to declare.
- Portions of the manuscript's drafting, literature search and verification, and simulation code were prepared with the assistance of an AI-based tool (Claude, Anthropic). This is fully disclosed in the manuscript (Section 3.7), and I have reviewed, verified, and take full responsibility for the accuracy and integrity of all claims, citations, code, and results reported.
- All simulation code and raw data underlying this study's results are publicly available at https://github.com/mmirza01-uco/adaptive-delta-sync, independent of and without modifying the motivating platform's production codebase.

Thank you for your consideration. I look forward to your response.

Sincerely,

Moch Mirza Ilham Tontowi
Yayasan Pendidikan Sains Averos
Indonesia
mirza.tontowi@smaaveros.sch.id
