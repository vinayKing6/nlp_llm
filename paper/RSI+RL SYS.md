Ran check RSI references in vk-agent-design.md
Searched "Darwin Godel Machine" Sakana AI arxiv 2025
Searched "Absolute Zero" "Reinforced Self-play Reasoning" arxiv 2025
Searched "SEAL" "Self-Adapting Language Models" MIT arxiv 2025
Searched "GEPA" "Reflective Prompt Evolution" RL arxiv 2507.19457
Searched "Darwin Godel Machine" arxiv 2505.22954
Searched "Self-Challenging Language Model Agents" OR "R-Zero" OR "Agent0" RL self-evolving arxiv 2025

要把 **RSI（递归自改进）** 和 **RL（强化学习）** 结合起来，先要抓住它们天然的互补关系：

- **纯 RL（参数层）**：擅长把可验证的奖励内化进模型权重 $\theta$，提升底层推理和规划直觉；但**样本效率低**，而且只能优化给定脚手架和固定数据分布下的策略，改不了外围工具、Prompt 和工作流。
- **纯 RSI（非参数 / 元层）**：通过语言反思、改写 Skill/Prompt/工具代码，**样本效率极高**，能突破固定架构限制；但受限于冻结底座的能力上限，长期堆外围规则还会越来越臃肿。

因此，两者结合的最佳范式不是硬揉在一起，而是做成**“外环 RSI 进化系统与课程 + 内环 RL 沉淀能力进权重”的双层交替闭环**。

---

## 一、系统怎么设计？（5 个核心模块 + 1 条铁律）

### 核心铁律：严格划分“可变层”和“不可变可信底座”
这是 RSI + RL 系统的生死线。
- **允许进化的三类对象**：
  1. **参数权重 $\theta$**：底座模型或 LoRA 权重；
  2. **非参数制品 $\phi$**：Prompt、Skill、工具代码、上下文/记忆策略；
  3. **任务与课程 $\psi$**：自动生成的边界难度题目。
- **绝对不可变的底座（TCB）**：
  - 隔离沙箱、确定性 **Verifier**（单元测试 / 代码执行器 / 形式化检查）、**封存的 Holdout 评测集**、原子发布与回滚机制。
  - **原则：绝不允许被改进的 Agent 修改自己的裁判、考卷和晋级门禁。**

### 5 个核心模块
1. **Sandboxed Rollout（执行与轨迹采集）**：在隔离沙箱里跑当前系统 $(\theta_t, \phi_t)$，完整记录思维链、工具调用、报错和 Verifier 结果（Trace）。
2. **Proposer / Challenger（双路提案器）**：
   - **系统变异路**：看失败 Trace 做自然语言反思，提出受限的 $\Delta \phi$（改 Skill / Prompt / 工具代码）；
   - **课程生成路**：基于当前模型的能力边界（比如通过率在 30%~70% 的区间），构造带自动验证函数的新任务（Code-as-Task），避免固定题集学完后撞天花板。
3. **Archive & Pareto Selector（谱系档案池）**：不只保留一个“最高分单点”，而是保存多个在**不同子任务或质量-成本上互补**的历史版本，选父代时兼顾高分和多样性，防止早熟收敛。
4. **RL Trainer（权重更新引擎）**：有两种经典接法，可以按阶段结合：
   - **接法 A（外环探索 → 内环蒸馏内化）**：先用 RSI 靠 Skill、搜索、新工具解出难题，把通过 Verifier 的成功轨迹拿来做 RLVR（如 GRPO），把外围经验内化到权重 $\theta$ 里，然后裁剪冗余脚手架；
   - **接法 B（直接用 RL 训“如何自改进”）**：把**“生成自修改方案 / 生成任务”本身当成 RL 的 Action**，以修改后在独立验证集上的真实性能增益作为 Reward，用 RL 优化模型“提改进方案”的能力（SEAL / Absolute Zero 思路）。
5. **Sealed Certification & Release Gate（封存认证与发布门禁）**：所有候选必须通过独立、未泄露的封存集配对评测，达标才原子切换为下一代冠军，否则回滚。

---

## 二、怎么完成一个完整 Loop？（单代 $t \to t+1$ 闭环）

最稳健的运行方式是**交替冻结（类似坐标上升 / EM 算法）**，避免权重和脚手架同时乱变导致信用分配（Credit Assignment）彻底失控：

