# AGENTS.md — strata session entry

This repo is the strata package source itself (skill + guard + templates).
Adopting repos generate their own AGENTS.md from
`skills/strata/assets/templates/AGENTS.md` — never edit that template to
suit this repo's specifics.

## Fact trust hierarchy (read this before any doc)

1. **Code + tests = the only ground truth.** Any doc claiming
   "implemented/fixed/verified" is checked against code before trusting.
2. **docs/STATE.md** = single current-state entry; verify freshness with
   `git log --oneline -15` against the `as-of:` anchor.
3. **docs/adr/** = rulings (the why); immutable; on conflict with code,
   code wins and the ADR is updated.
4. **CONTEXT.md** = domain language (with _Avoid_ counter-examples).
5. **All dated docs / handoff chains / html renders / `docs/archive/` =
   frozen narrative**: default-unread, archaeology only, never current-fact
   evidence.
- Ledger: README.md = pitch/install (owner-facing); docs/user-101.md =
  durable user manual; CONTEXT.md = glossary (L4); docs/archive/ = demoted
  rulings (empty). No dated narratives exist in this repo.

## Budgets (reap when exceeded; strata-guard reports them at session start)

- Budgets: STATE<=60 lines; ADR<=30 active; LESSONS<=120 lines; HANDOFF stale>14d
- Lessons destination: docs/Bitter-Lessons.md (created on first lesson).

## Session protocol

- **Start:** STATE.md → git log → glossary (if domain-relevant) → code.
- **End (distill, at least one):** update STATE.md in place (refresh as-of);
  new ruling → ADR; new lesson → docs/Bitter-Lessons.md; unfinished handoff →
  .scratch/handoff/. Consumed handoffs are deleted. Over budget → run the
  reap/audit pass (proposal list; owner approves once). New dated narratives
  never enter docs/ root.
- **Verification claims** name artifact tier + artifact id; metrics are
  explained (bottleneck + measurement target) in the same sentence.
  Tiers for this repo: (1) `tsc --strict --noEmit` on the guard; (2) e2e
  mock-harness run (node --experimental-strip-types driving session_start /
  settle against temp git repos, real git/find/cat exec); (3) live pi
  session in an adopting repo showing ground report + one-shot settle gate.
- **Autonomous runs** (>30min/unattended): exit-condition predicate first,
  decision trail at .scratch/decision-trail/<task>.tsv.
- **Safety-critical paths** (extensions/strata-guard.ts — machine gate that
  fires in every adopting session; skills/strata/SKILL.md frontmatter
  description — the dispatch surface; skills/strata/assets/templates/ —
  copied verbatim into adopting repos): independent review before merge;
  no reviewer → BLOCKED, stay unmerged.
