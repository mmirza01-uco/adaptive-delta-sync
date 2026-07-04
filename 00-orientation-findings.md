# Orientation Findings — MLU Codebase Review

Date: 2026-07-04
Scope: Step 1 of the delta-sync research prototype. No code written yet.

## 0. Location correction (flagging first, per instructions)

The prompt said the MLU project lives *inside* "Claude Playground." It doesn't.
The actual project is a **sibling** directory:

```
/Users/mochammadtontowi/Documents/Project/MTs Math Level Up/
```

Claude Playground (`/Users/mochammadtontowi/Documents/Project/Claude Playground/`)
only contains `about-me/`, `Academic Research/`, and an unrelated folder. I searched
the whole tree to confirm this isn't nested somewhere deeper — it isn't. The new
research subfolder was created at:

```
Claude Playground/Academic Research/delta-sync-edtech/
```

as instructed — this part proceeded as planned, just noting the parent project's
real location for the record.

## 1. What MLU actually is

Confirmed via `site/.git` remote: `https://github.com/mts-algebra/mlu.git`, branch
`main`, working tree clean, matches `origin/main` — this is the live, authoritative
version.

**Architecture (from the author's own `arsitektur-MLU.md` + `Konteks.md`):**

- **App Siswa** (`site/index.html`) — static HTML/CSS/JS on GitHub Pages. No
  framework, no build step for the page itself.
- **Cloudflare Worker** (`server/worker-core.js`, bundled with `generators/*.js`
  into `server/worker.mjs`) — holds the answer keys, the password secret, and the
  certificate signing key. Explicitly designed **stateless**: "terima jawaban →
  nilai → tanda tangani sertifikat → kirim balik → lupa" (receive answers → grade
  → sign certificate → send back → forget).
- **App Scanner** (`site/scanner.html`) — verifies certificate QR codes with the
  public key.
- **Tool Admin** — local-only, shows the current month's access password.

**The actual network protocol is two calls, total, per level attempt:**

1. `POST /start { password, level }` → server validates a time-based OTP-style
   access code, then returns `{ seed, test }` — 40 questions with a random seed,
   **no answer key**.
2. `POST /submit { level, seed, nama, kelas, answers }` → server regenerates the
   same 40 questions deterministically from `seed` (via a seeded PRNG,
   `mulberry32`), grades client answers against them, and — if passed — signs a
   certificate. Optionally fires a best-effort webhook to a Google Apps Script for
   admin logging (failure here doesn't block the certificate).

## 2. How state is currently stored — this is the key finding

**There is no sync mechanism today.** Not a naive full-sync, not anything. I want
to be precise about this because it reframes the research question:

- All in-progress state (`nama`, `kelas`, `seed`, current answers, which levels are
  `done`) lives in a single in-memory JS object (`const state = {...}` in
  `index.html`). It is **never written to localStorage, IndexedDB, or any
  server-side store.**
- The exam is a single 60-minute client-side session: student answers all 40
  questions in the DOM, then one `/submit` call sends everything at once.
  Nothing is transmitted, checkpointed, or persisted in between.
- **This is a deliberate PRD decision, not an oversight.** From `Konteks.md`:
  > "Tidak perlu ada akun untuk menyimpan data dan progress siswa... Jika refresh
  > halaman, maka akan clean slate dan siswa harus mengulang lagi semuanya dari
  > awal." (No accounts to save student data/progress. If the page refreshes,
  > it's a clean slate and the student must start over completely.)

  And from `arsitektur-MLU.md`: "Refresh untuk reset → memang dibiarkan... Tidak
  ada akun, tidak ada progress tersimpan." This no-accounts model is also part of
  the anti-cheating design (no persistent identity to game).

- **The author already anticipated intermittent connectivity**, but solved a
  narrower problem than full sync. Direct quote from `arsitektur-MLU.md`:
  > "Kalau koneksi di Sorong sering putus: karena seed sudah ada di perangkat
  > siswa, mereka tetap bisa menyelesaikan tes offline dan submit saat tersambung
  > lagi." (If the connection in Sorong drops often: since the seed is already on
  > the student's device, they can still finish the test offline and submit when
  > reconnected.)

  Sorong is in West Papua — i.e., the author already designed for exactly the
  Eastern-Indonesia intermittent-connectivity context this paper targets. The
  existing mitigation is: front-load everything needed to work offline (seed +
  question set) in one request, and defer the only other required call
  (`/submit`) to whenever connectivity returns. This works for connectivity gaps
  *during* the exam, as long as the browser tab itself stays alive.

