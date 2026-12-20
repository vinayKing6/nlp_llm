---
title: Loop Engineering 是什么？AI 编程从 Prompt 到 Loop 的范式转变
aliases:
  - Loop Engineering 是什么
  - AI 编程从 Prompt 到 Loop 的范式转变
  - 小林 Loop Engineering
tags:
  - agent
  - loop-engineering
  - harness-engineering
  - context-engineering
  - prompt-engineering
  - ai-coding
  - claude-code
  - codex
  - 小林coding
author: 小林coding
source: https://xiaolinnote.com/agent/engineering/loop-engineering.html
published: 2026-06-13
date: 2026-12-07
---

# Loop Engineering 是什么？AI 编程从 Prompt 到 Loop 的范式转变

- 原文：[Loop Engineering 是什么？AI 编程从 Prompt 到 Loop 的范式转变](https://xiaolinnote.com/agent/engineering/loop-engineering.html)
- 作者：小林coding（图解 Agent 系列，发布于 2026-06-13）
- 关联笔记：[[AI Agent 是什么——Agent 面试题万字图解]] · [[Harness Engineering 是什么——AI Agent 越用越聪明的秘密]] · [[agent概述]] · [[LLM Powered Autonomous Agents 大模型自主智能体]] · [[Compound AI Systems 从模型到系统]] · [[Lec6 Agent Design Patterns & Scaffolds|CS329Z Lec6]]

> [!abstract] 核心脉络（6 个问题）
> 1. **Q1：四个 engineering，到底都在 engineering 什么？**（Prompt → Context → Harness → Loop 的瓶颈迁移）
> 2. **Q2：Loop Engineering 到底是什么？**（从回合制到循环制，杠杆支点的移动）
> 3. **Q3：一个 loop 由什么组成？**（五大件 + 磁盘记忆）
> 4. **Q4：拼起来之后，一个真实的 loop 长什么样？**（晨间自动分诊与修复全流程）
> 5. **Q5：工具已经追上来了，现在就能搭**（Codex vs Claude Code 对照 + `/loop` 30 秒实操）
> 6. **Q6：三盆冷水：loop 越好用，这三个问题越尖锐**（验证归你、理解债、认知投降与 Token 成本）

---

## 背景：为什么 Loop Engineering 突然刷屏？

从 2023 年的 **Prompt Engineering**、2025 年的 **Context Engineering**、2026 年 3 月的 **Harness Engineering**，到 2026 年 6 月的 **Loop Engineering**，这一概念并非营销号造词，而是由三位一线人物在同一周共同点燃的行业共识：

![AI 工程范式时间线](../../images/xiaolin-loop-engineering/01-ai-term-timeline.png)

- **点火者 — Peter Steinberger（开源 Agent 项目 OpenClaw 作者）**：6 月 7 日发推提醒：「每月例行提醒：你不该再给 coding agent 打 prompt 了。你该去设计那个给 agent 打 prompt 的 loop。」

![Peter Steinberger 关于 Loop 的原推文](../../images/xiaolin-loop-engineering/02-steinberger-tweet.png)

- **定名者 — Addy Osmani（Google Cloud AI 总监）**：随后发布长文《Loop Engineering》，为该范式给出正式定义与系统拆解。

![Addy Osmani《Loop Engineering》长文](../../images/xiaolin-loop-engineering/03-osmani-blog-banner.png)

- **背书者 — Boris Cherny（Claude Code 创始人）**：在访谈中直言：「我已经不 prompt Claude 了。是 loop 在运行着 prompt Claude、决定做什么。我的工作是写 loop。」

![三位一线源头共振卡片](../../images/xiaolin-loop-engineering/04-three-source-cards.png)

一个造开源 Agent 工具的、一个定方法论的、一个一线产品创始人，在同一周说出了同一件事——说明 AI 编程的范式正在发生实质性转移。

---

## Q1：四个 engineering，到底都在 engineering 什么？

Prompt、Context、Harness、Loop 四个词不断涌现，并非概念炒作，而是**上一个瓶颈被解决后，下一个瓶颈暴露了出来**。

### 1.1 Prompt Engineering（2023）：瓶颈卡在「怎么说」

2023 年模型还是一问一答模式，问法直接决定输出质量，因此大家钻研角色扮演、思维链（CoT）、少样本示例（Few-Shot）。本质是**跟聪明但一根筋的实习生说话的话术技巧**。

### 1.2 Context Engineering（2025）：瓶颈移到「喂什么」

2025 年模型变强并开始作为 Agent 干活，单靠话术解决不了「巧妇难为无米之炊」——模型没看过代码、不懂团队规范、不了解上下文讨论，写得再漂亮也没用。

于是 Shopify CEO 与 Karpathy 先后带火 **Context Engineering（上下文工程）**：把对的代码、文档、工具和历史记忆，在对的时机塞进上下文窗口——相当于不再纠结怎么跟实习生说话，而是**给他备齐一桌整理好的资料**。

![Prompt Engineering 与 Context Engineering 对比图](../../images/xiaolin-loop-engineering/05-prompt-vs-context.png)

### 1.3 Harness Engineering（2026 年初）：瓶颈移到「干活的环境」

2026 年初，模型已经能连续干几个小时的活，此时卡脖子的不再是资料，而是围绕模型搭建的运行装备——**Harness（马具 / Agent 的驾驶舱）**：执行命令的工具、防止误伤的权限边界、安全试错的沙箱、分头探索的 Sub-Agent、防止越干越糊涂的上下文管理机制。

Anthropic、OpenAI、LangChain 在 2026 年 3 月前后均重点讨论了这一层，核心公式：

$$\text{Agent} = \text{Model} + \text{Harness}$$

同一个模型，驾驶舱（Harness）设计不同，最终能力可以相差数倍。

![Agent 等于模型加 Harness 公式拆解图](../../images/xiaolin-loop-engineering/06-agent-model-harness.png)

### 1.4 Loop Engineering（2026 年中）：最后的瓶颈是「按回车的你」

话术、资料、驾驶舱三道坎迈过去之后，整条流水线上唯一还需要人肉驱动的环节，只剩下**坐在屏幕前敲下下一条 prompt 的你**——你睡觉，系统就停工。

![人类按回车成为最后瓶颈示意图](../../images/xiaolin-loop-engineering/07-human-enter-bottleneck.png)

**Loop Engineering** 瞄准的正是这最后一环：设计一个系统，让「下一次回车」不再由人来按。

![四代工程概念演进总览图](../../images/xiaolin-loop-engineering/08-four-engineering-layers.png)

| 演进阶段 | 时间节点 | 核心关注点 | 类比 | 解决的瓶颈 |
| --- | --- | --- | --- | --- |
| **Prompt Engineering** | 2023 | 提示词话术、CoT、Few-Shot | 教实习生怎么沟通 | 怎么问 |
| **Context Engineering** | 2025 | 代码/文档/工具/记忆的按需注入 | 给实习生准备一桌资料 | 喂什么 |
| **Harness Engineering** | 2026 Q1 | 工具、权限、沙箱、Sub-Agent、上下文治理 | 搭建 Agent 的驾驶舱 | 干活的环境 |
| **Loop Engineering** | 2026 Q2 | 自动化触发、编排、验证、持久化循环 | 设计代替你按回车的系统 | 人肉驱动本身 |

> [!important] 一句话总结
> **四个 engineering，本质是同一场瓶颈迁移：模型每变强一截，瓶颈就往外移一层；最后一个瓶颈，是坐在键盘前的你。**

---

## Q2：Loop Engineering 到底是什么？

> [!quote] Addy Osmani 的正式定义
> 「Loop engineering 就是把『亲自给 agent 写 prompt 的那个你』替换掉。你转而去设计那个代替你做这件事的系统。」
>
> Loop 可以理解为一个**递归式的目标**：你定义一个目的，AI 持续迭代，直到完成。

过去两年，人与 Coding Agent 的协作是**回合制**的：写一条 prompt → 读输出 → 再写下一条，全程握着不松手。**Loop Engineering** 则是**循环制**：把「发现任务、布置任务、检查结果、决定下一步」封装成能自主运转的循环，让循环去握着 Agent。

![回合制 vs 循环制对比图](../../images/xiaolin-loop-engineering/09-turn-based-vs-loop.png)

> [!tip] 客服接线员 vs 工单系统设计师
> 以前你是热线接线员，每个电话都要亲自接、亲自答；现在你升级为工单系统设计师——规定电话如何分流、哪类转给谁、办结标准是什么、搞不定的如何升级给你。规则定好，系统自己转。你没离开公司，但岗位升级了。

这也解释了 Boris Cherny 说「我的工作是写 loop」的真实含义：**工作并没有变轻松，而是杠杆的支点移动了**。

- 写好一条 prompt：收益是**这一次回答变好**（消耗品）。
- 设计好一个 loop：收益是**之后每一次循环都变好**（复利资产）。
- 相应地，设计 loop 比写 prompt 难得多：要通盘考虑触发、并行、验证、状态与止损，从「说一句话」升级为「设计一套制度」。

![杠杆支点移动示意图](../../images/xiaolin-loop-engineering/10-lever-pivot-shift.png)

> [!important] 一句话定义
> **Loop Engineering：你不再是 prompt 的作者，而是 prompt 生产系统的设计师。**

---

## Q3：一个 loop 由什么组成？

把真正跑起来的 Loop 拆开看，结构高度一致：**五大核心部件 + 一份持久化记忆**。每一件都对应一个「不装就会翻车」的真实工程痛点：

### 3.1 第一件：自动化（Automation）—— loop 的心跳

写得再完美的脚本，若每次都要手动启动，也只是一次性任务，不算 Loop。**定时触发（Cron）或事件触发（如 PR 合并、CI 失败）**才赋予循环心跳，让它真正活起来。

![自动化心跳示意图](../../images/xiaolin-loop-engineering/11-automation-heartbeat.png)

### 3.2 第二件：Worktree —— 让并行不变成打架

多个 Agent 同时跑起来时，最容易撞上「两个 Agent 同时改同一个文件」的冲突。解法是 `git worktree`：为每个 Agent 分配**独立工作目录和独立分支**，共享仓库历史但物理隔离，各干各的、各开各的 PR。

![Worktree 并行隔离示意图](../../images/xiaolin-loop-engineering/12-worktree-parallel-isolation.png)

### 3.3 第三件：Skill —— 治好 Agent 的「金鱼记忆」

Agent 每次新会话都是冷启动，不知道项目规范、约定与历史坑；你没讲到的地方，它不会空着，而是会用自信的猜测填上。

将项目规范与领域方法论沉淀为仓库里的 **Skill** 文件，让 Agent 按需读取。对 Loop 而言，没有 Skill 意味着每轮循环都在从零重推项目；有了 Skill，知识才能产生**复利**。

![从零重推 vs 知识复利对比曲线图](../../images/xiaolin-loop-engineering/13-skill-compound-knowledge.png)

### 3.4 第四件：Connector —— 让 loop 摸到真实世界

只能看到本地文件系统的 Loop 撑死算半个 Loop。真实研发工作流还包括读 Issue、查监控、发消息、开 PR。基于 **MCP 协议**的 **Connector** 将外部系统接入 Loop，使它能从「给出修复建议」跨越到「自动开 PR、关联工单、等 CI 变绿后通知频道」。

![小 Loop vs 大 Loop 视野对比图](../../images/xiaolin-loop-engineering/14-connector-boundary.png)

### 3.5 第五件：Sub-Agent —— 写的人和查的人必须分开

作者认为五大件中最具结构价值的思想就是 **Maker / Checker 分离（写查分离）**：

> [!important] 为什么要写查分离？
> **写代码的那个模型，给自己的作业打分时，实在太手下留情了。**

让 Agent A 产出方案与代码，再拉起一个**干净上下文**的 Agent B 来审查挑刺——B 没有「希望自己是对的」的心理包袱，挑出来的才是真问题。

![Maker 和 Checker 分离示意图](../../images/xiaolin-loop-engineering/15-maker-checker-split.png)

### 3.6 第六件：记忆（Memory）—— loop 的命根子

模型在两次运行之间会忘掉一切：今天修了什么、哪些卡住了，明天一概不知。解法极其朴素：**把记忆放在磁盘上，而不是上下文里**（例如 Markdown 状态文件、任务看板、工单系统），只要它存活在单次会话之外即可。

> [!quote] Addy Osmani
> 「Agent 会忘，但 Repo 不会。」

![Osmani 关于 Repo 记忆的原文引用](../../images/xiaolin-loop-engineering/16-osmani-repo-memory-quote.png)

![五大件加记忆的全家福图](../../images/xiaolin-loop-engineering/17-loop-six-parts-memory.png)

| 组件 | 形象定位 | 解决的核心痛点 | 典型实现 |
| --- | --- | --- | --- |
| **自动化** | 心跳 | 没有触发机制就只是单次任务 | 定时调度（Cron）、事件 Webhook、`/loop` |
| **Worktree** | 隔离带 | 多 Agent 并行修改同一文件冲突 | `git worktree` 独立目录与分支 |
| **Skill** | 长期规范 | 每次冷启动重复解释规范（金鱼记忆） | 仓库内的 `SKILL.md` 知识复利 |
| **Connector** | 手脚与感官 | 局限在本地文件系统，无法触达外部协作 | MCP Servers（GitHub、CI、IM、工单） |
| **Sub-Agent** | 写查分离 | 自写自审过于宽容，漏掉真问题 | 独立干净上下文的 Reviewer Sub-Agent |
| **磁盘记忆** | 命根子 | 跨周期上下文清空导致进度断档 | Repo 中的 Markdown 状态文件 / 工单看板 |

> [!important] 一句话总结
> **五大件让 loop 转得起来，磁盘上的记忆让它第二天还接得上。**

---

## Q4：拼起来之后，一个真实的 loop 长什么样？

以 Osmani 实际使用的 **「晨间自动分诊与修复 Loop」** 为例，目标是在每天早上自动找出项目里值得修的问题、完成修复并提交审核：

1. **定时唤醒**：每天早晨，自动化准时触发，调用负责分诊（Triage）的 Skill。
2. **分诊入库**：该 Skill 读取昨天的 CI 失败记录、未关闭 Issue、最近提交，将「值得处理的问题清单」写入状态文件。
3. **隔离起草**：对每个值得修的问题，创建独立 `git worktree`，派一个 Sub-Agent 起草修复代码。
4. **独立审查**：派第二个干净上下文的 Sub-Agent，对照项目 Skill 规范与测试集审阅草稿。
5. **自动交付**：审查通过后，由 Connector 自动开 PR 并更新对应工单。
6. **兜底升级**：Loop 搞不定的疑难问题不硬来，放入待办收件箱（Triage Inbox）交由真人介入。
7. **状态回写**：所有过程与结果写回磁盘状态文件，次日早晨的循环从今天停下的位置继续推进。

![Osmani 晨间 Loop 原文流程图](../../images/xiaolin-loop-engineering/18-osmani-morning-loop-diagram.png)

![晨间 Triage Loop 全流程图](../../images/xiaolin-loop-engineering/19-morning-triage-loop.png)

**核心变化**：整条链路中，你只设计了一次，中间没有任何一步需要手写 prompt。人的参与从「每步都在场」收缩为**只在两个节点出现**：设计 Loop 时，以及收件箱有待决事项时。

![人的位置变化示意图](../../images/xiaolin-loop-engineering/20-human-position-change.png)

> [!important] 检验标准
> **一个好 loop 的标志：你只在设计时出现一次，之后只在收件箱前出现。**

---

## Q5：工具已经追上来了，现在就能搭

Loop Engineering 之所以在 2026 年迅速落地，关键在于时间差：**一年前搭 Loop 要手写一堆难以维护的 Bash 脚本；如今五大件已全部内置于主流 AI 编程产品中。**

### 5.1 Codex 与 Claude Code 部件对照

| 部件 | 在 loop 里的职责 | Codex | Claude Code |
| --- | --- | --- | --- |
| **自动化** | 定时发现和分诊 | Automations 面板 + 分诊收件箱 | 计划任务、`/loop`、hooks |
| **worktree** | 隔离并行任务 | 每个线程内置 worktree | `git worktree`、隔离配置 |
| **skill** | 固化项目知识 | Agent Skills | Agent Skills |
| **connector** | 连接外部工具 | 基于 MCP 的 Connectors | MCP servers |
| **sub-agent** | 分头干活、写查分离 | 配置文件定义子 agent | 子 agent、agent teams |
| **记忆** | 追踪进度 | markdown 或接工单系统 | markdown 或接工单系统 |

![Codex 与 Claude Code 部件对照货架图](../../images/xiaolin-loop-engineering/21-codex-claude-parts-shelf.png)

### 5.2 定时循环 vs 条件循环（`/goal`）

两者还有一个极关键的差异：

- **普通定时循环**：按节奏重复跑（例如每小时跑一次），跑完即止，不管最终达标与否。
- **条件循环（`/goal` 类能力）**：持续迭代，**直到声明的条件为真才停止**（如「目录下所有测试通过且 lint 干净」）；并且每轮结束后由**独立的模型**来裁定条件是否达成——连「我做完了」都不让干活的 Agent 自己说了算。

![定时循环 vs 条件循环对比图](../../images/xiaolin-loop-engineering/22-timer-vs-condition-loop.png)

### 5.3 实操：30 秒搭出你的第一个 loop

**痛点场景**：提完 PR 后苦等 CI，挂了就切窗口看日志、修复、推送再等，一下午切八次窗口。

在 Claude Code 中，只需一条 `/loop` 命令：

```text
/loop 10m 检查当前分支 PR 的 CI 状态：有失败的检查就读日志、修复、推送；
全部变绿后停下来，给我一句话总结改了什么
```

拆解这条命令的最小骨架：

- **`10m`（心跳）**：每 10 分钟自动唤醒跑一轮，无需人工按回车（若省略间隔直接 `/loop` 加任务，则由模型根据 CI 耗时自行决定轮询节奏）。
- **中间描述（任务）**：每一轮需要执行的具体动作。
- **最后一句（停止条件 + 汇报）**：何时停止以及交付什么总结。

![/loop 命令解剖图](../../images/xiaolin-loop-engineering/23-loop-command-anatomy.png)

> [!tip] 两个关键使用边界与演进思路
> 1. **运行生命周期**：`/loop` 存活在当前会话中，适合「今天盯着某件事」；关机即停。若需睡觉时无人值守运行，需使用计划任务或云端 Routines。
> 2. **渐进式长出部件**：最小 Loop 只需「心跳 + 任务 + 停止条件」，不必第一天配齐六大件——等不放心代码质量时再加 Reviewer Sub-Agent，等需要同时盯多个 PR 时再上 `worktree`。**部件是一件一件长出来的。**

![Loop 进化路线图](../../images/xiaolin-loop-engineering/24-loop-evolution-roadmap.png)

### 5.4 Loop 设计正在变得「工具无关」

从 Codex 与 Claude Code 的一一对照可以看出：**部件是同一套部件，差别只在商标**。争论选哪款工具的重要性正在下降，真正值得沉淀的资产是 **Loop 的设计图纸**——画好之后，放到哪家产品上都能运转。

![Loop 图纸工具无关示意图](../../images/xiaolin-loop-engineering/25-loop-blueprint-tool-agnostic.png)

---

## Q6：三盆冷水：loop 越好用，这三个问题越尖锐

概念定名者 Addy Osmani 本人直言「现在还早，我是持怀疑态度的」。因为 **Loop 改变了工作形态，但没有把你从工作中删除**；而且 Loop 越顺滑，以下三个问题反而越尖锐：

### 6.1 第一盆：验证仍然归你

> [!warning] 无人值守的双面性
> **一个无人值守运行的 loop，也是一个无人值守犯错的 loop。**

即便配置了写查分离的 Reviewer Sub-Agent，也要清醒地意识到：**检查 Agent 嘴里的「done」只是一个声明（Claim），不是一个证明（Proof）**。它说没问题，与真实没问题之间，依然隔着你的验收责任。

![声明 vs 证明对比图](../../images/xiaolin-loop-engineering/26-claim-vs-proof.png)

### 6.2 第二盆：理解债（Comprehension Debt），越顺滑涨得越快

Loop 交付你未亲手写过的代码越快，「仓库里实际存在的代码」与「你大脑真正理解的代码」之间的鸿沟就拉得越大。

- **技术债**：代码写得烂。
- **理解债**：代码未必烂，但**你不知道它为什么是对的**。一旦线上出事，你面对的是一片你「拥有」却不「理解」的代码。顺滑的 Loop 不会帮你还债，只会加速滚雪球，除非你坚持审读产出。

![理解债鸿沟示意图](../../images/xiaolin-loop-engineering/27-comprehension-debt-gap.png)

### 6.3 第三盆：认知投降（Cognitive Surrender），最舒服的姿势最危险

当 Loop 自己转起来后，最诱人的陷阱是放弃对产出的独立判断——它给什么就收什么。

> [!quote] Addy Osmani
> 「带着判断力去设计 loop，它是解药；为了逃避思考去设计 loop，它是助燃剂。同一个动作，相反的结果。」

![解药与助燃剂双面图](../../images/xiaolin-loop-engineering/28-cure-vs-accelerant.png)

### 6.4 附：现实的 Token 成本账

Loop 按周期持续消耗 Token，每增加一个 Sub-Agent 都会叠加模型与工具调用开销。务实的做法是**把 Sub-Agent 用在「值得花钱买第二意见」的关键节点**，而不是处处盲目双保险。

| 风险/代价 | 本质 | 应对原则 |
| --- | --- | --- |
| **验证归你** | Agent 的 `done` 只是声明而非证明 | 关键交付与边界条件必须人工抽查与验收 |
| **理解债** | 仓库代码增长速度远超人类理解速度 | 持续阅读核心改动与架构决策，拒绝盲目合并 |
| **认知投降** | 放弃独立观点，全面顺从 AI 产出 | 用 Loop 放大已知判断，而非逃避思考 |
| **Token 成本** | 循环次数 × Sub-Agent 数量线性/倍增烧钱 | 只在高价值审查节点引入第二意见，设好停止与止损条件 |

> [!warning] 一句话警示
> **这三盆冷水都不是 loop 的 bug，而是 loop 的代价，并且由你来付。**

---

## 总结与金句

> [!summary] 三句话带走全文
> 1. **瓶颈迁移**：从 Prompt → Context → Harness → Loop，模型越强，瓶颈越往外移，最终移到了「亲自按回车的你」身上。
> 2. **系统骨架**：一个完整的 Loop = **五大件 + 一份磁盘记忆**（自动化心跳、Worktree 隔离、Skill 知识复利、Connector 接真实世界、Sub-Agent 写查分离、状态文件跨天续接）。
> 3. **代价与责任**：Loop 拉长了你的杠杆，但也同步放大了**验证责任、理解债与认知投降**三笔账。

> [!quote] Osmani 结语
> 「两个人可以搭一模一样的 loop，得到完全相反的结果。一个用它在自己深刻理解的工作上加速，另一个用它彻底逃避理解工作。loop 分不出区别，你分得出。」

---

## 参考资料

- Peter Steinberger 原帖：<https://x.com/steipete/status/2063697162748260627>
- Addy Osmani《Loop Engineering》：<https://addyosmani.com/blog/loop-engineering>
- Boris Cherny 访谈：《Claude Code & the Future of Engineering》
