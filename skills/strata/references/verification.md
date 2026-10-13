# Verification discipline (L2)

Four rules for any work claimed "done / fixed / verified":

1. **Real artifact, not proxy.** "Compiles / tests green" is not evidence.
   Define artifact tiers per project (e.g. offline replay → visual diff →
   production logs; web: screenshot → e2e → canary). A verification claim
   names its tier and artifact (bag id, diff image, log path).
2. **Verifiable units.** Split work into units that each end in an executable
   check; verify each before stacking the next. A unit fits in one commit.
3. **Assert behavior, not implementation.** Every test names the defect it
   catches. A test that cannot name one is decoration — green ≠ correct.
4. **Explain the number.** Any reported metric answers in the same sentence:
   what limits it (bottleneck) and whether it measured what you think
   (measurement target). Numbers without explanations get challenged.

Failure mode these kill: "green does not mean correct" — suites passing while
behavior is wrong because assertions tracked implementation, and performance
claims that measured the wrong thing.

Enforcement is instruction-level by default; escalate to a machine gate only
after observed drift (guard pre-commit checks are a known future point).