- **What is *not* handled:** anything that kills the in-memory JS state —
  browser/tab crash, accidental navigation, device reboot, battery death, or a
  gap so long the student closes the laptop and comes back later. In all of
  those cases, 55 minutes of answered questions are unrecoverable, and the
  student must restart the level from a brand-new random seed (there's no
  concept of resuming *this* attempt — every fresh `/start` calls
  `Math.random()` for a new seed, independent of any prior attempt).

  I also checked: `/submit` does **not** re-validate the access password (only
  `/start` does), so an expired OTP code is not actually a blocker for
  submitting late — that part is already fine.

## 3. Why this matters for the research design (flagging before proposing)

The user's prompt frames the problem as: "how conflicts are resolved if the same
student uses the app across two sessions before syncing." That framing assumes a
persistent, resumable notion of "this student's progress" that the current system
deliberately does not have. Concretely:

- There is no student identity/account, so there is no server-side record to
  diff against. Every `/start` is an independent, uncorrelated attempt (new
  random seed). Two attempts at the same level don't merge — the older one is
  just abandoned. So "conflict resolution across two sessions" **does not exist
  as a concept in the current data model**, and introducing it would require
  adding student identity, a persistence layer, and a resumability concept that
  the PRD explicitly opted out of (partly for anti-cheating reasons).

- The connectivity problem that *actually* exists and matches the deployment
  context (Eastern Indonesia, frequent connect/disconnect, not just low
  bandwidth) is: **surviving interruptions within a single exam attempt** —
  i.e., checkpointing in-progress answers so a crash/reload/long offline gap
  doesn't discard completed work, and making the final grade submission
  resilient to flaky connectivity (retry/queue on reconnect) — without adding a
  persistent backend that stores identifiable student data mid-exam (which
  would cut against the stateless-Worker security model: "kunci jawaban tidak
  pernah ikut ke perangkat siswa" / answer keys never touch the student's
  device, and "server tidak menyimpan data apa pun").

This is a real fork in the road, and it's exactly the kind of backend/data-model
decision the user asked me to stop and confirm rather than assume. Both are
legitimate, publishable framings, but they lead to different algorithms,
different conflict-resolution stories, and different claims about what
"intermittent connectivity" is being solved:

- **(A) Single-session resilience (matches current MLU design + PRD).** Delta =
  incremental diffs of *answers within one exam attempt* (e.g., "question 17
  changed from blank to 'C'"), checkpointed client-side and opportunistically
  synced to the server in small increments, replacing the current all-or-nothing
  final `/submit`. Conflict resolution is trivial/single-writer (one device, one
  student, one linear attempt) but delta-vs-full-sync efficiency and
  crash/resume behavior are still meaningfully comparable and measurable. No
  backend schema change needed — can be prototyped as a pure client + simulated
  Worker.

- **(B) Cross-session resumable progress (extends MLU beyond current PRD).**
  Requires adding student identity, a server-side persistence layer (e.g.
  Cloudflare KV/D1/Durable Objects), and a real merge/conflict-resolution policy
  for two independent sessions touching the same level. This is the version
  that makes "conflict resolution between two sessions" a real, meaty algorithm
  problem — but it means designing a backend/database decision that isn't
  determined by the live system today, which is exactly what I was told to
  check with you about before proceeding.

I don't want to guess which framing you want baked into the paper's contribution,
since it changes the algorithm, the conflict-resolution section, and the honesty
of the "matches deployment context" claim. Everything else (throughput/latency
measurement harness, disconnect/reconnect simulation, naive-full-sync baseline)
is useful under either framing and I can start on that regardless.
