# Port: Claude Code enforcement (SessionStart / Stop hooks)

The pi extension gives strata machine enforcement. On Claude Code the same
two gates can be replicated with hooks — instruction-level honesty, machine
schedulability.

## Session-start grounding

`.claude/settings.json`:

```json
{
  "hooks": {
    "SessionStart": [{ "hooks": [{ "type": "command", "command": "bash .claude/strata-ground.sh" }] }]
  }
}
```

`.claude/strata-ground.sh` (stdout of a SessionStart hook enters context):

```bash
#!/usr/bin/env bash
root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
state=$(git -C "$root" ls-files -- '*docs/STATE.md' | head -1)
[ -n "$state" ] || exit 0
asof=$(grep -oP 'As-of:\s*`?\K[0-9a-f]{7,40}' "$root/$state" | head -1)
[ -n "$asof" ] || { echo "[strata ground] $state has no As-of anchor."; exit 0; }
n=$(git -C "$root" log --oneline "$asof..HEAD" -- . ':!docs' ':!.scratch' ':!*.md' 2>/dev/null | wc -l)
if [ "$n" -eq 0 ]; then
  echo "[strata ground] $state as-of ${asof:0:9} = latest code commit ✓ state trustworthy."
else
  echo "[strata ground] $state as-of ${asof:0:9} — $n code commits since. Code wins; re-verify STATE entries."
fi
modroot=$(dirname "$(dirname "$state")")
corpus="STATE $(wc -l < "$root/$state") ln"
[ -d "$root/$modroot/docs/adr" ] && corpus="$corpus · ADR $(ls "$root/$modroot/docs/adr"/*.md 2>/dev/null | wc -l)"
[ -d "$root/$modroot/.scratch/handoff" ] && corpus="$corpus · handoff $(find "$root/$modroot/.scratch/handoff" -maxdepth 1 -type f 2>/dev/null | wc -l)"
echo "[strata ground] corpus: $corpus (budgets in AGENTS.md; over budget → run reap/audit)"
```

## Settle gate

A `Stop` hook that exits 2 with a reason on stderr blocks settlement once
Claude tries to end its turn. Keep a one-shot flag under .git/ to avoid
loops:

```json
{ "hooks": { "Stop": [{ "hooks": [{ "type": "command", "command": "bash .claude/strata-gate.sh" }] }] } }
```

`.claude/strata-gate.sh`:

```bash
#!/usr/bin/env bash
root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
flag="$root/.git/strata-gate-fired"
state=$(git -C "$root" ls-files -- '*docs/STATE.md'; git -C "$root" status --porcelain | grep -oP '\S*docs/STATE\.md$') 
state=$(echo "$state" | head -1); [ -n "$state" ] || exit 0
[ -f "$flag" ] && exit 0
touched=$(git -C "$root" status --porcelain | grep -P '\.(cc|h|cpp|py|proto|bzl|ts|js|go|rs)\b|BUILD' | grep -vP 'docs/|\.md$|\.scratch/' | head -3)
[ -z "$touched" ] && exit 0
stat_changed=$(git -C "$root" status --porcelain | grep -P "docs/STATE\.md$" | head -1)
[ -n "$stat_changed" ] && exit 0
touch "$flag"
echo "strata settle gate: code changed but STATE.md untouched — run the strata distill skill (state→STATE, rulings→ADR, lessons), then finish." >&2
exit 2
```

Clear the flag at SessionStart (add `rm -f "$root/.git/strata-gate-fired"` to
the ground script) so each session gets exactly one interception, matching
the pi extension's once-per-session semantics.
