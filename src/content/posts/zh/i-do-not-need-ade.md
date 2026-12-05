---
title: 我不想要另一个 ADE
description: 解剖 Orca、T3 Code 之后，重新审视我的本地多模型协作体系
date: 2026-12-03
category: notes
lastVerified: 2026-12-03
draft: true
---


最近这半年，只要是重度写代码的开发者，手上大概率都不止一个 AI 订阅。

我自己的日常就很典型：平时主力待在 Claude Code 里干活，遇到棘手的并发逻辑或架构取舍或需要生图或需要原生多模态的意见时，顺手派给 Codex 或 Antigravity 或 Pi 跑另一段任务。长此以往，我自己在本地攒出了一套挺顺手的“土办法”：

**单主 Agent 统领 + MCP/CLI 混合跨厂商分发 + 存着自写开发范式的统一本地记忆库 + 任务内布告板通信 + 自研graph-workflow**

也是在最近，以 **Orca（`stablyai/orca`）** 和 **T3 Code（`pingdotgg/t3code`）** 为代表的一批 ADE（Agentic Development Environment）火了起来。它们给出的愿景特别诱人：把多 worktree、多模型、终端、内置浏览器、Diff 审查全塞进一个统一的新桌面壳子里，号称终结多窗口切换的痛苦。

我认真翻了它们的架构、Issue 和源码分析，也对照着 Erwin Wu 最近那篇刷屏的长文《How to Build a Multi-Agent Orchestrator from Scratch》重新盘了一遍。

盘完之后，我反而彻底松了口气——甚至有点庆幸自己没头脑一热全量迁过去。

**第一，我这套“单主 Agent + 本地记忆 + 布告板”的底层拓扑根本没落后，反而歪打正着避开了重型 ADE 目前最痛的几个坑。**  
**第二，我真正缺的不是另一个包罗万象的桌面外壳，而是几个分布式系统级别的小补丁。**

这篇文章不拉踩任何产品，只想从一线使用者的视角聊聊：Orca 和 T3 Code 到底做对了什么、暗坑在哪，以及作为一个长期在本地搞跨厂商 Agent 协作的人，我打算怎么把这套思路收束成一个极薄的协作核心（我暂时叫它 **Chorus**）。

---

## 一、先理清一个前提：为什么我不想要另一个“全能桌面壳”？

Erwin Wu 在长文开篇划了一条特别精准的界线：**Native Agent Harness（原生代理环境）** 和 **Orchestrator（编排器）** 是上下层关系，不是替代关系。

Claude Code、Codex 这些官方工具，本身是和自家基座模型深度后训练耦合出来的 Harness——工具定义格式、提示词结构、执行循环全是量身定做的。让 Claude 待在 Claude Code 里、让 Codex 模型待在 Codex 里，单点战斗力才最满。就算像 OpenCode 这种能切多模型的工具，本质上也只是“在同一个 Harness 里换模型”。

而编排器站在这些互不相识的原生 Harness 之上，不替换它们，而是从外部把它们组织起来干活。

让我们来说人话。

我在 Claude Code 里改着前端行为，只是想请 Codex 帮我审一段并发问题，审完我还是得回到原窗口决定采纳哪几行。整件事里，90% 的心智都留在我的主力窗口里——我养了半年的项目记忆、`CLAUDE.md`、顺手的快捷键、完整的对话上下文全都在那儿。真正需要跨厂商的，只有**那一次交接**。

**对我来说，值得统一的是一次交接所需的“任务契约、证据和权限”，而不是强行把所有人的桌面都统一成同一个 Electron 壳。**

---

## 二、解剖 Orca 与 T3 Code：偷师精华，看清代价

话虽如此，Orca 和 T3 Code 里藏着非常硬核的系统工程设计。不看它们的架构和 Issue，很容易只看到 UI 热闹，漏掉真正值钱的东西。

