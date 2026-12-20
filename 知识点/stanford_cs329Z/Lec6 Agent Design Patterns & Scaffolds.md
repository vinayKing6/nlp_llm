---
tags:
  - cs329Z
  - agent
  - design-patterns
date: 2026-11-08
updated: 2026-11-12
---
# Lec6 Agent Design Patterns & Scaffolds

- 课程日期：2026-10-12
- 课件：[[lecture06.pdf]] · [本地 PDF](阅读材料/slides/lecture06.pdf) · [官网 PDF](https://web.stanford.edu/class/cs329z/slides/lecture06.pdf)
- [课程官网](https://cs329z.stanford.edu/)

## 阅读材料

### Readings · 必读

- Yao et al. **ReAct: Synergizing Reasoning and Acting in Language Models**，ICLR（2023） · [[L06-ReAct-Synergizing-Reasoning-and-Acting-in-Language-Models.pdf|本地 PDF]] · [原文](https://arxiv.org/abs/2210.03629)
- Schluntz & Zhang. **Building Effective AI Agents**，Anthropic（2024） · [本地完整网页](阅读材料/web/L06-Building-Effective-AI-Agents-Edge.html) · [原文](https://www.anthropic.com/engineering/building-effective-agents)
- LangChain. **Context Engineering**，LangChain Blog（2025） · [本地完整网页](阅读材料/web/L06-Context-Engineering-Edge.html) · [原文](https://www.langchain.com/blog/context-engineering-for-agents)

### Additional readings · 补充阅读

- Shinn et al. **Reflexion: Language Agents with Verbal Reinforcement Learning**，NeurIPS（2023） · [[L06-Reflexion-Language-Agents-with-Verbal-Reinforcement-Learning.pdf|本地 PDF]] · [原文](https://arxiv.org/abs/2303.11366)
- Wang et al. **Executable Code Actions Elicit Better LLM Agents**，ICML（2024） · [[L06-Executable-Code-Actions-Elicit-Better-LLM-Agents.pdf|本地 PDF]] · [原文](https://arxiv.org/abs/2402.01030)

> [!info] 页码与截图
> 下文页码按本地 PDF 实际页序（共 86 页）。每张截图下都有可直接跳转的本地课件页。实验结果按课件所列模型和设置解读。

## 内容导航

- [[#1. Workflow、Agent 与 Scaffold]]
- [[#2. 五种可组合的工作流模式]]
- [[#3. 推理与行动模式]]
- [[#4. 上下文管理模式]]
- [[#5. Pi Harness 案例]]
- [[#阅读记录]] · [[#我的疑问]] · [[#本节总结]]

## 1. Workflow、Agent 与 Scaffold

**Workflow 与 Agent 的区分看控制流由谁决定。** Workflow 把步骤、分支和循环编码在程序里，模型完成其中的分类、提取或生成。Agent 在目标、工具和约束给定后，根据环境返回的观察决定下一步，例如继续查资料、修改文件、重新测试或结束。

![第 12 页：Workflow 与 Agent 对照](阅读材料/images/lec6/s12-workflow-vs-agents.png)

[课件第 12 页](阅读材料/slides/lecture06.pdf#page=12)

例如客服场景中，「工单分类 → 检索对应政策 → 起草回复」适合固定流程。遇到一条含糊的扣费投诉，Agent 可以先查交易记录，再根据结果决定查退款状态还是补问信息。一个系统可以固定入口与交付检查，把需要探索的部分交给 Agent。

**Scaffold / Harness** 是模型外的运行程序。它构建模型输入，解析和调度工具调用，把工具结果写回历史，并管理状态、停止条件和运行边界。由代码控制的工作流便于复现和调试。由模型决定下一步的 Agent 能适应未知路径，调试时则需要结合完整轨迹检查每一步。参见[课程引用的 Agent 框架文章](https://www.langchain.com/blog/how-to-think-about-agent-frameworks)和 [Building Effective AI Agents](https://www.anthropic.com/engineering/building-effective-agents)。

## 2. 五种可组合的工作流模式

| 模式 | 控制方式 | 适用条件 |
| --- | --- | --- |
| Prompt Chaining · 提示链 | 上一步的输出进入下一步，阶段之间可用规则检查 | 可提前拆成顺序明确的小任务 |
| Routing · 路由 | 根据输入类别选择提示词、模型或处理流程 | 不同类别需要不同策略，简单请求可用较便宜的模型 |
| Parallelization · 并行化 | 同时运行独立调用，然后聚合结果 | 已知子任务之间没有依赖，或需要对同一输入采样多次 |
| Orchestrator–Workers · 协调者与工作者 | 协调者根据输入动态确定子任务，再委派和汇总 | 子任务的种类和数量随输入变化 |
| Evaluator–Optimizer · 评估与优化 | 生成、评价、按反馈修订，达到停止条件后交付 | 质量标准能说明白，评价结果能指导具体修改 |

### Prompt Chaining · 提示链

例如先生成大纲、检查必需章节，再按大纲写正文。多次串行调用增加延迟，中间检查可以在错误传到后续阶段前发现问题。

![第 16 页：提示链与阶段检查](阅读材料/images/lec6/s16-prompt-chaining.png)

[课件第 16 页](阅读材料/slides/lecture06.pdf#page=16)

### Routing · 路由

例如把简单政策问题交给低成本模型，把复杂投诉交给配有调查工具的流程。路由质量取决于分类边界和分类准确率，模糊输入可设默认分支。

![第 17 页：分类与路由](阅读材料/images/lec6/s17-routing.png)

[课件第 17 页](阅读材料/slides/lecture06.pdf#page=17)

### Parallelization · 并行化

**Sectioning** 把不同方面并行处理，例如一边检查输入是否合规，一边准备候选答复。**Voting** 对同一输入重复推理，再由投票或聚合器选择结果。前者拆工作，后者增加候选答案。

![第 18 页：并行分工与投票](阅读材料/images/lec6/s18-parallelization.png)

[课件第 18 页](阅读材料/slides/lecture06.pdf#page=18)

### Orchestrator–Workers · 协调者与工作者

例如实现跨文件功能时，协调者先判断这次要改哪些模块，再分配给工作者。协调者动态生成任务，能并行的任务随后也可以并行运行。

![第 19 页：动态拆分与委派](阅读材料/images/lec6/s19-orchestrator-workers.png)

[课件第 19 页](阅读材料/slides/lecture06.pdf#page=19)

### Evaluator–Optimizer · 评估与优化

例如生成译文后，由评估者指出漏译和术语不一致，再让生成者修订。反馈要具体，评估者要有能力判断，生成者也要能据此改进。工程上可用通过条件和最大迭代次数限制循环。

![第 20 页：生成、评价与修订](阅读材料/images/lec6/s20-evaluator-optimizer.png)

[课件第 20 页](阅读材料/slides/lecture06.pdf#page=20)

五张模式图的出处见 [Anthropic 工作流分类](https://www.anthropic.com/engineering/building-effective-agents)。

### STORM 与 Archon：模式如何组合（第 21–29 页）

**STORM** 面向维基百科式长文写作。它先从相关主题识别不同视角，模拟写作者向专家提问和追问，并用检索资料回答，再结合调研结果修订大纲、逐节写作。课件把多视角调研标为接近 Orchestrator–Workers 的并行分工，把问答往返标为近似 Evaluator–Optimizer。这里的往返主要用于深入调研。

![第 24 页：STORM 的组合工作流](阅读材料/images/lec6/s24-storm-workflow.png)

[课件第 24 页](阅读材料/slides/lecture06.pdf#page=24)

第 25 页对比 Direct Gen、RAG、按大纲逐节检索的 oRAG、STORM 与去掉大纲阶段的 STORM。左侧用 ROUGE-1、ROUGE-L 和实体召回衡量与人写参考文章的重合，右侧由评估模型按趣味性、组织、相关性、覆盖度给 1–5 分。oRAG 到 STORM 的实体召回由 12.57 升至 14.10，相关性由 4.09 升至 4.45。† 表示与 oRAG 的配对检验达到 p < 0.05。去掉大纲后，实体召回降至 7.39，组织分却略升至 4.87，说明条理和内容覆盖可以分开变化。参见 [STORM 论文](https://arxiv.org/abs/2402.14207)和 [STORM 项目](https://github.com/stanford-oval/storm)。

![第 25 页：STORM 自动文章质量评估与消融](阅读材料/images/lec6/s25-storm-results.png)

[课件第 25 页](阅读材料/slides/lecture06.pdf#page=25)

**Archon** 在推理预算下搜索怎样组合不同模型和推理组件。第 28 页的数学架构先并行生成候选，再评价、排序、融合和验证。STORM 针对写作任务设计流程，Archon 则把模型与组件的组合本身作为搜索对象。参见 [Archon 论文](https://arxiv.org/abs/2409.15254)。

![第 28 页：Archon 的数学任务架构](阅读材料/images/lec6/s28-archon.png)

[课件第 28 页](阅读材料/slides/lecture06.pdf#page=28)

## 3. 推理与行动模式

### ReAct：推理、行动与观察（第 33–36 页）

每轮根据已有信息决定动作，调用工具后取得观察，再决定下一步。第 34 页的问答例子中，第一次搜索找到 Front Row，后续查询失败，Agent 改用更具体的关键词并找到可用证据。观察能改变后续行动，搜索、推理和停止因此形成闭环。参见 [ReAct 论文](https://arxiv.org/abs/2210.03629)。

![第 34 页：ReAct 与只推理、只行动的对照](阅读材料/images/lec6/s34-react.png)

[课件第 34 页](阅读材料/slides/lecture06.pdf#page=34)

### Reflexion：反馈、反思与重试（第 37–42 页）

Actor 执行一次任务，Evaluator 结合轨迹或环境信号评价，反思模块把失败教训写成文字记忆，下一次试验把它作为输入。例如测试失败后，可以把触发条件和下次要检查的位置写进反思。这个循环发生在**多次试验之间**，记忆通过上下文影响后续行为。课件还用 CRITIC 说明验证器可以调用外部工具获取证据。参见 [Reflexion](https://arxiv.org/abs/2303.11366)和 [CRITIC](https://arxiv.org/abs/2307.16877)。

![第 38 页：Reflexion 的评估、反思和记忆回路](阅读材料/images/lec6/s38-reflexion.png)

[课件第 38 页](阅读材料/slides/lecture06.pdf#page=38)

### CodeAct：用可执行代码表达行动（第 43–46 页）

模型可以用代码在一个动作中调用多个函数，用变量、循环和条件组合结果。课件的手机比价例子中，代码遍历四个国家、换算价格、求最小值。逐次 JSON 调用时，这些中间结果可能要经过多轮模型调用来接续。论文实验中 CodeAct 提高了成功率并减少行动轮次，运行环境仍需限制代码能访问的资源。参见 [CodeAct 论文](https://arxiv.org/abs/2402.01030)。

![第 45 页：一次代码动作组合查询和计算](阅读材料/images/lec6/s45-codeact.png)

[课件第 45 页](阅读材料/slides/lecture06.pdf#page=45)

### ReWOO：规划与工具观察解耦（第 47–49 页）

Planner 先写出工具调用和依赖，用 `#E1`、`#E2` 引用未来的结果。Worker 执行时把占位符替换成真实输出，Solver 最后根据计划与证据回答。图中先查 Hennchata，再从结果提取 Hennessy cognac，最后查出酒厂 Jas Hennessy & Co.。Without Observation 描述的是 **Planner 制定这份计划时尚未看到观察**。参见 [ReWOO 论文](https://arxiv.org/abs/2305.18323)。

![第 48 页：Planner、Worker、Solver 与证据占位符](阅读材料/images/lec6/s48-rewoo.png)

[课件第 48 页](阅读材料/slides/lecture06.pdf#page=48)

### LLMCompiler：并行调度与动态重规划（第 50–52 页）

Planner 生成任务依赖图。第 50 页的两项市值查询互不依赖，可同时发出。Task Fetching Unit 等两个结果齐备，填入占位符后把计算交给 Executor。依赖的含义是「这一步的输入来自哪一步」。如果中间观察决定需要增加或改变哪些任务，可将结果送回 Planner 生成新的依赖图。

![第 50 页：任务依赖图与调度执行](阅读材料/images/lec6/s50-llmcompiler-dag.png)

[课件第 50 页](阅读材料/slides/lecture06.pdf#page=50)

第 51 页用两位导演的国籍做对比。ReAct 查完一人再发起另一人的搜索，LLMCompiler 一次规划两次查询并同时发出，待两份结果到齐再回答。搜索阶段的等待由两次耗时之和变成较慢的那一次。课件标示 1.8×，第 52 页的 GPT HotpotQA 表也报告了相对 ReAct† 的 1.80× 延迟加速，具体收益随任务图和工具延迟变化。参见 [LLMCompiler 论文](https://arxiv.org/abs/2312.04511)。

![第 51 页：国籍查询的串行与并行对照](阅读材料/images/lec6/s51-llmcompiler-parallel.png)

[课件第 51 页](阅读材料/slides/lecture06.pdf#page=51)

![第 52 页：LLMCompiler 延迟与准确率对照](阅读材料/images/lec6/s52-llmcompiler-results.png)

[课件第 52 页](阅读材料/slides/lecture06.pdf#page=52)

### 各模式的适用任务、成本与失败方式

| 模式 | 适用任务 | 成本或常见失败点 |
| --- | --- | --- |
| ReAct | 下一步经常要由观察决定 | 多轮调用累积延迟和历史，早期误判可能被放大 |
| Reflexion | 可重试且有可用的成败反馈 | 反思和重试有额外成本，错误反馈会产生错误经验 |
| CodeAct | 多个工具结果需要循环、条件或计算 | 依赖运行环境和错误处理，代码权限需要明确 |
| ReWOO | 调用关系可事先写出 | 初始计划失准时，下游可能沿错误路径执行 |
| LLMCompiler | 调用可形成依赖图，且有可并行节点 | 依赖标错会影响调度，长串行依赖限制加速 |

## 4. 上下文管理模式

### Focus the Context 与 Preserve Continuity（第 56–61 页）

Context Manager 决定每次调用模型时，哪些指令、工具定义、文档、记忆和历史进入窗口。课件提出两个原则。**聚焦**是保留与当前步骤有关的信息。**保持连续性**是跨轮保留目标、约束、已完成工作和待验证事项。连续性也涉及推理成本。在支持前缀缓存的系统中，稳定的输入前缀有利于复用 KV Cache，改写较早的历史可能降低命中。

![第 57 页：提示词工程与 Agent 上下文筛选](阅读材料/images/lec6/s57-context-engineering.png)

[课件第 57 页](阅读材料/slides/lecture06.pdf#page=57)

第 58 页用 Claude 2.1 的大海捞针实验说明，窗口容量和信息利用是两个问题。横轴从 1K 到 200K tokens，纵轴是目标事实的位置，从文首 0% 到文末 100%。每格是一个长度与位置组合的检索评分。长输入出现更多红格，同一长度下也会因位置不同而改变。参见 [Anthropic 上下文工程](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)和[实验项目](https://github.com/gkamradt/needle-in-a-haystack)。

![第 58 页：Claude 2.1 长上下文检索热图](阅读材料/images/lec6/s58-needle-in-haystack.png)

[课件第 58 页](阅读材料/slides/lecture06.pdf#page=58)

### Event Logs · 事件日志（第 62–63 页）

OpenHands 用事件表示消息、动作和观察。日志可采用追加写，每次调用从日志重建模型输入，所以当前输入可以筛选或裁剪，同时保留原始轨迹。外部观察器也能订阅事件监控状态。参见 [OpenHands Events](https://docs.openhands.dev/sdk/arch/events)。

![第 63 页：OpenHands 持久化事件日志](阅读材料/images/lec6/s63-event-log.png)

[课件第 63 页](阅读材料/slides/lecture06.pdf#page=63)

### Memory Offloading · 记忆卸载（第 64 页）

MemGPT 借鉴虚拟内存。左图在上下文空间吃紧时，把生日和男友姓名存入工作记忆。右图提到 Six Flags 时，搜索窗口外的历史，找回两人初次见面的相关消息。长期事实、旧消息和文件可以按需读回。参见 [MemGPT 论文](https://arxiv.org/abs/2310.08560)。

![第 64 页：写入关键事实与检索旧消息](阅读材料/images/lec6/s64-memgpt.png)

[课件第 64 页](阅读材料/slides/lecture06.pdf#page=64)

### Compaction · 上下文压缩（第 65 页）

用摘要替换较旧的一段推理、动作和观察，近期消息继续保留。摘要应让模型能接着做事，例如记下任务目标、硬约束、已改文件、已运行的测试及结果和未决事项。原始细节仍可通过事件日志或文件保存。

![第 65 页：Compaction 总结较旧轨迹](阅读材料/images/lec6/s65-compaction.png)

[课件第 65 页](阅读材料/slides/lecture06.pdf#page=65)

### Observation Masking · 观察结果遮蔽（第 66–68 页）

把过旧的工具输出换成简短占位符，保留对应动作、推理和最近的完整输出。图中 T1、T2 的 Observation 被遮蔽，T3 完整保留。比起用 LLM 总结整个旧回合，这种操作可按规则执行，适合旧测试日志很长的 Coding Agent。若某条精确报错只在被遮蔽的日志中，后续要从文件找回或重新运行。第 68 页横轴是单实例成本，纵轴是解决率。遮蔽在所示模型上节约成本，解决率的变化因模型而异。参见[对照实验论文](https://arxiv.org/html/2508.21433v3)。

![第 67 页：原始轨迹、观察遮蔽和摘要对照](阅读材料/images/lec6/s67-observation-masking.png)

[课件第 67 页](阅读材料/slides/lecture06.pdf#page=67)

![第 68 页：Observation Masking 成本与解决率对照](阅读材料/images/lec6/s68-observation-masking-results.png)

[课件第 68 页](阅读材料/slides/lecture06.pdf#page=68)

### Context Isolation · 上下文隔离（第 69–71 页）

不同子任务可以有独立的上下文，完成后只回传主任务所需的结论和证据。大块日志或数据也可留在沙箱里，按需提取。**Progressive Disclosure（渐进式披露）** 让模型先看到技能名称与用途，选中后才加载技能正文，只有需要时再读附属文件。参见 [Anthropic Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)。

![第 70 页：按需加载技能与附属材料](阅读材料/images/lec6/s70-progressive-disclosure.png)

[课件第 70 页](阅读材料/slides/lecture06.pdf#page=70)

### Write、Select、Compress、Isolate（第 73–75 页）

| 分类 | 信息如何流动 | 与课件前文的关系 |
| --- | --- | --- |
| **Write** | 把信息写入会话草稿、状态或跨会话记忆 | MemGPT 把有用事实写入记忆 |
| **Select** | 把当前需要的草稿、记忆、知识或工具带入上下文 | MemGPT 搜索旧消息，技能按需加载 |
| **Compress** | 摘要或裁剪上下文中的内容 | Compaction 概括旧轨迹，Masking 裁剪旧工具输出 |
| **Isolate** | 将内容分放在状态、沙箱或不同 Agent 中 | 子 Agent 自行阅读细节，主 Agent 接收所需结果 |

这些策略可组合。例如先把完整测试日志保存到文件，再遮蔽历史里的长输出，后续按报错关键词从文件取回相关几行。持久化事件日志能给多种策略提供同一份原始记录。参见 [LangChain 分类原图](https://www.langchain.com/blog/context-engineering-for-agents)。

![第 73 页：上下文管理四类策略](阅读材料/images/lec6/s73-context-taxonomy.png)

[课件第 73 页](阅读材料/slides/lecture06.pdf#page=73)

## 5. Pi Harness 案例

### Agent 循环、工具与状态（第 77–80 页）

课件以 Pi 说明极简 Harness 的设计。图中默认启用 `read`、`bash`、`edit`、`write` 四个工具。模型运行 ReAct 风格循环，经由 JSON 工具调用操作环境并接收结果。会话记录能组织成树，回到较早的节点即可沿不同分支继续。子 Agent、计划模式等在课件所述设计中由使用者按需扩展。参见 [Pi CLI 文档](https://pi.dev/docs/latest/cli#tools)。

![第 80 页：Pi 的 Agent 循环与会话分支](阅读材料/images/lec6/s80-pi-agent-loop.png)

[课件第 80 页](阅读材料/slides/lecture06.pdf#page=80)

### 上下文管理与扩展机制（第 81 页）

Pi 把事件记录转换成模型消息，按需加载技能文件，在历史过长时做 Compaction。图下的模型输入依次是系统提示、旧历史摘要和保留位置之后的近期消息。摘要负责传递早期进展，近期记录保留动作和工具结果的细节。参见 [Pi Compaction 文档](https://pi.dev/docs/latest/compaction)。

![第 81 页：Pi 的事件转换、技能披露与压缩](阅读材料/images/lec6/s81-pi-context.png)

[课件第 81 页](阅读材料/slides/lecture06.pdf#page=81)

### 设计取舍与可复用经验（第 78–83 页）

四个基础工具覆盖了许多操作，扩展可以按场景增加专门的工具或交互。课件第 82 页强调，图示配置的工具沿用进程权限。部署时，工具实际能访问什么取决于运行账号和隔离环境。把工具接口、会话状态、上下文转换和权限边界分开考虑，便于替换其中一个组件。

## 阅读记录

| 材料 | 对应的复习问题 |
| --- | --- |
| [ReAct](https://arxiv.org/abs/2210.03629) | 哪个观察让 Agent 改写下一次查询？ |
| [Building Effective AI Agents](https://www.anthropic.com/engineering/building-effective-agents) | 子任务能预先列出时，并行化和动态委派如何选择？ |
| [Context Engineering](https://www.langchain.com/blog/context-engineering-for-agents) | 一条信息什么时候应该写出、读回、压缩或隔离？ |
| [Reflexion](https://arxiv.org/abs/2303.11366) | 环境反馈怎样变成下一次试验可用的记忆？ |
| [CodeAct](https://arxiv.org/abs/2402.01030) | 哪些变量传递、循环和条件可以放进一次工具动作？ |

## 我的疑问

以下是根据课件整理的复习问答。

- **占位符替换算动态重规划吗？** 占位符替换是在执行既定任务。根据观察生成新的任务或依赖才是重规划。
- **保留了完整事件日志，为什么还要压缩上下文？** 日志为后续重建和追溯保留原始事件，模型每次只需要其中与当前行动相关的部分。
- **什么情况下摘要比遮蔽有用？** 当决定、约束或重要发现散落在多个旧回合中时，摘要可以保留这些信息。旧输出体积大、关键结论已被记下来时，可以直接遮蔽输出。

## 本节总结

1. 先决定哪些控制流能固定，哪些步骤需要模型根据观察决定。
2. 把工作流拆成可检查的步骤。独立节点并行，依赖节点等待所需输入。
3. Agent 行动可分别设计单次循环、跨试验反馈、动作表达与规划调度。
4. 保存原始事件，并为每次调用构建聚焦的上下文。目标、约束和进度需要跨轮传递。
5. Pi 展示了如何用少量基础工具、会话树、技能和压缩组成一个 Harness。

# 导航

[[Lec4 Tool Use & Function Calling|已建笔记：Tool Use & Function Calling]] · [[stanford_cs329Z/Introduction|课程首页]] · [[stanford_cs329Z/阅读材料/课程安排|课程安排]]
