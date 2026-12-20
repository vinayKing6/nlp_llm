---
title: Harness Engineering 是什么？AI Agent 越用越聪明的秘密
aliases:
  - Harness Engineering 是什么
  - 驾驭工程
  - 小林 Harness Engineering
tags:
  - agent
  - harness-engineering
  - context-engineering
  - prompt-engineering
  - ai-coding
  - eval
  - mcp
  - 小林coding
author: 小林coding
source: https://xiaolinnote.com/agent/engineering/harness-engineering.html
published: 2026-09-29
date: 2026-12-08
---

# Harness Engineering 是什么？AI Agent 越用越聪明的秘密

- 原文：[Harness Engineering 是什么？AI Agent 越用越聪明的秘密](https://xiaolinnote.com/agent/engineering/harness-engineering.html)
- 作者：小林coding（图解 Agent 系列，约 1.6 万字深度图解）
- 关联笔记：[[AI Agent 是什么——Agent 面试题万字图解]] · [[Loop Engineering 是什么——AI 编程从 Prompt 到 Loop 的范式转变]] · [[agent概述]] · [[LLM Powered Autonomous Agents 大模型自主智能体]] · [[Compound AI Systems 从模型到系统]] · [[Lec6 Agent Design Patterns & Scaffolds|CS329Z Lec6]]

> [!abstract] 本文核心回答的三个问题
> 1. **Harness Engineering 到底是什么？**（溯源 Mitchell Hashimoto 与 OpenAI Codex 实践）
> 2. **它与 Prompt Engineering、Context Engineering 是什么关系？**（三代工程演进与层层包含关系）
> 3. **Harness 内部由哪六层组成？OpenAI / Anthropic 在真实落地时踩过哪些核心难题？**（六层架构 + 五大工程难题 + 一条反直觉发现）

![Harness Engineering 全文导图](../../images/xiaolin-harness-engineering/01-article-overview.png)

---

## 1. 概念溯源：Harness Engineering 从哪儿冒出来的？

Harness Engineering 翻译过来叫 **「驾驭工程」**，它并非空穴来风的营销热词，而是从一线基础设施和大规模 Agent 工程实践中生长出来的概念。

### 1.1 首发者：Mitchell Hashimoto《My AI Adoption Journey》

2026 年 2 月 5 日，知名基础设施工程师 **Mitchell Hashimoto** 在博客《My AI Adoption Journey》中记录了自己从「怀疑 AI」到「每天让 Agent 干活」的 6 个阶段：

![Mitchell Hashimoto 博客《My AI Adoption Journey》](../../images/xiaolin-harness-engineering/02-mitchell-hashimoto-blog.png)

- **Step 1：直接扔掉对话框**——跳过 ChatGPT 类聊天窗口，直接上能自主执行任务的 Agent。聊天界面容易制造「我在讨论」的幻觉，只有让 Agent 自主干活才能摸清其真实能力边界。
- **Step 2：用 Agent 重做自己早已手写过的代码**——过程很痛苦（painful），但能精准校准「AI 到底哪里行、哪里不行」。
- **Step 5：Engineer the Harness（打磨马具）**——正式叫响了 Harness 工程思想：

![Engineer the Harness 核心思路](../../images/xiaolin-harness-engineering/03-engineer-the-harness.png)

> [!quote] Mitchell Hashimoto
> 每次当你发现 Agent 犯了一个错误，就花点时间去工程化一个解决方案，让它永远不会再犯同样的错误。

绝大多数人遇到 Agent 犯错的做法是「骂两句 → 手动改掉 → 祈祷下次别犯」；而 Harness 思维要求**把修复永久沉淀到环境里**（给 `AGENTS.md` 加规则、加 Linter、补自动化测试、配 Git Hook），而非留在人脑子里。这种机制具有显著的**复利效应**：每次犯错都让环境更坚固，环境越坚固 Agent 犯错越少、迭代越快。

![Harness 的工程复利效应](../../images/xiaolin-harness-engineering/04-harness-compounding-effect.png)

### 1.2 引爆者：OpenAI《Harness engineering》百万行代码实验

博客发布一周后，OpenAI 发表官方文章《Harness engineering: leveraging Codex in an agent-first world》：内部一个从 **3 人起步**的小团队，从空仓库出发，历时 **5 个月**，依靠 Agent 写出了 **100 万行代码**、合并了 **1500 个 PR**，全程几乎没人手动写过一行代码。

![OpenAI 官方博客《Harness engineering》](../../images/xiaolin-harness-engineering/05-openai-codex-harness-blog.png)

基础设施老兵首倡 + OpenAI 百万行实验背书，直接将 Harness Engineering 推向 AI 工程实践的核心舞台。

---

## 2. 从提示词到 Harness：AI 工程的三次重心迁移

过去两年，AI 工程的重心在一次次撞上天花板后经历了三次迁移：

![AI 工程重心的三次迁移](../../images/xiaolin-harness-engineering/06-three-ai-engineering-shifts.png)

- **Prompt Engineering**：解决如何让模型 **「听懂」** 你想干什么；
- **Context Engineering**：解决如何让模型 **「知道」** 该用什么信息；
- **Harness Engineering**：解决如何让模型在真实执行中 **「持续做对」** 一连串的事。

![三代工程目标演进](../../images/xiaolin-harness-engineering/07-prompt-context-harness-goals.png)

这也解释了为什么同样使用 Claude 或 GPT，有的团队做出的 Agent 稳如磐石，有的团队一跑就偏：**差距往往不在模型本身，而在围绕模型搭建的那套运行体系**。

![同模型不同 Harness 效果差距](../../images/xiaolin-harness-engineering/08-same-model-different-agent.png)

### 2.1 第一阶段：Prompt Engineering —— 先让模型「听懂」你

剥开 ChatGPT、Cursor 等产品外壳，大模型底层本质上是一个加载在显存里的庞大参数文件，核心工作只有一件事：**根据输入上下文，概率预测下一个最可能的字（Next Token Prediction）**。

![大模型底层本质与产品封装](../../images/xiaolin-harness-engineering/09-llm-parameter-file-layers.png)

输入越模糊，模型猜测的概率空间越发散；输入越具体，输出越收敛。

![输入具体程度与概率空间收敛](../../images/xiaolin-harness-engineering/10-next-token-prediction-scope.png)

因此，写提示词的本质不是「命令」模型，而是**塑造它的概率空间**。成熟的提示词配方通常包含六要素：

![提示词六要素配方](../../images/xiaolin-harness-engineering/11-prompt-recipe-structure.png)

```text
- 角色设定：你是谁？（如「拥有十年经验的后端工程师」）
- 背景信息：当前场景？（如「正在用 Go 开发订单系统」）
- 参考资料：相关文档、历史对话、代码片段
- 明确任务：具体要做什么
- 约束条件：哪些不能做（如「不要修改其他文件」）
- 输出格式：JSON、Markdown 或表格
```

**天花板**：Prompt Engineering 擅长解决短链路任务中的**「表达」**问题，但替代不了**「事实与信息」**本身——模型没看过公司财报、不懂内部规范、不知道有哪些 API，话术写得再华丽也无米可炊。

![Prompt Engineering 的天花板](../../images/xiaolin-harness-engineering/12-prompt-engineering-ceiling.png)

### 2.2 第二阶段：Context Engineering —— 让模型「知道」该用什么信息

当产品形态从单轮问答走向多轮交互、调用工具、读写代码的 **Agent** 时，系统要解决的问题从「单次回答对不对」变成「整条任务链路能不能跑通」。

![从聊天机器人到 Agent 的形态跃迁](../../images/xiaolin-harness-engineering/13-chatbot-to-agent-shift.png)

**Context（上下文）** 就是**每一次发给大模型的所有信息总和**：Prompt 只是其中一小部分，还包括用户输入、历史对话、检索资料、工具返回、任务状态、中间产物、系统规则与安全约束。

![完整上下文的组成](../../images/xiaolin-harness-engineering/14-what-is-context.png)

Context Engineering 的核心理念是：**在有限的上下文窗口内，于合适的时机把正确的信息送进去**。因为上下文窗口有上限，且塞得过满会引发 **「上下文腐化（Context Rot）」**——注意力稀释、遗忘前文、前后矛盾、忽略初始规则。

![上下文窗口上限与注意力稀释](../../images/xiaolin-harness-engineering/15-context-window-limit.png)

工程实践上，Context Engineering 可拆为三步：

![Context Engineering 三步法：召回、压缩、组装](../../images/xiaolin-harness-engineering/16-context-three-steps.png)

1. **召回（Retrieval）**：通过 RAG / 向量检索或代码搜索，从海量资料中找回与当前任务最相关的片段。
2. **压缩（Compression）**：对过长资料做摘要、对久远历史对话做总结，只保留最近几轮原文。
3. **组装（Assembly）**：按合理格式与顺序排布——大模型对**靠后的信息**更敏感，因此关键指令和当前任务通常置于靠后位置。

![上下文组装顺序对注意力的影响](../../images/xiaolin-harness-engineering/17-context-assembly-order.png)

> [!tip] 典型代表：Agent Skills 的「渐进式披露（Progressive Disclosure）」
> 不要一上来把所有工具说明、SOP 和参考资料全塞进上下文。先只暴露轻量「目录」，等模型判断需要某能力时再动态加载详细说明与示例——**上下文优化的本质不是给得更多，而是按需给、分层给、在正确时机给。**

![Agent Skills 渐进式披露示意图](../../images/xiaolin-harness-engineering/18-progressive-disclosure-skills.png)

### 2.3 第三阶段：Harness Engineering —— 让模型「做对」一连串的事

即使 Prompt 写得很清晰、Context 喂得很精准，只要任务链路拉长，模型依然容易翻车：计划很好却中途跑偏、调对工具却误解返回值、悄悄偏离初衷却无人察觉、跑着跑着忘了最初目标。

![长链路执行中的跑偏问题](../../images/xiaolin-harness-engineering/19-long-chain-drift-problems.png)

前两代工程都停留在**「输入侧」**；当模型开始连续行动，核心问题变成了：**谁来监督、约束，并在它跑偏时把它拉回来？**

**Harness** 原意是「马具 / 缰绳」：马力气虽大，没有缰绳就可能失控冲向悬崖；Harness 的作用就是把强大的模型能力驯服为稳定、可预测的工程交付。

![Harness 马具与缰绳比喻](../../images/xiaolin-harness-engineering/20-harness-reins-metaphor.png)

> [!tip] 销售新人拜访客户的类比
> - **Prompt Engineering**：告诉新人寒暄 → 讲方案 → 问需求 → 确认下一步（**把话讲清楚**）。
> - **Context Engineering**：把客户背景、历史记录、报价表、竞品对比备齐给他（**把资料给全**）。
> - **Harness Engineering**：配 Checklist 逐项打勾、关键节点实时汇报、全程录音复盘、跑偏立刻电话纠偏、按标准验收成果（**持续观测、纠偏与验收机制**）。

### 2.4 边界公式与三者关系

业内对 Harness 边界最凝练的表达是：

$$\text{Agent} = \text{Model} + \text{Harness} \iff \text{Harness} = \text{Agent} - \text{Model}$$

![Agent = Model + Harness 公式](../../images/xiaolin-harness-engineering/21-agent-equals-model-plus-harness.png)

三者并非取代关系，而是**层层包含的同心圆关系**：

![Prompt、Context、Harness 层层包含关系](../../images/xiaolin-harness-engineering/22-nested-containment-relationship.png)

| 工程阶段 | 工程化对象 | 核心定位 | 包含关系 |
| --- | --- | --- | --- |
| **Prompt Engineering** | 指令表达 | 让模型「听懂」意图（塑造概率空间） | 最内层 |
| **Context Engineering** | 输入环境 | 让模型「知道」正确信息（召回、压缩、组装） | 包含 Prompt |
| **Harness Engineering** | 整个运行系统 | 让模型「持续做对」一连串任务（控制、观测、验收、恢复） | 包含 Context 与 Prompt |

---

## 3. Harness 拆开看：六层核心架构

尽管 OpenAI、Anthropic、LangChain 的产品形态各异，但剥开它们的 Harness 内部，架构高度收敛为 **三大组、六大层**，对应工程师稳定干活的三个必要条件：**看得准 → 做得对 → 错了能兜底**。

![Harness 六层核心架构总览](../../images/xiaolin-harness-engineering/23-harness-six-layers-architecture.png)

| 分组 | 层级 | 一句话核心问题 |
| --- | --- | --- |
| **输入侧**（看得准） | **第一层：上下文精细化管理** | 模型**这一轮**该看到什么？（管「空间」） |
| **动作侧**（做得对） | **第二层：工具系统可控调用** | 模型**用什么**动手？ |
| **动作侧**（做得对） | **第三层：任务执行全局编排** | 模型**下一步**该干啥？ |
| **输入侧**（看得准） | **第四层：记忆与状态分层管理** | 模型**跨轮**该记住什么？（管「时间」） |
| **校验侧**（能兜底） | **第五层：独立评估与观测体系** | 模型**做得好不好**有没有尺子？ |
| **校验侧**（能兜底） | **第六层：约束校验与失败恢复** | 模型**出错了**能不能爬起来？ |

> [!note] 贯穿案例：PR Review Agent
> 假设要构建一个每日定时扫描 GitHub 新 PR、筛选值得重点关注的 PR、生成摘要与点评并推送至 Slack 的 Agent，下面逐层拆解每一层的落地职责。

### 3.1 第一层：上下文的精细化管理（管「空间」）

先明确与第四层的区别：第一层是相机的**「取景框」**（决定当前这一轮发给模型的上下文装什么、怎么排），第四层是**「胶卷」**（决定信息如何跨轮流动）。

![空间（上下文）与时间（记忆状态）的区别](../../images/xiaolin-harness-engineering/24-space-vs-time-context-memory.png)

针对 PR Review Agent，切忌把所有 diff 原封不动全塞进去，以免触发 **Context Rot（上下文腐化）**；应采用 Anthropic 倡导的 **Just-in-Time Retrieval（即时按需抓取）**，做好三件事：

![上下文腐化与即时按需抓取](../../images/xiaolin-harness-engineering/25-context-rot-and-jit-retrieval.png)

1. **钉死角色、目标与成功标准**；
2. **动态按需拉取**：只拉入当前 PR 的标题描述、关键改动文件、对应模块说明、作者风格与 Review 惯例，其余留在文件系统按需查；
3. **结构化隔离**：将**固定规则**、**动态证据**与**中间结论**分区域存放，避免错误中间结论造成「自我污染」。

### 3.2 第二层：工具系统的可控调用

接上工具，Agent 才能从文本生成器变成真正能读写 GitHub、发 Slack 的执行者。

![工具系统赋予 Agent 真实行动能力](../../images/xiaolin-harness-engineering/26-tool-system-enables-action.png)

但**工具绝非越多越好**（OpenAI 做 Codex 早期接了一堆工具导致频繁误用，砍掉大半后效果反升）。这一层要答好三个问题：

1. **最小必要工具集**：对 PR Review Agent，只给 `gh` CLI、读文件、代码搜索、Slack 发送四件；非必要的「重跑 CI / 自动打标签」暂不接入。
2. **明确调用时机**：涉及核心逻辑影响时应主动搜索调用方，已在上下文中的 diff 不应重复拉取。
3. **提炼工具返回值**：代码搜索返回 30 条结果时，先过滤提炼再喂回模型，防止原始噪音污染上下文。

目前广泛采用的 **MCP（Model Context Protocol）** 正是在做这一层的标准化接入。

![MCP 实现工具层标准化接入](../../images/xiaolin-harness-engineering/27-mcp-tool-standardization.png)

### 3.3 第三层：任务执行的全局编排

Agent 的底层本质就是一个 **for 循环（ReAct：思考 → 行动 → 观察 → 再思考）**。

![ReAct 执行循环](../../images/xiaolin-harness-engineering/28-react-for-loop.png)

单步都会做、串起来就翻车是常见痛点，第三层的职责是**为 Agent 铺设清晰的工作轨道**。以 PR Review Agent 为例：

```text
1. 拉取仓库当前所有开放的 PR 列表
2. 对每一个 PR：
   a. 读 diff 和描述
   b. 判断涉及的是核心模块还是边缘模块
   c. 核心模块的 PR 做深度分析
   d. 给出重要性打分（1–5）
3. 按重要性排序，选前 3 个
4. 为每一个生成摘要和点评
5. 汇总发到 Slack
6. 检查发送是否成功，失败则重试
```

常见编排模式除 **ReAct** 外，还有 **Plan-and-Execute**（先全盘规划再执行，适合长链路）、**Reflexion**（失败反思后重试）、**Tree of Thoughts**（并行探索多路思路择优）。

![常见任务编排模式对比](../../images/xiaolin-harness-engineering/29-orchestration-patterns.png)

### 3.4 第四层：记忆与状态的分层管理（管「时间」）

没有状态管理，Agent 明天会把昨天审过的 PR 再审一遍发到 Slack。核心工程洞察是：**将状态外化到文件系统，而非依赖上下文窗口**。

例如 Anthropic 在《Effective harnesses for long-running agents》中，使用 `claude-progress.txt` 日志、`init.sh` 启动脚本与 `git history` 作为持久化记忆介质，让下一轮干净的上下文一读便知当前进度。

![将记忆与状态外化到文件系统](../../images/xiaolin-harness-engineering/30-externalized-filesystem-memory.png)

不同生命周期的状态**必须分层存储**：

| 记忆/状态层级 | 生命周期 | PR Review Agent 实例 | 存储方式 |
| --- | --- | --- | --- |
| **会话中间结果** | 当轮会话结束即丢弃 | 对某 PR 的临时草稿判断 | 当前上下文 |
| **任务状态** | 当次任务结束即归档 | 今日已审/待审 PR 列表与打分 | `today-progress.json` |
| **长期记忆与偏好** | 跨任务常驻 | 关注模块、Review 偏好、项目规范 | `user-preferences.md` / `CLAUDE.md` / `.cursorrules` |

### 3.5 第五层：独立的评估与观测体系

这是最容易被跳过、跳过后最致命的一层：没有评估体系，上线两周可能成功率只有 50% 却浑然不知，优化全靠「体感玄学」。

![缺少评估体系的盲飞困境](../../images/xiaolin-harness-engineering/31-no-eval-blind-flight.png)

第五层由两大支柱构成：

1. **尺子 — Eval 集（核心灵魂）**：挑选一批典型真实任务（如过去三个月的 20 个真实 PR），标注标准答案；每次修改 `CLAUDE.md`、工具或编排流程后全量重跑，量化对比通过率。
   - **案例**：LangChain 将 Terminal Bench 成绩从 **52.8 提升至 66.5**（从 30 名开外冲进前 5），靠的正是基于 Eval 集的 Trace 回放与持续迭代。
2. **量 — Trace + 日志 + 指标**：借助 LangSmith、Langfuse 等工具完整记录每一步决策、工具调用、返回值与 Token 消耗，让调试从「盲猜」变成「可观测定位」。

### 3.6 第六层：约束校验与失败恢复机制

在生产环境中，**失败不是例外，而是常态**（API 限流、超大 diff 爆窗、Webhook 过期、误判导致 Token 烧光）。

![约束、校验与失败恢复三道防线](../../images/xiaolin-harness-engineering/32-constraints-checks-recovery.png)

- **约束（硬边界）**：把「不能做什么」（最多分析 20 个 PR、禁评已关闭 PR、禁止修改 PR、超过 10 万 Token 强制熔断）**硬编码进代码或 Linter**，而非寄望于提示词软约束。
- **校验（硬规则）**：输出前后自动检查（Markdown 格式校验、Slack 频道白名单校验）。
- **恢复（明确预案）**：限流 → 退避重试；Slack 失败 → 落本地队列重发；Token 逼近上限 → 立即落盘保存进度待下一轮接续。

> [!tip] 六层架构的使用姿势：一张「问题定位路标」
> 六层不需要第一天一次性搭齐，而是作为 Mitchell 复利循环的**落点地图**：漏信息改第一层、用错工具改第二层、步骤乱改第三层、跨天失忆改第四层、好坏难判搭第五层、一错就崩强第六层。

---

## 4. 大厂实战：Harness 落地的五大难题与一条反直觉发现

### 4.1 难题一：Agent 跑久了为什么越走越偏？

- **现象**：长链路任务中，Agent 逐渐遗忘初始目标、重复劳动；Cognition 在重构 Devin 时还发现了 **「上下文焦虑（Context Anxiety）」**——模型误以为上下文快耗尽（即便还剩一大半），便开始急于收尾、简化方案、跳过验证、草率宣布完成。

![长链路 Agent 逐渐偏离目标](../../images/xiaolin-harness-engineering/33-long-run-agent-drift.png)

![Cognition 发现的上下文焦虑现象](../../images/xiaolin-harness-engineering/34-context-anxiety.png)

- **大厂解法**：Anthropic 指出**光靠 Context Compaction（上下文压缩）不够**，因为模型仍背着「疲惫感」。真正治本的动作是 **Context Reset（彻底重置上下文窗口）**：
  - 同一套 Agent，首轮用「初始化 Prompt」将环境与状态写入 `claude-progress.txt`、`init.sh` 和初始 git commit；
  - 后续每轮都在**完全干净的新上下文窗口**中启动，读取磁盘交接文档接力推进并回写新状态（类似工程中遇到内存泄漏时「重启进程 + 从磁盘恢复状态」）。

![Context Reset 跨窗口文件接力架构](../../images/xiaolin-harness-engineering/35-context-reset-relay.png)

> [!important] 原则一
> **重启胜过修补，状态沉到文件里，Agent 随时可以在一个干净的上下文窗口里接力继续。**

### 4.2 难题二：让 Agent 自己给自己打分，为什么总偏乐观？

- **现象**：在 UI 设计、文案、代码可读性等无唯一标准答案的任务中，自评往往极度宽容，自动忽略缺陷（如同让人给自己打绩效）。

![Agent 自评盲目乐观偏差](../../images/xiaolin-harness-engineering/36-self-evaluation-bias.png)

- **大厂解法**：Anthropic 提出**三角独立分工**：
  - **Planner（规划者）**：将模糊需求细化为完整规格；
  - **Generator（生成者）**：分步实现；
  - **Evaluator（验收者）**：像真实 QA 一样亲自操作页面、检查交互与运行结果，用真实环境托底，绝不让 Agent 既当运动员又当裁判。

![Planner / Generator / Evaluator 三角分工](../../images/xiaolin-harness-engineering/37-planner-generator-evaluator.png)

> [!important] 原则二
> **生产和验收必须分离，而且验收方必须能摸到真实世界。**

### 4.3 难题三：Agent 总是失败，工程师到底该干什么？

- **现象**：Agent 反复出错时，直觉反应往往是「改提示词催它认真点」或「换更强模型」。
- **大厂解法**：OpenAI Codex 团队在零手写百万行代码的实践中发现，上述两种直觉都是错的。人类工程师的核心工作迁移为三件事：
  1. 将产品目标拆解为 Agent 能力边界内的可承接子任务；
  2. 失败时不催模型「更努力」，而是追问 **「环境里缺了什么能力」** 并补进环境（接入 Linter、单测、运行沙箱）；
  3. 建立真实反馈链路，让 Agent 自己写完、自己跑、看到报错自己修。

![Codex 零手写代码背后的工程师新职责](../../images/xiaolin-harness-engineering/38-codex-zero-manual-code.png)

![提示词催促 vs 改造环境反馈闭环](../../images/xiaolin-harness-engineering/39-prompt-nagging-vs-env-feedback.png)

> [!important] 原则三
> **Agent 反复失败的时候，别问模型能不能更努力，要问环境还缺什么。**

### 4.4 难题四：规范文件越写越长，为什么 Agent 反而更糊涂？

- **现象**：OpenAI 早期把所有规范和最佳实践塞进一个巨型 `AGENTS.md`，每次作为系统提示词注入，结果注意力被严重稀释（上下文腐化），Agent 反而抓不住重点。

![百科全书式 AGENTS.md 导致注意力稀释](../../images/xiaolin-harness-engineering/40-bloated-agents-md-pitfall.png)

- **大厂解法**：将 `AGENTS.md` 从「百科全书」重构为 **约 100 行的「目录索引页」**，只告诉 Agent「想查什么去哪份文档」；详细内容拆分到架构、设计原则、产品规格、执行计划、质量评分等独立子文档，按需读取（渐进式披露）。

![精简目录索引 + 子文档渐进式披露](../../images/xiaolin-harness-engineering/41-agents-md-index-progressive.png)

> [!important] 原则四
> **规则文件宁缺毋滥，给模型看的东西少即是多。**

### 4.5 难题五：Agent 写的代码越堆越烂，技术债怎么还？

- **现象**：Agent 会疯狂模仿仓库已有模式——好坏照单全收。早期一段代码写歪，很快会滚雪球扩散成 **AI Slop（AI 代码泔水）**。OpenAI 最初每周拿整个周五（20% 人力时间）人工清理，但人力速度根本追不上机器产出，方案彻底失败。

![AI Slop 代码泔水滚雪球积累](../../images/xiaolin-harness-engineering/42-ai-slop-accumulation.png)

- **大厂解法**：用 Agent 对付 Agent，分两步：
  1. 将资深工程师的隐性品味显式编码为仓库中的 **「Golden Principles（黄金原则）」**（如优先复用共享工具包、强制边界校验或强类型 SDK）；
  2. 部署**后台 Agent 按固定节奏自动扫描仓库**，比对黄金原则并自动提交小粒度的修复 PR，人类 1 分钟即可审完 Auto-merge。

![Golden Principles 与后台自动清债 Agent](../../images/xiaolin-harness-engineering/43-golden-principles-bg-agents.png)

> [!quote] OpenAI
> 技术债就像一笔高利息贷款，几乎永远应该每天小额还一点点，而不是攒着等某一天集中还。

> [!important] 原则五
> **技术债不是攒一堆集中还，而是每天让后台 Agent 自动偿还一点。**

### 4.6 反直觉发现：Agent 用「老技术」反而更稳

OpenAI 在 Codex 实践中发现，Agent 对被人类视为 **「Boring」的成熟老技术** 掌握得远比新潮框架稳定，原因有三：**组合性好、API 稳定、训练数据中样本极其丰富**。

甚至在某些场景下，团队宁愿让 Agent 自己实现简洁的工具函数，也不随意引入黑盒第三方 npm 包，因为自研代码 Agent 能够 100% 理解与掌控。

![Agent 使用成熟老技术的三大优势](../../images/xiaolin-harness-engineering/44-boring-tech-advantage.png)

### 4.7 五大原则速记表

| 工程难题 | 反常识解法 | 核心原则 |
| --- | --- | --- |
| 长链路失焦 & 上下文焦虑 | 状态外化到磁盘 + 彻底 Context Reset 换新窗 | **重启胜过修补** |
| 自评盲目乐观 | Planner / Generator / Evaluator 独立分工 + 真实环境验收 | **生产验收分家** |
| 反复失败 | 不靠提示词催促，补齐 Linter / 单测 / 沙箱反馈环 | **与其催模型不如改环境** |
| 规范文件越写越糊涂 | `AGENTS.md` 控在 ~100 行作目录索引，子文档按需披露 | **规则宁缺毋滥** |
| AI Slop 技术债失控 | 沉淀 Golden Principles + 后台 Agent 每日自动提修复 PR | **技术债天天还** |

---

## 5. 写在最后：模型决定天花板，Harness 决定落地底线

![Harness Engineering 全文脉络回顾](../../images/xiaolin-harness-engineering/45-full-article-recap.png)

> [!summary] 核心结论
> - AI 落地的核心挑战，正从 **「让模型看起来更聪明」** 转向 **「让模型在真实世界里稳定地工作」**。
> - **模型决定 Agent 的天花板，Harness 决定它能不能稳定交付、能不能跑在生产环境里。**
> - 未来工程师的主战场，正从「亲手敲代码」转向「写规则、建反馈、设编排、搭评估、做恢复——为 Agent 设计高质量运行环境」。
> - 记住五大实战口诀：**重启胜过修补，生产验收分家，与其催模型不如改环境，规则宁缺毋滥，技术债天天还。**

![模型决定天花板，Harness 决定落地交付](../../images/xiaolin-harness-engineering/46-model-ceiling-vs-harness-floor.png)

---

## 参考资料

- **Mitchell Hashimoto**，《My AI Adoption Journey》：<https://mitchellh.com/writing/my-ai-adoption-journey>
- **OpenAI**，《Harness engineering: leveraging Codex in an agent-first world》：<https://openai.com/index/harness-engineering/>
- **Anthropic**，《Effective harnesses for long-running agents》：<https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents>
- **Anthropic**，《Harness design for long-running application development》：<https://www.anthropic.com/engineering/harness-design-long-running-apps>
- **Anthropic**，《Effective context engineering for AI agents》：<https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents>
- **LangChain**，《Improving Deep Agents with harness engineering》：<https://blog.langchain.com/improving-deep-agents-with-harness-engineering/>
- **Cognition**，《Rebuilding Devin for Claude Sonnet 4.5: Lessons and Challenges》：<https://cognition.ai/blog/devin-sonnet-4-5-lessons-and-challenges>
