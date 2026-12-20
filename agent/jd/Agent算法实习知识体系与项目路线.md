# Agent 算法实习：知识体系、学习路线与项目选择

> 分析对象：`agent/jd/` 下的 10 份 JD 图片  
> 整理日期：2026-09-22  
> 目标：以第一段 Agent/大模型算法实习为目标，建立能落到简历、面试和作品集的学习路线。

## 先说结论

这些岗位并不只是在招“会写 Prompt 的人”。共同要求可以概括成一条完整链路：

> **理解模型 → 设计 Agent → 接入工具与知识 → 管理上下文和记忆 → 建立评测与数据闭环 → 优化效果/延迟/成本 → 必要时通过 SFT、偏好优化或 RL 进一步提升。**

对第一段实习，建议按以下优先级投入：

1. **必须拿下：Python 工程 + LLM 基础 + Agent 工作流 + Tool Calling/MCP + RAG/Memory + Eval。**
2. **形成竞争力：Harness Engineering、轨迹回放、失败复现、观测性、Docker/服务化。**
3. **形成差异化：数据构造、SFT/DPO、GRPO/PPO 与 Agentic RL。**
4. **按岗位选修：搜索推荐、电商、游戏 Agent、GUI/Browser Agent、Physical AI。**

不要把“会 LangChain”当成终点。JD 真正关心的是：你能否独立做出一个**稳定、可评测、可迭代、可上线**的 Agent 系统。

---

## 一、JD 样本与岗位画像

| 公司/岗位 | 主要方向 | JD 中的高价值信号 |
|---|---|---|
| 米哈游 AI 研发工程师（Agent） | 游戏研发提效 | 代码审查、自动化测试、策划配置生成、跨团队需求抽象 |
| MiniMax 大模型算法实习 | 训练/推理/Agent | LLM/MLLM、SFT、RLHF/RLAIF、RAG、评测、分布式训练 |
| Shopee 电商 AI Agent 工程师 | ToC 购物 Agent | 意图理解、规划、Memory、工具链、多 Agent、Agentic Search/RL、线上 A/B |
| 携程大模型算法工程师（Agent） | 企业级 Agent | Harness、Mock、Replay、bad case 回归、RAG、MCP、延迟/成本指标 |
| 辛米尔 Agent 开发实习 | Physical AI/Agent Runtime | Runtime、工具封装、MCP、上下文压缩、Docker、CI/CD、轨迹可视化 |
| 字节跳动算法实习 | LLM/MLLM/Agent/GUI | PE、SFT、RL、多模态、业务算法 |
| 小红书 Agent 算法实习 | Agentic Search/Deep Research | 多轮搜索、Planner、Tool-use、Reflection、Evaluator、GRPO/veRL、完整训练闭环 |
| Shopee AI-Agent 算法实习 | 电商对话与后训练 | search plans、skill、推荐理由、memory、trace 蒸馏、SFT/DPO/GRPO、LLM-as-Judge |
| 拓竹 AI Agent 算法实习 | 工业故障诊断 | Multi-Agent、Skills、Harness、Prompt 自动评估、RAG、知识库 |
| 米哈游 Agent 算法研究实习 | 游戏智能体 | NPC/叙事/玩法、Planning、Memory、Tool Use、Reflection、Eval、RL、Sandbox |

### 这些 JD 的共同交集

**几乎所有岗位都在要：**

- Python、数据结构与算法、良好的代码能力；
- LLM/Transformer 基础，能解释模型能力与失败原因；
- 多轮对话、任务规划、工具调用、上下文管理；
- RAG、向量检索、知识库或长期记忆；
- 能把 Demo 做成完整系统，而不是 Notebook 玩具。

**反复出现、最值得重视的能力：**

- Agent 工作流：ReAct、Plan-and-Execute、Reflection、Multi-Agent；
- Harness Engineering：Mock、Replay、trace、失败复现、回归评测；
- Eval：任务完成率、工具调用准确率、事实一致性、幻觉率、延迟、Token/调用成本；
- 线上工程：API、异步与并发、Docker、CI/CD、可观测性、稳定性；
- 数据闭环：线上轨迹 → 清洗/标注 → 训练或 Prompt 优化 → 离线回归 → A/B 实验。

**研究型/高阶岗位额外要求：**

