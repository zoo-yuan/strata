---
name: strata
description: >-
  Knowledge strata for long-lived AI-collaborative repos: keep agent knowledge
  trustworthy across sessions. Ground new sessions in current state, distill
  session output into durable layers (state/ADR/lessons), enforce verification
  and review discipline, and stop stale docs from poisoning fresh agents.
  Use when: session start or "catch me up" (ground), session end / 收工 / distill /
  handoff (distill), "audit docs" / drift suspected (audit), "reap" / 收割 /
  prune / 文档堆积超预算 (reap + audit), or initializing
  strata in a repo that lacks AGENTS.md + docs/STATE.md (bootstrap).
---

# strata

Docs settle into layers by half-life. The convention root is the nearest
ancestor holding both `AGENTS.md` and `docs/STATE.md`; that `AGENTS.md` is the
authority for all placement rules. Code + tests are the only ground truth —
every doc claim is verified against them before being trusted.

## Ground (session start)

Read `docs/STATE.md` → `git log --oneline -15` → domain glossary if the task
touches domain language → the actual code. Never browse dated docs for facts.

**Done when:** current state, staleness, and next step are stated from STATE +
git log; no frozen narrative was consulted as evidence.

## Distill (session end)

Collect three candidate lists — state changes, new rulings (a *why* not
derivable from code), new lessons — then place each by half-life:

| Candidate | Destination | Rule |
| --- | --- | --- |
| Ruling | `docs/adr/NNNN-slug.md` | ~10 dense lines; Status line with date + first-hand source |
| State | `docs/STATE.md` in place | refresh `as-of`; if >60 lines, distill the ledger first |
| Lesson | the repo's lessons file | only reusable ones; second occurrence must become structure |
| Unfinished handoff | `.scratch/handoff/` one page | fragile; never enters `docs/` |

Empty lists are written as "none". A pure-docs session's valid distill is one
line: the as-of refresh. Freeze check: no new untracked dated narrative in
`docs/` root without a ledger entry.

Reap is distill's outbound half: delete handoffs this session consumed, and
self-check STATE's line budget. The full decay pass (superseded ADRs, folded
lessons, stale handoffs, anchor-rot list) runs inside audit — see
`references/reap.md`.

**Done when:** every candidate is placed or has a written reason; STATE's
as-of points at the latest code commit (or HEAD for docs-only sessions);
consumed handoffs are deleted; a ≤6-line summary is given.

## Audit (on demand)

Walk `docs/` against the trust hierarchy: dated narratives cited as current
facts anywhere, STATE staleness, ADRs contradicting code, lessons that
recurred without structuralization. Then the mechanical passes — anchor-rot
check and full reap scan (`references/reap.md`) — emitted as one batch
proposal list; execute only after owner confirmation. Report with evidence
anchors. Narrative is fixed by re-anchoring, never rewritten; active-layer
errors are corrected or retired in place.

**Done when:** every checked doc has a verdict; violations carry a proposed
minimal fix; the rot list is empty or re-anchored; the reap proposal is
approved-and-executed or deferred with a reason.

## Bootstrap (repo without the convention)

Interview the repo: what counts as real verification artifacts (tiers), which
paths are safety-critical, module layout. Write `AGENTS.md` (five-level trust
hierarchy + session protocol) and `docs/STATE.md` skeleton (`as-of: <HEAD>`,
four sections: where / next / open rulings / long-term) from
`assets/templates/`, distilled from `git log --oneline -20`.

**Done when:** both files exist, as-of == HEAD, the owner accepts the
convention.
