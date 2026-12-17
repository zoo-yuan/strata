# strata

**Knowledge strata for long-lived AI-collaborative repos.** 知识地层：为长周期 AI 协作仓库而生的知识信任栈。

[English](#what-it-solves) | [中文](#它解决什么问题)

Docs settle into layers by half-life: state (days), reference (months), rulings (years), narrative (one-shot). Git is the geologic timescale. Agents dig through strata only when archaeology is needed — and never mistake a fossil for a living fact.

## What it solves

You develop a production repo with multiple AI sessions over months. Sessions write docs. Docs age. A fresh session reads a stale doc, treats it as fact, and confidently answers the wrong thing. You know this as **fact poisoning** — and you police it by reading everything yourself, until your own context overflows.

strata is the machine layer that polices it for you:

| Layer | Defense | Mechanism |
|---|---|---|
| L0 trust | Stale narrative poisoning new sessions | Five-level trust hierarchy in `AGENTS.md`; code+tests are the only ground truth |
| L1 distill | Knowledge scattering, state drift | One `STATE.md` with an `as-of` commit anchor; end-of-session distill + reap ritual — intake routes knowledge in, reap routes it out (budgets, demotion, rot checks) |
| L2 verify | "Done" ≠ done, green ≠ correct | Real-artifact tiers, verifiable units, explain-the-number |
| L3 audit | Unattended long runs | Exit-condition predicate + decision-trail TSV |
| L4 adversarial | Single-model blind spots | Independent review gate on safety-critical paths |
| L5 structuralize | Lessons recurring | Second occurrence must become structure, not a third admonition |

**What nobody else provides**: pstack disciplines execution, Cairn circulates knowledge — strata is the missing *trust* layer, with machine enforcement (session-start freshness injection, end-of-settle interception), a code-first evidence anchor, and a decay pass (reap: declared budgets, demotion of superseded rulings, anchor-rot checks) so the active layers stay small enough to read.

Synthesized from four sources: production lessons from a safety-critical autonomous-driving planner × [mattpocock/skills] writing theory (context pointers, two loads, completion criteria) × [pstack] execution discipline × [Project Cairn] knowledge flow.

## 它解决什么问题

你用多个 AI 会话长周期开发一个生产仓库。会话写文档，文档会过期；新会话把旧叙事当事实，自信地答错——**事实投毒**。你只能自己通读一切来把关，直到大脑 context 溢出。

strata 替你把关：五级信任层级（代码+测试是唯一事实）、STATE 单点 + as-of 锚、收工蒸馏仪式、真实工件验证、长自主运行审计线、安全攸关独立审查门、教训二次出现必须结构化。开箱带**机器执法**：开局自动注入 STATE 新鲜度报告 + 活跃层体积（corpus）；改了代码没蒸馏，收工时被强制拦截补作业；文档超预算，开局报告直接点名，说 reap 出收割清单，你批准一次后执行。

## Install

**pi** (extension + skill, full enforcement):

```bash
pi install git:github.com/zoooooooyuan/strata
```

**Claude Code / Codex / any Agent Skills harness** (skill + templates, instruction-level):

```bash
git clone https://github.com/zoooooooyuan/strata ~/.agents/skills/strata
# Claude Code: clone to ~/.claude/skills/strata instead
```

For the enforcement layer on Claude Code, see [`ports/claude-code-hooks.md`](ports/claude-code-hooks.md).

Full walkthrough for humans: **[docs/user-101.md](docs/user-101.md)**（用户 101 手册：安装后到底怎么用起来）.

## Three-minute start

1. In your project, tell the agent: **"initialize strata"**. It interviews the repo (artifact tiers, safety-critical paths, module layout) and writes `AGENTS.md` + `docs/STATE.md` from templates — nothing else.
2. Work as usual. On pi, every session starts with a freshness report: *STATE as-of `abc1234` = latest code commit ✓* or *behind 3 code commits — verify against code*.
3. End the session. The agent runs the distill ritual: state → `STATE.md` (as-of refreshed), rulings → `docs/adr/`, lessons → Bitter-Lessons, unfinished handoff → `.scratch/`. On pi, forgetting triggers the settle gate: one forced continuation to finish the ritual.

You read three things, ever: `STATE.md`, the ADR index, new lessons. Narrative is write-only archaeology.

## Boundaries

- No server, no telemetry, no background daemon. Everything runs in your agent sessions.
- No CI lint, no automatic knowledge-base writes, no auto-graduation. Human confirms every promotion.
- Reap proposes; human confirms every demotion and deletion. Nothing leaves git — demotion moves superseded rulings into frozen narrative (`docs/archive/`), it does not erase them.
- The guard extension is pi-native; other harnesses get instruction-level rules (equally honest, less unavoidable).
- strata never moves your existing docs. It declares them frozen narrative and points a ledger at them.

## License

MIT