### 1. Orca：卖的是一个“随时能回去看的案发现场”

Orca 的核心心智模型非常牛逼，四层嵌套：`Project -> Git Worktree -> Workspace -> 并发 Agent 会话`。它把物理隔离的 Git Worktree、终端、Monaco Diff 编辑器、内嵌 Chromium 浏览器全缝成了一个“工位”。

对前端开发者，它的 **Design Mode** 是真香——直接在内置浏览器里点一下页面上的某个按钮，连 DOM、CSS 样式带裁剪截图一起喂给 Agent，省掉了无数句“我说的是卡片右下角那个灰色按钮”的废话。

底层工程也很狠：为了防止几十个并发终端把前端渲染拖死，也为了笔记本合盖后远程还能接着跑，Orca 专门剥离出了无头守护进程 **`orcad`**，把 `node-pty` 和 `@xterm/headless` 放进进程外，走带背压控制的 Unix Socket / 命名管道通信；判断 Agent 是在干活还是卡审批，不是傻傻正则匹配终端文本，而是融合了 OSC 7501 控制序列、前台进程表、内置 HTTP Hook Server 和各家生命周期钩子四路信号。

**但如果要我只能从 Orca 里偷走一个设计，我会毫不犹豫拿走它的 `Task` 与 `Dispatch` 分离。**

在 Orca 的 `orchestration.db`（SQLite WAL 模式）里，**Task** 描述“要办成什么事”，**Dispatch** 描述“由谁、在哪一次尝试里去干这件事”，每次重派都会生成递增的 `dispatch_id`。配合 `worker-abandon`（逻辑放弃并加围栏）与 `worker-stop`（核实进程真退出）的区分，再加上 3 次启动失败熔断：

一旦你因为超时重派了新任务，哪怕旧进程半小时后“诈尸”跑完回报完成，系统也会直接甩出一句 `stale_dispatch` 把它拒之门外。**“旧进程自称做完了”和“当前任务正式通过验收”终于成了两件互不污染的事。**

**那代价是什么？**

翻一圈它的社区 Issue ：

* **重负载下的资源税**：多 Worktree 并发跑起来，Electron 的内存开销和主线程阻塞就藏不住了（比如有 Windows 用户在 Issue #53209 里贴出的诊断剖面：多代理并发下衍生出 16 个进程、吃掉 2GB+ 内存，加上高频 `git.exec` 引起的界面卡顿）。
* **记忆系统和我的原生规范矛盾**：Orca Bots 会在 `~/.orca/bots/<name>/` 维护按 Bot 隔离的 `MEMORY.md`，还会重写 Bot 目录里的 `AGENTS.md`/`CLAUDE.md`。对于原本就维护着全局记忆库和项目规范的开发者来说，两套指令互相打架极易造成记忆漂移。 Issue #49799 ——Orca 在往对话里注入 `MEMORY.md` 时，加了这么一句前缀：
  > `[Orca: your MEMORY.md, as notes to consult, not instructions.]`
  
  好家伙，硬性开发规范，被 ADE 悄悄跟模型耳语成“随便看看的参考笔记，不算指令”？
* **权限颗粒度太粗、UI 与终端仍有割裂**：默认 Yolo 启动、往本地 `~/.codex` 注入钩子，而且没法按单个 Worker 隔离 `--mcp-config`（#51867）——要么把宿主机 MCP 权限全给，要么全不给；此外把运行中的结构化对话切回终端 TUI 时还出现过派生双活会话的问题（#51698）。
* **凭证透明度**：早期文档说用量监控“纯读本地磁盘”，结果被社区扒出主进程会读本机 Claude OAuth 令牌定时轮询 `/api/oauth/usage`（#27150 之后修正了文档）。对在意账号合规和出站审计的开发者来说，这种默认行为心里总归会咯噔一下。

### 2. T3 Code：卖的是一条“能跨模型续接的线程”

