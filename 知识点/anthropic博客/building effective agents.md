# Agent 概述

来源：

- Anthropic：[Building effective agents（2024-12-19）](https://www.anthropic.com/research/building-effective-agents)。侧重系统架构、工作流与工程实践。
- Lilian Weng：[LLM Powered Autonomous Agents（2023-06-23）](https://lilianweng.github.io/posts/2023-06-23-agent/)。侧重规划、记忆、工具使用及代表研究。

整理日期：2026-10-22。本文将两篇文章的概念组织为学习框架，并补充论文原始链接核对年份；工程示例与评估表为自行归纳。两篇文章是博客，不是论文。文中论文年份默认指**首次 arXiv 预印本年份**，与会议年份不同的单独注明。本文梳理原文的基础思想，不将其中的模型、框架或上下文长度视为当前产品规格。

## 1. Agent 是什么

在本文讨论的 LLM Agent 中，**LLM 根据任务目标、已有状态和环境反馈决定下一步行动，系统负责执行行动，并把真实结果返回给模型。** 因此，理解 Agent 的关键是决策与环境交互形成的闭环。

两篇文章的观察角度可以结合起来：

| 观察角度 | 核心问题 | 对应内容 |
| --- | --- | --- |
| Weng 的组件视角 | Agent 依靠哪些能力完成任务？ | 规划、记忆、工具使用 |
| Anthropic 的控制流视角 | 下一步由谁决定？ | 代码预先编排，还是模型动态决定 |

Anthropic 将相关系统统称为 **agentic systems**，再区分：

- **Workflow（工作流）**：主要沿代码预设的路径组织模型与工具。
- **Agent（较窄定义）**：由模型动态控制执行过程和工具使用。

这是一种架构划分，术语在其他文章中未必完全一致。[来源：Anthropic（2024）](https://www.anthropic.com/research/building-effective-agents)

据此可区分几个容易混淆的概念：

| 概念 | 描述的能力 | 能否单独说明系统是 Agent？ |
| --- | --- | --- |
| 普通对话 | 根据输入生成回复 | 不能，多轮聊天不等于自主行动 |
| RAG | 检索外部知识并辅助回答 | 不能，检索可能只是固定步骤 |
| Tool / Function Calling | 生成结构化工具调用请求 | 不能，一次工具调用也可处于固定工作流中 |
| Agent loop | 根据执行结果继续决策、行动或结束 | 是理解本文 Agent 的核心机制 |

长期记忆、多 Agent、反思模块都是可选设计。判断架构时，应查看实际控制流，而不是仅看使用了什么框架。

## 2. 从整体上看：模型、状态与环境

下面是对两篇文章的组合示意，表示逻辑关系，不要求每个方框都独立实现：

```mermaid
flowchart TD
    U[用户目标与约束] --> C[构造当前上下文]
    M[任务状态与记忆] --> C
    C --> L[LLM：规划与决策]
    L --> D{下一步}
    D -->|调用工具| T[执行器：校验并执行]
    T --> E[外部环境]
    E --> O[观察：结果或错误]
    O --> M
    O --> C
    D -->|需要澄清或人工判断| H[人工交互]
    H --> C
    D -->|完成| F[输出结果与验证证据]
```

Weng 的组件框架可理解为：**规划负责组织行动，记忆提供可用信息，工具连接外部能力，LLM 在这些条件下作决策。**[来源：Weng（2023）](https://lilianweng.github.io/posts/2023-06-23-agent/)

工程上还需要显式保存任务状态，例如：当前目标、已完成步骤、待办事项、工具返回值、剩余预算。模型看到的上下文只是状态的一次组织结果；保存于文件或数据库中的信息，需要重新读取或检索后才能影响当前调用。

## 3. Planning：规划与反馈修正

规划要解决两个问题：**任务如何拆解，以及执行偏离预期后如何调整。** 以下方法分别作用于推理、搜索、行动或跨次尝试，不能视为同一种算法。

### 3.1 任务分解与搜索

| 方法与年份 | 核心思想 | 理解重点 |
| --- | --- | --- |
| [CoT，Wei et al.（2022）](https://arxiv.org/abs/2201.11903) | 通过包含中间推理步骤的示例，引导模型逐步求解 | 原论文主要研究推理提示；生成步骤本身不等于执行任务 |
| [Tree of Thoughts，Yao et al.（2023）](https://arxiv.org/abs/2305.10601) | 生成多个候选思路，结合评价与搜索选择路径，必要时回溯 | 将单条推理链扩展为对候选状态的搜索，会增加计算开销 |
| [LLM+P，Liu et al.（2023）](https://arxiv.org/abs/2304.11477) | 将自然语言问题转为 PDDL，调用经典规划器，再转回自然语言 | 规划能力可由外部工具提供；效果依赖领域建模和翻译正确性 |

这里需要区分三类操作：让模型写出计划、在候选方案之间搜索，以及让执行器实际采取行动。三者可以组合，但不能用“计划写得完整”替代执行验证。

### 3.2 ReAct：把推理与行动交织起来

[ReAct，Yao et al.（2022；ICLR 2023）](https://arxiv.org/abs/2210.03629)让模型交替生成推理与任务动作，并使用环境观察更新后续行动。

```text
分析当前缺口 → 发出动作 → 接收环境观察 → 调整下一步 → ……
```

其价值是让外部信息参与求解。例如，查询资料后发现原先假设错误，就可以更换查询方向。只有模型自己生成的“查询成功”文本，不能充当真实的工具返回。

ReAct 与 CoT 的区别在于是否将推理和外部动作结合；ReAct 与 Reflexion 的区别则在于，后者进一步关注如何把反馈转化为后续尝试可用的经验。

### 3.3 Reflexion：通过语言反馈改善下一次尝试

[Reflexion，Shinn et al.（2023）](https://arxiv.org/abs/2303.11366)根据任务反馈生成文字反思，并保存在情景记忆中，以指导后续尝试。

```text
一次尝试 → 任务反馈 → 总结可操作的经验 → 保存 → 下一次尝试
```

**Reflexion 的核心机制不更新模型权重。** 它通过改变可见上下文影响后续决策，不能直接等同于 PPO、GRPO 等通过梯度更新策略参数的方法。

有效反思应指向可改变的行为。例如，“修改前先确认函数的实际调用位置”比“下次更加认真”更容易落实；反思本身也可能错误，仍需后续结果验证。

### 3.4 反馈进入上下文与进入参数的区别

| 方法与年份 | 反馈怎样发挥作用？ | 是否涉及训练参数？ |
| --- | --- | --- |
| Reflexion（2023） | 将文字经验保留给后续尝试 | 核心反思循环不更新权重 |
| [Chain of Hindsight，Liu et al.（2023）](https://arxiv.org/abs/2302.02676) | 用“历史输出＋反馈”的序列训练模型生成更好的输出 | 涉及模型微调 |
| [Algorithm Distillation，Laskin et al.（2022；ICLR 2023）](https://arxiv.org/abs/2210.14215) | 训练序列模型预测学习历史中的动作，使其在推理时利用跨回合历史适应任务 | 训练时更新权重，推理时可在上下文中适应 |

因此，“Agent 从错误中学习”需要继续追问：改变的是当前上下文、持久化记忆，还是模型参数？这些机制的成本、持久性和适用范围不同。

## 4. Memory：让需要的信息在需要时可用

Weng 将上下文中的信息类比为短期记忆，将可检索的外部存储类比为长期记忆。这个类比有助于理解系统，但不意味着它与人脑记忆机制相同。[来源：Weng（2023）](https://lilianweng.github.io/posts/2023-06-23-agent/)

| 层次 | 典型内容 | 主要限制 |
| --- | --- | --- |
| 当前上下文 | 用户约束、近期观察、计划、已检索资料 | 容量有限，信息过多会增加成本并干扰决策 |
| 外部长期存储 | 历史任务、事件、经验、文档 | 存下不等于用上，依赖检索与筛选 |
| 模型参数中的知识 | 训练形成的通用知识与能力 | 不适合作为任务日志，不能按普通记录直接读写 |

### 4.1 外部记忆的基本流程

```text
信息写入 → 建立索引 → 根据当前问题检索 → 筛选 → 放入上下文
```

向量检索的一种形式是最大内积搜索（MIPS）：

$$
\operatorname{TopK}_i\; q^\top k_i
$$

其中，$q$ 是查询向量，$k_i$ 是记忆条目的向量。数据量较大时，可以用近似最近邻检索换取速度。检索得到的是选出的信息片段，不能等同于模型同时完整关注全部历史。[来源：Weng（2023）](https://lilianweng.github.io/posts/2023-06-23-agent/)

工程上应区分两类内容：精确状态适合结构化保存，如订单号、文件路径、步骤是否完成；较长的经验和资料可用摘要与检索管理。把所有内容都压成摘要，可能丢失后续行动必需的细节。

### 4.2 案例：Generative Agents

[Generative Agents，Park et al.（2023）](https://arxiv.org/abs/2304.03442)用自然语言记录经历，检索相关记忆，形成较高层次的反思，并据此规划虚拟角色的行为。

这说明记忆的价值来自“记录—检索—概括—用于行动”的完整链路。该研究关注行为模拟的可信性，不能直接推导出系统具有同等水平的现实任务执行能力。

## 5. Tool Use：把模型决策变成可执行动作

工具可以提供模型权重之外的信息，也可以执行计算、读写或环境操作。这里可以分成两个职责：

```text
模型：选择工具并生成参数
执行器：校验请求、执行调用、返回结果或错误
```

模型生成调用请求，不代表工具已成功执行；参数格式正确，也不代表参数在业务上有效。例如，一个符合 schema 的商品 ID 仍可能不存在。结构约束可结合 [[json-schema]] 理解。

### 5.1 三种代表思路

| 研究与年份 | 主要贡献 | 对 Agent 设计的启发 |
| --- | --- | --- |
| [MRKL Systems，Karpas et al.（2022）](https://arxiv.org/abs/2205.00445) | 将语言模型与外部知识、符号计算等模块结合 | 把不同能力分配给适合的模块 |
| [Toolformer，Schick et al.（2023）](https://arxiv.org/abs/2302.04761) | 通过自监督训练学习何时调用 API、传什么参数及如何利用结果 | 工具使用能力可以通过训练获得，而不只是靠提示 |
| [HuggingGPT，Shen et al.（2023）](https://arxiv.org/abs/2303.17580) | 用 LLM 规划任务、选择外部模型、执行子任务并汇总结果 | 工具也可以是图像、语音等专业模型 |

### 5.2 工具接口也是系统设计的一部分

Anthropic 强调 ACI（Agent-Computer Interface）：工具的名称、说明、参数、示例和错误信息都应便于模型理解，并通过实际调用迭代。[来源：Anthropic（2024），附录 2](https://www.anthropic.com/research/building-effective-agents)

以文件编辑工具为例，可以自行检查：

- 路径究竟相对于哪里，调用前能否明确定位？
- 编辑目标不存在或内容已变化时，是否返回可用于纠错的信息？
- 工具只报告“成功”，还是能提供修改后的内容供复核？

这些接口细节会影响后续决策是否基于真实、完整的反馈。

## 6. 五种常见工作流与自主循环

Anthropic 总结了五种可组合模式；下表保留其机制，例子为自行编写。[来源：Anthropic（2024）](https://www.anthropic.com/research/building-effective-agents)

| 模式 | 执行机制 | 示例 |
| --- | --- | --- |
| Prompt chaining | 顺序执行子步骤，可加入检查关卡 | 提取实验配置 → 校验字段 → 生成报告 |
| Routing | 分类后进入对应分支 | 区分论文解读、代码问题、概念解释 |
| Parallelization | 独立子任务并行，或多次求解后聚合 | 分别检查实验的成本、效果与可复现性 |
| Orchestrator-workers | 协调者动态拆任务，交给工作单元后汇总 | 根据问题涉及的模块分配分析任务 |
| Evaluator-optimizer | 生成与评价形成迭代 | 按明确的论证标准反复修改一段分析 |

Parallelization 常见两类是 **sectioning（拆分）** 与 **voting（多次尝试后聚合）**。Orchestrator-workers 的子任务由输入动态决定，但 Anthropic 仍将这个组织模式列为 workflow；实际系统中，它也可以与自主循环组合。

据此，分析一个系统时可以分别问：宏观结构是否预设，以及局部步骤有多大自主决策空间。使用多个模型实例不必然意味着更强的自主性，也不必然提升效果。

选择架构时先尝试简单方案；当任务路径固定时使用工作流，当下一步依赖环境反馈且难以预设时，再考虑自主循环。增加复杂度应有任务表现收益作为依据。[来源：Anthropic（2024）](https://www.anthropic.com/research/building-effective-agents)

## 7. 贯穿示例：一个修复代码问题的 Agent

以下为自行构造的例子：用户要求“修复数据预处理中的空输入报错，并验证结果”。

| 环节 | 可能的行为 | 需要保存或检查的内容 |
| --- | --- | --- |
| 明确目标 | 确认空输入应返回什么，以及修改范围 | 预期行为与验收条件 |
| 获取观察 | 阅读相关函数、调用方和已有测试 | 实际代码及运行结果 |
| 制订计划 | 找到空输入经过的分支 | 待验证的原因假设 |
| 执行动作 | 修改代码或添加必要的回归用例 | 具体修改记录 |
| 获取反馈 | 运行相关测试或复现命令 | 通过、失败、报错详情 |
| 调整 | 根据新错误补读代码或修订方案 | 已排除的原因与剩余问题 |
| 结束 | 核对目标行为并报告结果 | 修改内容与验证证据 |

这个循环中，各组件的作用不同：计划组织工作，工具读取和修改环境，状态记录进展，反馈决定是否调整。Agent 既可以一次解决，也可能需要多轮；轮数多本身不代表能力更强。

结束控制应放在实际执行系统中：目标已验证、达到预算、持续无进展或必须获取外部信息时，都需要明确处理。模型声称“完成”只是一个信号，还应与验收条件核对。

## 8. 难点与评估

Weng 指出上下文容量、长程规划和自然语言接口可靠性等限制；Anthropic 强调自主执行带来的成本与错误累积。以下将它们归纳为可观察的问题。[Weng（2023）](https://lilianweng.github.io/posts/2023-06-23-agent/)、[Anthropic（2024）](https://www.anthropic.com/research/building-effective-agents)

| 问题 | 表现 | 可检查的证据或指标 |
| --- | --- | --- |
| 目标或计划偏离 | 局部步骤合理，却没有满足任务要求 | 最终验收通过率、目标约束满足情况 |
| 记忆使用失败 | 忘记约束、重复读取、检索无关资料 | 检索条目的相关性、关键状态是否进入上下文 |
| 工具使用失败 | 选错工具、参数错误、误读返回值 | 各阶段调用正确率及错误分布 |
| 无效循环 | 同样的动作产生同样的失败 | 重复动作率、无进展步数 |
| 成本过高 | 简单任务用了过多模型调用 | token、工具次数、总时延、单任务成本 |
| 错误结束 | 未完成却报告成功 | 最终产物和报告是否一致 |

评估时要同时查看**结果是否正确**和**过程是否有效**。外部可执行检查、任务环境状态或人工判断，可以补充模型评价；模型给自己较高评分，不能单独证明任务完成。

一个实用的对照实验是：在相同任务集上比较单次模型调用、固定工作流和自主循环，再看额外成本是否换来了稳定收益。对于反思、记忆或多工作单元，也可逐一移除组件，判断它是否真正贡献效果。

## 9. 复习要点

- **Agent 与 Workflow 的区别**：主要看谁控制下一步，分别适合多大程度可预设的任务。
- **ReAct 与 Reflexion 的区别**：前者组织推理与行动，后者将反馈变成后续尝试可用的文字经验。
- **记忆与训练的区别**：写入外部存储或上下文，不等于更新模型权重。
- **工具调用与完成任务的区别**：发出请求、执行成功、达到目标是不同层次，分别需要检查。
- **系统能力的判断依据**：实际任务结果、可复核的执行反馈，以及为此付出的成本。

## 10. 论文索引与年份

下列为本文实际引用的论文，不是两篇原文全部参考文献的转录。年份以首次 arXiv 预印本为准；ReAct 和 Algorithm Distillation 另列原文常用的会议年份，避免把首次公开时间与会议时间混淆。

| 首次预印本年份 | 作者 | 论文与链接 | 本文对应主题 |
| --- | --- | --- | --- |
| **2022** | Wei et al. | [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903) | 中间推理步骤 |
| **2022**（ICLR **2023**） | Yao et al. | [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | 推理与行动交织 |
| **2022**（ICLR **2023**） | Laskin et al. | [In-context Reinforcement Learning with Algorithm Distillation](https://arxiv.org/abs/2210.14215) | 学习历史与上下文适应 |
| **2022** | Karpas et al. | [MRKL Systems: A modular, neuro-symbolic architecture that combines large language models, external knowledge sources and discrete reasoning](https://arxiv.org/abs/2205.00445) | 模块化外部能力 |
| **2023** | Yao et al. | [Tree of Thoughts: Deliberate Problem Solving with Large Language Models](https://arxiv.org/abs/2305.10601) | 多路径搜索 |
| **2023** | Liu et al. | [LLM+P: Empowering Large Language Models with Optimal Planning Proficiency](https://arxiv.org/abs/2304.11477) | 经典规划器 |
| **2023** | Shinn et al. | [Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366) | 文字反思与经验记忆 |
| **2023** | Liu et al. | [Chain of Hindsight Aligns Language Models with Feedback](https://arxiv.org/abs/2302.02676) | 反馈条件化微调 |
| **2023** | Schick et al. | [Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761) | 工具使用训练 |
| **2023** | Shen et al. | [HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face](https://arxiv.org/abs/2303.17580) | 外部模型调度 |
| **2023** | Park et al. | [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442) | 记忆、反思与行为模拟 |

注：Weng 原文引用 Reflexion 时使用了早期版本的标题；此处采用同一 arXiv 条目现显示的标题。ReAct 和 Algorithm Distillation 的 2022/2023 双年份表示预印本与会议时间的差异，并非两篇不同论文。
