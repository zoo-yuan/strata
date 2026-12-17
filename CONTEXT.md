# CONTEXT — strata glossary

Names the concepts strata's design discussions keep reaching for.

- **Strata** — knowledge layers settled by half-life: state (days), reference (months), rulings (years), narrative (one-shot). Git is the geologic timescale.
- **Convention root** — nearest ancestor holding both AGENTS.md and docs/STATE.md; its AGENTS.md is the placement authority.
- **Trust hierarchy** — five levels: code+tests > STATE > ADR > glossary > frozen narrative.
- **As-of anchor** — the commit hash in STATE.md's header; freshness = no code commits between it and HEAD (docs commits don't count).
- **Distill** — end-of-session routing of output into durable layers; a valid minimal distill is one as-of line.
- **Settle gate** — machine interception when a run changed code but skipped distillation; once per session.
- **Artifact tier** — project-specific ladder of real verification artifacts (replay → visual diff → production logs, etc.).
- **Decision trail** — per-run TSV (ts/phase/decision/why/evidence/result); evidence is a pointer.
- **Graduate** — promote a cross-project lesson out of the repo, by explicit owner confirmation.
- **Wizard** — bash script walking a human through human-only steps; humans follow scripts, not memory.
- **Guard** — strata-guard, the pi extension implementing grounding, the settle gate, and corpus-size reporting.
- **Reap** — the decay pass: budgets, TTLs, demotion of superseded rulings, folding of structuralized lessons; proposes, human approves once.
- **Budget** — declared caps for active layers (AGENTS.md Budgets line): STATE ≤60 ln, ADR ≤30 active, lessons ≤120 ln, handoff stale >14 d.
- **Anchor rot** — evidence anchors (file:line / commit) that no longer resolve; audit's mechanical check, fixed by re-anchoring.
- **Demote (archive)** — reap's deletion: move a superseded ADR into `docs/archive/` (frozen narrative); nothing leaves git.
