# Structuralize & graduate (L5)

1. **Encode lessons in structure.** When the same lesson appears a second
   time, it must become structure — a check item, a script, a tool, a
   convention line. The lessons file records the structuralized result, not
   a third admonition. (Precedent: a "narrative drift" incident became a
   session-guard extension; a "stale .so mtime" artifact became an
   environment check line.) Mark the entry's status
   `structuralized(<pointer>)`; the next full reap folds it to a one-line
   pointer (see `references/reap.md`).

2. **Formal verification, surgically.** For safety-critical invariants tests
   cannot reach (concurrent source selection, state-machine liveness,
   switchover atomicity): small TLA+/Lean models that name the source lines
   they follow. Never formalize the whole system.

3. **Graduate across projects.** Lessons that reach cross-project generality
   are promoted — by explicit owner confirmation — out of the project into
   a shared/public skill collection. Graduation strips project specifics and
   adds context, applicability conditions, provenance. The project keeps a
   pointer. Nothing graduates automatically.

4. **Human's vote.** Ruling sign-off, production-phase flips, irreversible
   operations, graduation scope, and SOP amendments are never the agent's
   call. Multi-step human-only procedures become wizard scripts (stage-by-
   stage confirmation, idempotent writes); humans follow scripts, not
   memory.
