---
tags:
  - cs329Z
  - agent
date: 2026-11-01
updated: 2026-11-03
---
# Lec1 Introduction — What Are Agentic Systems?

- 课程日期：2026-09-23
- 课件：[[lecture01.pdf]] · [官网 PDF](https://web.stanford.edu/class/cs329z/slides/lecture01.pdf)
- [课程官网](https://cs329z.stanford.edu/)

## 阅读材料

- [The Shift from Models to Compound AI Systems](https://bair.berkeley.edu/blog/2024/02/18/compound-ai-systems/) · [[Compound AI Systems 从模型到系统|阅读笔记]] · [本地网页](阅读材料/web/L01-The-Shift-from-Models-to-Compound-AI-Systems-Edge.html)
- [LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/) · [[LLM Powered Autonomous Agents 大模型自主智能体|阅读笔记]] · [本地网页](阅读材料/web/L01-LLM-Powered-Autonomous-Agents-Edge.html)
- [AI Agents That Matter](https://arxiv.org/abs/2407.01502) · [[L01-AI-Agents-That-Matter.pdf]]

> 本节主线：**Agent 是什么 → 如何行动 → 如何记忆 → 如何连接工具 → 如何设计和评估系统。**
> 依据 [[lecture01.pdf]] 整理，文中页码对应 PDF。

## 1. Agent 是什么？

**Agent 能根据目标观察环境、决定行动，再利用行动结果继续完成任务。**

Agent 的概念早于 LLM：早期研究关注自主行动与协作，强化学习强调与环境交互；LLM 则提供了用语言推理、规划和调用工具的能力。（p.19–27）

### 五个组成部分

| 组件 | 做什么 |
| --- | --- |
| **LLM 核心** | 根据任务和上下文决定下一步 |
| **规划与推理** | 拆解任务，判断需要什么信息、采取什么行动 |
| **记忆** | 保存历史、知识和经验 |
| **工具** | 执行搜索、计算、代码和文件操作等 |
| **环境** | 浏览器、操作系统、数据库等外部世界 |

延伸阅读：[[LLM Powered Autonomous Agents 大模型自主智能体]]，展开规划、记忆和工具的主要方法与应用案例。

![Agent 的组成与交互闭环（课件 p.30）](阅读材料/images/lec1-p30-agent-components.png)

**运行闭环：观察 → 思考 → 行动 → 获得新观察 → 继续或结束。**

例如查资料：看到问题 → 决定搜索 → 调用搜索工具 → 读取结果 → 判断是否需要继续查 → 回答。

## 2. Agent 如何思考和行动？

### ReAct：边思考，边行动

ReAct 将 **Reasoning（推理）**和 **Acting（行动）**交替进行。（p.35–37）

```text
Thought：下一步需要查什么？
Action：执行搜索或其他工具。
Observation：读取结果。
重复以上步骤，直到能够完成任务。
```

课件示例：先查 Apple Remote 原本控制的软件，找到 Front Row；搜索失败后调整关键词，再查出答案。**每一步都可以用外部结果修正判断。**

![ReAct 搜索与修正关键词的例子（课件 p.36）](阅读材料/images/lec1-p36-react-example.png)

### 另外几种改进方法

| 方法 | 核心思路 |
| --- | --- |
| **Self-Consistency** | 生成多条推理路径，再选择最一致的答案 |
| **Reflexion** | 把失败反馈总结成经验，供下一次尝试使用 |
| **多 Agent Debate** | 多个 Agent 讨论、修正答案 |
| **Orchestrator** | 由协调者分配任务，组织不同 Agent 协作 |

对应 p.38–43。注意：Reflexion 可以通过保存反思文本来改进行为，不等于更新模型权重。

## 3. Agent 为什么需要记忆？

**历史越来越长，无法一直全部放进上下文；即使放得下，模型也未必能抓住相关信息。**（p.45）

本节按记忆的内容分成三类：（p.46–49）

| 记忆 | 保存什么 | 怎样形成和使用 |
| --- | --- | --- |
| **情景记忆 Episodic** | 发生过的经历 | 记录事件，按时间近度、重要性和相关性检索 |
| **语义记忆 Semantic** | 归纳得到的知识 | 从具体事件中提炼认识，再检索使用 |
| **程序性记忆 Procedural** | 可复用的技能 | 保存技能代码，按需检索；如 Voyager 技能库 |

可以简单记成：**经历过什么 → 知道什么 → 会做什么。**

设计记忆时要想清楚：写入什么、如何整理、什么时候取出来。

## 4. RAG、工具调用和 MCP 各做什么？

### RAG：给模型补充知识（p.57）

**检索相关文档 → 把结果放进上下文 → 模型生成答案。**

它解决“回答时需要外部知识”的问题。

### 工具调用：让系统执行操作（p.51–52、58）

一次调用分为四步：**选择工具 → 填写参数 → 校验参数 → 执行并返回结果。**

例如读取文件：选择 `read_file`，传入 `{"path": "test.py"}`，检查参数格式后执行，再把文件内容送回上下文。

![工具调用的四个步骤（课件 p.58）](阅读材料/images/lec1-p58-tool-call.png)

Toolformer 研究如何训练模型学会选择工具、调用时机和参数；Gorilla 研究连接大量 API。

### MCP：统一应用与工具的连接方式（p.59）

MCP 提供标准协议，让聊天应用、IDE 等连接数据库、文件系统和开发工具。

记住三个作用：**RAG 补知识，工具执行操作，MCP 统一连接方式。**

## 5. 如何把组件组织成系统？

### Workflow 与 Agent：谁决定下一步？（p.56）

它们都属于 **Compound AI Systems（复合 AI 系统）**，即 LLM 加上其他组件。

延伸阅读：[[Compound AI Systems 从模型到系统]]。这篇文章解释为什么 AI 应用的改进需要同时考虑模型与系统。

| 类型 | 步骤由谁决定？ | 课件例子 |
| --- | --- | --- |
| **Workflow** | 代码预先规定流程 | Agentless、AlphaCode 2 |
| **Agent** | LLM 根据观察动态决定 | SWE-agent |

判断重点是**控制流程**，不能只看有没有调用工具。

### 工程的三个层面（p.55）

- **System：怎么搭？** 模型、工具、记忆和环境如何连接。
- **Data：用什么信息？** 训练样例、示范和运行时上下文。
- **Evals：怎么判断效果？** 用哪些任务和指标检查表现。

## 6. Agent 难在哪里？

| 难点 | 需要解决的问题 |
| --- | --- |
| **可靠性** | 多步错误会累积；重复运行是否稳定，小变化会不会导致失败？ |
| **训练** | 奖励稀疏、任务步骤长，收集完整交互轨迹成本高 |
| **长任务** | 上下文持续增长，执行过程可能偏离目标 |
| **安全** | 防止越权、隐私泄露、外部内容诱导和评分作弊 |
| **评估** | 怎样判断任务完成，以及过程是否可靠、安全？ |

对应 p.61–70。课件用弹窗攻击、隐私风险、多 Agent 串谋等案例说明：**任务完成率高，不代表执行过程安全。**

可靠性还要看三件事：**多次运行是否一致、遇到小变化是否稳健、失败能否被理解和恢复。**（p.62）

## 本节要记住

1. Agent 的核心是**观察、决策、行动、反馈**的循环。
2. 推理、记忆和工具共同支持这个循环。
3. 系统设计要同时考虑 **System、Data、Evals**。
4. 完成一次任务之后，还要检查**稳定性与安全性**。

## 阅读记录

### The Shift from Models to Compound AI Systems

[[Compound AI Systems 从模型到系统|完整笔记]]：从提升单个模型，转向优化组件之间的配合。

### LLM Powered Autonomous Agents

[[LLM Powered Autonomous Agents 大模型自主智能体|完整笔记]]：规划、记忆、工具使用及代表案例。

### AI Agents That Matter

## 我的疑问

# 导航

[[stanford_cs329Z/Introduction|课程首页]] · [[Lec2 LLMs for Builders|下一节：LLMs for Builders]]
