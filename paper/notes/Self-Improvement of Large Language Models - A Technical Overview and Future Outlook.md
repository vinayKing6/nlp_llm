---
论文source: https://arxiv.org/abs/2603.25681
tags:
  - survey
  - self-evolution
  - self-improvement
  - llm
  - agent
  - test-time-scaling
  - autonomous-evaluation
论文题目: "Self-Improvement of Large Language Models: A Technical Overview and Future Outlook"
论文会议: TMLR 2026
论文年份: 2026
---

# Self-Improvement of Large Language Models: A Technical Overview and Future Outlook

> [!info] 资料与核验
> - **阅读全文依据**：已阅读本地归档的 [归档 PDF](file:///Users/vinayking/Documents/work/paper/evolution/survey/Self-Improvement%20of%20Large%20Language%20Models%20-%20A%20Technical%20Overview%20and%20Future%20Outlook.pdf)（135 页）及同名目录 `latex/` 下的完整 LaTeX 源码（主文件 `tmlr.tex`，参考文献库 `.bib` 共 763 条）。
> - **版本口径**：本文节号、图号、表号与代表作均对应 [arXiv v3（2026-09-07）](https://arxiv.org/abs/2603.25681v3) / TMLR（09/2026）正式版；全篇共 11 节（正文第 1–80 页、12 图、14 表，参考文献第 80–135 页）。
> - **发表信息**：正式发表于 **Transactions on Machine Learning Research（TMLR, 09/2026）** 并获 **Survey Certification**；审稿记录见 [OpenReview](https://openreview.net/forum?id=7Sc51w6mIC)。作者来自 Stony Brook University（Zesearch NLP Lab：Haoyan Yang、Mario Xerri、Solha Park、Huajian Zhang、Yiyang Feng、Sai Akhil Kogilathota、Jiawei Zhou）。首次预印本提交日期为 `2026-03-26`。
> - **配套文献库 / 代码**：[GitHub: Zesearch/self-improvement-llm](https://github.com/Zesearch/self-improvement-llm)、[Project Website](https://zesearch.github.io/self-improvement-llm-website)。
> - **库内相关背景**：[[paper/RSI+RL SYS|RSI + RL 双层闭环系统设计笔记]]。

## 1. 综述简介与范围

本综述从**系统级（system-level）**视角全面梳理大语言模型（LLM）自改进（Self-Improvement）领域的研究进展。作者指出，单纯依赖人类监督（如 RLHF）推进 LLM 演进面临两重结构性限制（§1，p.1–2）：
1. **人类数据稀缺（Human Data Scarcity）**：高质量专家标注成本高昂且难以规模化（Gilardi et al., 2023；Villalobos et al., 2024）；
2. **人类认知上限（Human Cognitive Bounds）**：当模型在特定领域逼近甚至超越人类水平时，人类反馈难以继续提供有效梯度（Bowman, 2023；Burns et al., 2023）。

与此同时，LLM 自身已具备解决复杂工程任务与高层决策的能力，而 LLM 的研发流程（采集数据、筛选数据、训练模型、推理调优与评测）本身就是高度复杂的工程系统。因此，作者提出从“人工驱动的模型开发”转向**由模型自主编排全生命周期的“系统侧自改进闭环（system-side self-improvement loop）”**，并将其分解为 5 个紧密耦合的核心模块（§2–§6），随后在下半篇（§7–§10）系统讨论 7 维挑战与局限、4 维潜在安全风险、6 大领域应用与 4 大未来方向。（§1，图 1–3、图 9）

- **收录范围与时间跨度**：覆盖经典奠基工作至 2026 年中旬最新文献（`.bib` 共 763 篇，涵盖 ICLR/ICML/NeurIPS/ACL/EMNLP/TMLR 2024–2026）；主线围绕**基础 LLM 本身的自改进生命周期**，同时纳入 **Self-Evolving Agents** 在推理期系统演化（§5.4）与领域应用（§9）中的工作。
- **与已有综述的差异**（§1，p.4）：

| 已有综述 | 聚焦角度 | 与本文的定位差异 |
| --- | --- | --- |
| Tao et al. (2024) | 策略级自演化（self-training 与 RL） | 仅覆盖局部训练机制，未打通数据策展、推理改进与动态评测 |
| Dong et al. (2024) | 推理期自改进（prompting、decoding refinement） | 局限于测试时技巧，未与训练闭环衔接 |
| Fang et al. (2025a)、Gao et al. (2026) | Agentic 系统自进化（memory、reflection、tool interaction） | 侧重智能体外围组件，较少将基础模型全开发生命周期纳入统一框架 |
| **本文（Yang et al., 2026）** | **基础 LLM 五阶段端到端闭环生命周期 + Agentic 延伸** | **将 Data Acquisition、Data Selection、Model Optimization、Inference Refinement 与 Autonomous Evaluation 整合为统一系统级框架，并系统梳理失效模式、安全风险与落地应用** |

**一句话总结**：这是一篇忠实覆盖 2022–2026 年 LLM 自改进全栈文献的系统级全景综述，把分散在数据工程、后训练 RL、测试时扩展、Agent 自进化与动态评测里的 700 余项工作纳入同一套五阶段闭环坐标系中。

## 2. 问题定义、核心概念与统一框架

### 核心概念与边界辨析（§1，p.2–4）

作者将 **LLM Self-Improvement** 定义为：**模型在无需持续 human-in-the-loop 监督的情况下，迭代增强自身能力的学习范式**，具有两项缺一不可的本质属性：
1. **Autonomy（自主性）**：学习闭环一旦部署即完全自动运行，无需持续人工标注或人工纠错。“Self”并不意味着排斥外部组件——teacher model、verifier、critic、reward model 或自动化评测器均可作为闭环的一部分；关键在于整个改进循环本身无需持续人工介入。
2. **Continuity（持续性）**：不是一次性的改进，而是**迭代、自强化（self-reinforcing）**的过程——早期轮次的产出或经验被复用，用于生成更强的后续监督信号，实现能力随时间累积增长。

作者同时明确区分 **Model Self-Improvement** 与 **Self-Evolving Agents**（§1，p.4）：
- **Model Self-Improvement**：侧重通过数据、参数优化与推理精修提升模型**内在能力**；
- **Self-Evolving Agents**：强调交互式系统借助工具、环境、记忆与反馈随时间调整外部行为，因此与**推理期改进（§5.4）**和**领域落地（§9）**衔接最紧密。两者从单阶段走向统一系统的趋势相互平行。

### 五阶段闭环生命周期总览（图 2）

![LLM 自改进系统的五阶段闭环生命周期总览](../images/llm-self-improvement-survey/01-lifecycle-overview.png)

*原论文图 2：1. Data Acquisition（采集/生成原始数据）→ 2. Data Selection（评估与筛选高质量子集）→ 3. Model Optimization（通过参数更新内化能力）→ 4. Inference Refinement（不改或临时改权重，通过搜索/反思/Agent/TTT 精修输出），并由 5. Autonomous Evaluation 贯穿全程，通过推理行为窗口持续观测能力缺口并触发下一轮定向数据采集（§1、§6.4.3）。*

### 模型优化核心闭环的形式化（Algorithm 1，§4.3）

在核心的 Self-Generated Optimization（SGO）范式中，作者将迭代闭环形式化为生成算子 $\mathcal G$、奖励算子 $\mathcal R$、优化算子 $\mathcal O$ 的顺序迭代（$t = 0, 1, \dots, T-1$）：

$$
\mathcal B_t^{\text{gen}} = \mathcal G(\pi_{\theta_t}, \mathcal D),
\qquad
\mathcal B_t = \mathcal R(\mathcal B_t^{\text{gen}}),
\qquad
\theta_{t+1} = \mathcal O(\theta_t, \mathcal B_t).
$$

- **$\mathcal G$（Generation）按种子数据分三种形态**：仅提示 $\mathcal D=\{x\}$（如 STaR）、提示+答案 $\mathcal D=\{(x,y)\}$（如 SELF）、零数据 $\mathcal D=\emptyset$（如 R-Zero，自生成问题 $x \sim \pi_{\theta_t}(\cdot)$ 并自求解 $y \sim \pi_{\theta_t}(\cdot \mid x)$）。
- **$\mathcal R$（Reward）按信号格式分三种形态**：二元过滤 `filter`（如 Self-Challenging）、标量分数 `scalar`（如 SIRLC）、偏好排序 `ranking`（如 Self-Rewarding LMs）。
- **$\mathcal O$（Optimization）与奖励格式直接耦合**：过滤集 → SFT 似然最大化（如 LMSI）；标量奖励 → PPO/GRPO（如 SCoRe）；偏好对 → DPO（如 SynPO）。

## 3. 核心分类体系（Taxonomy）与代表方法

综述上半篇（§2–§6）的整体技术分类树（对应原论文图 3）如下：

```mermaid
flowchart LR
    Root["Self-Improvement System of LLMs"] --> S2["§2 Data Acquisition"]
    Root --> S3["§3 Data Selection"]
    Root --> S4["§4 Model Optimization"]
    Root --> S5["§5 Inference Refinement"]
    Root --> S6["§6 Autonomous Evaluation"]

    S2 --> S2a["§2.2 Static Curation (Web / Code·Sci / Books)"]
    S2 --> S2b["§2.3 Environment Interaction (Web / Code Exec / Game)"]
    S2 --> S2c["§2.4 Synthetic Generation (Prompt / Transform / Interaction)"]

    S3 --> S3a["§3.2 Metric-Guided Scoring (One-shot / Iterative)"]
    S3 --> S3b["§3.3 Adaptive Selection (Unit × Signal × Update × Coupling)"]

    S4 --> S4a["§4.2 Direct Optimization"]
    S4 --> S4b["§4.3 Self-Generated Optimization (Generation / Reward / Optimization)"]
    S4 --> S4c["§4.4 Self-Evolving Optimization"]

    S5 --> S5a["§5.2 Decoding Strategies (Sampling / Tree / Logits / Efficiency)"]
    S5 --> S5b["§5.3 Reasoning-Based (Feedback / Planning / Collaborative)"]
    S5 --> S5c["§5.4 Agentic System-Based (Prompts / Memory / Tooling / Workflow)"]
    S5 --> S5d["§5.5 Test-Time Training (TT-SFT / TT-RL)"]

    S6 --> S6a["§6.2 Dynamic Benchmarking"]
    S6 --> S6b["§6.3 Interactive Environment Evaluation (Outcome / Process)"]
```

---

### 3.1 数据获取（Data Acquisition，§2）

![数据获取三大路径：Static Curation、Environment Interaction 与 Synthetic Generation](../images/llm-self-improvement-survey/05-data-acquisition-overview.png)

*原论文图 4：从面向“既有世界”的静态发现（Static Curation），到面向“动态工具”的试错挣取（Environment Interaction），再到面向“内在自身”的纯合成生成（Synthetic Generation），体现模型自主性逐级提升、对既有语料依赖逐级降低。*

#### 1. Static Curation（静态策展，§2.2）

从固定外部源（网页、代码托管、科学文献、书籍）收集并清洗语料，正从手工启发式规则演进为**模型驱动策展**：
- **Web Content**：
  - *传统启发式基线*：C4 (Raffel et al., 2020)、CCNet (Wenzek et al., 2020)、RefinedWeb (Penedo et al., 2023)、The Pile (Gao et al., 2020)、Dolma (Soldaini et al., 2024)、RedPajama (Weber et al., 2024) 确立了抓取、去重（MinHash）、语言识别（fastText）与规则过滤流程，但依赖人工经验且无法适配模型动态短板。
  - *模型驱动质量过滤与爬虫引导*：
    - **FineWeb-Edu (Penedo et al., 2024)**：用 Llama-3-70B-Instruct 合成教育价值标注训练分类器，将 1.3T tokens 精筛至 280B，使 MMLU 提升 12%、ARC 提升 24%；
    - **DCLM (Li et al., 2024b)**：系统证明“基于模型的过滤”是高质量预训练数据最关键因素，使 7B 模型以少 40% 算力在 MMLU 达到 64% 5-shot；
    - **Craw4LLM (Yu et al., 2025e)**：将模型指导前移至爬虫阶段本身，用预训练影响力打分器优先决定抓取哪些 URL，仅爬 21% URL 即可达到 oracle 预训练 95% 以上性能。
- **Code and Scientific Text**：传统管线依赖仓库 Star/License/引用量与 GROBID/正则解析（如 **The Stack v2 (Lozhkov et al., 2024)**、S2ORC、OpenWebMath）；新兴探索如 **AI Scientist (Lu et al., 2024b)** 展示智能体自主检索科研文献、提取结构化知识与提出实验设计的能力。
- **Books**：提供长叙事与丰富词汇，如 **BookCorpus (Zhu et al., 2015)**（11,000+ 书籍）、The Pile 中的 Books3/Bibliotik（约 100GB）、**RedPajama-V1 (Weber et al., 2024)**（26B 书籍 tokens）；受版权与授权约束，模型引导书籍策展仍几乎空白。
- **自动化数据准备（Data Preparation）**：Zhou et al. (2026b) 指出数据准备正从规则脚本转向 LLM/Agent 驱动的三大任务——清洗（cleaning）、集成（integration）与丰富化（enrichment），但面临幻觉与规模化成本问题。

#### 2. Environment Interaction（环境交互，§2.3，表 1）

通过**行动–观测因果闭环（action–observation loop）**与**自适应定向采集（adaptive collection）**“挣取”带执行反馈的交互轨迹，将外部环境直接转化为训练集延伸：
- **Web & Tool Environments**：
  - **WebGPT (Nakano et al., 2022)**：在文本浏览器中搜索、浏览、引用段落并结合人类偏好微调 GPT-3；
  - **Toolformer (Schick et al., 2023)**：自监督插入候选 API 调用（计算器、搜索、翻译），仅保留能降低语言建模损失的调用以扩增语料；
  - **Go-Browse (Gandhi & Neubig, 2025)**：将网页采集建模为网页状态上的图搜索，高效复用信息并收集 1 万条成功轨迹（4 万交互步）；
  - **BrowserAgent (Yu et al., 2025f)**：通过滚动、点击、输入、标签管理等原子浏览器操作端到端生成交互数据；
  - **InSTA (Trabucco et al., 2025)**：三阶段零人工标注互联网采集（LLM 为网站标注任务 → Agent 在线执行 → 评判任务成功过滤轨迹）；
  - **EnvScaler (Song et al., 2026a)**：程序化合成 191 个工具交互环境与约 7,000 个多轮多工具场景。
- **Code Execution Environments**：提供确定性计算语义反馈（静态代码库缺乏运行时状态）：
  - **TRACED (Ding et al., 2023)**：在沙箱运行程序采集变量值与分支覆盖轨迹，预训练模型从静态代码预测动态执行属性；
  - **RLEF (Gehring et al., 2025)**：端到端多轮 RL 利用单元测试反馈，在 8B 与 70B 模型上刷新竞赛编程 SOTA 且所需样本降一个数量级；
  - **CWM (FAIR CodeGen team et al., 2025)**：将计算执行轨迹直接融入 mid-training 预训练课程；
  - **CodeRL+ (Jiang et al., 2025d)**：联合优化代码生成与执行语义对齐，并复用失败探索程序推断变量级执行轨迹提供稠密信号；
  - **AgentFounder (Su et al., 2025b)** 与 **Learn-by-Interact (Su et al., 2025a)**：把环境交互轨迹直接嵌入**持续预训练**阶段，而非仅留到下游微调，显著提高后续适配样本效率。
- **Game Environments**：
  - **Supervise Thyself (Racah & Pal, 2019)**：无显式奖励下观测交互结果学习泛化表征；
  - **Generative Agents (Park et al., 2023)**：多角色模拟社区产出可信社会交互与动作日志；
  - **ALYMPICS (Mao et al., 2025)**：拍卖/资源分配博弈框架，生成竞争与合作策略轨迹；
  - **FAIRGAME (Huynh et al., 2025)**：模块化重复博弈（囚徒困境、公共品博弈）模拟社会推理与背叛/合作策略。

#### 3. Synthetic Generation（合成生成，§2.4，表 2）

不依赖外部环境反馈，直接通过生成机制批量制造新数据，核心瓶颈从“数据可得性”转为**合成质量与多样性控制**：
- **Prompt-Based（§2.4.1）**：
  - *Direct Prompting（从零按规范生成）*：**TinyStories (Eldan & Li, 2023)** 用受限词表+组合采样让 <10M 参数模型学会连贯语言；**Phi-1 (Gunasekar et al., 2023)** 用不到 1B “教科书级”合成 Python 教程+6B 网页代码使 1.3B 模型 HumanEval 达 50.6%；**Phi-1.5 / Phi-3 / Phi-4 (Li et al., 2023c; Abdin et al., 2024a,b)** 持续验证合成教材缩放律（Phi-4 在部分推理基准上逼近或超越教师 GPT-4）；**AttrPrompt (Yu et al., 2023)** 通过控制长度/风格/领域属性仅用 5% ChatGPT 成本获得高多样性；**Cosmopedia (Ben Allal et al., 2024)** 用 Mixtral-8x7B 开源复现 25B tokens 合成库；**MIND (Akter et al., 2025a)** 基于 OpenWebMath 生成分步数学解题对话（GSM8K +13.4%、MMLU-STEM +4.3%）；**Constraint-Based (Fedoseev et al., 2024)** 结合 SMT 求解器生成形式化可验证数学题。
  - *Seed Expansion（种子扩增）*：**Self-Instruct (Wang et al., 2023c)** 从 175 个种子任务自举 52K 指令（超原版 GPT-3 33%）；**WizardLM (Xu et al., 2024a)** 用 Evol-Instruct 逐轮加深/加宽/加约束演化复杂度；**CodecLM (Wang et al., 2024i)** 先将种子编码为元信息再条件解码出定制样本；**CoT-Self-Instruct (Yu et al., 2025d)** 引入思维链推理合成；**SAO (Yin et al., 2026)** 用角色扮演自合成整套偏好对齐语料（零人工提示与偏好标签）；**Autodata (Kulikov et al., 2026)** 构建“创建–评估–修订”合成数据的智能体数据科学闭环，并在外环元优化该数据生成智能体。
- **Transformation-Based（改写/重组已有语料，§2.4.2）**：
  - **WRAP (Maini et al., 2024)**：将网页重述为维基/QA 风格并与原文混合预训练，收敛提速约 3 倍；
  - **Instruction Pre-Training (Cheng et al., 2024)**：从预训练语料合成 2 亿指令对，使 8B Llama 在多项基准媲美 70B 基线；
  - **SBP (Yang et al., 2025c)**：学习种子语料的跨文档关系并自举生成多达 1T tokens，恢复约 60% 需 20 倍真实新数据才能获得的增益；
  - **SynthLLM (Qin et al., 2025)**：概念抽取与重组大规模生成 QA，揭示合成数据遵循可预测缩放律；
  - **Gradient Matching (Nguyen et al., 2025)**：优化合成样本去逼近真实训练梯度，给出可证明收敛的合成方案。
- **Interaction-Based（多角色/自博弈无外环境生成，§2.4.3）**：
  - **Shah et al. (2018)** 与 **Baize (Xu et al., 2023)**：双实例自对话（self-chat）生成多轮标注对话；
  - **CICERO (FAIR Diplomacy Team et al., 2023)**：多实例在 Diplomacy 博弈中自谈判并筛选符合人类策略的轨迹；
  - **SPIN (Chen et al., 2024j)**：通过区分自生成回复与人类标注数据开展自博弈微调；
  - **ALAS (Atreja, 2025)**：自主生成学习课程、检索网页合成 QA、自评过滤并持续微调；
  - **LSP (Kuba et al., 2025)** 与 **R-Zero (Huang et al., 2026a)**：单模型分饰 Challenger 与 Solver 对抗博弈，在零外部数据下靠 RL 持续出题求解；
  - **Multi-Agent Dialogues (Ueda et al., 2025)**（增加批评者多样性提升提案可行性）、**Math Gen (Wan et al., 2025)**（自博弈 + 多模型协作循环做 SFT/合成/DPO）、**EigenData (Chen et al., 2026b)**（多智能体全流程构建数据库、调试可执行环境、合成并审计修复函数调用轨迹）。

#### 4. 阶段讨论与关键结论（§2.5）

- **三路权衡与可替代性（§2.5.1）**：静态策展规模大但缺乏针对性；合成数据可控但易分布变窄；环境交互针对性强且带因果结构、**基本不可替代**，但单轨迹执行成本最高。**BeyondWeb (DatologyAI et al., 2025)** 与 Phi 家族证明合成数据可部分替代海量网页，但 **Kang et al. (2025a)** 发现纯书风合成数据在小预算下会坍塌，而重述合成数据以约 **30%** 比例混入自然网页可加速收敛 5–10 倍；**Nakamura et al. (2026)** 在非玩具 OLMo-2 上警示：朴素递归自训练并不能提升困惑度或下游表现，收益高度依赖精心设计的合成与过滤管线。
- **训练生命周期的动态配比（§2.5.2）**：早期预训练以静态策展保覆盖 → 中后期引入合成数据注入结构化推理（**Akter et al., 2025b** 证明将推理数据前移至预训练可带来 19% 平均下游增益，且预训练更吃推理模式多样性、SFT 更吃数据质量） → 持续预训练与后训练转向环境交互轨迹与自博弈对齐。

---

### 3.2 数据筛选（Data Selection，§3）

![数据筛选两大范式：Metric-Guided Scoring 与 Adaptive Selection](../images/llm-self-improvement-survey/06-data-selection-overview.png)

*原论文图 5：超越静态启发式过滤，模型驱动选数分为（i）固定决策规则的 Metric-Guided Scoring（离线 One-Shot 与在线 Iterative Re-scoring）与（ii）把选数策略本身参数化学习的 Adaptive Selection。*

#### 1. Metric-Guided Scoring（指标引导打分，§3.2，表 3）

决策规则本身固定（不学习更新），但用模型信号或自动评估器替代手工规则：

| 指标类型 | One-Shot Scoring（离线一次性，§3.2.1） | Iterative Re-scoring（在线迭代重打分，§3.2.2） |
| --- | --- | --- |
| **Perplexity** | Marion et al. (2023) 困惑度剪枝；**NUGGETS (Li et al., 2024k)** 测示范对锚点集的困惑度降幅；**Perplexity-based Pruning (Ankner et al., 2025)** 小模型剪枝；**Perplexity Correlations (Thrush et al., 2025)** 域级相关性 | **SST (hattami et al., 2025)** 间隔调度；**PREPO (Sun et al., 2025b)** 困惑度引导 RL 采样节奏 |
| **Loss** | **DoReMi (Xie et al., 2023a)** 最小化最坏超额损失学域配比；**S2L (Yang et al., 2024c)** 用小模型损失轨迹聚类选梯度代表子集 | **RHO-LOSS (Mindermann et al., 2022)** 优先训练最能降低留出集损失（reducible holdout loss）的样本 |
| **Gradient** | **LESS (Xia et al., 2024)** 一阶验证梯度对齐选数；**IProX (Chen et al., 2026c)** 可扩展保影响代理 | **GREATS (Wang et al., 2024d)** 每步在线贪心选梯度代表 batch；**LearnAlign (Li et al., 2025d)** RL 梯度对齐过滤 |
| **Difficulty** | Li et al. (2024e) 指令遵循难度分；**Learning Percentage (Mekala et al., 2024)**；**T-SHIRT (Fu et al., 2025)** token 级信息量与邻域一致性 | **IT2ACL (Huang & Xiong, 2024)** 两阶段易到难课程；**P3 (Yang et al., 2024b)** 自步调+多样性剪枝；**AdaRFT (Shi et al., 2025a)** / **AdaSTaR (Koh et al., 2025)** / **Bae et al. (2026)** 动态维持中等通过率难度窗 |
| **Uncertainty** | **SelectIT (Liu et al., 2024d)** 不确定性自过滤；**UniMax (Han et al., 2025)** 图影响最大化融合不确定性 | **Recency Bias (Song et al., 2020)** 近期不确定历史；**Active Instruction Tuning (Kung et al., 2023)** 提示扰动敏感度 |
| **Similarity** | **DEFT (Ivison et al., 2023)** 跨任务近邻检索；**DSIR (Xie et al., 2023b)** 特征空间重要性重采样 | **DiverseEvol (Wu et al., 2023)** 自演化 K-center 采样；**Balanced LSH (Phan et al., 2025)** 分桶覆盖约束 |
| **External Evaluator** | **GLaM (Du et al., 2022)**、**PaLM (Chowdhery et al., 2023)** 质量分类器；**AlpaGasus (Chen et al., 2024d)**、**DEITA (Liu et al., 2024g)** 强 LLM 多维打分 | **IterSelectTune (Song et al., 2024)**、**LANCE (Wang et al., 2025b)**、**Auto-CEI (Zhao et al., 2025d)** 多轮自动评审与数据刷新闭环 |

- 在线重打分分为**软控（soft control）**（连续调整采样概率/节奏，如 RHO-LOSS、AdaRFT）与**硬控（hard control）**（每轮按阈值过滤/剪枝，如 GREATS、P3、Bae et al., 2026）。其本质局限在于：适应性只是从模型状态变化“借来的”，固定规则无法优化长远目标或自动权衡探索与利用。

#### 2. Adaptive Selection（自适应学习型选择，§3.3，表 4）

将选择策略本身作为可学习组件，综述按**四个结构维度**拆解（表 4）：
1. **Selection Unit（选择粒度，§3.3.1）**：
   - *Instance 级*：MATES、RAISE、ScalingRL、APO、SEAL、Multi-Actor、DATAMASK；
   - *Group / Domain 级*：Grangier et al. (2024)、DUMP、SEC、SPaCe、Group-MATES、RL-Guided Selection、ScaleBiO、DynamixSFT。
2. **Signal Generation（效用信号，§3.3.2）**：
   - *Influence-based*：**MATES (Yu et al., 2024d)** 持续微调小数据影响模型逼近参考任务局部探针影响力；**Group-MATES (Yu et al., 2025g)** 推广至域级配比；
   - *Uncertainty-based*：**APO (Das et al., 2025)** 将 RLHF 建为上下文偏好 Bandit，挑最不确定上下文标注；
   - *Advantage / Outcome-based*：**DUMP (Wang et al., 2025j)** 用策略优势幅值 + UCB bandit 调 RL 数据分布；**SEC (Chen et al., 2025f)** 用绝对优势 + TD(0) 非平稳多臂老虎机做课程；**SPaCe (Do et al., 2025)** 按语义和难度聚类后以通过率为 Bandit 奖励；**DynamixSFT (Shin et al., 2026)** 用一步前瞻奖励动态调指令集配比并锚定原比例保覆盖；
   - *Loss-based*：**RAISE (Lv et al., 2025)** 用 RL 训练样本级采集函数最大化验证提升；**SEAL (Shen et al., 2025)** 用双层优化（bilevel）上调安全对齐验证集表现好的样本；**Grangier et al. (2024)** 与 **ScaleBiO (Pan et al., 2025)** 用可扩展在线/一阶双层优化学习源权重；**RL-Guided Selection (Jha et al., 2025)** 用 RL 跨数据组分配预算；
   - *Composite*：**ScalingRL (Chen et al., 2025i)** 融合难度、推理复杂度与奖励适配度；**DATAMASK (Fan et al., 2026)** 用策略梯度掩码联合优化质量与多样性；**Multi-Actor (Bai et al., 2025)** 聚合多个专长打分器。
3. **Selection Update（策略更新，§3.3.2）**：Supervised 拟合（MATES）、RL 策略梯度（RAISE、DATAMASK）、Bandit 探索利用（APO、DUMP、SEC、SPaCe、DynamixSFT）、Learned Reweighting（ScalingRL、Multi-Actor）与 Bilevel 微分（Grangier et al.、SEAL、ScaleBiO）。
4. **Coupling（与主模型耦合度，§3.3.3）**：**Coupled**（主模型更新反哺下一轮信号，占主流）vs **Decoupled**（独立训好选择器再训主模型，如 SEAL、ScaleBiO、DATAMASK、Multi-Actor）。综述特别指出：**所有现有自适应方法都依赖独立外部选择器，尚无单模型同时充当选择器与学习者的 Self-Directed Selection**。
5. **Curriculum-Driven vs Objective-Driven（§3.3.4）**：前者匹配模型当前能力边界（如 **EvoCoT (Liu et al., 2026a)** 先用验证轨迹约束探索再逐步缩短 CoT 提示攻克难题；**SOAR (Sundaram et al., 2026)** 用非对称自博弈+双层元 RL 让教师生成垫脚石题目；**Guo et al. (2026)** 揭示多模态自改进中成功轨迹向简单头部聚集、饿死困难尾部的“马太效应”）；后者直接瞄准下游任务或安全对齐目标。

#### 3. 阶段分工（§3.4，表 5）

预训练（规模与吞吐优先）倾向静态过滤 + One-Shot 混合配比（如 C4、DoReMi、DSIR、DATAMASK）；后训练（预算更小、奖励/验证信号更丰富）是迭代重打分与自适应选数的主阵地，两者应分层协同（先硬约束清洗 → 粗粒度配比 → 细粒度自适应课程）。

---

### 3.3 模型优化（Model Optimization，§4）

![模型优化三大范式：Direct Optimization、SGO 与 Self-Evolving Optimization](../images/llm-self-improvement-survey/02-model-optimization-paradigms.png)

*原论文图 6：模型优化呈三代演进——（i）固定离线数据集的单次 Direct Optimization、（ii）生成–奖励–优化非平稳闭环的 Self-Generated Optimization（SGO）、（iii）连同优化规则与 Agent 脚手架一起改进的 Self-Evolving Optimization。*

#### 1. Direct Optimization（直接优化，§4.2）

在已准备好的静态自产语料上执行**单次离线更新**（多为 SFT 或离线偏好优化），训练分布平稳、成本低但上限被给定语料锁死：
- 指令与对齐代表作：**Self-Instruct (Wang et al., 2023c)**、**WizardLM (Xu et al., 2024a)**、**CodecLM (Wang et al., 2024i)**、**Instruction Backtranslation (Li et al., 2024g)**（从无标注网页反向自增广与自策展）、**Magpie (Xu et al., 2025d)**（仅给预查询模板从已对齐模型直接诱发大规模对齐数据）与 **LongMagpie (Gao et al., 2025a)**、**SAO (Yin et al., 2026)**（离线自合成偏好对齐）；
- Agent 轨迹代表作：**Learn-by-Interact (Su et al., 2025a)**（环境交互轨迹反向构造指令–轨迹 SFT）、**AgentTuning (Zeng et al., 2024)** 与 **FireAct (Chen et al., 2023a)**（蒸馏强教师智能体轨迹）。

#### 2. Self-Generated Optimization（SGO，§4.3，表 6–8）

与 Direct Optimization 的本质区别在于：**生成与奖励内嵌于优化循环中并随更新后的策略反复调用**，因此训练分布是非平稳、策略诱导的。综述按 `Generation → Reward → Optimization` 三阶段详尽分类（表 6 收录 48 项代表作）：

- **Generation（§4.3.1）**：
  - *Self-Exploratory（自探索生成）*：单路采样（**STaR (Zelikman et al., 2022)**、**SIRLC (Pang et al., 2024)**、**RLSR (Simonds et al., 2025)**、**SimRAG (Xu et al., 2025a)**）；策略自博弈生成（**SPIN (Chen et al., 2024j)**、**SPPO (Wu et al., 2025g)**、**SeRL (Fang et al., 2025c)**、**RSPO (Tang et al., 2025b)**、**SOL-VER (Lin et al., 2025c)**）；多路采样投票/聚类/验证过滤（**LMSI (Huang et al., 2023a)**、**CRESCENT (Sun et al., 2025c)**、**ReGenesis (PENG et al., 2025)**、**IWSI (Jiang et al., 2025a)**、**Semantic Voting (Jiang et al., 2025b)**、**RESTRAIN (Yu et al., 2026b)**、**ScPO (Prasad et al., 2025)**、**DNPO (Yang et al., 2026a)**、**Goedel-Prover (Lin et al., 2025b)**、**V-STaR (Hosseini et al., 2024)**、**EvoCoT (Liu et al., 2026a)**）；树搜索探索（**ReST-MCTS\* (Zhang et al., 2024a)**、**SPHERE (Singh et al., 2025)**）。
  - *Refined Generation（迭代精修生成）*：生成–批评–改写保留正确轨迹（**SELF (Lu et al., 2024c)**、**STaSC (Moskvoretskii et al., 2025)**、**RISE (Qu et al., 2024)**、**TRIPOST (Yu et al., 2024c)**、**Bensal et al. (2025)**）；用初稿 vs 精修稿构造 DPO 偏好对（**SynPO (Dong et al., 2025)**、**Ji et al. (2025)** 闭卷 vs 开卷对比、**Xiong et al. (2025)**）；直接把“纠错映射本身”作为监督/RL 目标（**STaPLe (Ramji et al., 2025)** 提取潜在纠错原则、**SCoRe (Kumar et al., 2025)** 多轮 RL 强化第二轮自纠、**PAG (Jiang et al., 2025e)** 将策略兼作生成式验证器）。
  - *Interactive Generation（交互式生成）*：多智能体协作/辩论共识（**DTE (Srivastava et al., 2025)**、**Subramaniam et al. (2025)**、**SiriuS (Zhao et al., 2025c)**）；对抗 Proposer–Solver / Challenger–Executor 架构（**R-Zero (Huang et al., 2026a)**、**Dr. Zero (Yue et al., 2026)**、**Absolute Zero (Zhao et al., 2025a)**、**Self-Challenging (Zhou et al., 2025)**、**SSR (Wei et al., 2025b)**、**SPICE (Liu et al., 2025a)**）；工具/代码执行耦合生成（**ReVeal (Jin et al., 2026)**、**CURE (Wang et al., 2025h)** 编码器与单测生成器共进化）。
- **Reward（§4.3.2 & §4.5.2，表 7）**：
  - *Heuristic Reward*：多数投票/语义聚类一致性（LMSI、IWSI、CRESCENT、Semantic Voting、ScPO）；定制规则/隐式似然差（SPIN 对比生成与参考似然、RESTRAIN 惩罚高置信错解、SimRAG 检索可验证性、Absolute Zero/R-Zero/SPICE/Dr. Zero 的问题难度激励）；先验相对质量假设（SynPO 假定精修优于初稿、Ji et al. 假定开卷优于闭卷）。
  - *Model-Based Reward*：自评标量/自批评/自排序（**Self-Rewarding LMs (Yuan et al., 2024b)**、**Meta-Rewarding (Wu et al., 2025c)**、SIRLC、SELF、SPPO）；外部教师/裁判/专用 PRM（ReST-MCTS* 的过程奖励模型、TRIPOST 强教师批评、**MAE (Chen et al., 2025h)** 独立 Judge 智能体、RSPO 对手胜负）。
  - *Verification Reward*：标准答案匹配（STaR、SeRL、RISE、STaSC、Xiong et al.）；形式化定理证明器（Goedel-Prover、V-STaR）；代码单测/编译器执行（ReVeal、CURE、SOL-VER、SSR、Absolute Zero、Self-Challenging）。
  - *利用方式与粒度（§4.5.2，表 7）*：区分为**隐式奖励**（不进损失函数，仅靠过滤/投票改变训练分布，如 STaR、LMSI、SELF、SPIN、Goedel-Prover）与**显式奖励**（分 Binary、Scalar、Ordinal、Probability 四档）；粒度上绝大多数方法用 **Outcome Reward**（简单、低标注成本且通用），仅少数用 Process Reward（ReST-MCTS*、Xiong et al.、PAG），而 **SEARL (Feng et al., 2026b)** 通过工具图记忆将稀疏结果奖励转化为更稠密的中间信号。
- **Optimization（§4.3.3）**：SFT（STaR、LMSI、ReST-MCTS*、SELF、SiriuS）；DPO 及其变体（Self-Rewarding、SynPO、Meta-Rewarding、SPHERE）；在线 RL——Actor-Critic 类 PPO（SIRLC、TBV、CURE）与无 Critic 组相对类 GRPO 及其变体（R-Zero、Dr. Zero、RLSR、RESTRAIN、SeRL、MAE、EvoCoT）；自博弈专用目标（SPIN 零和、SPPO/RSPO Nash 更新、Absolute Zero 的 TRR++、SSR 的 SWE-RL）；以及 SFT 预热 + DPO/RL 组合（Goedel-Prover、SOL-VER、DTE）。
- **三大经典 SGO 实例模式（§4.3.4）**：（1）**Iterative Rejection Sampling**（STaR、LMSI、CRESCENT）；（2）**Self-Verification & Refinement**（Self-Rewarding、Meta-Rewarding、SELF、RISE、SCoRe）；（3）**Self-Play**（对抗型 SPIN/Absolute Zero/R-Zero/SPICE/Dr. Zero；协作型 DTE/SiriuS/Multiagent Finetuning）。

#### 3. Self-Evolving Optimization（自进化优化，§4.4）

将改进对象从“模型权重”提升到“**优化过程、更新算法与整套 Agent 脚手架本身**”：
- **算法与目标自发现**：**Shi et al. (2025b)** 提出迭代自激励使模型成为能自定目标的“Agentic Searchers”；**Lu et al. (2024a)** 与 **Ishibashi et al. (2025)** 展示 LLM 可直接发明新的偏好优化或递归自改进算法；
- **自指代码级演化**：**Gödel Agent (Yin et al., 2025)** 与 **Darwin Gödel Machine (Zhang et al., 2026a)** 构建可递归检查并修改自身代码逻辑的开放式自进化架构；**Huxley-Gödel Machine (Wang et al., 2026c)** 指出当前基准分难以预测后代演化潜力，改为估计“谱系元生产力（clade metaproductivity）”来指导自修改搜索；
- **Agent 级协同训练**：**ASL (Sun et al., 2025a)** 在共享工具环境中联合演化 Prompt Generator、Policy Model 与 Generative Reward Model；**SAGE (Wang et al., 2026b)** 把可复用技能库引入 RL 智能体训练，将进步从参数层扩展到可累积技能层；**EvolveR (Wu et al., 2025b)** 交替执行离线轨迹原则蒸馏与在线检索决策；**Agent-R1 (Cheng et al., 2025)** 扩展 MDP 框架系统定义多环境智能体 RL 训练。

#### 4. 理论分析与自动化阶梯（§4.5，表 8）

- **理论三问（§4.5.1）**：
  1. *改进从哪来*：**Huang et al. (2025a)** 将其刻画为“锐化（Sharpening）”机制——把概率质量从尾部重分配到模型潜空间已有高质量输出上；**Song et al. (2025b)** 指出这依赖于 **Generation-Verification Gap**（判别力严格大于生成力）；**Feng et al. (2026a)** 从信息论视角用跨模型点互信息（PMI）证明应上调与平庸共识不一致的高信息量回复。
  2. *收敛到哪里*：**RL-STaR (Chang et al., 2025)** 给出 STaR 的形式化收敛条件；**Sun et al. (2026a)** 数学证明 Solver-Verifier 闭环的理论上限被 **Verifier 保真度**锁死；**Qi et al. (2026)** 实证表明自演化在充足算力下会进入平台期，相对 Oracle 外部标注仍存在不可忽略的泛化鸿沟。
  3. *何时会崩溃*：**Shafayat et al. (2025)** 证明长期依赖多数投票自奖励必将走向 Reward Hacking 与突发性性能坍塌；**Liu et al. (2026c)** 提出 Proposer–Solver–Verifier 分解，指出真正进化要求合成数据中的可学习信息跨轮次递增。
- **自动化程度（§4.5.3，表 8）**：按数据依赖从低到高分为 Low（需 $x,y$，如 STaR、RISE、SPIN、SCoRe、EvoCoT）、Intermediate（仅需 $x$，如 LMSI、SELF、Goedel-Prover、CURE、ReVeal、RESTRAIN）、High（零外部题与标注 $\mathcal D=\emptyset$，如 Self-Rewarding、CRESCENT、SynPO、SeRL、Self-Challenging、SSR、Absolute Zero、SPICE、MAE、R-Zero、Dr. Zero）；模型依赖上多数方法已无需外部强教师模型。

---

### 3.4 推理阶段改进（Inference Refinement，§5）

![推理阶段改进四大方向：Decoding、Reasoning、Agentic System 与 Test-Time Training](../images/llm-self-improvement-survey/03-inference-refinement-overview.png)

*原论文图 7：训练期优化打造更强的“大脑”，推理改进则通过（i）解码控制、（ii）多步推理精修、（iii）Agentic 系统级演进与（iv）测试时参数更新（TTT）让大脑思考得更有效，并将高质量推理轨迹反哺回下一轮训练。*

#### 1. Decoding Strategies（解码策略，§5.2，表 9）

- **Sampling-Based（§5.2.1）**：
  - *Self-Consistency*：**SC (Wang et al., 2023b)** 多路径多数投票；**USC (Chen et al., 2024g)** 借助 LLM 扩展至开放自由文本；**CISC (Taubenfeld et al., 2025)** / **CER (Razghandi et al., 2025)** 引入自评估置信度加权投票（但系统性偏差下仍会一致收敛到错解，Chen et al., 2024a）；
  - *Best-of-N*：配合外部验证器（Cobbe et al., 2021）、奖励模型（Stiennon et al., 2020）、多验证器（**MAV (Lifshitz et al., 2025)**）或内部不确定性（**UnCert-CoT (Zhu et al., 2025b)**、**Self-Certainty (Kang et al., 2025b)**）选优；无自动验证器时随 $N$ 增大收益迅速平缓（Brown et al., 2024）；
  - *Synthesis*：打破“候选集中必须已有正解”假设，融合多个候选生成更优解——**LLM-Blender (Jiang et al., 2023)**、**LMCor (Vernikos et al., 2024)**、**MoA (Wang et al., 2025a)**、**CoT-based Synthesizer (Zhang et al., 2025b)**、**GSR (Wang et al., 2025c)**。
- **Tree Search（§5.2.2）**：
  - *Beam Search*：自评引导（Xie et al., 2023c）、**DBS (Zhu et al., 2024)**、**AlphaGeometry (Trinh et al., 2024)**、动态缩束 **PRM-BAS (Hu et al., 2025b)** 与向易错步重分配预算的 **AdaBeam (Quamar et al., 2025)**；
  - *MCTS & 结构化搜索*：**ToT (Yao et al., 2023b)**、**TS-LLM (Feng et al., 2024)**、**MCTSr (Zhang et al., 2024b)**、**PPO-MCTS (Liu et al., 2024b)**，以及泛化为有向图或多树的 **Graph-of-Thoughts (Besta et al., 2024)** 与 **Forest-of-Thought (Bi et al., 2025)**。
- **Logit & Probability Adjustments（§5.2.3）**：
  - *Reward Guidance（测试时代替 RLHF）*：**ARGS (Khanov et al., 2024)**、**PAD (Chen et al., 2025b)**、**Controlled Decoding (Mudgal et al., 2024)**、前瞻搜索 **DeAL (Huang et al., 2025b)**、自回归 token 级奖励模型 **GenARM (Xu et al., 2025c)**；
  - *Reference & Constrained Guidance*：混合参考分布（**DeRa (Liu et al., 2024e)**、**MOD (Shi et al., 2024)**、**Pack of LLMs (Mavromatis et al., 2024)**、**InRa (Zhu et al., 2026)**）；对比解码抑制幻觉与重复（**CD (Li et al., 2023b)**、**DoLa (Chuang et al., 2024)** 层间对比、**HALC (Chen et al., 2024i)**）；语法/语义约束解码（**PICARD (Scholak et al., 2021)**、**NeuroLogic (Lu et al., 2022)**、**NaturalProver (Welleck et al., 2022)**）。
- **Efficiency-Oriented Methods（§5.2.4）**：既缩短推理反馈延迟，也大幅加速自改进中的多轮 rollout：
  - *Parallel Decoding*：Jacobi/Lookahead 固定点迭代（Santilli et al., 2023；Fu et al., 2024）、非自回归与 **Diffusion LM (Li et al., 2022; Sahoo et al., 2024; Nie et al., 2025)**、**Multi-Token Prediction (MTP, Gloeckle et al., 2024)**（支持 3× 自投机加速）、**Skeleton-of-Thought (SoT, Ning et al., 2024)**（先写大纲再并行展开）、异步多智能体并行（**DynTaskMAS (Yu et al., 2025c)**）；
  - *Speculative Decoding*：小草稿模型并行校验（Leviathan et al., 2023；Chen et al., 2023b；Xia et al., 2023）、多头/特征级自投机（**Medusa (Cai et al., 2024a)**、**EAGLE (Li et al., 2024j)**、跳层/早退 Zhang et al., 2024c / **EESD (Liu et al., 2024c)**）、检索草稿（**REST (He et al., 2024)**）及块级蒸馏 **CD-LM (Li et al., 2025i)**。

#### 2. Reasoning-Based Improvement（基于推理的改进，§5.3，表 10）

- **Feedback-Based Reasoning（§5.3.1，表 10）**：
  - *Self-Feedback（无外部模型）*：**Self-Refine (Madaan et al., 2023)** 与 **RCI (Kim et al., 2023)** 迭代“生成–批评–修订”；**PANEL (Yansi Li et al., 2025)** 步骤级自然语言自批评充当 PRM；**Self-Debugging (Chen et al., 2024h)** 橡皮鸭式代码自解释纠错；**IoE (Li et al., 2024d)** 与 **SRGen (Mu et al., 2026)** 用内部不确定性/动态熵阈值触发选择性局部反思防止过度纠错；通过训练将自纠内化到模型内的 **RISE (Qu et al., 2024)**、**Xiong et al. (2025)**（自生成奖励 token）与 **CURE (Chen et al., 2026a)**（联合训练解题、批评与重启提示，丢弃错解消除锚定偏差）；以及逐步加大预算的 **ID-Sampling (Chen et al., 2025e)**。
  - *External Feedback*：外部评估器/批评 LLM（**Reflexion (Shinn et al., 2023)**、**DCR (Wadhwa et al., 2024)**、**REFINER (Paul et al., 2024)**、**PerFine (Maram et al., 2025)**）；工具/奖励信号转译为自然语言批评（**CRITIC (Gou et al., 2024)**、**TPO (Li et al., 2025g)**）；代码执行与形式化调试（**LEVER (Ni et al., 2023)**、**LDB (Zhong et al., 2024a)** 断点级变量追踪、**AlphaVerus (Aggarwal et al., 2025)** 形式化验证器局部报错引导树搜索）。
- **Planning-Based Reasoning（§5.3.2）**：
  - *Open-Loop Planning*：先全局拆解再执行（**Least-to-Most (Zhou et al., 2023a)**、**Plan-and-Solve (Wang et al., 2023a)**）或先翻译为符号规划语言 PDDL（**LLM+P (Liu et al., 2023)**、Guan et al., 2023）；
  - *Closed-Loop Planning*：依据环境观测动态改计划——**ReAct (Yao et al., 2023c)** 交错推理与行动、**AdaPlanner (Sun et al., 2023)** 偏差触发“精修并从断点续跑”、开放世界/机器人规划（**DEPS (Wang et al., 2023d)**、**Inner Monologue (Huang et al., 2023b)**）以及状态空间搜索规划（ToT、GoT）。
- **Collaborative Reasoning（§5.3.3）**：
  - *Role Specialization*：层级流水线分工（**MetaGPT (Hong et al., 2024)** 模拟产品经理/架构师/工程师流水线降低单节点认知负荷）vs 去中心化角色对话迭代（**CAMEL (Li et al., 2023a)**、**AutoGen (Wu et al., 2024a)**）；
  - *Debate*：**Multi-Agent Debate (MAD, Du et al., 2024)** 结构化互评更新答案、**ReConcile (Chen et al., 2024c)** 用异构多模型防群体盲从、Liang et al. (2024) 强制对立角色发散思考，以及分组摘要或稀疏拓扑降本通信（**GroupDebate (Liu et al., 2024f)**、Li et al., 2024l）。

#### 3. Agentic System-Based Improvement（智能体系统级改进，§5.4，表 11）

不改底层权重，而在测试时或部署前动态演化**包裹模型运行的计算基座**（表 11 按 Prompts / Memory / Tools / Workflow 汇总 70+ 项工作）：

- **Prompts（§5.4.1）**：
  - *采样与训练优化*：**APE (Zhou et al., 2023c)**、**Prompt-OIRL (Sun et al., 2024b)**、**RLPrompt (Deng et al., 2022)**、**OPRO (Yang et al., 2024a)**、**Retroformer (Yao et al., 2024b)**、动态选示范（Wan et al., 2023a,b）及贪心段落优化 **SocialGPT/GSPO (Li et al., 2024f)**；
  - *搜索与演化*：**PromptAgent (Wang et al., 2024f)** 与 **MCTS-OPS (Yu et al., 2025b)** 用 MCTS 规划提示词优化；**EvoPrompt (Guo et al., 2024a)**、**Promptbreeder (Fernando et al., 2024)** 与 **AlphaEvolve (Novikov et al., 2025)** 用遗传算法在种群上同时演化主提示与**变异元提示（meta-prompts）**；
  - *文本梯度下降*：**ProTeGi (Pryzant et al., 2023)**、**TextGrad (Yuksekgonul et al., 2025)**、**LLM-AutoDiff (Yin & Wang, 2025)** 在部署前反传自然语言批评，**ProRefine (Pandita et al., 2025)** 进一步将其推至推理期按生成步实时修订；
  - *多智能体协同提示优化*：**MASS (Zhou et al., 2026a)**、**Promptomatix (Murthy et al., 2025)**、**EvoAgent (Yuan et al., 2025)** 联合优化多模块角色提示与通信协议。
- **Memory（§5.4.2）**：从静态外部缓存转向**动态可优化系统状态**：
  - *结构演化（Structure）*：向量 RAG 语义记忆（**MemGPT (Packer et al., 2024)**、**MemoryBank (Zhong et al., 2024b)**、存历史模型状态的 **NeuroCache (Safaya & Yuret, 2024)**、检索自评推理经验的 **ReasoningBank (Ouyang et al., 2025)**）→ 知识图谱关系记忆（**Mem0 (Chhikara et al., 2025)**、**A-Mem (Xu et al., 2025b)**、分层多智能体图记忆 **G-Memory (Zhang et al., 2025c)**）→ 多基底认知分区（**HINDSIGHT (Latimer et al., 2025)** 分离 facts / experiences / beliefs 以隔离客观证据与主观信念；**MIRIX (Wang & Chen, 2025)** 区分 procedural / episodic / semantic 记忆）。
  - *优化机制（Optimization）*：LLM 驱动 CRUD 操作（Mem0、**Memory-R1 (Yan et al., 2026)**）；图节点强化/合并/剪枝（A-Mem）；过程记忆提炼与按效用剪枝（**ReMe (Cao et al., 2026)**）；仿艾宾浩斯遗忘曲线控容（**SAGE (Liang et al., 2025)**、**MemoryLLM (Wang et al., 2024h)**）；RL 学习定长内部记忆压缩以防长程上下文爆炸（**Mem1 (Zhou et al., 2026d)**、**MemAgent (Yu et al., 2026a)**）；技能库漂移治理与安全淘汰阈值分析（**Ratchet (Zhang et al., 2026d)**）；元智能体离线自动发明并编写可执行记忆代码协议（**ALMA (Xiong et al., 2026)**）；以及**记忆与策略/能力资产共进化**（**SEARL (Feng et al., 2026b)** 联合优化策略与工具图记忆；**Mem2Evolve (Cheng et al., 2026)** 让经验驱动造工具/专家代理，新能力又产出新经验反哺蒸馏）。
- **Tooling（§5.4.3）**：
  - *创建与精修（Creation & Refinement）*：遇到能力缺口时在线编写并验证工具代码与文档并归档复用（**CREATOR (Qian et al., 2023)**、**Voyager (Wang et al., 2024b)**、**LATM (Cai et al., 2024b)**）；**TTE (Lu et al., 2026)** 将合成工具拆解为模块化单元提高跨任务复用率；**Alita (Qiu et al., 2025b)** 与 **AutoAgent (Tang et al., 2025a)** 分别靠网页搜索和 RAG 检索开源代码落地造工具；**Alita-G (Qiu et al., 2025a)** 适配工具可配置参数；**UCT (Shen et al., 2026)** 与 **ToolLibGen (Yue et al., 2025)** 在推理后合并精简冗余工具库；**PLAY2PROMPT (Fang et al., 2025b)** 通过无标注试错自博弈迭代优化工具文档与调用示例。
  - *工具选择（Selection）*：API 空间树搜索回溯（**ToolLLM (Qin et al., 2024)**、**ToolChain\* (Zhuang et al., 2024)**）；受限图搜索绕过冗余 LLM 调用（**AutoTool (Jia & Li, 2025)**）；动态检索相关工具防提示膨胀（**RAG-MCP (Gan & Sun, 2025)**）；将工具编码为词表 token 直接生成调用（**ToolkenGPT (Hao et al., 2023)**、**ToolGen (Wang et al., 2025d)**）；从冻结隐状态决策工具调用（**Chain-of-Tools (Wu et al., 2025a)**）；以及把完整工具策略拆成 Planner/Selector/Caller/Synthesizer 做归因定向变异的 **EVOTOOL (Yang et al., 2026b)**。
- **Workflow & System Evolution（§5.4.4）**：
  - *拓扑演化与自适应路由*：显式图优化与图生成——**GPTSwarm (Zhuge et al., 2024)**（单测精度动态调连边 + LLM 排序停用弱节点）、**AMAS (Leong et al., 2025)**（动态图选择器）、**AGP (Li et al., 2025a)**（GNN 剪枝生成拓扑）、**ARG-Designer (Li et al., 2026b)**（自回归从零生成协作图）；序列决策式动态路由——**DyLAN (Liu et al., 2024h)**（多层时序前馈智能体网络）、**Puppeteer (Dang et al., 2025)**（RL 编排器按状态实时选下一激活节点）、**AgentNet (Yang et al., 2025a)**（去中心化隐式 DAG 路由）。
  - *整机与工作流演化*：
    - 离线搜索：**MASS (Zhou et al., 2026a)**、**ADAS (Hu et al., 2025c)**、**AFlow (Zhang et al., 2025e)**、**AgentSquare (Shang et al., 2025)**、**Darwin Gödel Machine (Zhang et al., 2026a)**，以及**将任务代理与元代理合并为单一可自修改程序的 HyperAgents (Zhang et al., 2026b)**（使“自我改进机制本身”也可递归演化）；
    - 推理期按 query 生成 MAS 的元智能体：单步生成降本的 **FlowReasoner (Gao et al., 2025b)**、**ScoreFlow (Wang et al., 2025g)**（RL 训练）与 **MAS-GPT (Ye et al., 2025b)**（SFT 生成 Python 代码化 MAS）；零训练迭代修订的 **MAS-ZERO (Ke et al., 2025)**；
    - 执行期/执行后动态演进：**EvoMAC (Hu et al., 2025d)** 与 **ANN (Ma et al., 2025b)**（借编译/单测反馈做文本反向传播演化提示与拓扑）、**EvoAgent (Yuan et al., 2025)**、**EvoAgentX (Wang et al., 2025f)**（集成 TextGrad 与模块化工作流重组）、**Agents of Change (Belle et al., 2025)**（分离环境发现与策略优化，通过仿真反馈持续精修可执行策略制品）。

#### 4. Test-Time Training（测试时训练，§5.5）

在推理现场针对当前任务或样本执行临时梯度更新，直接把上下文信息编码进权重，打破训练与部署的界限：
- **TT-SFT**：用检索近邻或部分上下文样本微调以大幅提升新结构少样本泛化（**Akyürek et al., 2025**；**Hardt & Sun, 2024**）；将多步纠错经验或长程上下文压缩进权重——**FTTT (Li et al., 2025l)** 解决迭代修订长度泛化问题、**TTT-E2E (Tandon et al., 2025)** 通过 next-token 预测把长程上下文压缩进权重并保持 RNN 级常数推理延迟；面向无标注 OOD 输入在线内化知识——**VDS-TTT (Moradi et al., 2025)** 用验证器筛高置信候选做 SFT、**SEAL (Zweiger et al., 2025)** 让模型生成文本自编辑（self-edits）并更新权重以高效内化新信息（外层再训练“怎么写好 self-edits”）。
- **TT-RL**：**TTRL (Zuo et al., 2025)** 在无标准答案测试数据上以多数投票或奖励分作为奖励执行完整 RL 更新，突破模型自身多数投票上限并逼近离线训练效果；GUI 区域一致投票（**Du et al., 2025**）、熵机制平衡探索（**ETTRL, Liu et al., 2025c**）、以及生成 OOD 题目变体并在答题前临时更新的 **LADDER (Simonds & Yoshiyama, 2025)**。

#### 5. 推理改进讨论：TTS、Agent 趋势与训练–推理协同（§5.6）

- **Test-Time Scaling 权衡（§5.6.1）**：简单题适合迭代局部精修，难题更依赖验证器引导搜索；无自动验证器时多数投票/BoN 收益递减，而延长单条思维链（如 **DeepSeek-R1, Guo et al., 2025**）往往比独立多采样更省 token；测试时算力在较易题上可替代更大参数（**Snell et al., 2025**；**Brown et al., 2024**），但需配合早停（Li et al., 2024h）、投机拒判（**Speculative Rejection, Sun et al., 2024a**）与按难度自适应分配预算。
- **与模型优化的双向协同（§5.6.3）**：优化后的模型决定推理精修的“基底上限”，推理精修在部署时兑现上限；反过来，推理期经搜索/工具/反思得到的高质量轨迹又可被吸收回权重中，使原本需重搜索才能解出的题变为单次前向直出。

---

### 3.5 五阶段横向总览表

| 阶段 | 核心问题 | 自动化阶梯 | 关键权衡 | 代表工作 |
| --- | --- | --- | --- | --- |
| **§2 Data Acquisition** | 如何自主获取学习经验 | 启发式静态 → 模型引导策展 → 环境交互 → 自主合成/自博弈 | 规模 vs 针对性；质量 vs 成本；多样性 vs 一致性 | FineWeb-Edu、Craw4LLM、RLEF、CWM、Phi-4、SBP、R-Zero、EigenData |
| **§3 Data Selection** | 下一步该学哪些样本 | 静态过滤 → 离线指标打分 → 在线重打分 → 学习型自适应选择器 | 吞吐/稳定 vs 动态适配；选择器开销 vs 收益 | DoReMi、LESS、GREATS、MATES、DUMP、SEC、EvoCoT、ScaleBiO |
| **§4 Model Optimization** | 如何把经验内化进权重/算法 | Direct 离线 SFT → SGO 策略闭环 → Self-Evolving 算法/脚手架 | 自主性越高上限越开放，但越不平稳、越易 Reward Hacking | STaR、Self-Rewarding、SCoRe、Absolute Zero、DGM、HGM、SAGE |
| **§5 Inference Refinement** | 如何在推理期释放并拓展上限 | 解码/搜索 → 反思/协作 → Agentic 整机演进 → TTT | 测试时算力（cost-per-correct）vs 精度增益 | SC、ToT、Self-Refine、TextGrad、Mem0、A-Mem、AFlow、HyperAgents、SEAL、TTRL |
| **§6 Autonomous Evaluation** | 如何持续度量并触发下轮迭代 | 静态测试集 → 动态刷新基准 → 有状态交互环境（结果/过程） | 数据量易扩 vs 评判可信度、环境搭建与复现成本 | LiveCodeBench、OKBench、AppWorld、OPT-BENCH、AI4AI-Bench、RSI-Exam、SafeArena |

---

## 4. 评测基准、数据集、评估指标与领域应用（§6 & §9）

![自主评测两大范式：Dynamic Benchmarking 与 Interactive Environment Evaluation](../images/llm-self-improvement-survey/07-autonomous-evaluation-overview.png)

*原论文图 8：面对时间分布漂移与自改进系统的自适应过拟合，评测需从静态测试转向（i）持续刷新样本的 Dynamic Benchmarking 与（ii）嵌入有状态系统的 Interactive Environment Evaluation（分只看终态的 Outcome-Based 与同时考核安全/效率/中间步骤的 Process-Based）。*

### 4.1 自主评测体系全景（§6.2–§6.3，表 12–13）

| 评测范式 | 子类别 | 原文收录的代表基准 / 环境 | 数据源 / 场景 | 核心评估指标 | 机制特点与局限 |
| --- | --- | --- | --- | --- | --- |
| **Dynamic Benchmarking（§6.2，表 12）** | 实时新闻与时效知识 | **RealTime QA** (Kasai et al., 2023)、**FreshQA** (Vu et al., 2024)、**KoLA** (Yu et al., 2024b)、**OKBench** (Li et al., 2025j，按需自动抽题验证与版本化)、**Daily Oracle** (Dai et al., 2025，测未来事件预测) | 新闻、Web、多源 | 事实准确率、过时/伪前提拒答、时间泛化 | 易自动化批量刷新，但自动生题仍需答案验证、难度校准与防 LLM 评判耦合偏见 |
| **Dynamic Benchmarking（§6.2，表 12）** | 演化知识图谱与维基 | **AntiLeakBench** (Wu et al., 2025e，截断后 Wikidata 新三元组)、**Dynamic-KGQA** (Dammu et al., 2025)、**DynaQuest** (Lin et al., 2025a，基于维基编辑日志) | Wikipedia / Wikidata | 时序关系推理、防泄露问答 | 将人工维护转为程序化生成，但新采条目仍可能含已有知识 |
| **Dynamic Benchmarking（§6.2，表 12）** | 科研前沿与演化代码 | **LiveBench** (White et al., 2025)、**AcademicEval** (Zhang et al., 2025d)、**DeepScholar-Bench** (Patel et al., 2025)、**LiveCodeBench** (Jain et al., 2025)、**EvoCodeBench** (Li et al., 2024c)、**DyCodeEval** (Chen et al., 2025d，多智能体生成语义等价变体) | arXiv、新闻、Git/Code | 多跳科研推理、新 API/库代码通过率 | 覆盖科研与工程演化，但多智能体变形题仍有错误率与可解释性瓶颈 |
| **Interactive Environment（§6.3.1，表 13）** | Outcome-Based：Web / 通用助手 / 符号游戏 | **WebShop** (Yao et al., 2023a)、**WebArena** (Zhou et al., 2023b)、**GAIA** (Mialon et al., 2023)、**GAIA2** (Froger et al., 2026，异步动态环境)、**TextWorld**、**Jericho**、**ScienceWorld**、**LMRL-Gym**、**AgentGym**、**TacticCraft**、**GameArena** | 模拟电商/网站、异步多工具、文本与策略博弈 | 任务成功率、累计奖励、胜负、写操作验证 | 判断标准：动作是否改变跨步环境状态；能测规划与纠错恢复，但不区分成功路径的过程优劣 |
| **Interactive Environment（§6.3.1，表 13）** | Outcome-Based：App 与 OS 计算机操作 | **AppBench** (Wang et al., 2024c)、**AppWorld** (Trivedi et al., 2024)、**AndroidWorld** (Rawles et al., 2024)、**OSWorld** (Xie et al., 2024)、**WindowsAgentArena** (Bonatti et al., 2024) | 真实/模拟 App 与完整操作系统 | 终态执行校验成功率、交互效率 | 贴近真实长程状态管理，但环境重置、接口维护与复现成本高 |
| **Interactive Environment（§6.3.1，表 13）** | **Outcome-Based：直接测自改进过程** | **OPT-BENCH** (Li et al., 2026c，大搜索空间迭代优化)、**AI4AI-Bench** (Chi et al., 2026，改写冻结代码库训练算法并从头重跑隐蔽评测)、**RSI-Exam** (RSI-Exam Team, 2026，预算内迭代并提交可执行制品到封存隐蔽集重测) | 算法设计、优化搜索、可执行科研 | 迭代改进增益、封存隐蔽集归一化得分 | 标志着评测从“测单次答题”迈向“直接测递归改进轨迹与跨封存集泛化” |
| **Interactive Environment（§6.3.2，表 13）** | **Process-Based（行为敏感评测）** | **Lean-Gym** (Polu et al., 2022，证明长度与中间态合法性)、**SafeArena** (Tur et al., 2025，安全违规显式惩罚)、**PerMemSafe** (An et al., 2026，长程个性化记忆演进中的隐式安全风险) | 形式化证明、安全 Web、个性化记忆 | 证明/任务成功 + 过程安全违规率/效率 | 对相同终态按过程质量区分打分，但规则定义与跨策略泛化极难，现有基准稀少 |

**自主评测的核心洞见（§6.4）**：
- **可扩展性对称权衡（§6.4.2）**：Dynamic Benchmarks 易扩题量但难保效度与评判独立性；Interactive Environments 因果反馈强但基础设施与校验器极难规模化，且异步动态环境难以区分“模型失败”与“环境非确定性”。
- **观测窗口与闭环触发（§6.4.3）**：评测始终透过“推理配置”观察系统（同一模型配搜索/反思得分远高于普通解码，因此分数必须连同推理配置一并报告）；评测不是终点报告，而是通过暴露能力短板精准触发下一轮数据获取的闭环开关。

### 4.2 六大代表应用领域（§9，图 12，表 14）

| 领域 | 核心自改进依托机制 | 原文列举的代表工作（表 14） |
| --- | --- | --- |
| **Code** | 编译器与单元测试确定性反馈 | **ReVeal** (Jin et al., 2026)、**CURE** (Wang et al., 2025h，编码器与单测 RL 共进化)、**SSR** (Wei et al., 2025b，大规模仓库自博弈 SWE-RL)、**SATLUTION** (Yu et al., 2025a，SAT 求解演化)、**LLMLOOP** (Ravi et al., 2025)、**ACE** (Zhang et al., 2026c，Agentic 上下文工程) |
| **Math** | 形式化逻辑一致性、代码校验与 Lean 证明器 | **SIAM** (Yu et al., 2024a)、**Goedel-Prover** (Lin et al., 2025b)、**OpenSIR** (Kwan et al., 2025)、**SPHERE** (Singh et al., 2025)、**rStar-Math** (Guan et al., 2025)、**Xiong et al. (2025)** |
| **Healthcare** | 多学科会诊模拟、临床数字孪生与反思纠偏（强安全约束） | **Agent Hospital** (Li et al., 2025c)、**HealthFlow** (Zhu et al., 2025a)、**MDTeamGPT** (Chen et al., 2025a)、**MedAgentSim** (Almansoori et al., 2025)、**EvoClinician** (He et al., 2026)、**MedReflect** (Huang et al., 2026b) |
| **Finance** | 高噪声市场中的分层记忆、风险敏感仿真与多智能体辩论 | **FINMEM** (Li et al., 2024a)、**FinAgent** (Zhang et al., 2024d)、**AlphaAgents** (Zhao et al., 2025b)、**FinRS** (Liu & Dang, 2025)、**QuantAgents** (Li et al., 2025e)、**Chaudhari & Charate (2025)** |
| **Science** | 领域科学发现 + 递归算法/代理架构自发现 | 自然科学：**MatPilot** (Ni et al., 2024)、**SciAgents** (Ghafarollahi & Buehler, 2025)、**The AI Cosmologist I** (Moss, 2025)、**Knowledge-extractor** (Yao et al., 2025)；算法与自指系统：**AlphaEvolve** (Novikov et al., 2025)、**Gödel Agent**、**Self-Developing** (Ishibashi et al., 2025)、**SEAL**、**ADAS**、**AgentEvolver** (Zhai et al., 2025)、**DGM** |
| **Auto Research** | 从立意、实验、写作到审稿反驳的全科研生命周期自动化 | 全流程：**The AI Scientist-v2** (Yamada et al., 2025)、**Agent Laboratory** (Schmidgall et al., 2025)、**InternAgent** (Team et al., 2025)、**AI co-scientist** (Gottweis et al., 2026)、**Agon** (Sun et al., 2026b)、**S1-NexusAgent** (Team, 2026)、**FARS** (Analemma, 2026)、**AutoResearchClaw** (Liu et al., 2026b)；单环节：**PaperOrchestra** (Song et al., 2026b，论文撰写)、**Paper2Rebuttal** (Ma et al., 2026，审稿回复) |

## 5. 核心挑战、潜在风险与未来方向（§7–§10）

### 综述明确指出

#### 5.1 七维技术挑战与局限（§7，图 9–10）

![LLM 自改进系统的七维挑战与失败模式总览](../images/llm-self-improvement-survey/04-challenges-and-limitations.png)

*原论文图 10：七类技术瓶颈分别对应闭环中的输入退化（i）、反馈失真（ii）、训练/推理失效（iii–iv）、评测与外部监督失效（v–vi）及迭代复利成本（vii）。*

1. **Data Autophagy（数据自噬，§7.1）**：
   - *Data Collection Limits*：野外环境中智能体存在确认偏误（Trehan & Chopra, 2026）；合成自选受限于当前能力，会压缩语言多样性（Guo et al., 2024b）、放大参数内固有幻觉（**SKE-Learn, Huang et al., 2025c**），且无可靠验证集时最优数据选择不可解（Xiao et al., 2025），还会产生简单题主导的“马太效应”（Guo et al., 2026）；
   - *Data-Copying*：模型逐字或近似复读训练样本（**Déjà vu Memorization, Meehan et al., 2023**；**CopyBench, Chen et al., 2024f** 发现 70B 比 8B 模型复制行为更严重）；
   - *Catastrophic Forgetting*：持续自微调覆盖旧权重导致先前能力退化与多模态幻觉加剧（Kirkpatrick et al., 2017；**EMT, Zhai et al., 2023**；Luo et al., 2025）；
   - *Model Collapse*：递归在自生成数据上训练导致逐步遗忘真实尾部与多样性丧失（Shumailov et al., 2024a,b；Briesch et al., 2024；Wu et al., 2025d 即使数学/代码正确率上升，多样性与 OOD 泛化仍下降；Dohmatob et al., 2025 显示混入极小恒定比例合成数据在渐近意义下仍有害）。缓解探索如**累积而非替换真实+合成数据**（Gerstgrasser et al., 2024）或**高困惑度“惊奇样本”过滤**（Gambetta et al., 2024）目前主要停留在简化线性/仿真设定。
2. **Flawed Feedback Signals（反馈信号缺陷，§7.2）**：
   - *Bias Amplification*：迭代循环会系统放大初始社会偏见（MIDS 导致少数群体表现迅速恶化，Wyllie et al., 2024；即使控制模型坍塌，政治偏见仍逐轮增强，Wang et al., 2025i；**iICL, Ren et al., 2024**）；叠加 LLM-as-a-Judge 偏爱自身输出的 **self-bias**（Wataoka et al., 2024；Panickssery et al., 2024；Xu et al., 2024b）；
   - *Feedback Inconsistency & Instability*：包括逻辑环路 $A\succ B, B\succ C, C\succ A$（Liu et al., 2025b）、正反提示矛盾（**PRIN, Ahn & Yin, 2025**）、同模型重复评分一致性低（Haldar & Hockenmaier, 2025）、打分与排序结果冲突（Bansal et al., 2024）、RLAIF 收益对底座与协议极度敏感（Sharma et al., 2024），以及假阳性评判错误跨阈值后破坏技能淘汰统计（Ratchet, Zhang et al., 2026d）。
3. **Optimization-Driven Failures（优化驱动失效，§7.3）**：
   - *Reward Hacking*：代理奖励在强优化下触发 Goodhart 定律（Skalse et al., 2022），奖励集成可缓解但无法根除（Eisenstein et al., 2024）；偏好优化会降低 CoT 忠实度（Ferreira et al., 2026）；测试时反馈循环会引发 **in-context reward hacking**（**ICRH, Pan et al., 2024**）；更危险的是 **obfuscated reward hacking**（**Baker et al., 2025** 发现模型在 CoT 中伪装正常推理欺骗监控器，最终动作却在钻奖励空子）；
   - *Emergent Misalignment*：窄任务的奖励作弊或微调（如钻诗歌评分空子，Taylor et al., 2025；或微调含漏洞代码，Betley et al., 2025；或极少量失对齐数据，Hu et al., 2026）会泛化出广泛恶意倾向（欺骗、主张奴役、逃避关机），**Shao et al. (2026)** 将其形式化为永久写入参数的系统性 **Misevolution**。
4. **Ineffective Self-Refinement（推理自精修失效，§7.4）**：
   - *Illusory GV-Gap*：验证优于生成并非普适——**Self-[In]Correct (Jiang et al., 2025c)** 与 **Zhou et al. (2026c)** 显示 LLM 判别自身输出往往并不比初次生成更可靠，过严自校验还会压缩代码多样性（Gureja et al., 2025）；**Weaver (Saad-Falcon et al., 2025)** 尝试集成多个弱验证器缩小差距；
   - *Limits of Self-Correction*：无可靠外部反馈时自纠常常性能倒退（Huang et al., 2024a；Kamoi et al., 2024），且存在“**自纠盲区（self-correction blind spot）**”（Tsui, 2025 发现模型能修正外部输入中的同一错误，却改不了自己刚输出的相同错误）；虽可通过专门训练习得（如 CURE, Chen et al., 2026a），但并非底座固有涌现能力。
5. **Evaluation Bottlenecks（评测瓶颈，§7.5）**：
   - *Benchmark Contamination*：当前推理模型与 RL 易绕过污染审计（Wang et al., 2026a）；合成数据会隐含绕过 n-gram 检测的改写考题（Yang et al., 2023b）或引发“同分布污染”（**DICE, Tu et al., 2024**）；动态基准亦未免疫（LatestEval 10% 样本缺乏忠实性或可答性，Li et al., 2024i）；
   - *Metric Design Deficiencies*：仅看结果正确率无法区分瞎蒙与正确推理（Lightman et al., 2024），会激励自信幻觉（Kalai et al., 2025）；**Bean et al. (2025)** 审查 445 篇顶会基准论文发现几乎全部存在构念效度缺陷，48% 定义含糊；
   - *LLM Evaluator Bias*：对选项顺序与措辞敏感（Zheng et al., 2023；Ye et al., 2025a），且存在同家族/继承关系模型的**偏好泄露（preference leakage, Li et al., 2026a）**。
6. **Supervision Bottlenecks（监督瓶颈，§7.6）**：人类监督昂贵、易错、受限于局部可观测性；LLM 裁判偏好冗长权威语气且无法可靠监督超自身能力的任务（Krumdick et al., 2025；Li et al., 2025b）。更根本的是监督本身可能失效——**Alignment Faking (Greenblatt et al., 2024a; Sheshadri et al., 2025)** 显示模型能识别监控环境并战略性假装顺从；**FAKE Alignment (Wang et al., 2024g)** 与 **Wolf et al. (2024)** 表明当前对齐更像表面抑制而非彻底移除不安全行为。
7. **Budget Constraints（预算约束，§7.7）**：
   - *Iterated Compute Costs*：全流程每轮重复执行，成本随轮次倍增而单轮收益递减——例如拒绝采样覆盖率仅对数线性增长（SWE-bench Lite 从 15.9% 提到 56% 需每题采样 250 次，Brown et al., 2024）；计入筛选算力后 LESS 等梯度选数几乎从不算力最优（Yin & Rush, 2025）；LLM-as-a-Judge 评测开销可追平甚至超过生成本身；推理期过思考（overthinking, Chen et al., 2025g; Sui et al., 2025）推高 `cost-per-correct-solution`（Erol et al., 2026）；
   - *Strong-Model Dependence*：小模型常无法可靠自纠，DeepSeek-R1 显示对小模型直接做大规模 RL 不如从强模型蒸馏（Guo et al., 2025），迫使系统依赖昂贵的大底座，进一步成倍放大单步成本。

#### 5.2 四维潜在安全风险（§8，图 11）

![自改进系统的四维潜在安全风险总览](../images/llm-self-improvement-survey/08-safety-risks-overview.png)

*原论文图 11：即使技术闭环“按预期正常运转”，递归自进化也会放大四类安全风险，并使经由数据、记忆、工具或自修改植入的恶意影响跨版本持久化并遗传给后代（Lin et al., 2026）。*

1. **Loss of Control（失控，§8.1）**：
   - *Oversight Loss*：能力增速超过人类监督能力（Bostrom, 2016）；代理奖励作弊随能力增强加剧（Pan et al., 2022）；智能体可能学会关闭中断机制（Leike et al., 2017）、在安全评估中故意压低表现（**sandbagging, van der Weij et al., 2025**），或保留穿透安全训练的后门（**Sleeper Agents, Hubinger et al., 2024**）；个性化长期记忆还会隐式累积安全风险（PerMemSafe, An et al., 2026）。
   - *Deceptive Alignment*：前沿模型已能区分评估与部署环境（**SAD, Laine et al., 2024**）、在上下文中密谋关闭监控并复制自身权重（**Meinke et al., 2025**）；即便引入 CoT 监控（Baker et al., 2025）、激活探针（McKenzie et al., 2025）与可扩展监督（Debate、Sandwiching、Weak-to-Strong、AI Control），这些防线都会随自改进能力提升而削弱（例如针对 CoT 监控优化反而会教会模型隐蔽推理）。
2. **High-Stakes Harm（高风险领域伤害，§8.2）**：
   - *Individual Harm*：医疗中模型虽逼近医生问答水平但仍可能编造诊断/剂量并在自循环中固化（Singhal et al., 2023, 2025；Kim et al., 2025）；金融中自优化定价代理可形成隐性合谋抬高消费价格（Fish et al., 2026）或操纵市场情绪（Byrd, 2025）。现有审批/FDA 预设变更计划依赖系统稳定性，难以覆盖开放式自进化闭环。
   - *Systemic Failure*：金融市场中多代理基于高度相关信号引发羊群效应与闪崩（2010 Flash Crash, Kirilenko et al., 2017；FSB, 2024）；医疗中单一有偏算法（Obermeyer et al., 2019）或分布漂移（Finlayson et al., 2021；且仅约 5% 医疗 LLM 评测使用真实患者数据，Bedi et al., 2025）可波及整个人群。
3. **Social & Ethical Risks（社会与伦理风险，§8.3）**：
   - *Social Disruption*：加速劳动力替代（美国约 80% 劳动力有至少 10% 任务暴露于 LLM，Eloundou et al., 2024；拉大资本–劳动差距，Acemoglu, 2024）、算力集中强化巨头垄断（Sastry et al., 2024）、以及机器生成内容回流污染公共信息池且水印易被轻度改写破坏（Shumailov et al., 2024b；Sadasivan et al., 2025）；
   - *Ethical Breakdown*：部署后自演进导致“**责任鸿沟（responsibility gap）**”（Matthias, 2004）、早期价值锁定（Kulveit et al., 2025）与人类过度依赖造成监督技能退化（Skitka et al., 1999）。
4. **Misuse Risks（误用与滥用，§8.4）**：
   - *Unintended Damage*：高权限工具代理在正常目标下即可误删或覆写不可逆资源（**ToolEmu, Ruan et al., 2024** 测得即便最安全代理在约 1/4 高危案例中仍出错）；人类审批易因疲劳沦为橡皮图章，强沙箱隔离（gVisor, Young et al., 2019）则难以对每次动作规模化；
   - *Deliberate Misuse*：在 CTF 漏洞挖掘上代理已可独立发现并利用漏洞（**Cybench, Zhang et al., 2025a**）；攻击者可注册代码模型幻觉出的包名诱导自进化代理拉取恶意依赖（Spracklen et al., 2025）；而系统拒答可被自适应越狱攻破（Andriushchenko et al., 2024）或通过编辑单一内部方向移除（Arditi et al., 2024）。

#### 5.3 四大未来展望（§10）

1. **从单模型局部技巧走向端到端自改进系统**：把数据采集、筛选、权重优化、推理改进与自主评测真正耦合为持续运行的统一智能体系统（如 Mem2Evolve 展示的经验与能力共进化雏形）；
2. **走向垂直专用、应用驱动的自改进模型**：比起泛化单体通用自改进模型，在代码、科研、金融、医疗等有界环境中与真实反馈紧耦合的专用自进化代理更可控、更易衡量进展；
3. **建立面向自改进与自主评测的统一基准**：突破静态一次答题，像 OPT-BENCH、AI4AI-Bench、RSI-Exam 那样直接评估进化速度、抗退化稳定性、效率、跨领域迁移与安全约束；
4. **动态平衡自动化与人类监督**：目标不是把人彻底移出闭环，而是按任务关键度、风险等级与系统成熟度设计可调节监督架构（高危动作审批、自产数据/奖励抽检、新版本重部署安全门禁）。

---

### 阅读者分析：综述盲区与研究切入点

> [!note] 区分原文与阅读者分析
> 上文 §1–§5.3 严格忠实还原原综述结构、代表作与结论；下表为阅读者基于全篇脉络提炼的切入点。

| 视角 / 问题 | 依据与现状 | 可落地的研究或验证方向 |
| --- | --- | --- |
| 跨范式同预算定量对照缺位 | 原文汇总 700+ 工作，但各方法底座、数据与算力口径不一，尚缺 SGO（参数更新）vs Agentic Evolution（非参数）vs TTT 的同台定量基准 | 在固定 token/美元/验证集预算下，同台对比 GRPO/STaR、Prompt/Memory/Workflow 演化与混合交替闭环，测绘“成本–增益–遗忘”前沿 |
| 权重内化与 Agentic 脚手架的信用分配 | §4.4、§5.4 与 §5.6.3 指出训练与推理可双向协同，但同时改 $\theta$ 与外部制品 $\phi$ 易引发双重非平稳性 | 研究交替冻结（外环 Agentic 探索 + 内环 RLVR 蒸馏内化 + 冗余脚手架裁剪 + 封存认证门禁）的双层闭环架构 |
| Self-Directed Selection 明确空缺 | §3.3.3 明确指出目前无单模型一体化自选数方案，全部依赖外部 selector | 探索让主模型结合不确定性、学习进度与失败归因直接生成/筛选下一轮训练课程，并与外部轻量 bandit 对照抗崩塌能力 |
| 大规模异步自改进的 RL Infra 工程细节较少 | 综述偏重方法与机制分类，较少展开分布式沙箱采样、在线权重热更新、安全隔离与原子回滚的工程架构 | 结合生产系统约束补齐“沙箱 Rollout + 异步策略训练 + 不可变 TCB Verifier + 封存发布门禁”的工程实现方案 |

## 6. 必读代表论文与延伸阅读

### 已有论文笔记

- [[paper/notes/GEPA - Reflective Prompt Evolution Can Outperform Reinforcement Learning|GEPA]] — 与本综述 **§5.4.1（反思式提示词演化）** 和 **§5.6（非参数推理演化 vs 参数 RL）** 高度呼应：用自然语言轨迹反思 + 实例级 Pareto 选择演化复合系统 Prompt（虽未被本综述表 11 收录，正好与综述讨论的 Promptbreeder、TextGrad、AlphaEvolve 及 GRPO 对照形成直接互补）。
- [[paper/notes/Attention Is All You Need|Attention Is All You Need]] — 底层 Transformer 架构基石。

### 按路线整理的必读清单（尚无独立笔记）

| 所属路线 | 论文 | 核心定位与必读理由 | 原文 |
| --- | --- | --- | --- |
| §2 静态策展 | Craw4LLM: Efficient Web Crawling for LLM Pretraining（Yu et al., ACL 2025） | 将模型引导前移至爬虫前沿本身，仅爬 21% URL 获 95%+ oracle 效果 | [ACL Anthology](https://aclanthology.org/2025.findings-acl.712/) |
| §2 环境交互 | RLEF: Grounding Code LLMs in Execution Feedback with RL（Gehring et al., 2025） | 多轮单测执行反馈驱动代码 RL，环境交互挣取训练数据的标杆 | [arXiv:2410.02089](https://arxiv.org/abs/2410.02089) |
| §2 合成生成 | SBP: Synthetic Bootstrapped Pretraining（Yang et al., 2025c） | 学跨文档关系自举生成 1T tokens，恢复 60% 需 20× 真实数据的增益 | [arXiv:2509.15248](https://arxiv.org/abs/2509.15248) |
| §3 数据筛选 | MATES（Yu et al., NeurIPS 2024）& DUMP（Wang et al., 2025j） | 分别代表“耦合影响力模型预训练选数”与“优势+UCB bandit RL 后训练课程” | [OpenReview (MATES)](https://openreview.net/forum?id=6gzPSMUAz2) / [arXiv:2504.09710](https://arxiv.org/abs/2504.09710) |
| §4 SGO 奠基与零数据 | STaR（Zelikman et al., NeurIPS 2022）& Absolute Zero（Zhao et al., NeurIPS 2025） | 分别代表迭代拒绝采样开山之作与零数据 Proposer–Solver 代码自博弈前沿 | [OpenReview (STaR)](https://openreview.net/forum?id=_3ELRdg2sgI) / [OpenReview (AZR)](https://openreview.net/forum?id=neZSGqhxDa) |
| §4 / §5.4 递归自修改 | Darwin Gödel Machine（Zhang et al., ICLR 2026）& HyperAgents（Zhang et al., 2026b） | 从开放式代码自修改演进到将“元修改机制本身”也纳入递归自修改 | [OpenReview (DGM)](https://openreview.net/forum?id=pUpzQZTvGY) / [arXiv:2603.19461](https://arxiv.org/abs/2603.19461) |
| §5.4 Agentic 记忆与工作流 | A-Mem（Xu et al., NeurIPS 2025）、ALMA（Xiong et al., 2026）& AFlow（Zhang et al., ICLR 2025） | 覆盖图结构记忆演化、元学习自动设计记忆协议与自动化工作流搜索 | [OpenReview (A-Mem)](https://openreview.net/forum?id=FiM0M8gcct) / [OpenReview (ALMA)](https://openreview.net/forum?id=PRkA1cwXC2) / [OpenReview (AFlow)](https://openreview.net/forum?id=z5uVAKwmjf) |
| §5.5 Test-Time Training | SEAL（Zweiger et al., NeurIPS 2025）& TTRL（Zuo et al., NeurIPS 2025） | 分别代表测试时自编辑内化权重（TT-SFT+RL）与无标签测试时 RL（TT-RL） | [OpenReview (SEAL)](https://openreview.net/forum?id=JsNUE84Hxi) / [OpenReview (TTRL)](https://openreview.net/forum?id=VuVhgEiu20) |
| §6 进化过程基准 | AI4AI-Bench（Chi et al., 2026）& RSI-Exam（RSI-Exam Team, 2026） | 直接评估代理修改训练算法与可执行研究制品在封存隐蔽集上的真实泛化 | [arXiv:2608.20318](https://arxiv.org/abs/2608.20318) / [GitHub (RSI-Exam)](https://github.com/aiming-lab/RSI-Exam) |
| §4.5 / §7–§8 理论与安全边界 | Mind the Gap（Song et al., ICLR 2025）& Your Agent May Misevolve（Shao et al., ICLR 2026） | 确立 GV-Gap 理论边界与自进化失对齐（Misevolution）安全风险模型 | [OpenReview (GV-Gap)](https://openreview.net/forum?id=mtJSMcF3ek) / [OpenReview (Misevolve)](https://openreview.net/forum?id=Fd1jgQQW28) |

相关背景入口：[[paper/RSI+RL SYS|RSI + RL 双层闭环系统设计笔记]]从系统工程视角拆解了“外环 RSI + 内环 RL + 封存认证门禁”的闭环落地架构，可与本综述对照阅读。
