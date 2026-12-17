# strata 用户 101 手册（给人看的上手指南）

> 本文回答一个问题：**装完之后，到底怎么用起来？**（含"agent 怎么知道 strata
> 存在"的机制解释与真实切换案例。）

## 0. 核心机制：agent 怎么知道 strata 在哪？

你不需要"告诉" agent strata 在哪。harness（pi / Claude Code / Codex）启动时
会**扫描技能目录和已装包**，把每个技能的 `名字 + 描述 + 路径` 注入 system
prompt——这就是广告位。当任务匹配描述（比如你说"收工了蒸馏一下"），模型自己
去那个路径读 `SKILL.md` 并执行。你说的 "initialize strata" 之所以有效，是
因为 SKILL.md 的 description 里写了 bootstrap 触发词。

**前提只有一个**：strata 出现在 harness 的扫描范围内（见下表）。

## 1. 安装（选你的 harness，一行）

| Harness | 命令 | 扫描范围 |
|---|---|---|
| **pi**（完整执法） | `pi install git:github.com/zoooooooyuan/strata`（本地开发用 `pi install ~/labs-z/vibe_projects/strata`） | 包清单里的 skills/ + extensions/，写入 `~/.pi/agent/settings.json` |
| **Claude Code** | `git clone https://github.com/zoooooooyuan/strata ~/.claude/skills/strata` | `~/.claude/skills/` |
| **Codex / 其他** | clone 到 `~/.agents/skills/strata` | `~/.agents/skills/` |

装完重启会话（pi 里 `/reload`）。验证：pi 看 `pi list`；其他 harness 直接对
agent 说 "list your skills" 看有没有 strata。

## 2. 首次使用：在**没有**约定的仓库里

对这个仓库的 agent 说：**"initialize strata"**。它会：

1. 采访三件事：验证工件分几档（如：回放→可视化对拍→生产日志）？哪些路径
   安全攸关？模块怎么摆？
2. 从模板写两个文件：`AGENTS.md`（信任层级+会话协议）+ `docs/STATE.md`
   （骨架，as-of=当前 HEAD，从 git log 蒸馏初版）
3. **其余一律不动**——旧文档原地冻结为叙事，不搬家。

你确认采纳，约定即生效。（**已有约定的仓库跳过此步**——比如 rinova。）

## 3. 日常循环（装好之后你什么都不用记）

| 时刻 | 发生什么 | 你做什么 |
|---|---|---|
| 开会话 | pi 用户自动收到接地报告：`STATE as-of xxx = 最新代码提交 ✓` 或 `落后 N 个代码提交` | 不用做任何事；落后时心里对 STATE 打折 |
| 干活 | agent 按信任层级行事：dated 文档=叙事≠证据 | 正常工作 |
| 收工 | agent 跑蒸馏仪式（状态→STATE / 裁决→ADR / 教训→lessons / 交接→.scratch） | 看一眼 ≤6 行蒸馏摘要 |
| 忘了蒸馏 | pi 用户被 settle gate 拦截，强制补一次 | 无感（这是重点） |
| 接地报告出现 corpus ⚠ | 活跃层超预算：STATE/ADR/lessons 堆积或 handoff 未消费 | 说 "reap"（或 "audit docs"）；agent 出收割清单，你批准一次，它执行 |

## 4. 你的阅读纪律（人的减负）

只读三样：`docs/STATE.md`（1 页）、ADR 索引（每份 10 行）、新 lessons。
叙事文档对你是 write-only，考古才读，入口是台账（若有）。

这个承诺靠预算守得住：AGENTS.md 里声明各活跃层预算（默认 STATE ≤60 行、
ADR ≤30 份、lessons ≤120 行、handoff >14 天未消费进收割清单），开局接地
报告直接报 corpus 体积，超预算点名。收割（reap）不删历史：superseded 的
ADR 降级进 `docs/archive/`（冻结叙事层，默认不读），已结构化的 lesson
折叠成一行指针——文件还在 git 里，活跃层瘦身。所有删除/降级都是清单制：
agent 提案，你批准一次，agent 执行。

## 5. 真实切换案例：rinova（2026-10-12 执行）

rinova 早于 strata 存在约定（手搓版：sk-docs-distill + docs-hygiene）。
切换三步：

```bash
pi install ~/labs-z/vibe_projects/strata          # ① 装包（skills+extension 一体）
rm ~/.pi/agent/skills/sk-docs-distill             # ② 摘旧 skill 软链
rm ~/.pi/agent/extensions/docs-hygiene.ts         # ③ 摘旧扩展软链（防双重拦截）
# 重启 pi；新会话即由 strata-guard 执法
```

不装 pi 的项目（Claude Code 等）：§1 的 clone 命令即可，执法层选配
（`ports/claude-code-hooks.md`）。

## 6. 回滚

```bash
pi remove ~/labs-z/vibe_projects/strata   # 或 git: 源
```

约定文件（AGENTS.md/STATE.md）是**你的仓库资产**，与包无关——卸载 strata
只失去执法与仪式指引，知识分层仍然成立。

## 7. 故障排查

| 症状 | 原因与解法 |
|---|---|
| 说 "initialize strata" 没反应 | 技能不在扫描范围：检查 §1 安装 + 重启/`/reload`；或用显式命令 `/skill:strata`（pi） |
| 没看到开局接地报告 | 非 pi harness（指令级，无自动注入）；或该仓库无 docs/STATE.md（guard 静默） |
| STATE 落后误报 | as-of 锚是否指向了被 rebase 掉的提交 → 重刷 as-of |
| 收工没被拦截 | 本会话已拦过一次（防循环）；或改的全是 docs/*.md（不算代码变更，设计如此） |
| ADR / lessons 越堆越多，"只读三样"快破产 | 活跃层没有出口。说 "reap"：superseded 满 90 天降级进 docs/archive/（不删，git 有史）、已结构化 lesson 折叠一行、>14 天未消费 handoff 删除——清单制，批准后执行 |
