/**
 * strata-guard — machine enforcement for the strata knowledge convention.
 *
 * Convention (declared by the repo's AGENTS.md; this extension only checks):
 *   - docs/STATE.md is the single current-state entry, header carries
 *     `As-of: <commit>` anchor
 *   - sessions that change code must distill before settling
 *
 * Behavior:
 *   session_start        locate the convention root, compute STATE freshness
 *                        (code commits only; docs/ and .scratch/ and *.md
 *                        excluded), inject a grounding report + UI notice;
 *                        also report active-layer corpus size (budgets parsed
 *                        from AGENTS.md, strata defaults otherwise) — overflow
 *                        flags the reap/audit decay pass (references/reap.md)
 *   agent_before_settle  if this run changed code files but STATE.md was not
 *                        touched, chain one reminder continuation (once per
 *                        session, baseline-diffed so pre-existing WIP from
 *                        other sessions never false-fires)
 *
 * Repos without docs/STATE.md stay completely silent. Zero cost.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const CODE_EXT =
  /\.(cc|h|cpp|hpp|c|py|proto|bzl|js|ts|tsx|sh|java|go|rs|launch|dag|conf|yaml|yml|toml|cmake|sql)$/i;
const CODE_BASENAMES = new Set(["BUILD", "CMakeLists.txt", "package.json", "WORKSPACE"]);

interface StateInfo {
  repoRoot: string;
  stateRel: string;
  moduleRel: string;
  asOf: string | null;
}

type Exec = (
  cmd: string,
  args: string[],
  opts?: { cwd?: string; timeout?: number }
) => Promise<{ stdout: string; stderr: string; code: number }>;

async function run(exec: Exec, cwd: string, ...args: string[]): Promise<string> {
  const r = await exec("git", args, { cwd, timeout: 15000 });
  if (r.code !== 0) throw new Error(`git ${args[0]}: ${r.stderr.trim()}`);
  return r.stdout;
}

/** Nearest docs/STATE.md to cwd; null when the repo has no convention. */
async function locate(exec: Exec, cwd: string): Promise<StateInfo | null> {
  let repoRoot: string;
  try {
    const r = await exec("git", ["rev-parse", "--show-toplevel"], { cwd, timeout: 10000 });
    if (r.code !== 0) return null;
    repoRoot = r.stdout.trim();
  } catch {
    return null;
  }

  const candidates = new Set<string>();
  try {
    const tracked = await exec("git", ["ls-files", "--", "*docs/STATE.md"], {
      cwd: repoRoot,
      timeout: 15000,
    });
    if (tracked.code === 0)
      tracked.stdout
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((l) => candidates.add(`${repoRoot}/${l}`));
  } catch {
    /* ignore */
  }
  try {
    const found = await exec(
      "find",
      [".", "-maxdepth", "6", "-type", "f", "-path", "*/docs/STATE.md", "-not", "-path", "./.git/*"],
      { cwd: repoRoot, timeout: 20000 }
    );
    if (found.code === 0)
      found.stdout
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .forEach((l) => candidates.add(`${repoRoot}/${l.replace(/^\.\//, "")}`));
  } catch {
    /* ignore */
  }
  if (candidates.size === 0) return null;

  let best: string | null = null;
  let bestLen = -1;
  for (const c of candidates) {
    const len = commonPrefixLen(c, cwd);
    if (len > bestLen) {
      bestLen = len;
      best = c;
    }
  }
  if (!best) return null;

  const stateRel = best.slice(repoRoot.length + 1);
  const moduleRel = stateRel.replace(/(?:^|\/)docs\/STATE\.md$/, "") || ".";
  let asOf: string | null = null;
  try {
    const cat = await exec("cat", [best], { cwd: repoRoot, timeout: 5000 });
    const m = cat.stdout.match(/As-of:\s*`?([0-9a-f]{7,40})/);
    asOf = m ? m[1] : null;
  } catch {
    /* ignore */
  }
  return { repoRoot, stateRel, moduleRel, asOf };
}

function commonPrefixLen(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a[i] === b[i]) i++;
  return i;
}

function classify(porcelain: string, stateRel: string) {
  const codeChanged: string[] = [];
  let stateChanged = false;
  for (const line of porcelain.split("\n")) {
    if (!line.trim()) continue;
    const paths = line
      .slice(3)
      .split(" -> ")
      .pop()!
      .replace(/"/g, "")
      .trim();
    if (paths === stateRel) {
      stateChanged = true;
      continue;
    }
    if (paths.startsWith(".scratch/") || paths.startsWith(".git")) continue;
    if (paths.startsWith("docs/") || paths.endsWith(".md")) continue;
    const base = paths.split("/").pop()!;
    if (CODE_EXT.test(paths) || CODE_BASENAMES.has(base)) codeChanged.push(paths);
  }
  return { codeChanged, stateChanged };
}

async function codeCommitsSince(
  exec: Exec,
  info: StateInfo
): Promise<{ ok: boolean; lines: string[] }> {
  if (!info.asOf) return { ok: false, lines: [] };
  const pathspecs =
    info.moduleRel === "."
      ? [":!docs", ":!.scratch", ":!*.md"]
      : [info.moduleRel, `:!${info.moduleRel}/docs`, `:!${info.moduleRel}/.scratch`, ":!*.md"];
  try {
    const out = await run(exec, info.repoRoot, "log", "--oneline", `${info.asOf}..HEAD`, "--", ...pathspecs);
    return { ok: true, lines: out.split("\n").filter(Boolean) };
  } catch {
    return { ok: false, lines: [] };
  }
}

interface Budgets {
  state: number;
  adr: number;
  lessons: number;
  handoffStaleDays: number;
}

const DEFAULT_BUDGETS: Budgets = { state: 60, adr: 30, lessons: 120, handoffStaleDays: 14 };

/** Parse the canonical Budgets line from AGENTS.md; unknown fields keep defaults. */
function parseBudgets(text: string): Budgets {
  const budgets = { ...DEFAULT_BUDGETS };
  const num = (re: RegExp): number | null => {
    const m = text.match(re);
    return m ? parseInt(m[1], 10) : null;
  };
  const state = num(/STATE\s*<=?\s*(\d+)/i);
  const adr = num(/ADR\s*<=?\s*(\d+)/i);
  const lessons = num(/LESSONS\s*<=?\s*(\d+)/i);
  const stale = num(/HANDOFF\s*stale\s*>\s*(\d+)/i);
  if (state !== null) budgets.state = state;
  if (adr !== null) budgets.adr = adr;
  if (lessons !== null) budgets.lessons = lessons;
  if (stale !== null) budgets.handoffStaleDays = stale;
  return budgets;
}

async function readFileLines(exec: Exec, root: string, rel: string): Promise<number | null> {
  try {
    const r = await exec("cat", [rel], { cwd: root, timeout: 5000 });
    if (r.code !== 0) return null;
    return r.stdout.replace(/\n$/, "").split("\n").length;
  } catch {
    return null;
  }
}

async function countFiles(exec: Exec, root: string, dir: string): Promise<number> {
  try {
    const r = await exec("find", [dir, "-maxdepth", "1", "-type", "f"], { cwd: root, timeout: 5000 });
    if (r.code !== 0) return 0;
    return r.stdout.split("\n").filter(Boolean).length;
  } catch {
    return 0;
  }
}

/** Active-layer corpus size vs budgets (references/reap.md). */
async function corpusSection(exec: Exec, info: StateInfo): Promise<{ line: string; over: boolean }> {
  const join = (x: string) => (info.moduleRel === "." ? x : `${info.moduleRel}/${x}`);
  let budgets = { ...DEFAULT_BUDGETS };
  try {
    const ag = await exec("cat", [join("AGENTS.md")], { cwd: info.repoRoot, timeout: 5000 });
    if (ag.code === 0) budgets = parseBudgets(ag.stdout);
  } catch {
    /* defaults */
  }

  const parts: string[] = [];
  let over = false;

  const stateLines = await readFileLines(exec, info.repoRoot, info.stateRel);
  if (stateLines !== null) {
    const bad = stateLines > budgets.state;
    over ||= bad;
    parts.push(`STATE ${stateLines}/${budgets.state} ln${bad ? "⚠" : ""}`);
  }

  const adr = await countFiles(exec, info.repoRoot, join("docs/adr"));
  const adrBad = adr > budgets.adr;
  over ||= adrBad;
  parts.push(`ADR ${adr}/${budgets.adr}${adrBad ? "⚠" : ""}`);

  const handoff = await countFiles(exec, info.repoRoot, join(".scratch/handoff"));
  const handoffBad = handoff >= 5;
  over ||= handoffBad;
  parts.push(`handoff ${handoff}${handoffBad ? "⚠" : ""}`);

  let lessons: number | null = null;
  try {
    const found = await exec(
      "find",
      [join("docs"), "-maxdepth", "1", "-type", "f", "(", "-iname", "*lesson*", "-o", "-iname", "*bitter*", ")"],
      { cwd: info.repoRoot, timeout: 5000 }
    );
    const first = found.code === 0 ? found.stdout.split("\n").filter(Boolean)[0] : undefined;
    if (first) lessons = await readFileLines(exec, info.repoRoot, first);
  } catch {
    /* n/a */
  }
  if (lessons !== null) {
    const bad = lessons > budgets.lessons;
    over ||= bad;
    parts.push(`lessons ${lessons}/${budgets.lessons} ln${bad ? "⚠" : ""}`);
  } else {
    parts.push("lessons n/a");
  }

  return { line: `corpus: ${parts.join(" · ")}`, over };
}

export default function (pi: ExtensionAPI) {
  let intercepted = false;
  let baseline: Set<string> | null = null;

  const snapshot = (porcelain: string) =>
    new Set(porcelain.split("\n").filter((l) => l.trim()));

  pi.on("session_start", async (_event, ctx) => {
    intercepted = false;
    const info = await locate(pi.exec, ctx.cwd);
    baseline = null;
    if (info) {
      try {
        baseline = snapshot(await run(pi.exec, info.repoRoot, "status", "--porcelain"));
      } catch {
        /* ignore */
      }
    }
    if (!info) return;

    let report: string;
    let short: string;
    let level: "info" | "warning" = "info";

    if (!info.asOf) {
      report = `[strata ground] ${info.stateRel} has no As-of anchor — add \`As-of: <commit>\` to enable freshness checks.`;
      short = "strata: STATE missing As-of anchor";
      level = "warning";
    } else {
      const { ok, lines } = await codeCommitsSince(pi.exec, info);
      if (!ok) {
        report = `[strata ground] ${info.stateRel} (as-of ${info.asOf.slice(0, 9)}) cannot be verified against history (rebase?) — recalibrate the anchor.`;
        short = "strata: STATE as-of unverifiable";
        level = "warning";
      } else if (lines.length === 0) {
        report = `[strata ground] ${info.stateRel} as-of ${info.asOf.slice(0, 9)} = latest code commit ✓ state is trustworthy.`;
        short = "strata: STATE fresh ✓";
      } else {
        const titles = lines.slice(0, 5).map((l) => "  " + l).join("\n");
        const more = lines.length > 5 ? `\n  …${lines.length} total` : "";
        report = `[strata ground] ${info.stateRel} as-of ${info.asOf.slice(0, 9)}, ${lines.length} code commits since:\n${titles}${more}\nCode and git log are authoritative; STATE entries from before these commits need re-verification.`;
        short = `strata: STATE behind by ${lines.length} code commits`;
        level = "warning";
      }
    }

    const corpus = await corpusSection(pi.exec, info);
    report += `\n[strata ground] ${corpus.line}`;
    if (corpus.over) {
      report += "\n[strata ground] Active layers over budget — run the strata audit / reap pass (proposal list; owner approves once).";
      level = "warning";
      short += " · corpus over budget";
    }

    pi.sendMessage({ customType: "strata-ground-report", content: report, display: true });
    if (ctx.hasUI) ctx.ui.notify(short, level);
  });

  pi.on("agent_before_settled", async (event, ctx) => {
    if (event.outcome !== "completed" || intercepted) return;
    const info = await locate(pi.exec, ctx.cwd);
    if (!info) return;

    let status: string;
    try {
      status = await run(pi.exec, info.repoRoot, "status", "--porcelain");
    } catch {
      return;
    }
    if (!status.trim()) return;

    const current = snapshot(status);
    const delta = [...current].filter((l) => !baseline?.has(l));
    const { codeChanged, stateChanged } = classify(delta.join("\n"), info.stateRel);
    if (codeChanged.length === 0 || stateChanged) return;

    intercepted = true;
    if (ctx.hasUI)
      ctx.ui.notify(
        `strata: settle gate — ${codeChanged.length} code change(s) undistilled, requesting the ritual`,
        "warning"
      );

    return {
      entries: [
        {
          type: "custom_message" as const,
          customType: "strata-settle-reminder",
          content: `[strata settle gate] This run changed ${codeChanged.length} code file(s) (e.g. ${codeChanged[0]}) but ${info.stateRel} was not updated — the distillation duty is unfinished (see AGENTS.md session protocol). Call the Skill tool with "strata" now (state→STATE, rulings→ADR, lessons→lessons file, handoff→.scratch/handoff/), then settle.`,
          display: true,
        },
      ],
      continue: true,
    };
  });
}
