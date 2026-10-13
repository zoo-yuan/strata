# Autonomous-run audit (L3)

For sessions expected to run >30 minutes, multi-phase, or unattended
("check it tomorrow morning"):

1. **Exit condition first.** Write a checkable predicate before the first
   iteration (tests green / all N tickets closed / docs landed). A plateau is
   not a stop; never relax the predicate to declare victory.
2. **Decision trail.** Maintain `.scratch/decision-trail/<task>.tsv`:
   `ts / phase / decision / why / evidence / result`. Evidence is a pointer
   (commit, file:line, artifact id), never prose. Log decision points and
   checkpoints, not every action. Local by default; commit when the result
   needs an auditable trail.
3. **Mid-run boundary.** Reversible problems (broken script, related small
   bug, tooling failure) — fix yourself, log a row. Irreversible actions
   (shared-branch force-push, production ops, data deletion) — stop and
   surface. Genuine dead ends — report honestly, no spinning.
4. **Two tracks.** Tactical: advance the predicate. Strategic: fix the
   environment along the way (broken skill, ambiguous AGENTS line, missing
   check) — improvements route to the environment, not to the next
   admonition.
5. **Run boundary.** One session = one run. A new session's first row is
   `phase=start` noting the previous run's time range; parallel runs never
   write one file.