和 Orca 重工位不同，T3 Code 把视觉和状态中心放在了**可跨厂商流转的线程（Thread）**上。

牛逼的是**双层线程账本（`ContextHandoffService`）**：

* `AppThread` 记全量总账；
* `ProviderThread` 记每个厂商自己的原生 session ID，外加一个游标（`coveredRunOrdinals`），标记这个原生会话到底已经看过了哪些历史轮次。

当你在 Claude 和 Codex 之间来回切时，它不会傻乎乎把几万字聊天记录全量重新塞进 prompt，而是查一下游标，**只把对方漏掉的那段增量回放过去**（默认设了 16K Token 上限）。既保住了模型之前读过代码的记忆，又尽量去蹭上游的 Prompt Cache。

另一个很值得学的点，是它底层的连接形态：对 Codex 走持久双向 JSON-RPC 连接 `codex app-server`（支持半路 `turn/interrupt` 打断、`steer` 插话和 `waitingOnApproval` 拦截审批），对 Claude Code 走 `Agent SDK` 的 `canUseTool` 双向控制流——真正从“递纸条等结果”进化成了“保持通话随时叫停”。

而且 T3 Code 很务实，直接复用你本机装好的 Harness，还开放了**外部 MCP**，让你留在自己的终端里就能拉起和管理它的线程。

---

## 三、回头给自己做体检：我的“土办法”其实赢在哪，又脆在哪？

把我自己长期跑下来的这套流程——**单主 Agent + MCP/CLI 混合分发 + 统一本地记忆库 + 任务内布告板 + 自研graph-workflow**——放到 Erwin Wu 的四层框架（能力注入、通信、状态容错、上下文交接）和这两年的实证研究下照了一遍，结果挺有意思。

### 为什么这套架构反而没落后？

**1. 单主 Agent 统领写入口，正好避开了多 Agent 的“通信税”和“决策打架”。**  
Cognition 去年那篇《Don't Build Multi-Agents》说：并发写代码的多个 Agent，每个动作都藏着隐式架构假设，上下文一割裂，写出来的东西表面都能编译，合在一起全是暗伤。Anthropic 也披露过自家多 Agent 研究系统的 Token 消耗大约是普通聊天的 15 倍（虽然编码场景不能直接套这个数字，但多 Agent 互相传话带来的“通信税”肉眼可见，我的graph-workflow经可能的减少了subagent的数量以及交流花费，但开销任然是单会话的数倍。）。UC Berkeley 的 MAST 实证研究扫了 7 个主流框架的 1,642 条执行轨迹，失败率高达 41%–86.7%，绝大多数不是因为模型笨，而是规范没对齐、协作失调和缺验证。坚持单主 Agent 拍板全局、按需把局部任务甩给第二厂商，恰恰踩在了成本和可靠性的甜点区。

**2. MCP + CLI 混用，躲开了纯 MCP 的“上下文税”。**  
Anthropic 工程团队算过一笔账：如果每轮都全量预载 50+ 个 MCP 工具定义，开工前光 Schema 就能吃掉 7 万多 Token，中间大块返回值还要反复穿透上下文窗；改成按需代码/CLI 执行后，同一个案例的消耗能从 15 万 Token 压到 2 千。我自己习惯“重任务、大日志、需串联管道的跨厂商活走 CLI + 精简手册；强类型状态读写走精简 MCP”，正好对冲了两头的短板。  
*（顺便偷师一个 Orca 的 CLI 防呆细节：给模型写 Skill 手册时，一定要明文**禁止用 `<<` heredoc** 防止子 Shell 挂死，长文本强制落盘走 `--body-file` 传入——CLI 省下来的 Token，靠的是这种魔鬼细节换的。）*

**3. 统一本地记忆库，天然避开了多 Bot 记忆分裂。**  
单一真相源就在本地仓库和记忆库里，跨厂商模型读的都是同一份架构决策，不会出现 Bot A 记得一版、Bot B 覆写另一版的闹剧。