- SFT、DPO/偏好优化、PPO/GRPO、Reward Model；
- vLLM/SGLang、FSDP/DeepSpeed/Megatron、Ray/veRL；
- Agentic Search、Deep Research、Agentic RL；
- 论文复现、开源贡献或高质量实验报告。

---

## 二、需要掌握的知识体系

下面的“掌握”不是看过概念，而是能解释、实现、测量和排错。

### 1. 编程与软件工程地基（P0）

### Python

- 类型标注、dataclass/Pydantic、装饰器、上下文管理器；
- asyncio、并发、超时、重试、限流、取消；
- HTTP/JSON、REST API、SSE/流式输出；
- pytest、mock、fixture、参数化测试；
- logging、异常设计、配置管理、环境变量；
- 包管理与项目结构：uv/pip、pyproject.toml。

### 计算机基础

- 常用数据结构与算法，复杂度分析；
- 操作系统基础：进程、线程、协程、内存、文件系统；
- 网络基础：HTTP、连接池、超时与重试；
- 数据库基础：SQL、事务、索引；
- Git、Linux 命令行、Docker、基础 CI/CD。

### 达标标准

- 能写一个异步 Agent 服务，支持并行工具调用、超时和重试；
- 能为 Agent 节点和工具写单元测试；
- 能定位“模型问题、工具问题、数据问题、状态问题”分别发生在哪一层。

### 2. 机器学习与深度学习基础（P0）

- 训练/验证/测试集，过拟合，正则化，数据泄漏；
- 损失函数、梯度下降、反向传播、AdamW、学习率调度；
- 分类/排序/生成任务的指标与误差分析；
- PyTorch：Dataset/DataLoader、Module、训练循环、混合精度、checkpoint；
- 实验方法：基线、单变量对照、消融实验、置信区间与显著性意识。

### 数学要求

- 线性代数：向量、矩阵、点积、特征表示；
- 概率统计：条件概率、期望、方差、最大似然、采样；
- 微积分：梯度与链式法则；
- 信息论：熵、交叉熵、KL 散度。

第一段实习不要求把数学学成研究生课程，但必须能用它解释注意力、交叉熵、偏好优化和策略梯度。

### 3. Transformer 与 LLM 基础（P0）

- Tokenization、Embedding、位置编码；
- Self-Attention、Multi-Head Attention、Transformer block；
- Decoder-only 自回归生成与 KV Cache；
- temperature、top-p、top-k、停止条件及其行为影响；
- 上下文窗口、长上下文退化、Lost in the Middle；
- Prompt、结构化输出、JSON Schema、约束解码；
- 幻觉来源、模型校准、模型能力边界；
- 推理服务基础：batching、吞吐、首 Token 延迟、总延迟、显存占用；
- Hugging Face Transformers、vLLM 或 SGLang 的基本使用。

### 达标标准

- 能手写一个简化的 attention；
- 能用 Transformers 加载开源模型并完成生成/微调小实验；
- 能解释为什么某次 Agent 失败不能简单归因于“模型不够大”。

### 4. Agent 核心范式（P0）

### Agent Loop

- Observation → Reason/Plan → Action → Tool Result → State Update → Final；
- 停止条件、最大步数、预算、超时、重试与幂等；
- 确定性代码与非确定性模型之间的职责边界。

### 常见模式

- ReAct；
- Plan-and-Execute；
- Router/分类后分流；
- Reflection/Self-Correction；
- Manager–Worker 与 Handoff；
- Multi-Agent；
- Human-in-the-loop；
- Event-driven/State-machine 工作流。

### 必须理解的工程原则

- 不要让 LLM 做普通代码可以可靠完成的事；
- 状态必须显式、可序列化、可恢复；
- 每次工具调用要有参数校验、权限边界和错误语义；
- 每一步都要留下可重放的 trace；
- Agent 的“自主性”必须受预算、权限和停止条件约束。

### 5. Tool Calling、MCP 与 Skills（P0）

- Function Calling/Tool Calling 的 schema、参数验证与结果封装；
- 串行、并行、依赖型工具调用；
- 工具选择错误、参数错误、结果误读的分别评测；
- 工具超时、重试、熔断、幂等、权限控制；
- MCP 的 client/server、tools/resources/prompts 基本概念；
- Skills：能力封装、注册、发现、版本化、复用和权限声明；
- 沙箱执行：文件、Shell、浏览器或代码执行的隔离与审计。

### 达标标准

