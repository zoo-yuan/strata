# Review gate (L4)

Hard gate for safety-critical changes. The project's bootstrap interview
fills the path list (examples from the origin project: enforce behavior,
source selection, writer switchover, downstream consumers, arbitration
state machines, anything bypassing an existing safety check).

1. **Independent review or no merge.** Changes touching the list require
   review by *another model or session* that did not write the change.
   If no reviewer is available: record `BLOCKED: independent review`,
   stay unmerged, keep working on everything else.
2. **Adversarial pass for architecture rulings.** Major design freeze gets
   at least two model families reviewing the same proposal independently;
   disagreements are listed explicitly before the human rules.
3. **Fresh reviewer principle.** Re-reviews go to a new session carrying the
   full brief (original brief + later directives + prior report). Never
   trust a "done" summary where `git status` contradicts it.

Known good pattern: implementer + different-family reviewer is already
multi-model adversarial — the gate just makes it unavoidable instead of
customary.