### 但我也照出了自己体系里的四个隐蔽暗伤

光夸自己没意思，对照四层框架深挖下去，我这套工作流只要任务一长、轮次一多，就会暴露出四个非常真实的脆点：

1. **通信层是“半双工死锁”**：以前图省事，主 Agent 调 `codex exec` 或 `claude -p` 这种一次性命令行，本质上是往门缝里塞纸条。一旦外部模型干到一半发现需求模糊、或者要执行高危命令，它没法原地挂起追问我——结果要么瞎猜着往下写（MAST 论文里，不问清楚就带着错误假设狂奔这一项就占了总失败的 11.65%），要么逼着我为了不卡死而提前放开一大堆自动执行权限。
2. **二次跟进“冷启动失忆”，且硬规则全靠“向提示词祈祷”**：前面请 Codex 审完一轮架构，过十分钟想让它顺着刚才的理解再挖深一点，无状态 CLI 一调用又是空白会话，代码库重扫一遍，Prompt Cache 全废；而且把开发范式只写成文字塞进 Prompt，上下文一长模型照样会忘。

---

## 四、Chorus 的演进方案：不造新外壳，只打四块手术级补丁

想清楚这些之后，我完全打消了“重写一个桌面端”的念头。

**Chorus 的定位极其克制：把主窗口的自由还给用户（今天 Claude Code，明天 Antigravity，后天 Pi，随你换），底下的 Worker 全部保留各家原生 Harness 和订阅归属，Chorus 自己只当一层极薄的本地状态与交接核心。**

先用一个简单的日常场景，看一眼这套极薄核心跑起来是什么体验：

> **修一个商品对比页在窄屏下把价格挤没了的 Bug：**
> 1. 我留在 **Claude Code** 里拍板定下约束：“窄屏下价格和购买按钮必须同时可见。”
> 2. 主 Agent 通过 Chorus 给 **Codex** 派单，只传基准 commit、失败截图和验收条件。
> 3. Codex 在独立 worktree 里改完，交回 diff、测试结果和新截图。原窗口收到的不是一坨日志，而是带 `dispatch_id` 归属、可直接验收的产物。
> 4. 这时我想切到 **Antigravity** 里顺手看页面。Antigravity 接管这个任务的协调权，凭同一个 `task_id` 捞出已确认约束、最新 diff 和未决问题，顺手补一条“长币种标签也不能截断”。
> 5. Chorus 查表发现刚才那个 Codex 原生会话还能续上，**只把这一条增量约束推过去**；万一会话断了续不上，就明确标出需要接续并保留原始产物。

为了撑起这条丝滑且可控的链路，不需要推翻重来，只需要在现有本地体系上做四项低侵入升级：

### 升级 1：布告板改造成“宏观里程碑 + 微观树 + 有界读取”

借鉴 Erwin Wu 在姊妹篇《别让 Agent 进同一个群聊》里提出的**“宏观布告板 + 微观树状”**混合拓扑：所有脏活累活——搜代码、试错、报错堆栈、中间草稿——全锁死在子任务的临时目录里“阅后即焚”，严禁倾倒上板。

布告板换成极简的本地 SQLite 表（或带强 Schema 的索引），每条记录强制带 `entry_id`、`task_id`、`dispatch_id`、`kind`（只允许 `contract / milestone / question / artifact_ref` 四类）、`refs` 和 `status`。

读取绝不给全量 dump，只暴露带上限的受控入口（如 `board_search(query, top_k=5)` 和 `board_visit(ids)`）。唯一例外是**新追加的硬约束**——绝不能跟普通信息一起按相关性排序，必须走单独的“必达队列”，确保不会被挤掉。