- 至少封装 5 个真实工具；
- 为每个工具做 schema 校验、Mock 和单测；
- 能记录工具入参、结果摘要、耗时、错误类型与重试次数。

### 6. Context、Memory 与多轮对话（P0）

- 短期状态：当前任务、已完成步骤、中间结果；
- 会话记忆：历史对话、摘要、上下文压缩；
- 长期记忆：用户偏好、事实、事件、经验；
- Memory 写入、读取、更新、遗忘和冲突解决；
- Persona、用户画像、偏好提取；
- 多意图澄清、追问策略、指代消解；
- 防止脏数据和错误记忆长期污染。

### 评测维度

- 记忆写入准确率、检索命中率；
- 时间一致性与冲突处理；
- 个性化收益；
- 隐私与删除能力；
- 上下文长度、延迟与成本。

### 7. RAG、搜索与推荐（P0/P1）

### RAG 基础

- 文档解析、清洗、切块、metadata；
- Embedding、向量相似度、ANN；
- 稀疏检索 BM25 与稠密检索；
- Hybrid Search、query rewrite、multi-query；
- Reranker；
- 上下文组装、引用与可溯源答案；
- FAISS、pgvector、Milvus 或 Elasticsearch 中至少一种。

### Agentic Search / Deep Research

- Query/任务分解；
- Search plan 与动态改写；
- 多跳检索、证据聚合、冲突消解；
- 来源质量判断和去重；
- 何时继续搜索、何时停止；
- 最终答案的证据覆盖率与引用正确性。

### 电商/推荐选修

- 召回、粗排、精排、重排；
- Precision/Recall、NDCG、MRR；
- 商品相关性、事实一致性和推荐理由；
- 预算、偏好、多约束筛选；
- 转化率、满意度与多目标优化。

### 8. Harness Engineering、Eval 与可观测性（P0，最容易拉开差距）

JD 多次直接提到 Harness、Mock、Replay、bad case 回归。这不是辅助工作，而是 Agent 算法迭代的核心基础设施。

### Harness 应具备的能力

- 统一模型和工具接口；
- Tool Mock；
- 轨迹记录与 Replay；
- 固定随机种子和版本信息；
- 失败样本一键复现；
- 数据集批量回放；
- Prompt/模型/工具版本对比；
- 失败分类与聚类；
- 成本、Token、延迟统计。

### 离线评测

- 任务完成率；
- 工具选择/参数准确率；
- 检索 Recall@K、MRR、NDCG；
- 答案事实一致性、引用正确性、幻觉率；
- 轨迹效率：步数、无效调用、重复调用；
- LLM-as-Judge，并用人工小样本验证 Judge 偏差；
- bad case 回归集，防止新版本修一处坏一处。

### 在线评测

- A/B 实验；
- 成功率、转化/满意度；
- P50/P95/P99 延迟；
- 单任务 Token/模型/工具成本；
- 超时率、错误率、人工接管率。

### 达标标准

你的项目 README 里必须有：评测集如何构造、指标定义、baseline、实验表格、失败案例与改进结论。

### 9. LLMOps 与线上工程（P1）

- FastAPI、异步任务、队列、缓存；
- Docker、基础 CI/CD；
- Prompt、模型、工具和数据版本管理；
- tracing、metrics、structured logging；
- 限流、重试、熔断、降级、fallback；
- 模型路由：能力/成本/延迟之间的选择；
- Sandbox、Secrets、权限与审计；
- Prompt Injection、数据外泄、越权工具调用防护。

### 10. 后训练与 Agentic RL（P1/P2）

### 先掌握训练全流程

- 数据构造、清洗、去重、质量检查；
- SFT：目标、数据格式、loss mask、LoRA/QLoRA；
- 偏好数据与 DPO；
- 推理/工具调用轨迹蒸馏；
- 训练、验证、checkpoint、评测。

### 再进入强化学习

- MDP：state/action/reward/transition；
- policy、value、advantage、credit assignment；
- PPO、GRPO 的目标和直觉；
- Reward Model、规则奖励、过程奖励；
- reward hacking、熵塌缩、训练不稳定；
- Agent 环境、rollout、长轨迹奖励与工具调用奖励；
- Ray、veRL；进阶再看 FSDP/DeepSpeed/Megatron。

### 学习边界

