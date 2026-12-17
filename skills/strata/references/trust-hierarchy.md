# Trust hierarchy (L0)

Five levels, declared once in the repo's AGENTS.md:

1. **Code + tests = the only ground truth.** Any doc claiming "implemented /
   fixed / verified" is checked against code before being trusted.
2. **docs/STATE.md** — the single current-state entry; freshness verified
   against `git log` via the `as-of:` anchor in its header.
3. **docs/adr/** — rulings (the *why*). Immutable once written; on conflict
   with code, code wins and the ADR gets updated.
4. **Domain glossary** (CONTEXT.md) — shared language, with _Avoid_ counter-
   examples.
5. **Everything dated — dated-prefix docs, handoff chains, html renders,
   `docs/archive/` — is frozen narrative**: default-unread, archaeology
   only, never evidence.

Root cause this kills: stale docs carry no expiry marker, so a fresh agent
cannot tell evidence from narrative unless the entry file tells it. The
pointer's wording *is* the defense.

Optional ledger: a one-time `docs/` verdict table (distilled / active /
durable / archive, one line per doc) gives archaeologists a single entry
point. Static by design — the corpus is frozen.

Two repair attitudes follow from the split. **Frozen narrative is history**:
never rewritten, never deleted — wrong narrative is corrected by a pointer.
**Active layers (STATE / ADR / lessons / handoff) are written for future
sessions**: errors are corrected or retired in place (see reap,
`references/reap.md`). Git keeps history; the active layer keeps truth.