还有两个运行时细节顺手锁死：
* **唤醒克制**：借鉴 Orca 踩过的 `NO_REPLY` 空转风暴，只有任务完成、追问、审批和失败才生成通知；心跳和普通状态变更只更新表，绝不瞎唤醒主 Agent。
* **别幻想宿主会自动叫醒模型**：很多主窗口退出当前轮次后并不会在后台自动唤醒，没有主动推送接口时，老老实实把事件排进队列，等下次交互展示。

### 升级 2：补齐 `Dispatch ID` 围栏 + 按需 Git Worktree

主 Agent 派发任何写任务前，先在本地 SQLite 事务里落盘 `(task_id, dispatch_id)` 和幂等请求键；涉及改代码的任务一律给独立的 `git worktree`，最终合并权永远握在当前主 Agent / 人类手里。

无论外部模型是回传产物还是写布告板，统一校验 `dispatch_id === task.active_dispatch_id`——重派后迟到的旧进程回报直接判 `stale_dispatch` 扔进审计日志，彻底根治诈尸覆写。如果进程拉起后没等到确认，标成“状态未知”先对账，不无脑重试；同一条重试链 3 次失败直接熔断。

同时心里要清楚边界：**Worktree 能隔离本地文件改动，拦不住已经发出去的外部副作用**（发请求、调外部 API），崩溃恢复时严禁无脑重放这类动作。

### 升级 3：建一张极简“双层会话游标表”，把半双工换成真双向协议

在本地 SQLite 里加一张小表：`provider_sessions(task_id, vendor, profile, workdir, native_session_id, last_synced_board_seq)`。

只有 adapter 确认交付后，才推进 `last_synced_board_seq` 游标。后续同一任务再次找同一个厂商模型时，直接恢复原生会话，只拼入 `(last_synced_board_seq, current_seq]` 之间新增的布告板增量（设 8K–16K Token 上限）。顺便记住一个排查铁律：**“会话恢复成功”、“少读了几个文件”、“命中 Prompt Cache”是三个独立指标**，别混在一起自我感动。

协议层按需从单次 CLI 升级到各家官方双向通道，并用五张标签如实登记每个 adapter 的能力——**可观察、可追问、可审批、可中断、可恢复**：

| Worker | 优先双向接口（短任务回退） | 接入时的核心注意点 |
| :--- | :--- | :--- |
| **Claude Code** | `Claude Agent SDK`（`claude -p`） | 核实 hooks/指令加载范围与 `canUseTool` 审批往返；分清 Claude 订阅额度与 Console API Key 两条计费路径 |
| **Codex** | `codex app-server`（`codex exec`） | 存好 thread ID，把“中断已发出”和“执行已结束”分开显示；区分 ChatGPT 订阅与 API Key |
| **Antigravity** | `agy acp`（`agy -p`） | 官方 ACP 已带权限请求、取消与会话恢复；额外确认 GUI 专有工具与产物的可见范围 |
| **Pi** | `pi --mode rpc` | 灵活可定制的第三方 Harness，重点验证依赖 TUI 的扩展在 RPC 下的交互表现 |

死守两条底线：**永远不要把审批超时自动转成“批准”；永远不要背着用户静默从订阅额度切到按量计费的 API Key。**

### 升级 4：把“软记忆”和“硬范式”劈开，再划清“谁能点 Approve”

吸取 Orca `MEMORY.md` 被降权忽略的教训，本地记忆库必须显式分层：

* **软记忆（背景知识、历史决策）**：按需检索，给模型当上下文参考；
* **硬范式（不可违背的工程契约与代码规范）**：别光靠 Prompt 祈祷模型听话，能下沉的一律下沉成**确定性门禁**——比如静态检查、分层测试脚本、或者类似 Claude Code `TaskCompleted` 那样，Lint / 单测不过直接以退出码 `2` 硬拦截打回。

最后，是一条决定“任意主窗口”到底能走多远的红线——**审批归属**。