对第一段实习，能在 0.5B–3B 模型或可控小环境上完成一个**可复现的小规模 GRPO/SFT 实验**，比只会背 RLHF 公式更有价值。不要把多卡大集群作为开始学习的前置条件。

### 11. 多模态、GUI/Browser 与游戏 Agent（岗位选修）

- VLM/MLLM 基础、图文输入与 grounding；
- GUI/Browser Agent：观察页面、动作空间、状态跟踪、失败恢复；
- Computer Use 与沙箱安全；
- 游戏 Agent：NPC Persona、世界状态、任务系统、剧情一致性、长期记忆；
- 多 Agent 社会关系和事件流；
- World Model、仿真环境、奖励设计；
- 游戏中稳定性、一致性、可控性优先于“偶尔很惊艳”。

---

## 三、推荐学习顺序（16 周）

每周建议 15–20 小时；若时间更少，按阶段顺延，不要跳过评测。

| 阶段 | 周数 | 学习重点 | 必须产出 |
|---|---:|---|---|
| 1. 工程地基 | 1–2 | Python、asyncio、pytest、FastAPI、Docker | 带测试的异步 API 服务 |
| 2. LLM 基础 | 3–4 | Transformer、生成、Prompt、结构化输出、Transformers | 开源小模型推理与误差分析报告 |
| 3. Agent 核心 | 5–6 | ReAct、规划、Tool Calling、MCP、状态机 | 不依赖框架手写一个最小 Agent Loop |
| 4. RAG/Memory | 7–8 | Hybrid Retrieval、Rerank、引用、短/长期记忆 | 可引用、可评测的知识问答模块 |
| 5. 框架与系统 | 9–10 | LangGraph、OpenAI Agents SDK、Multi-Agent、HITL | 两种框架实现同一工作流并比较 |
| 6. Eval/Harness | 11–12 | Mock、Replay、trace、回归集、LLM-as-Judge | 自动评测 CLI + 指标面板/报告 |
| 7. 部署优化 | 13–14 | vLLM/SGLang、缓存、并发、监控、成本 | Docker 化部署与压测报告 |
| 8. 后训练选修 | 15–16 | SFT/DPO/GRPO、reward、veRL | 一个小规模、可复现的训练实验 |

### 时间紧时的最短路径

只做 8 周：阶段 1 → 2 → 3 → 4 → 6。框架只选 LangGraph，RL 暂缓。目标是尽快做出一个有 Harness 和 Eval 的作品，而不是收集更多课程。

---

## 四、最值得学习的 3 个热门开源项目

热度以 2026-09-22 GitHub 页面快照为准；Star 会随时间变化。选择标准不是单纯 Star 数，而是同时满足：JD 明确提及、社区活跃、能形成简历项目、覆盖不同能力层。

### 1. LangGraph：学习有状态 Agent 编排

