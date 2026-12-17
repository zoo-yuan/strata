# Reap (decay pass)

Distill routes knowledge in; reap routes it out. The half-life metaphor is
enforced here: every active layer declares a budget or half-life, and
entries past it are retired — always by proposal, never silently.

## Budgets (declared in AGENTS.md; strata defaults below)

- **STATE.md** ≤ 60 lines — over budget: distill in place (existing rule).
- **docs/adr/** ≤ 30 active rulings — over budget: demote superseded ones.
- **Lessons file** ≤ 120 lines — over budget: fold structuralized entries.
- **.scratch/handoff/** — consumed = delete at distill; unconsumed > 14
  days = reap candidate.

Canonical AGENTS.md line (strata-guard parses it; falls back to defaults):

    - Budgets: STATE<=60 lines; ADR<=30 active; LESSONS<=120 lines; HANDOFF stale>14d

## Micro-reap (tail of every distill)

1. Delete handoffs this session consumed — the consumer knows; no ceremony.
2. STATE budget self-check (≤ 60 lines) — already the distill rule.

Nothing else. Full reap is not a per-session duty.

## Full reap (inside audit, or when the ground report flags budget overflow)

Scan, propose as one batch, execute only after owner confirmation:

| Candidate | Predicate | Action |
| --- | --- | --- |
| Handoff | unconsumed > 14 days | delete (fragile by definition) |
| ADR | `Status: superseded` + decision date > 90 days old | demote to `docs/archive/`, Status → `archived (superseded by NNNN, DATE)` |
| Lesson | status `structuralized(<pointer>)` | fold to one line: `#N · title → structure: <pointer> (folded DATE)` |
| STATE | > 60 lines | distill in place (existing rule) |

Demotion is strata's deletion: nothing leaves git. The file moves from the
rulings layer into frozen narrative (trust level 5, default-unread) — out
of every session's reading path, still on disk for archaeology.

## Anchor-rot check (mechanical part of every audit)

Rulings and lessons carry evidence anchors; anchors are repo-root-relative.

1. Commit anchors (`[0-9a-f]{7,40}`): `git cat-file -e <sha>` must pass.
2. `path:line` anchors: file must exist, line must fall inside the file.

Rot list = anchors that no longer resolve. Fix by re-anchoring (update the
pointer to where the evidence lives now); never edit the ruling text to
make an anchor pass — if the substance is gone, supersede instead.

## Repair attitudes (why reap splits layers)

- **Frozen narrative** is history: never rewritten, never deleted. Wrong
  narrative is corrected by a pointer, not an edit.
- **Active layers** (STATE / ADR / lessons / handoff) are written *for
  future sessions*: errors are corrected or retired **in place**. Keeping a
  wrong ruling active "to preserve history" poisons exactly the sessions
  reap exists to protect. Git keeps history; the active layer keeps truth.

## Human's vote

Reap proposes as one batch list (candidate / predicate / action / evidence);
the owner approves once; the agent executes the approved batch and reports
before/after counts. Autonomous runs: record the proposal in the decision
trail, execute nothing unattended.

**Done when:** every scanned layer has a verdict (inside/outside budget),
the rot list is empty or re-anchored, the proposal is approved-and-executed
or deferred with a reason, and executed actions are reported with counts.