普通需求歧义（比如“这个提示语用中文还是英文”），主 Agent 完全可以按项目约束代答。但只要原生 Harness 弹出的是**人类授权级别的权限请求**，哪怕主 Agent 在 Shell 里也能调起同一个 CLI，也**绝对不能让 Agent 自己替人批权限**。

审批记录必须绑定具体请求、dispatch、动作范围和有效期；当前切换过去的主窗口如果没有可信的审批入口，就乖乖回原生窗口点批准。窗口可以随便换，但“谁拍的板、批了什么权”这笔账什么时候都不能糊涂。

---

## 五、写在最后：别盲从架构洁癖，怎么选最省事？

聊了这么多底层细节，最后回到最实在的问题：你日常到底该怎么选？

* **偶尔跨模型问一句**：开两个原生窗口手动复制粘贴，零维护成本，最香。
* **想赖在自己终端里派个单、看进度、续线程**：先别自己写，直接试试 **T3 Code 的外部 MCP** 或 **Orca CLI**。
* **天天并行盯 3–5 个 Worktree、重度写前端比对视觉、或者想在手机和 Slack 上收菜**：直接上 **Orca**。不过如果你像我一样已有成熟的本地记忆库，建议把它当局部实验工作台，装完先做三件事：**把默认 Yolo 改成 Manual、按需关掉 `orca agent hooks` 防止乱改本地配置、先别开 Orca Bots 的 `MEMORY.md` 自动维护**。
* **主窗口随任务切换、长期维护自己的项目规范和记忆库、不想状态被单一后端锁死**：这时候，才轮到抽出一层极薄的 Chorus 核心。

哪怕真决定自己搭，也千万别一上来就写全家桶。从你最近刚做完的项目里挑三个真活——**一次只读审查、一次两家接力的小改动、一次带权限审批和强杀重启的长任务**——用手动切窗口、T3 外部 MCP、Orca CLI 和最小原型各跑一遍，盯死四件事：漏没漏约束、人工折腾了几分钟、中断重派有没有脏写、关掉窗口换一家还能不能立刻接着干。

说到底，跨厂商本地协作的终极检验标准一点也不玄乎，就看一件事：

**当我随手关掉一个窗口、换到另一个顺手的工具里继续干活时，我依然清清楚楚地知道——谁在做什么、哪些决定还算数、哪份改动可以放心合进主分支。**

---

### 参考资料

* **ADE 与编排器**：[Orca 仓库](https://github.com/stablyai/orca) · [Orca 编排 CLI](https://orca.dev/docs/cli/orchestration) · [Orca Design Mode](https://orca.dev/docs/browser/design-mode) · [T3 Code FAQ](https://github.com/pingdotgg/t3code/blob/main/docs/user/faq.md) · [T3 外部 Agent 接入](https://github.com/pingdotgg/t3code/blob/main/docs/user/outside-agents.md) · [T3 线程与上下文交接设计](https://github.com/pingdotgg/t3code/blob/main/docs/orchestration-v2/thread-lineage-and-context-transfer.md)
* **各家原生协议与认证**：[Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) · [Claude SDK 权限](https://code.claude.com/docs/zh-CN/agent-sdk/permissions) · [Claude 订阅计划说明](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan) · [Codex app-server](https://developers.openai.com/codex/app-server/) · [Codex 认证](https://developers.openai.com/codex/auth/) · [Antigravity ACP](https://antigravity.google/docs/ide/extensions/acp/) · [Pi RPC](https://docs.pi.dev/latest/rpc)
* **架构框架与实证研究**：[Erwin Wu 四层编排框架](https://threadnavigator.com/thread/2127418399672463751/) · [Anthropic Multi-Agent Research System](https://www.anthropic.com/research/multi-agent-research-system) · [MAST 多 Agent 故障分类](https://arxiv.org/abs/2503.13657) · [ScaleMAS](https://arxiv.org/abs/2610.16120) · [数据发现布告板研究](https://arxiv.org/abs/2510.01285)