- 仓库：[langchain-ai/langgraph](https://github.com/langchain-ai/langgraph)
- 当前热度：约 **42.1k Stars / 7.1k Forks**。
- 官方定位：用于构建长期运行、有状态 Agent 的低层编排框架，支持 durable execution、memory、human-in-the-loop 与 tracing。
- JD 对应：携程、Shopee、辛米尔、米哈游、小红书等岗位中的工作流、Memory、Multi-Agent、Reflection、Harness 与状态管理；部分 JD 直接点名 LangGraph。

### 应该学什么

1. State、Node、Edge、conditional routing；
2. checkpoint、失败恢复和持久化；
3. 子图、并行节点、Human-in-the-loop；
4. Planner–Executor、Reflection、Multi-Agent；
5. trace、测试、回放和线上状态迁移。

### 不要只做官方 Demo

用 LangGraph 做一个“电商/游戏二选一”的完整 Agent：

- 电商版：需求澄清 → 搜索/召回 → 对比 → 推荐理由 → 预算校验；
- 游戏版：玩家状态 → NPC 记忆 → 任务规划 → 工具动作 → 反思与状态更新；
- 必须支持暂停/恢复、工具 Mock、轨迹回放和不少于 50 条评测样本。

### 简历可写的结果

不要写“使用 LangGraph 搭建 Agent”。应写成可验证结果，例如：

> 设计 6 节点有状态 Agent 工作流，实现 checkpoint 恢复、并行工具调用和失败重试；构建 80 条回归集，工具调用成功率由 72% 提升至 91%，P95 延迟下降 24%。

### 2. OpenAI Agents SDK：学习生产级 Agent Runtime 与 Harness

- 仓库：[openai/openai-agents-python](https://github.com/openai/openai-agents-python)
- 当前热度：约 **29.6k Stars / 4.8k Forks**；官方 Release 页面在 2026-09 仍有连续版本发布。
- 核心能力：Agents、Tools、Handoffs、Guardrails、Sessions、MCP、Tracing、Human-in-the-loop、Sandbox Agents。
- JD 对应：Shopee JD 直接点名 OpenAI Agents SDK；同时高度匹配 Harness、Tool Calling、MCP、Memory、Tracing、Sandbox、Multi-Agent 和安全治理要求。

### 应该学什么

1. Runner/Agent loop 与生命周期；
2. Function Tool、MCP Tool 与 schema 校验；
3. Handoff 与 Agent-as-Tool 的差异；
4. Session/Memory；
5. Guardrails、审批和 Human-in-the-loop；
6. Tracing、异常分类与评测；
7. Sandbox Agent 的权限边界与可恢复执行。

### 推荐练习

构建一个“Deep Research + 报告生成 Agent”：

- Planner 拆解问题；
- Search/Reader 工具搜集证据；
- Writer 生成带引用答案；
- Critic 检查覆盖率、事实一致性和引用；
- Guardrail 限制高风险工具；
- 完整记录 trace，并能从失败步骤恢复；
- 用固定测试集比较单 Agent、Handoff、多 Agent 三种编排。

这一个项目能同时对齐 Agentic Search、Deep Research、Tool-use、Reflection、Evaluator、Multi-Agent、Harness 和 Eval。

### 3. veRL：学习 LLM 后训练与 Agentic RL

- 仓库：[verl-project/verl](https://github.com/verl-project/verl)
- 当前热度：约 **23.5k Stars / 4.6k Forks**。
- 活跃度：项目在 2026 年仍持续发布 Agent、VLA、可观测性、训练与推理相关能力；官方 README 将其定位为灵活、高效、生产级的 LLM 强化学习训练库。
- 核心能力：PPO/GRPO 等 RL 数据流，并可接 FSDP、Megatron-LM、vLLM、SGLang；生态中包含 DeepResearcher、Search Self-play、多步 Tool Calling 等 Agentic RL 工作。
- JD 对应：小红书、Shopee、MiniMax、米哈游 JD 中的 veRL、GRPO、PPO、RLHF/RLAIF、Reward、Agentic RL、分布式训练。

### 应该学什么

1. rollout、actor、critic、reference、reward 的数据流；
2. GRPO/PPO 配置和训练指标；
3. reward 设计与 reward hacking；
4. 训练/推理引擎切换，显存与吞吐；
5. 多轮工具调用轨迹如何进入 RL；
6. 训练稳定性、失败诊断与实验复现。

### 推荐练习

先做一个低成本项目，不要直接挑战大模型集群：

- 选择 0.5B–3B 开源模型；
- 构造一个可自动判分的小环境，例如多跳检索、SQL/计算器工具选择或迷你购物约束满足；
- 先做 SFT baseline，再做 GRPO；
- reward 至少拆为任务正确性、工具格式、调用成本三部分；
- 比较成功率、平均步数、reward、KL、熵和失败类型；
- 专门展示一次 reward hacking 或训练不稳定的发现与修复。

如果没有 GPU，先阅读框架数据流并在 Colab/租用短时 GPU 跑小模型；作品集重点放在**实验设计和误差分析**，不要伪装成大规模训练经验。

---

## 五、三个项目应该如何组合成一份作品集

三者不是三个互不相干的 Hello World，而应形成一条递进主线：

```text
LangGraph
  └─ 学会显式状态、工作流、Memory、失败恢复
       ↓
OpenAI Agents SDK
  └─ 学会 Runtime、工具、MCP、Guardrail、Trace、Sandbox、Eval
       ↓
veRL
  └─ 用轨迹和反馈做 SFT/GRPO，让 Agent 行为进一步优化
```

最终作品可以统一为“可训练的 Agentic Search/购物助手”：

1. 用 LangGraph 实现业务工作流；
2. 用 Agents SDK 版本实现运行时与安全机制，对比抽象差异；
3. 收集两者的轨迹，构造 SFT/GRPO 数据；
4. 用统一 Harness 离线评测；
5. 提供 Docker 一键启动、架构图、实验报告和演示视频。

这样能证明你既懂 Agent 应用，又懂系统工程，还接触过训练闭环。

---

## 六、作品集验收清单

每个项目至少满足以下要求：

- [ ] README 清楚说明问题、用户、约束和系统边界；
- [ ] 有架构图和 Agent 状态/数据流；
- [ ] 有真实工具，而不只是模型自问自答；
- [ ] 有结构化输出和参数校验；
- [ ] 有超时、重试、fallback 和最大步数；
- [ ] 有 Tool Mock、trace、Replay 和失败复现；
- [ ] 有不少于 50 条离线评测样本；
- [ ] 有 baseline、指标、消融和 bad case；
- [ ] 同时报告质量、延迟和成本；
- [ ] 有 pytest、Docker 和一键运行脚本；
- [ ] 不提交密钥、私人数据或不可公开的模型输出；
- [ ] 最好有 2–4 分钟演示视频和一篇技术复盘。

## 七、面试需要能够回答的问题

### Agent 设计

- 什么时候用工作流，什么时候用更自主的 Agent？
- ReAct、Plan-and-Execute、Reflection 各自解决什么问题？
- Multi-Agent 为什么可能比单 Agent 更差？
- 如何避免无限循环和工具滥用？

### RAG/Memory

- chunk size 如何选？为什么需要 reranker？
- 如何区分长期记忆和知识库？
- Memory 写错后如何更新、删除和防污染？
- 如何评价检索和最终生成各自的问题？

### Eval/Harness

- 如何构造 Agent 评测集？
- LLM-as-Judge 有什么偏差，如何校准？
- 如何回放一次失败但非确定的轨迹？
- Prompt 改动后怎样保证不退化？

### 工程化

- 工具超时、部分失败和重复调用怎么处理？
- 如何降低 P95 延迟和单任务成本？
- 如何设计模型路由和降级？
- 如何防止 Prompt Injection 导致越权工具调用？

### 后训练/RL

- SFT、DPO、PPO、GRPO 分别在解决什么问题？
- Agentic RL 的 state/action/reward 如何定义？
- 如何发现 reward hacking 和熵塌缩？
- 为什么离线指标提升不一定带来线上收益？

---

## 八、投递策略

### 第一优先：Agent 应用/工程型实习

适合在 8–12 周内形成竞争力，岗位关键词：

- Agent 开发实习生；
- 大模型应用算法；
- Agent 平台/Runtime；
- RAG/知识库；
- Tool Calling/MCP；
- Agent Eval/Harness；
- 搜索/电商/游戏 Agent。

### 第二优先：Agent 算法/后训练型实习

在已有完整项目、PyTorch 和实验基础后再重点投递，关键词：

- Agentic Search/Deep Research；
- LLM 后训练；
- Agentic RL；
- SFT/DPO/GRPO；
- Reward Modeling；
- 分布式训练/推理。

### 简历表达原则

项目描述采用：**问题 → 方案 → 规模 → 指标 → 你的具体贡献**。

弱表达：

> 使用 LangGraph、RAG 和向量数据库搭建智能 Agent。

强表达：

> 针对多约束商品导购构建 7 节点 Agentic Search 工作流，接入搜索/比价/库存 3 类工具；建立 120 条评测集和轨迹回放 Harness，使任务完成率从 68% 提升至 87%，无效工具调用下降 35%，P95 延迟控制在 4.2s。

---

## 九、参考链接与热度依据

- [LangGraph GitHub](https://github.com/langchain-ai/langgraph)：状态化编排、durable execution、memory、human-in-the-loop、tracing；页面快照约 42.1k Stars。
- [OpenAI Agents SDK GitHub](https://github.com/openai/openai-agents-python)：Tools、Handoffs、Guardrails、Sessions、Tracing、MCP、Sandbox；页面快照约 29.6k Stars。
- [OpenAI Agents SDK Releases](https://github.com/openai/openai-agents-python/releases)：用于核验近期版本活跃度。
- [veRL GitHub](https://github.com/verl-project/verl)：PPO/GRPO、FSDP/Megatron/vLLM/SGLang 集成及 Agentic RL 生态；页面快照约 23.5k Stars。

> 注：JD 图片中的岗位描述仅用于提取能力要求；学习路线按照第一段实习的投入产出比重新排序，并未把每一条高年限或研究岗要求都当成入门门槛。
