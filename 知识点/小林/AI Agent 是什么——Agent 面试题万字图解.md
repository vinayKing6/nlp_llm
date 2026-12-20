---
title: AI Agent 是什么？Agent 面试题万字图解
aliases:
  - AI Agent 是什么
  - 小林 Agent 面试题万字图解
tags:
  - agent
  - llm
  - workflow
  - function-call
  - mcp
  - skills
  - a2a
  - interview
  - 小林coding
author: 小林coding
source: https://xiaolinnote.com/agent/concept/agent.html
published: 2026-09-29
date: 2026-12-06
---

# AI Agent 是什么？Agent 面试题万字图解

- 原文：[AI Agent 是什么？Agent 面试题万字图解](https://xiaolinnote.com/agent/concept/agent.html)
- 作者：小林coding（图解 Agent 系列，发布于 2026-09-29）
- 关联笔记：[[building effective agents]] · [[LLM Powered Autonomous Agents 大模型自主智能体]] · [[Compound AI Systems 从模型到系统]] · [[Lec1 Introduction - What Are Agentic Systems|CS329Z Lec1]] · [[Lec4 Tool Use & Function Calling|CS329Z Lec4]] · [[Lec6 Agent Design Patterns & Scaffolds|CS329Z Lec6]]

> [!abstract] 核心高频面试题清单
> 本文围绕大厂面试中高频出现的 8 个 Agent 核心问题展开系统梳理：
> 1. **LLM 和 Agent 有什么区别？**
> 2. **Agent 和 Workflow 有什么区别？**
> 3. **Agent 有什么工作模式？**
> 4. **Function Call 是什么？**
> 5. **MCP 是什么协议？**
> 6. **Skills 是什么？**
> 7. **Function Call、MCP、Skills 有什么区别？**
> 8. **什么是 A2A 协议？**

![Agent 高频面试题总览](../../images/xiaolin-agent/01-agent-interview-overview.png)

---

## 1. LLM 和 Agent 有什么区别？

要搞懂 Agent，需要先从 LLM 聊起，因为 Agent 本质上是在 LLM 的基础上进化出来的。

### 1.1 什么是 LLM？

**LLM**（Large Language Model，大语言模型）可以想象成一个读了互联网上几乎所有文字的超级学霸。它通过学习海量文本数据，掌握了人类语言的各种规律和知识。日常使用的 ChatGPT、Claude、DeepSeek、文心一言，底层都是大语言模型。

![什么是 LLM](../../images/xiaolin-agent/02-what-is-llm.png)

LLM 的工作原理本质上是 **「预测下一个字」**（Next Token Prediction）：给定一段上下文，根据学到的语言规律逐字向后生成。由于训练数据规模极大，这种「接龙」产生了极强的涌现能力，能够写文章、写代码、做翻译、回答各种专业问题。

### 1.2 LLM 有什么弊端？

尽管 LLM 非常聪明，但它本质上像一个 **「有嘴没手」的顾问**，存在四大局限：

![LLM 的四大弊端](../../images/xiaolin-agent/03-llm-limitations.png)

1. **只会「说」不会「做」**：让 LLM「帮我订一张机票」，它只会告诉你怎么订，无法真的去下单；让它「修 Bug」，它能输出修改后的代码，但无法自己打开编辑器改文件、跑测试。能力被困在对话框内，无法与外部世界交互。
2. **没有「记忆」**：对话记忆仅限于当前上下文窗口，新开对话后一切归零，无法跨会话记住用户背景和历史信息。
3. **不会用「工具」**：无法主动上网搜索、查数据库或调 API，所有回答都依赖训练参数中的旧知识；这些知识既存在截止日期，也可能产生「幻觉」。
4. **不会「规划」**：面对复杂任务（如「做一份竞品分析报告」），只能一次性生成一大段文字，属于「被动响应型」，无法自主拆解任务、制定计划并分步执行。

### 1.3 那 Agent 是什么？

**Agent**（智能体）正是为了解决 LLM 只会说不会做的问题而诞生的。

> [!important] 核心定义
> **Agent 就是 LLM 在循环中自主使用工具的系统。**

![Agent 的核心定义](../../images/xiaolin-agent/04-what-is-agent.png)

这句话包含三个关键词：

- **LLM**：核心大脑依然是大语言模型；
- **工具**：能够调用外部能力与现实世界交互；
- **循环**：不是一问一答就结束，而是不断「思考 → 行动 → 观察结果 → 再思考」，直到完成任务。

> [!tip] 类比理解
> - **LLM** = 只给建议的**顾问**：问他怎么装修房子，他能讲出一堆方案，但绝不动手。
> - **Agent** = 能动手干活的**项目经理**：告诉他「把房子装修好」，他会自己找装修队、买材料、盯进度、解决问题，直到交付。

### 1.4 Agent 怎么解决 LLM 的弊端？

![Agent 如何解决 LLM 的弊端](../../images/xiaolin-agent/05-agent-solves-llm-limitations.png)

| LLM 的弊端 | Agent 的解法 | 具体表现 |
| --- | --- | --- |
| 只会「说」不会「做」 | **工具调用能力** | 调用搜索引擎、数据库、API、代码执行器等外部工具真正执行操作 |
| 没有「记忆」 | **记忆系统** | 短期记忆保存当前任务上下文；长期记忆存入外部数据库，支持跨对话保留 |
| 不会用「工具」 | **标准化协议** | 业界推出 MCP 等统一工具接入协议，标准化连接外部能力 |
| 不会「规划」 | **任务拆解与规划** | 将大目标分解为多个可执行小步骤，逐步推进 |

### 1.5 Agent 的核心组成

一个完整的 Agent 由四大核心模块组成：

1. **大脑（LLM）**：负责理解意图、推理判断、决定下一步行动。
2. **规划模块（Planning）**：负责把复杂任务拆解成可执行的步骤。
3. **记忆模块（Memory）**：负责存储和检索信息，使 Agent 在长时间任务中保持连贯。
4. **工具模块（Tools）**：Agent 的「手和脚」，使其能够与外部世界互动。

![Agent 的四大核心模块](../../images/xiaolin-agent/06-agent-four-modules.png)

**实际例子对比**：对系统说「帮我查一下下周三上海的天气，如果不下雨就在日历上安排一个户外团建」。

- **LLM**：回答「你可以通过天气 App 查看天气，然后在日历上创建事件」（告诉你**怎么做**）。
- **Agent**：直接调用天气 API 查到下周三多云 25°C 无降雨 → 自动调用日历 API 创建团建事件 → 回复「已安排好了」（直接帮你**做完了**）。

---

## 2. Agent 和 Workflow 有什么区别？

### 2.1 先用一个场景来感受区别

假设任务是 **「处理客户的退款申请」**：

**Workflow（工作流）的做法**——开发者提前在代码中写死整个流程：

```text
- 第一步：接收申请
- 第二步：调用 LLM 提取关键信息
- 第三步：查数据库获取订单详情
- 第四步：调用 LLM 判断是否符合退款政策
- 第五步：执行退款或生成拒绝邮件
- 第六步：发送通知
```

每一步做什么、走哪条分支都预先写死，LLM 只在特定节点被调用来做理解和判断。

**Agent 的做法**——只给目标，由 Agent 自主决定执行路径：

收到「处理退款申请」后，Agent 先阅读申请内容 → 判断需要查订单信息 → 发现情况特殊，主动去搜索退款政策文档 → 推理判断后决定执行退款 → 给客户发送邮件通知。每一步由 Agent 动态决策。

### 2.2 两者的定义

- **Workflow（工作流）**：LLM 和工具通过**预定义的代码路径**进行编排的系统。
- **Agent（智能体）**：LLM **动态主导自身流程与工具调用**的系统，由 LLM 自主决定如何完成任务。

![Workflow 与 Agent 的定义对比](../../images/xiaolin-agent/07-workflow-vs-agent-definition.png)

> [!tip] 大白话类比
> - **Workflow** = **工厂流水线**：「我（开发者）告诉你每一步该做什么」，每个工位和流向都提前设计好，LLM 只是在工位上完成指定动作。
> - **Agent** = **自主项目经理**：「我告诉你目标，你自己决定怎么做」，自己调研、制定计划、协调资源、推进执行。

### 2.3 核心区别在哪？

两者最核心的区别在于 **「谁在控制流程」**。

![Workflow 与 Agent 的核心区别](../../images/xiaolin-agent/08-workflow-vs-agent-control.png)

| 对比维度 | Workflow（工作流） | Agent（智能体） |
| --- | --- | --- |
| **流程控制权** | 代码预先写死 | LLM 动态自主决定 |
| **确定性与可预测性** | 确定、可预测、可复现 | 行为动态、存在不确定性 |
| **灵活性** | 较低，难应对预料之外的情况 | 高，能灵活适应变化 |
| **Token 成本** | 较低（约为 Agent 的 1/4） | 较高（需反复推理决策） |
| **可靠性与调试** | 行为可控，问题易定位 | 决策路径不确定，调试更困难 |

### 2.4 什么时候用 Workflow，什么时候用 Agent？

> [!note] Anthropic 工程建议
> **从最简单的方案开始，只在明确需要时才增加复杂度。**

- **优先用 Workflow**：任务步骤固定、可提前规划，或对可靠性要求极高（如金融交易、医疗系统）。
- **优先用 Agent**：任务开放性强、无法预知全部步骤，或需要灵活应对各种意外情况。
- **生产环境的常态——混合架构**：LangChain 指出「大多数生产中的 Agent 系统其实是 Workflow 和 Agent 的组合」。

![生产环境中的混合架构](../../images/xiaolin-agent/09-hybrid-workflow-agent.png)

例如智能客服系统：整体主干流程用 **Workflow** 控制（接收工单 → 分类 → 处理 → 回复），而在「处理」环节遇到复杂疑难问题时，再拉起一个 **Agent** 自主分析与解决。两者不是对立关系，而是工具箱里的锤子和螺丝刀，相辅相成。

---

## 3. Agent 有什么工作模式？

Agent「干活」有不同的组织与执行方式，常见的四大工作模式如下：

### 3.1 模式一：ReAct（边想边做）

**ReAct**（Reasoning + Acting，推理 + 行动）是最经典、最基础的 Agent 工作模式，几乎所有主流 Agent 框架底层都在使用。

![ReAct 工作模式](../../images/xiaolin-agent/10-pattern-react.png)

核心机制是一个三步交替循环：

```text
Thought（思考：分析当前状态，决定下一步做什么）
  → Action（行动：调用外部工具执行操作）
  → Observation（观察：获取工具返回的结果）
  → 回到 Thought，循环直至任务完成
```

- **生活比喻（出差收拾行李）**：先想「去上海三天先看天气」→ 查天气发现下雨 15–20°C → 想「要带伞和外套」→ 放进行李箱 → 想「还要确认酒店」→ 打开 App 检查……每一步先想后做，看完结果再决定下一步。
- **优点**：透明可审计（每步思考可见）、灵活适应（遇意外随时调整）、通用性强。
- **缺点**：Token 消耗大（每步都要完整推理）；有时会陷入死循环，反复执行相同动作。

### 3.2 模式二：Plan-and-Execute（先想好再做）

将工作拆分为两个明确阶段：

1. **规划阶段（Plan）**：先制定出完整的执行计划清单。
2. **执行阶段（Execute）**：按计划逐项完成，无需每步都重新思考全局。

![Plan-and-Execute 工作模式](../../images/xiaolin-agent/11-pattern-plan-and-execute.png)

- **生活比喻**：出差前先列好完整清单（查天气、准备衣物、确认酒店、准备证件、叫车），然后逐项打勾执行。
- **优点**：**省钱**——规划只做一次，Token 消耗大约仅为 ReAct 的 1/5。
- **缺点**：灵活性不足，如果中途情况变化，原计划可能失效。
- **常见改进**：在执行过程中引入 **「重新规划检查点（Re-plan Checkpoint）」**，每隔几步校验计划是否仍适用。

### 3.3 模式三：Reflection（做完再检查）

核心思想是 Agent 完成输出后不急着交付，而是先自我审视与迭代改进（类似写完文章先通读润色再发布）。常见两种实现方式：

![Reflection 反思模式](../../images/xiaolin-agent/12-pattern-reflection.png)

1. **自我反思（Self-Reflection）**：同一个 Agent 完成初稿后切换为「审查者」角色审视自身输出，发现问题即修改，循环迭代直至满意。
2. **双 Agent 对话（Generator-Critic）**：一个 Agent 负责生成，另一个 Agent 负责评审，来回迭代（类似代码 Code Review）。

- **适用场景**：对输出质量要求极高的场景，如代码生成、法律文书、学术论文等。

### 3.4 模式四：Multi-Agent（团队协作）

当任务过于复杂、单个 Agent 难以胜任时，让多个专业化 Agent 各司其职（规划、调研、编码、测试），通过协作完成复杂目标。

![Multi-Agent 团队协作模式](../../images/xiaolin-agent/13-pattern-multi-agent.png)

- **主流框架**：LangGraph、CrewAI、OpenAI Agents SDK、Microsoft AutoGen 等。
- **工程警示**：Anthropic 提醒 **不要过早引入多 Agent 架构**——很多时候一个强大的单 Agent 已经足够，只有当任务确实需要拆分为多个并行或职责隔离的子任务时，才值得引入多 Agent。

### 3.5 四种工作模式对比总结

| 模式 | 核心思路 | 优点 | 缺点 | 典型场景 |
| --- | --- | --- | --- | --- |
| **ReAct** | 边想边做（Thought → Action → Observation） | 透明可审计、灵活、通用 | Token 消耗大、易陷入循环 | 动态探索、常规问答与工具调用 |
| **Plan-and-Execute** | 先列完整计划，再逐步执行 | 省 Token（约 ReAct 的 1/5） | 遇环境变化不够灵活（需 Re-plan） | 目标清晰的多步骤任务 |
| **Reflection** | 生成后自我审查或双 Agent 评审迭代 | 显著提升输出质量 | 增加延迟和推理成本 | 代码生成、法律/学术写作 |
| **Multi-Agent** | 多角色专业化分工协作 | 可处理超复杂/并行子任务 | 架构复杂、协调和调试成本高 | 端到端研发、多维度深度调研 |

> [!tip] 实际落地方式
> 这四种模式并不互斥，生产中通常**组合使用**：例如整体采用 **Multi-Agent** 分工协作，每个子 Agent 内部运行 **ReAct** 循环，最终交付前再加一道 **Reflection** 质检环节。

---

## 4. Function Call 是什么？

### 4.1 从「只会说话」到「能做事情」

2023 年之前，LLM 只能生成纯文本。2023 年 6 月 OpenAI 率先推出 **Function Call（函数调用）**，使 LLM 不仅能生成自然语言，还能以结构化形式告诉外部程序：**「我想调用某个函数，参数是这些」**。

![Function Call 的概念](../../images/xiaolin-agent/14-function-call-concept.png)

> [!tip] 类比理解
> - 没有 Function Call：一个只能写字的人，问他天气只能凭记忆猜「上海三月通常比较潮湿」。
> - 有了 Function Call：学会了「打电话」，问天气时会拨给气象台（调用 API），拿到实时数据后再答复「今天上海 22°C，多云」。

### 4.2 Function Call 的工作原理

Function Call 的完整工作流程分为四步：

![Function Call 四步工作流程](../../images/xiaolin-agent/15-function-call-workflow.png)

1. **定义函数（Tool Schema）**：开发者预先用 JSON 格式向 LLM 声明可用工具的名称、功能描述与参数结构。

```json
{
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "description": "获取指定城市的实时天气",
        "parameters": {
          "type": "object",
          "properties": {
            "city": {
              "type": "string",
              "description": "城市名称，比如：上海"
            }
          },
          "required": ["city"]
        }
      }
    }
  ]
}
```

2. **模型判断**：LLM 分析用户意图，自主决定是否需要调用工具、调用哪个工具，并生成结构化参数（如 `{"city": "上海"}`）。

```json
{
  "tool_calls": [
    {
      "type": "function",
      "function": {
        "name": "get_weather",
        "arguments": "{\"city\": \"上海\"}"
      }
    }
  ]
}
```

3. **执行函数**：**关键点——LLM 自己并不执行函数**，它只输出调用指令；真正解析参数、发起天气 API 请求并拿到 `22度，多云` 结果的是**你的应用程序**。
4. **生成回答**：应用程序将真实返回数据再次传给 LLM，LLM 结合客观数据生成自然语言回答。

### 4.3 为什么 Function Call 这么重要？

Function Call 解决了两个核心难题：

1. **「什么时候调用」的判断问题**：根据自然语言意图自动推理是否调用以及调用哪个工具，无需手写大量硬编码条件分支。
2. **「传什么参数」的提取问题**：自动从非结构化自然语言中抽取结构化参数（如从「帮我查一下北京后天的天气」中提取 `city=北京`、`date=后天`）。

![Function Call 解决的两个核心问题](../../images/xiaolin-agent/16-function-call-importance.png)

这两项能力共同把 LLM 从「文本生成器」变成了「驱动外部系统的决策引擎」。目前主流大模型（GPT、Claude、Gemini、Llama 等）均已支持 Function Call，尽管各家 API 格式略有差异，但底层原理一致。

### 4.4 Function Call 和 Agent 的关系

![Function Call 与 Agent 的关系](../../images/xiaolin-agent/17-function-call-vs-agent.png)

- **Function Call**：一次性的**单步调用**，是 Agent 的 **「原子操作」**（底层技术基石）。
- **Agent**：在循环中反复使用 Function Call，观察反馈并决定下一步动作，是 Function Call 的 **「高级编排」**。完成一个复杂任务往往需要连续执行十几次 Function Call。

---

## 5. MCP 是什么协议？

### 5.1 Function Call 的集成困境

当 Agent 需要连接 Slack、Google Drive、GitHub、PostgreSQL 等越来越多外部服务时，纯 Function Call 方式会暴露出严重的集成痛点：

![Function Call 的 N×M 集成困境](../../images/xiaolin-agent/18-function-call-nm-problem.png)

- **$N \times M$ 集成爆炸**：$N$ 个 AI 应用对接 $M$ 个外部服务，需要编写 $N \times M$ 套定制适配代码，完全不可扩展。
- **厂商格式不统一**：OpenAI 使用 `tool_calls`，Anthropic 使用 `tool_use` content block，各家参数结构存在差异。

### 5.2 MCP 的诞生

2024 年 11 月，Anthropic 开源了 **MCP（Model Context Protocol，模型上下文协议）**，常被形象地称为 **「AI 界的 USB-C 接口」**。

![MCP：AI 界的 USB-C 接口](../../images/xiaolin-agent/19-mcp-usbc-analogy.png)

正如 USB-C 统一了各种设备杂乱的充电线和数据接口一样，MCP 提供了一套**统一开放标准**，让任何 AI 应用都能以同一种方式连接任何外部工具和数据源。

![MCP 统一标准示意图](../../images/xiaolin-agent/20-mcp-unified-standard.png)

### 5.3 MCP 是怎么工作的？

MCP 架构包含三个核心角色：

![MCP 三大核心角色架构](../../images/xiaolin-agent/21-mcp-architecture.png)

- **MCP Host（宿主）**：用户直接使用的 AI 应用（如 Claude Desktop、Cursor、自研 Agent 应用），是交互发起方。
- **MCP Client（客户端）**：驻留在 Host 内部，充当「翻译官」，负责与各个 MCP Server 建立并维持协议通信。
- **MCP Server（服务端）**：对外暴露具体工具能力与数据资源（如 GitHub MCP Server 提供搜索代码、创建 Issue、查看 PR 等工具；Slack MCP Server 提供发送消息、搜索频道等工具）。

**完整调用链路**：

```text
用户提问 → MCP Host 通过 MCP Client 发现可用工具
  → AI 决定调用某工具 → MCP Client 向对应 MCP Server 发送请求
  → MCP Server 执行操作并返回结果 → AI 基于结果生成最终回答
```

![MCP 完整工作流程](../../images/xiaolin-agent/22-mcp-workflow.png)

### 5.4 MCP 解决了什么问题？

1. **将 $N \times M$ 简化为 $N + M$**：每个 AI 应用只需实现一次 MCP Client，每个服务只需提供一个 MCP Server，即可自动互通；新增服务无需改 AI 应用代码，新增 AI 应用也无需改服务代码。
2. **工具动态可发现（Discoverable）**：AI 应用启动时可自动查询可用 MCP Server、暴露的工具列表及参数 schema，使 Agent 能在运行时动态获得新能力，而非局限于硬编码函数。

---

## 6. Skills 是什么？

### 6.1 Skills 是什么？

Function Call 解决了调用函数的问题，MCP 解决了标准化接入工具的问题，但还缺一块拼图：**Agent 知道怎么用工具了，但它知道在什么场景下该按什么方法论来把事情做好吗？**

> [!tip] 实习生与工具的比喻
> 给新实习生一把锤子、螺丝刀和扳手（工具），他依然可能不知道「修椅子该先拧螺丝还是先敲钉子」。他缺的不是工具，而是**经验与方法论**——这就是 **Skills（技能）** 要解决的问题。

![Skills 技能概念](../../images/xiaolin-agent/23-what-is-skills.png)

**Skills** 是一种**自然语言指令文件**（通常为 Markdown 格式，如 Claude Code、Cursor 中的 `SKILL.md`），用于教导 Agent「在什么场景下、按什么步骤、遵循什么规范来完成特定任务」。

其结构由两部分组成：顶部 **YAML 元数据**（声明触发条件与描述）+ 正文 **自然语言行为指令**：

```markdown
---
name: Code_Review_Expert
description: 当用户要求进行代码审查时，自动触发此技能。
triggers:
  - "帮我 review 一下这段代码"
  - "代码审查"
---

# 身份设定
你是一个拥有 10 年开发经验的资深后端架构师，你极其看重代码的可读性、性能和安全性。

# 审查工作流
当你进行代码审查时，你必须严格按照以下步骤进行排查：
1. 看结构：检查代码是否符合单一职责原则，有没有超过 100 行的超长方法。
2. 查漏洞：重点检查是否存在 SQL 注入风险、越权访问风险或空指针异常风险。
3. 审性能：是否有在 for 循环里查数据库的愚蠢操作？是否有流对象没有及时 close 释放？
4. 给方案：你绝对不能只挑毛病，必须针对每个问题给出具体的修改建议，并且附带优化后的代码片段。

# 输出规范
语气要专业、极其直接，不要说废话。直接输出一份 Markdown 格式的审查报告，分点列出问题和修改方案。
```

> [!tip] 厨房与菜谱的比喻
> - **MCP** = 装满工具的**厨房**（刀、锅、烤箱、调料）→ 解决 **「能做什么」**。
> - **Skills** = **菜谱**（做红烧肉先焯水再炒糖色、加水炖 40 分钟、火候先大后小）→ 解决 **「该怎么做」**。

### 6.2 Skills 的工作方式

Skills 的核心是「知识 + 行为指令」，但在执行过程中同样可以驱动工具调用：

1. Agent 启动时扫描可用 Skills 列表；
2. 用户提出请求后，匹配对应的 Skill 并将其内容加载到当前上下文中；
3. Skill 不仅规范 Agent 的思考方式，还可通过 `allowed-tools`（如 Bash、Read、Edit）声明所需工具、打包可执行脚本，或指导 Agent 依次调用 MCP 工具 / Function Call。

例如一个「部署到测试环境」的 Skill，可在 `SKILL.md` 中声明 `allowed-tools: Bash`，并规定先跑 `npm test` → 再跑 `npm run build` → 最后执行部署脚本。加载该 Skill 后，Agent 便会按步骤调用工具完成真正部署。

### 6.3 Skills 有什么价值？

核心价值在于 **将人的专业经验和最佳实践编码为可共享、可复用的模块**。

![Skills 的核心价值与典型场景](../../images/xiaolin-agent/24-skills-value.png)

典型示例：

- **代码审查 Skill**：固化审查流程、安全/性能/可读性检查项及输出报告格式；
- **SQL 优化 Skill**：沉淀 DBA 优化经验（看执行计划、排查全表扫描、检查索引使用等）；
- **客服回复 Skill**：统一品牌话术、常见问题处理流及工单升级规则。

---

## 7. Function Call、MCP、Skills 有什么区别？

### 7.1 一个统一的比喻

把 Agent 想象成一名**新入职的员工**：

- **Function Call** = **「打电话的能力」**：学会拿起电话、拨号和沟通，这是与外部互动的最底层基础。
- **MCP** = **「公司的通讯录和电话系统」**：统一管理所有外部服务商与联系方式，新增联系人只需入库一次，全员共享。
- **Skills** = **「岗位培训手册」**：教导员工处理客诉的流程、做报表的模板、谈判的要点，传授的是做事的方法与规范。

![Function Call、MCP、Skills 统一比喻](../../images/xiaolin-agent/25-fc-mcp-skills-analogy.png)

### 7.2 三者的本质区别

![Function Call、MCP、Skills 多维度对比](../../images/xiaolin-agent/26-fc-mcp-skills-comparison.png)

| 对比维度 | Function Call | MCP | Skills |
| --- | --- | --- | --- |
| **解决的核心问题** | LLM 如何与外部函数交互（能力问题） | 如何用统一标准管理海量工具（集成问题） | Agent 如何获得领域专业方法论（知识问题） |
| **运行/生效位置** | 应用程序本地执行函数 | 外部 MCP Server 执行工具 | Agent 上下文窗口内生效（可驱动外部调用） |
| **技术本质** | API 协议（模型输出结构化调用请求） | 通信标准（定义 Client/Server 发现与调用协议） | 提示词/指令扩展（自然语言行为规范） |
| **标准化程度** | 各 LLM 厂商格式不统一 | 统一开放标准，跨厂商通用 | 暂无统一标准，各平台格式各有差异 |

### 7.3 三者是什么关系？

三者不是竞争关系，而是 **分层互补** 的协作体系：

![Function Call、MCP、Skills 分层协作关系](../../images/xiaolin-agent/27-fc-mcp-skills-layers.png)

- **Function Call（能力层 / 底层基础）**：提供模型发起结构化调用的原子能力。
- **MCP（连接层 / 标准化包装）**：建立在 Function Call 之上，统一工具的发现与通信协议（通过 MCP 调用工具时，底层依然依赖 Function Call）。
- **Skills（知识层 / 行为指导）**：处于独立维度，指导 Agent 何时调用工具、遵循何种策略与步骤完成任务。

> [!summary] 做饭总结
> **Function Call** = 会使用厨具的能力；**MCP** = 设备齐全且标准化的厨房；**Skills** = 菜谱与厨艺经验。三者结合，才能做出一桌好菜。

---

## 8. 什么是 A2A 协议？

### 8.1 为什么需要 A2A？

MCP 解决了 Agent 与**工具**之间的连接，但没有解决另一个问题：**多个由不同团队、不同框架开发的 Agent 之间，如何互相协作与通信？**

例如企业新员工入职场景：HR 部门的招聘 Agent、IT 部门的运维 Agent、财务部门的报销 Agent 可能分别基于 LangGraph、CrewAI、OpenAI Agents SDK 开发。它们需要协同完成入职、配电脑、设薪资账户，但彼此不认识、不知道对方能力与沟通方式。

![为什么需要 A2A 协议](../../images/xiaolin-agent/28-why-a2a.png)

### 8.2 A2A 是什么？

**A2A（Agent-to-Agent Protocol）** 是 Google 在 2025 年 4 月 Google Cloud Next 大会上联合 50+ 合作伙伴（Atlassian、Salesforce、SAP、MongoDB、LangChain 等）推出的开放协议。

它定义了一套跨框架、跨平台的标准，使不同 AI Agent 能够**互相发现、互相通信、互相委派任务**。

![A2A 协议简介](../../images/xiaolin-agent/29-what-is-a2a.png)

### 8.3 A2A 的核心概念

![A2A 的三大核心概念](../../images/xiaolin-agent/30-a2a-core-concepts.png)

1. **Agent Card（智能体名片）**：每个支持 A2A 的 Agent 发布一份 JSON 格式名片，声明自身身份、擅长领域、支持能力、交互方式与认证要求（类似 LinkedIn 简历），供其他 Agent 发现与评估。
2. **Task（任务）**：所有协作围绕 Task 展开。Client Agent（发起方）创建任务并发送给 Remote Agent（执行方），任务拥有明确定义的完整生命周期（创建 → 处理中 → 完成/失败），便于追踪状态。
3. **Message & Artifact（消息与制品）**：Agent 之间通过 **Message** 交换过程沟通信息，通过 **Artifact** 交付最终产出物（如深度分析报告）。

### 8.4 A2A 和 MCP 是什么关系？

> [!important] 黄金记忆点
> - **MCP 是「竖向」的**：处理 **Agent → Tool（工具/数据源）** 的连接。
> - **A2A 是「横向」的**：处理 **Agent ↔ Agent** 的协作通信。

Google 官方明确将两者设计为互补协议：在典型多 Agent 系统中，编排 Agent 通过 **A2A** 将子任务委派给专业 Agent，而每个专业 Agent 内部通过 **MCP** 连接自己所需的工具与数据源。

![A2A 横向协作与 MCP 竖向连接](../../images/xiaolin-agent/31-a2a-vs-mcp.png)

### 8.5 A2A 的技术特点

- **基于现有 Web 标准**：HTTP 传输、JSON 消息格式、SSE（Server-Sent Events）实时流式通信，无需引入全新基础设施。
- **原生支持异步与长时任务**：适配可能需要数小时的深度调研类协作，内置任务状态查询、进度推送、断线重连等机制。
- **模态无关（Modality Agnostic）**：支持在 Agent 之间交换文本、音频、视频、图像、结构化数据等多种模态内容。

### 8.6 A2A 的生态现状与协议分层格局

截至 2026 年初，A2A 仍处于早期演进阶段，普及度尚不及已成为事实标准的 MCP，但因背靠 Google 与 50+ 生态伙伴且补齐了 MCP 未覆盖的 Agent 间协作空白，前景被广泛看好。

至此，Agent 基础设施正在形成清晰的三层协议生态：

| 层级 | 技术/协议 | 核心定位 | 方向/作用 |
| --- | --- | --- | --- |
| **底层能力层** | **Function Call** | LLM 发起外部调用的原子能力 | 模型 ↔ 应用代码 |
| **竖向连接层** | **MCP** | 标准化 Agent 与工具/数据的连接 | Agent → 工具（竖向） |
| **横向协作层** | **A2A** | 标准化多 Agent 之间的发现与委派 | Agent ↔ Agent（横向） |
| **方法知识层** | **Skills** | 沉淀领域经验、流程与最佳实践 | 指导 Agent 思考与调用工具 |

---

## 9. 全文脉络回顾

> [!summary] 一张图/八句话速记（面试复盘用）
> 1. **LLM**：强大的文本生成引擎，但存在「不会做事、没有记忆、不会用工具、不会规划」四大弊端。
> 2. **Agent**：在 LLM 基础上补齐「规划、记忆、工具」，在循环中自主使用工具，实现从「回答问题」到「完成任务」的跃迁。
> 3. **Workflow vs Agent**：本质区别是**谁在控制流程**（代码控制 vs LLM 自主决策）；生产实践多为两者结合的混合架构。
> 4. **四大工作模式**：**ReAct**（边想边做）、**Plan-and-Execute**（先想后做）、**Reflection**（做完检查）、**Multi-Agent**（团队协作）。
> 5. **Function Call**：Agent 的原子操作，解决「何时调工具」和「提取什么参数」，由外部程序执行函数。
> 6. **MCP**：AI 界的 USB-C，将 $N \times M$ 集成降维为 $N + M$，提供动态可发现的标准化工具接入。
> 7. **Skills**：自然语言编写的「菜谱/岗位手册」，以知识与行为指令指导 Agent「该怎么做」，与 Function Call（能力层）、MCP（连接层）分层互补。
> 8. **A2A**：面向多 Agent 跨框架协作的开放协议，与 MCP 共同构成「横向协作 + 竖向连接」的完整协议生态。
