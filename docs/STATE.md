# STATE — strata

> As-of: `34a9e745dd` (2026-12-16, branch `master`)
> Freshness: `git log --oneline -15 -- .`
> Single current-state entry: refresh in place at session end; never create
> dated state docs. Distill when >~60 lines.

## Where we are

- v0.2.0 (`34a9e745dd`, unreleased): reap decay pass landed — per-layer
  budgets (STATE 60 ln / ADR 30 / lessons 120 ln / handoff 14 d), micro-reap
  (consumed handoffs) at every distill, full reap scan + anchor-rot check in
  audit, demotion to docs/archive/ as the only retirement primitive; guard
  session_start reports corpus size (budgets parsed from the AGENTS.md
  Budgets line). Fixed latent locate() bug: root-level docs/STATE.md made
  the freshness pathspec silently always-fresh. Verified at tier 2 (tsc
  strict + 4-case e2e harness incl. freshness regression). Convention
  rooted in this repo as of this STATE — dogfooding starts here.

## Next

1. Push `8e86109..HEAD` to origin (SSH fetch timed out earlier; HTTPS works
   — retry push, or switch remote to HTTPS).
2. Tier-3 verification: live pi session in an adopting repo — ground report
   with corpus line + one-shot settle gate still fire after the moduleRel fix.

## Open rulings

- Reap never deletes: demotion to docs/archive/ (frozen narrative) is the
  retirement primitive; human approves the batch list once (2026-12-16,
  implemented in 34a9e745dd).
- Periodicity without daemon: every-session micro-reap + budget-triggered
  full reap + always-on corpus visibility; no CI lint, by boundary.
- Guard stays cheap: freshness + corpus only, at session_start; rot/decay
  checks stay instruction-level inside audit.

## Long-term / known issues

- Anchor-rot detection is instruction-level (audit step), not machine-checked
  — candidate future guard point after observed drift.
- claude-code port mirrors the corpus line with default budgets (no
  AGENTS.md parsing in the shell script).
- Dogfooding is one session old; budgets (30 ADR / 120 ln) are untested
  guesses until a first full reap actually runs.
