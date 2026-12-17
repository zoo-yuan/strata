# AGENTS.md — {{PROJECT}} session entry

## Fact trust hierarchy (read this before any doc)

1. **Code + tests = the only ground truth.** Any doc claiming
   "implemented/fixed/verified" is checked against code before trusting.
2. **docs/STATE.md** = single current-state entry; verify freshness with
   `git log --oneline -15` against the `as-of:` anchor.
3. **docs/adr/** = rulings (the why); immutable; on conflict with code,
   code wins and the ADR is updated.
4. **{{GLOSSARY}}** = domain language (with _Avoid_ counter-examples).
5. **All dated docs / handoff chains / html renders / `docs/archive/` =
   frozen narrative**: default-unread, archaeology only, never current-fact
   evidence.
{{LEDGER_LINE}}

## Budgets (reap when exceeded; strata-guard reports them at session start)

- Budgets: STATE<=60 lines; ADR<=30 active; LESSONS<=120 lines; HANDOFF stale>14d

## Session protocol

- **Start:** STATE.md → git log → glossary (if domain-relevant) → code.
- **End (distill, at least one):** update STATE.md in place (refresh as-of);
  new ruling → ADR; new lesson → lessons file; unfinished handoff →
  .scratch/handoff/. Consumed handoffs are deleted. Over budget → run the
  reap/audit pass (proposal list; owner approves once). New dated narratives
  never enter docs/ root.
- **Verification claims** name artifact tier + artifact id; metrics are
  explained (bottleneck + measurement target) in the same sentence.
- **Autonomous runs** (>30min/unattended): exit-condition predicate first,
  decision trail at .scratch/decision-trail/<task>.tsv.
- **Safety-critical paths** ({{SAFETY_PATHS}}): independent review before
  merge; no reviewer → BLOCKED, stay unmerged.