```text
当前冠军 (θ_t, φ_t)
   │
   ▼  [1. 沙箱采样 & 课程生成]
跑 Dev 题 + 自生成边界题，收集轨迹 Trace 与 Verifier 客观反馈
   │
   ▼  [2. 外环 RSI（先冻结权重 θ_t，进化系统 φ）]
基于失败 Trace 反思变异 → 生成候选 φ'_t → 在 Dev 上快速筛选 → 入档案池 Archive
   │
   ▼  [3. 内环 RL（冻结优胜系统 φ*_t，更新权重 θ）]
用可验证轨迹（或以“自编辑增益”为奖励）跑带 KL 惩罚的 RLVR/GRPO → 得到 θ'_t
   │
   ▼  [4. 封存集独立认证（Sealed Holdout Gate）]
在 Agent 从未见过的封存测试集上，同台重测 (θ_t, φ_t) vs (θ'_t, φ*_t)
   │   ├── 未通过 / 检测到 Reward Hacking → 丢弃并回滚，保留失败证据
   ▼   └── 通过（净提升 + 零硬规则退步 + 成本合规）
[5. 原子晋级与归档]
正式切换为下一代基线 (θ_{t+1}, φ_{t+1})，清理已内化的冗余外围指令 → 进入下一轮 Loop
```

### 跑通这个 Loop 最容易踩的 4 个坑（面试必提）
1. **Reward / Objective Hacking**：Agent 可能会钻空子（比如在代码任务里改掉单测、硬编码答案、绕过校验）。**解法**：Verifier 和封存测试集必须物理隔离只读，外加反作弊规则和抽检。
2. **双重非平稳性（Non-stationarity）**：$\theta$ 和 $\phi$ 同时改，根本不知道分涨了是因为 RL 训得好还是 Prompt 改得好。**解法**：每一轮交替冻结，并且用控制变量做消融归因。
3. **灾难性遗忘 & 分布坍塌**：连续 RL 容易忘掉老能力，纯自产自销容易退化到无意义的简单题。**解法**：RL 加 KL 散度约束 + 混入一定比例的历史高质锚点任务；课程生成卡在“中等难度（可学习区）”，全对或全错的题直接滤掉。
4. **封存集反复查询导致间接过拟合**：拿同一个测试集选 100 次冠军，哪怕没放进训练集也会过拟合。**解法**：限制封存集查询预算、只对 Dev 胜出的最终候选（Finalist）开放认证，并定期轮换未见测试池。

---

## 三、推荐必读文献（6 篇，直接覆盖 4 条核心技术路线）

这 6 篇是目前做 **RSI + RL 结合**最核心、面试聊起来最有含金量的代表作：

1. **SEAL: Self-Adapting Language Models**（MIT CSAIL, 2025, `arXiv:2506.10943`）
   - **最直接的 RSI + RL 结合**：模型自己生成“自编辑（self-edit）”数据和更新指令来微调自身权重，外层再套一个 **RL 循环**，以微调后的下游任务表现为奖励，教模型“怎么写出更有效的自更新”。
2. **Absolute Zero: Reinforced Self-play Reasoning with Zero Data**（清华等, 2025, `arXiv:2505.03335`）
   - **零数据自博弈 RLVR**：单个模型同时扮演**出题人（Proposer）**和**解题人（Solver）**，以代码执行器作为统一的可验证环境，零人工数据实现自演化课程与推理能力跃升。
3. **Self-Challenging Language Model Agents**（Meta FAIR / UC Berkeley, 2025, `arXiv:2506.01716`）
   - **工具型 Agent 的自挑战 RL**：提出 **Code-as-Task（CaT）**，让 Challenger 与真实工具交互后自动构造带验证函数的多轮任务，Executor 再用 RL 训练，非常适合看多轮工具 Agent 怎么闭环。
4. **Agent0: Unleashing Self-Evolving Agents from Zero Data via Tool-Integrated Reasoning**（2025, `arXiv:2511.16043`）
   - **课程 Agent + 执行 Agent 协同 RL 进化**：同一个底座分出 Curriculum Agent 和 Executor Agent，结合工具调用做零数据共进化，和上面两篇一起看能把“自演化课程 + RL”脉络摸透。
5. **Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents**（Sakana AI / UBC, 2025, `arXiv:2505.22954`）
   - **代码级 RSI 架构标杆**：用“开放式达尔文进化档案池 + 实证基准测试”替代理论 Gödel Machine 的形式化证明，让 Coding Agent 直接改写自身代码库（SWE-bench 从 20% 提到 50%），论文里专门剖析了 **Objective Hacking** 和沙箱安全问题。
6. **GEPA: Reflective Prompt Evolution Can Outperform Reinforcement Learning**（UC Berkeley / Stanford, 2025, `arXiv:2507.19457`）
   - **非参数 RSI vs 标量 RL 的深度对照**：用执行轨迹的自然语言反思 + Pareto 前沿进化复合系统 Prompt，在多项任务上用远少于 GRPO 的 rollout 次数反超 RL。读完这篇最容易想清楚：**哪些优化该交给外环语言反思，哪些才值得花算力上内环 RL**。

如果你想的话，也可以顺着你自己的 `vk-agent` 架构，把这套双环落成一页**面试系统设计白板图**，方便你被问开放架构题时直接照着画出来讲。