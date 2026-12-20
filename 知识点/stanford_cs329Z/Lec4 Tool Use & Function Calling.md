---
tags:
  - cs329Z
  - agent
  - tool-use
  - function-calling
date: 2026-11-07
updated: 2026-11-12
---
# Lec4 Tool Use & Function Calling

- 课程日期：2026-10-05
- 课件：[[lecture04.pdf]] · [本地 PDF](阅读材料/slides/lecture04.pdf) · [官网 PDF](https://web.stanford.edu/class/cs329z/slides/lecture04.pdf)
- [课程官网](https://cs329z.stanford.edu/)
- 整理依据：课件、对应论文，以及学习过程中对图表和公式的逐页讨论。

## 阅读材料

### Readings · 必读

- Schick et al. **Toolformer: Language Models Can Teach Themselves to Use Tools**，NeurIPS（2023） · [[L04-Toolformer-Language-Models-Can-Teach-Themselves-to-Use-Tools.pdf|本地 PDF]] · [原文](https://arxiv.org/abs/2302.04761) · §3，采样、执行、过滤、微调
- Patil et al. **Gorilla: Large Language Model Connected with Massive APIs**，NeurIPS（2024） · [[L04-Gorilla-Large-Language-Model-Connected-with-Massive-APIs.pdf|本地 PDF]] · [原文](https://arxiv.org/abs/2305.15334) · §6，检索感知与 AST 匹配
- **Model Context Protocol，revision 2025-06-18** · [本地网页](阅读材料/web/L04-Model-Context-Protocol-Specification-2025-06-18-Edge.html) · [指定版本](https://modelcontextprotocol.io/specification/2025-06-18) · §7，协议与工具交互

### Additional readings · 补充阅读

- **Lost in the Middle: How Language Models Use Long Contexts** · 长上下文位置偏差 · 第 6–7 页 · [原文](https://arxiv.org/abs/2307.03172)
- **Evaluating Verifiability in Generative Search Engines** · 引用可验证性 · 第 8–10 页 · [原文](https://arxiv.org/abs/2304.09848)
- **Faith and Fate: Limits of Transformers on Compositionality** · 组合推理局限 · 第 17 页 · [原文](https://proceedings.neurips.cc/paper_files/paper/2023/file/deb3c28192f979302c157cb653c15e90-Paper-Conference.pdf)
- **What Are Tools Anyway? A Survey from the Language Model Perspective** · 工具概念综述 · 第 19–20 页 · [原文](https://arxiv.org/abs/2403.15452)
- **ToolkenGPT: Augmenting Frozen Language Models with Massive Tools via Tool Embeddings** · 工具 token · 第 33–36 页 · [原文](https://arxiv.org/abs/2305.11554)
- **ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs** · 大规模 API 与数据 · 第 38–39、62–63 页 · [原文](https://arxiv.org/abs/2307.16789)
- **The Berkeley Function Calling Leaderboard (BFCL): From Tool Use to Agentic Evaluation of Large Language Models** · 函数调用评测 · 第 59–61 页 · [原文](https://proceedings.mlr.press/v267/patil25a.html)
- **τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains** · 多轮业务与可靠性 · 第 64–65 页 · [原文](https://arxiv.org/abs/2406.12045)

### 项目、协议与代码文档

- [Needle In A Haystack](https://github.com/gkamradt/needle-in-a-haystack)：大海捞针测试。
- [ToolBench / ToolLLM](https://github.com/OpenBMB/ToolBench)：数据与实现。
- [BFCL 官方排行榜](https://gorilla.cs.berkeley.edu/leaderboard.html)：持续更新，需与课件历史快照区分。
- [MCP Tools 指定版本规范](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)：tools/list、tools/call、输入与结果结构。
- [FastMCP OpenAPI integration](https://gofastmcp.com/integrations/openapi)：将 REST/OpenAPI 包装为 MCP。
- [FastMCP Token Verification](https://gofastmcp.com/servers/auth/token-verification)：入站 token 验证。

### 重点页定位

- 课件第 6 页（PDF 第 6 页） · 答案位置与准确率
- 课件第 9 页（PDF 第 9 页） · 引用精确率与召回率
- 课件第 11–12 页（PDF 第 11–12 页） · 大海捞针
- 课件第 17 页（PDF 第 16 页） · 规模与推理准确率
- 课件第 23 页（PDF 第 22 页） · Toolformer 调用示例
- 课件第 25–29 页（PDF 第 24–28 页） · Toolformer 构造数据与 loss
- 课件第 34–35 页（PDF 第 33–34 页） · ToolkenGPT 推理与训练
- 课件第 43–44 页（PDF 第 42–43 页） · Gorilla 检索与 AST
- 课件第 54–55 页（PDF 第 53–54 页） · MCP 工具发现与调用
- 课件第 56–57 页（PDF 第 55–56 页） · LMS 包装与认证
- 课件第 60–61 页（PDF 第 59–60 页） · BFCL
- 课件第 63 页（PDF 第 62 页） · ToolBench 指令生成
- 课件第 64–65 页（PDF 第 63–64 页） · τ-bench 与 pass 指标

> [!info] 页码约定
> 本文以**幻灯片右下角的页脚编号**为主，截图说明同时标注 PDF 实际页序。PDF 共 68 页；第 14 个 PDF 页面开始，页脚编号通常比 PDF 页序大 1，例如**课件第 25 页 = PDF 第 24 页**。末尾还有跳号，不能始终按减 1 换算。
> 所有截图来自本地课件。旧模型实验结果按论文和课件当时的设置理解，不能直接当作当前模型能力或排行榜。

## 内容导航

- [[#1. RAG 回顾：检索到证据，不等于正确使用证据]]
- [[#2. 为什么需要工具，以及一次调用如何完成]]
- [[#3. Toolformer：自动制造工具调用训练数据]]
- [[#4. ToolkenGPT：把工具加入下一 token 的候选集合]]
- [[#5. ToolLLM 与 ToolBench：从少量工具扩展到上万 API]]
- [[#6. Gorilla：生成正确 API 调用，减少幻觉]]
- [[#7. REST、Function Calling 与 MCP]]
- [[#8. 评估：BFCL、ToolBench 与 τ-bench]]
- [[#9. pass@k 与 pass^k：偶尔成功和稳定成功]]
- [[#10. 常见失败、方法对比与复习]]
- [[#阅读记录]] · [[#我的疑问]]

## 1. RAG 回顾：检索到证据，不等于正确使用证据

### 1.1 三个环节都可能失败（课件第 4、13 页）

| 环节 | 问题 | 含义 |
| --- | --- | --- |
| 检索侧 | Recall ceiling | 关键证据没有找回来，后面的 Agent 缺少依据 |
| 检索侧 | Stale index | 索引没有及时更新，拿到旧资料 |
| 检索侧 | Permission leak | 检索到当前用户无权访问的内容 |
| 阅读侧 | Lost in the middle | 忽略位于上下文中间的关键信息 |
| 阅读侧 | Distraction | 被相似但无关的材料干扰 |
| 阅读侧 | Evidence conflict | 检索资料之间，或资料与模型已有知识冲突 |
| 循环侧 | Compounding error | 早期错误进入后续推理和调用，逐步放大 |
| 循环侧 | No stopping rule | 不清楚什么时候证据足够、任务已完成 |
| 循环侧 | Prompt injection | 把检索内容中的指令当成应遵守的任务指令 |

RAG 质量取决于检索、证据利用和后续决策的共同表现。检索召回率提高，并不保证回答正确率等比例提高。

### 1.2 第 6 页：Lost in the Middle 的 U 形曲线

![课件第6页：答案文档位置与准确率，PDF第6页](阅读材料/images/lec4/s06-rag-position.png)

**实验控制什么？** 给模型一组文档，其中有一篇包含答案；改变答案文档在输入中的位置，观察答题表现。

| 图中元素 | 解释 |
| --- | --- |
| 左、中、右三个子图 | 分别输入 10、20、30 篇文档，约 2K、4K、6K tokens |
| 横轴 | 包含答案的文档放在第几篇；不是检索准确率 |
| 纵轴 | 问答准确率，越高越好 |
| 不同曲线 | 不同语言模型 |

很多曲线呈 U 形：答案在开头或末尾时表现较好，在中间时下降。右图中 GPT-3.5 的一条曲线，从答案在第一篇时约 73%，降到中间约 51%，在最后一篇时回升到约 64%。**证据一直存在于输入中，但模型能否有效利用它，受位置影响。**

图下方还有两个参照：

- **Closed-book：约 56%**。不给检索文档，直接让模型回答。
- **Oracle：约 88.5%**。只提供相关文档，减少其他材料的干扰。

相关资料能明显帮助回答，但混入大量其他文档后，这种收益可能被削弱。标题中的“不能关注整个上下文”是对实际表现的描述，不是说 Transformer 在机制上完全看不到中间 token。

论文：[Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)。

### 1.3 第 7 页：为什么不能把检索文档全部塞进去

![课件第7页：检索召回提升与最终回答饱和，PDF第7页](阅读材料/images/lec4/s07-rag-documents.png)

黄色的检索曲线随文档数增加继续上升，最终接近 90% recall；其他回答性能曲线在约 10–20 篇后很快趋于饱和。

这说明两个瓶颈不同：**检索器要找到证据，阅读模型还要从干扰信息中提取并使用证据。** “10–20 篇”是这组旧实验的观察值，不是所有模型和任务的固定上限。工程上应同时考虑重排、去重、筛选和压缩。

### 1.4 第 9 页：回答好读，不代表引用可靠

![课件第9页：有用性、流畅性与引用质量，PDF第9页](阅读材料/images/lec4/s09-citations.png)

| 指标 | 测量内容 | 平均值 |
| --- | --- | ---: |
| Perceived Utility | 评审觉得回答是否有帮助、信息丰富 | 4.50 / 5 |
| Fluency | 回答是否通顺、连贯 | 4.48 / 5 |
| Citation Precision | 给出的引用中，有多少支持对应陈述 | 74.5% |
| Citation Recall | 需要核实的陈述中，有多少被所附引用完整支持 | 51.5% |

**Precision 从引用出发，检查“有没有引对”；Recall 从陈述出发，检查“证据覆盖是否充分”。**

例如“某公司成立于 2000 年[1]”：来源 [1] 必须支持成立年份，不能只是与这家公司有关。回答有 10 个需要核实的陈述，只有 5 个得到引用的完整支持，citation recall 就是 50%；加上引用编号本身不算充分支持。

YouChat 的反差最明显：有用性 4.62、流畅性 4.59 都很高，但引用精确率只有 63.6%，召回率只有 11.1%。主观阅读感受和证据质量需要分别评估。

> [!important] 不能把 1 − citation recall 当成幻觉率
> 缺少充分引用支持的陈述，不一定在事实上错误；有引用的陈述也需要核验来源。原论文衡量的是可验证性。

论文：[Evaluating Verifiability in Generative Search Engines](https://arxiv.org/abs/2304.09848)。课件第 9 页的论文超链接误指向 Lost in the Middle，这里使用与表格实际对应的论文。

### 1.5 第 11–12 页：大海捞针测试

![课件第11页：Claude 2.1的大海捞针测试，PDF第11页](阅读材料/images/lec4/s11-needle-claude.png)

![课件第12页：GPT-4的大海捞针测试，PDF第12页](阅读材料/images/lec4/s12-needle-gpt4.png)

在很长的文本里插入一条明确事实，例如“项目口令是蓝色菠萝”，再要求模型回答口令。改变文本长度和事实位置，画出热力图。

- **横轴 Context Length**：输入总 token 数，越往右越长。
- **纵轴 Document Depth**：事实的相对位置；顶部是开头，底部是结尾。
- **每个格子**：一种长度与位置组合下的测试表现。
- **绿色 → 黄色 → 红色**：找回信息的表现由好到差。

例如 100K、50% 的格子，表示输入约 10 万 tokens，事实位于约第 5 万 token 附近。

Claude 2.1 的图在长文本区域出现大量红色；GPT-4 的图大部分为绿色，但约 100K–128K、深度 10%–50% 的区域仍有明显退化。两者实验网格和设置不同，不能把两张图直接当作严格的同条件排名。

**标称上下文长度是输入容量，稳定利用上下文的能力还要另测。** 大海捞针主要考查找回明确事实；真实 RAG 还涉及综合、冲突处理和推理。这里的 retrieval 指模型从输入中找信息，不是向量数据库检索。

项目：[Needle In A Haystack](https://github.com/gkamradt/needle-in-a-haystack)。

## 2. 为什么需要工具，以及一次调用如何完成

### 2.1 第 17 页：任务规模增长，准确率可能快速下降

![课件第17页：乘法、逻辑谜题和动态规划，PDF第16页](阅读材料/images/lec4/s17-complexity.png)

格子数值是准确率，1 表示 100%；蓝色高、棕色低。Zero-shot 表示提示中不给示范例题。

| 子图 | 规模如何变化 | 观察 |
| --- | --- | --- |
| 左：乘法 | 两个乘数的位数 | GPT-4 的 2×2 位乘法约 99%，3×3 位约 59%，4×4 位约 4%，5×5 位为 0% |
| 中：逻辑谜题 | 房屋数与属性数 | 需要联合满足的约束增加后，准确率明显下降 |
| 右：DP | 输入整数序列长度 | GPT-4 从长度 2 时约 88%，降到长度 6 时约 31% |

乘法左图的“三位数×四位数”不是 3×4 这道题，而是例如 `123×4567` 这样的位数组合。三角形外的空白不是准确率 0。

逻辑谜题类似根据住户、颜色、宠物等线索填写对应关系。DP 任务是在整数序列中选若干元素，最大化总和，但不能选择原序列中相邻的元素。

这组实验支持将精确计算和部分约束推理交给程序执行的动机；不能据此断言所有 LLM 永远无法推理。

论文：[Faith and Fate: Limits of Transformers on Compositionality](https://proceedings.neurips.cc/paper_files/paper/2023/file/deb3c28192f979302c157cb653c15e90-Paper-Conference.pdf)。

### 2.2 第 18–21 页：工具补足三类能力

| 模型的局限 | 典型任务 | 工具 |
| --- | --- | --- |
| 难以稳定精确计算 | 大数运算、多步逻辑、确定性操作 | 计算器、解释器、符号求解器、验证器 |
| 参数中没有相关知识 | 长尾事实、训练截止后的信息、私有资料 | 搜索、实时 API、内部 RAG |
| 无法直接访问外部状态和系统 | 数据库、网页、传感器、物理动作 | 函数调用、浏览器、机器人接口 |

**工具是运行在模型之外的程序，模型通过函数接口提供调用名称和参数。** 模型生成调用请求，外部程序产生执行结果，宿主再把结果送回模型。

```text
用户提出任务
→ 模型选择工具并生成参数
→ 应用校验和分派请求
→ 外部程序执行
→ 结果返回模型
→ 模型回答，或继续下一次调用
```

课件计算器例子：`17423 × 892 = 15,541,316`。模型负责请求计算，计算器负责精确运算。

**工具定义、调用请求、执行结果是三个对象。** 写出 `cancel_order(...)` 只代表生成了一次请求；只有程序执行并返回相应结果，才可能完成取消操作。

扩展阅读：[What Are Tools Anyway? A Survey from the Language Model Perspective](https://arxiv.org/abs/2403.15452)。

## 3. Toolformer：自动制造工具调用训练数据

论文：[Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761) · [[L04-Toolformer-Language-Models-Can-Teach-Themselves-to-Use-Tools.pdf|本地 PDF]]。

### 3.1 第 23–24 页：在正文中插入调用

![课件第23页：四种插入正文的调用，PDF第22页](阅读材料/images/lec4/s23-toolformer-examples.png)

统一读法是：`[工具名(参数) → 工具返回结果]`。调用部分由模型生成，返回结果由外部工具执行得到。

| 工具 | 输入 | 返回值怎样帮助正文 |
| --- | --- | --- |
| QA | 询问某期刊的出版方 | 返回 Massachusetts Medical Society，帮助写出 MMS |
| Calculator | `400/1400` | 返回四舍五入后的 0.29，正文写成约 29% |
| MT | `tortuga` | 返回 `turtle`，帮助解释西班牙语词义 |
| WikiSearch | `Brown Act` | 返回相关介绍，帮助继续描述法律内容 |

课件共介绍五类工具：问答、计算器、维基搜索、机器翻译、日历。工具输出进入上下文后，模型继续写正文；调用轨迹可以是内部过程，不要求全部展示给最终用户。

### 3.2 第 25 页：Sample → Execute → Filter → Finetune

![课件第25页：Toolformer总体流程，PDF第24页](阅读材料/images/lec4/s25-toolformer-method.png)

原始文本：

```text
Pittsburgh is also known as the Steel City.
```

在 `the Steel City` 前尝试插入两个候选问题：

| 候选调用 | 执行结果 | 对后文的潜在帮助 |
| --- | --- | --- |
| 匹兹堡还有什么别称？ | Steel City | 直接帮助预测 `the Steel City` |
| 匹兹堡在哪个国家？ | United States | 事实正确，但对当前续写未必有用 |

保留有帮助的调用，插回原文，构造增强数据，再用它微调 GPT-J（课件记为 6B）。

**“工具答案正确”与“工具结果帮助当前模型”是两回事。** Toolformer 用模型对原文的预测表现自动筛选，减少逐条人工标注调用位置和参数的需求。它仍需要少量示范与可执行的工具。

### 3.3 第 26 页：在哪里调用，调用时问什么

![课件第26页：调用位置与候选采样，PDF第25页](阅读材料/images/lec4/s26-toolformer-sample.png)

对原文 $x=x_1,\ldots,x_n$，在位置 $i$ 计算开始生成调用标记的概率：

$$
p_i=p_M(\texttt{<API>}\mid P(x),x_{1:i-1})
$$

| 符号 | 含义 |
| --- | --- |
| $x_{1:i-1}$ | 当前插入位置之前的原文 |
| $P(x)$ | 包含任务说明、少量示范以及待标注文本的提示 |
| `〈API〉` | 开始工具调用的标记；论文实现可使用已有词元表示它 |
| $p_i$ | 此时生成调用开始标记的概率 |
| $\tau_s$ | 选择候选位置的阈值 |

选择 $p_i>\tau_s$ 的位置，再在这些位置采样候选 $c_i^1,\ldots,c_i^m$。上标是候选编号，不是幂。

**$p_i$ 是模型生成调用标记的倾向，不是调用成功率或真实有用率。** 真正有没有帮助，要执行后用 loss 检验。原论文还会限制候选位置与采样次数，控制数据构造成本。

这里是离线标注训练数据，提示 $P(x)$ 本身可以包含完整待标注原文；不要把它误当成部署时只能看到用户当前输入的纯在线过程。

### 3.4 第 27 页：执行后再观察结果

候选问题生成时还没有答案；执行 QA 后才得到 `Steel City` 或 `United States`。同一个未微调模型可以分别给各候选打分，不需要为每个候选重新训练模型。

### 3.5 先理解 loss：正确后文让模型有多“意外”

对于一个预测位置：

$$
\ell=-\ln P(\text{原文的正确 token}\mid\text{已知上下文})
$$

目标 token 的概率越高，loss 越低。它不是简单的 0/1 答题分数，也不直接评价工具是否执行成功。

为了直观，假设只预测下一个词 `Steel`，下面都是教学用假设数字：

| 提供的信息 | 正确词的预测概率 | $-\ln p$ |
| --- | ---: | ---: |
| 只有原文前缀 | 0.10 | 2.30 |
| 加入问题，没有返回答案 | 0.20 | 1.61 |
| 加入问题和答案 Steel City | 0.80 | 0.22 |

得到工具答案后，模型更有把握预测原文，loss 就下降。实际会对多个后续 token 计算损失；这些目标 token 来自已经存在的原始文本。

### 3.6 第 28 页：带权交叉熵与两种对照

![课件第28页：调用筛选公式，PDF第27页](阅读材料/images/lec4/s28-toolformer-filter.png)

$$
L_i(z)=-\sum_{j=i}^{n}w_{j-i}\log p_M(x_j\mid z,x_{1:j-1})
$$

这个式子表示：给模型额外信息 $z$ 后，逐位置预测原文后半段，按权重累加 loss。

- $i$：准备插入工具调用的位置。
- $j$：当前被评分的原文位置。
- $x_j$：应该预测出来的真实 token。
- $w_{j-i}$：该位置的权重。
- $z$：调用与答案、只有调用，或空内容。

> [!note] 筛选打分与最终插入的位置有区别
> 公式把 $z$ 放在原文前缀之前作为评分条件。原论文筛选时将调用信息放在文本前面，避免尚未适应调用格式的模型因正文被打断而提高困惑度；筛选通过后，构造微调数据时才将调用插入位置 $i$。课堂流程图展示的是最终插入形式。

定义“有调用和结果”的 loss：

$$
L_i^+=L_i(e(c_i,r_i))
$$

$c_i$ 是调用，$r_i$ 是结果，$e(c_i,r_i)$ 是它们的文本表示。上标 $+$ 是标签，不表示数值更大。

再定义较强的对照：

$$
L_i^-=\min\left(L_i(\varepsilon),L_i(e(c_i,\varepsilon))\right)
$$

$\varepsilon$ 为空内容；两项分别是**完全不调用**与**只有调用、没有结果**。取最小值，是因为 loss 越低的对照越强；我们希望带答案的调用胜过二者。

为什么不只与“完全不调用”比较？问题本身也可能透露线索。第二个对照检验工具返回结果是否提供了额外收益。

最后计算 usefulness score：

$$
\Delta_i=L_i^- - L_i^+
$$

仅保留：

$$
\Delta_i\geq\tau_f
$$

**改善幅度越大，说明这次调用越能帮助当前模型预测后文。** $\tau_s$ 控制哪里值得尝试；$\tau_f$ 控制执行以后是否值得保留。

### 3.7 第 29 页：把数字代进去

![课件第29页：筛选数值例子，PDF第28页](阅读材料/images/lec4/s29-toolformer-filter-example.png)

课件数值为：不调用 $L_A=2.5$；只有调用 $L_B=2.1$；有调用和结果 $L_C=0.8$。

$$
\Delta=\min(2.5,2.1)-0.8=1.3
$$

如果设阈值为 1.0，就保留；如果阈值为 1.5，就不保留。这里的阈值取值用于演示判定方式，不能根据 1.3 直接断言它在所有设置下都保留。

有用调用被插回原文：

```text
Pittsburgh is also known as
[QA("What other name is Pittsburgh known by?") → Steel City]
the Steel City.
```

再用增强数据微调，模型逐步学会何时发起何种调用、怎样组织参数、怎样结合结果续写。部署时模型生成调用，程序执行，再将真实结果补回。

### 3.8 第 31–32 页：实验结果怎样读

![课件第31页：不同任务上的Toolformer结果，PDF第30页](阅读材料/images/lec4/s31-toolformer-results.png)

图中比较 GPT-J、Toolformer 与更大的 GPT-3，在事实补全、问答、数学、时间、多语言任务上的指标。数学一组从 GPT-J 的 7.7 提升到 Toolformer 的 37.7；但问答一组 GPT-3 仍高于 Toolformer。

结论是工具能在合适任务上显著补足模型，而不是“小模型加工具就全面胜过大模型”。不同任务的纵向分数含义要结合原实验，不能直接把不同任务分数当成同一难度。

原版 Toolformer 对复杂工具链和交互式搜索仍有局限：候选调用独立构造，并未自然提供“上个工具的输出作为下个工具输入”的充分训练轨迹。

## 4. ToolkenGPT：把工具加入下一 token 的候选集合

论文：[ToolkenGPT: Augmenting Frozen Language Models with Massive Tools via Tool Embeddings](https://arxiv.org/abs/2305.11554) · [训练目标原文 §3.2](https://arxiv.org/html/2305.11554#S3.SS2)。

### 4.1 第 33–34 页：选择工具也可以是 token 预测

![课件第34页：ToolkenGPT框架，PDF第33页](阅读材料/images/lec4/s34-toolkengpt-framework.png)

为每个工具定义一个特殊 token，称为 toolken，例如 `[square]`、`[search]`。每个 toolken 有一个可学习向量，模型在生成时可以选择普通词，也可以选择工具。

$$
P(t_i\mid t_{<i})=\operatorname{softmax}\left([W_v;W_\tau]h_{i-1}\right)
$$

| 符号 | 含义 |
| --- | --- |
| $h_{i-1}$ | 模型对已有上下文的向量表示 |
| $W_v$ | 原有普通词表的输出向量矩阵 |
| $W_\tau$ | 新增工具 token 的输出向量矩阵 |
| $[W_v;W_\tau]$ | 拼接普通词与工具的输出候选 |
| softmax | 将候选得分转成概率分布 |

不是先输出一个普通词再另做分类，而是普通词与工具 token 共同参与下一 token 的选择。

例如前文给出“正方形边长 16”，模型写到 `the area is` 时，选择 `[square]`。接下来按图中五个框运行：

1. **Toolken predicted**：选中平方工具。
2. **Generation pauses**：暂停正文生成，将当前上下文放到工具模式提示中。
3. **Tool-mode prompt**：提供这个工具的调用说明及示范，例如 `[square](3)`。
4. **Arguments filled**：通过 ICL（上下文学习）填写参数，得到 `[square](16)`。
5. **Tool executes**：外部程序返回 `256`，结果进入正文上下文，继续生成 `square feet`。

**预测工具 token、生成参数、实际执行是不同步骤。** 工具向量主要帮助选择工具和触发位置；选中后，再用该工具的少量示范指导参数生成。

### 4.2 第 35 页：训练数据为什么分成 s 与 s′

![课件第35页：工具token训练标签与mask，PDF第34页](阅读材料/images/lec4/s35-toolken-training.png)

图中假设结果 `256` 被拆成 `2`、`5`、`6` 三个 token：

```text
原文 s ：the  area  is  2         5      6      square  feet
目标 s′：the  area  is  [square]  [N/A]  [N/A]  square  feet
```

| 对齐位置 | 目标 | 原因 |
| --- | --- | --- |
| 结果的第一个 token `2` | `[square]` | 教模型在这里选择工具 |
| 后续结果 token `5`、`6` | `[N/A]` | 结果由工具提供，这些目标不计入 loss |
| 普通词 | 维持原词 | 在普通文本位置继续选择普通词 |

`[N/A]` 是忽略标签，不要求模型在实际回答中输出。`[square]` 是工具标记，后面的普通词 `square` 属于单位 `square feet`，两者不是同一个 token。

### 4.3 第 35 页的 loss 逐项解释

$$
\mathcal L(W_\tau)=\sum_{(s,s')\in\mathcal D}\sum_{i=1}^{N}
-\log P(t_i'\mid t_{<i})\cdot\mathbf1[t_i'\neq\mathrm{N/A}]
$$

- $\mathcal D$：原文与目标标签序列的配对数据。
- $t_{<i}$：**原文 $s$ 的真实前缀**，用于计算当前位置的上下文。
- $t_i'$：**目标序列 $s'$ 的标签**；可能是普通词或工具 token。
- $-\log P$：预测目标的概率越高，loss 越低。
- $\mathbf1[\cdots]$：指示函数。目标为 N/A 时等于 0，该位置不计分。
- $W_\tau$：训练所更新的工具向量；原模型参数冻结。

例如在第一个结果位置，给定原文前缀，目标是 `[square]`。后面的数字位置不计分，但原文中的完整 `256` 仍可作为之后预测 `square feet` 的上下文。这和推理时工具结果回填正文的过程对应。

> [!important] 第 35 页红字与公式不完全一致
> 课件写着“loss only at toolken positions”，但公式与原论文实际是**所有非 N/A 位置都参与 loss**，普通词也包括在内。普通词位置能抑制不必要的工具触发。
> “只训练工具向量”指更新哪些参数；“哪些位置计算 loss”指使用哪些训练信号，两件事不能混为一谈。

与 Toolformer 的区别也要分清：**Toolformer 第 28 页用 loss 筛选数据；ToolkenGPT 第 35 页用 loss 优化工具向量。**

### 4.4 第 36 页：工具数量增加后的表现

![课件第36页：工具数量与性能，PDF第35页](阅读材料/images/lec4/s36-toolken-results.png)

左侧是不同任务的结果，括号中的 4、13 表示工具数量；Multi-Hops 需要多步操作。右侧是知识库关系查询任务，横轴表示候选关系工具数量，最高到 234。

这组实验中，监督学习的 ToolkenGPT 曲线随工具增多仍较稳定，而只靠提示或少量上下文示范的基线退化更明显。234 是某个实验的工具规模，不是所有任务统一的数量；左侧复杂多步任务的准确率仍不高，也说明工具选择与完整任务规划是不同难点。

## 5. ToolLLM 与 ToolBench：从少量工具扩展到上万 API

论文：[ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs](https://arxiv.org/abs/2307.16789) · [项目与数据](https://github.com/OpenBMB/ToolBench)。

### 5.1 第 38–39 页：数据、检索器和执行模型

![课件第38页：ToolLLM整体流程，PDF第37页](阅读材料/images/lec4/s38-toolllm.png)

先区分几个名字：

| 名称 | 所指 |
| --- | --- |
| ToolLLM | 整套工具学习框架/工作 |
| ToolBench | 收集 API、任务指令与求解轨迹的数据和评测资源 |
| ToolLLaMA | 基于这些数据微调的调用模型 |
| API Retriever | 根据需求从大规模 API 库筛选相关候选 |
| ToolEval | 评估完成情况的自动化组件 |

整体链路：

```text
API Collection → Instruction Generation → Solution Path Annotation
                         ↓                         ↓
                   训练 API 检索器            微调 ToolLLaMA

部署：用户需求 → 检索相关 API → ToolLLaMA 多轮决策和调用 → 任务结果
```

面对上万 API，不能简单把全部文档放进上下文。检索器负责缩小候选集合，调用模型负责使用候选并组织任务步骤。求解轨迹标注还需要处理多种可能路径，论文使用深度优先搜索式决策树（DFSDT）探索路径。

### 5.2 第 63 页左边：Category、Tool、API

![课件第63页：真实API与指令生成，PDF第62页](阅读材料/images/lec4/s63-toolbench.png)

```text
Category：Movies（电影大类）
  └─ Tool：Streaming Availability（流媒体可用性服务）
       ├─ API：GET Services
       ├─ API：GET Search By Title
       └─ API：GET Genres
```

**Tool 是一个服务，API 是该服务内的具体接口。** 一个工具可以提供多个 API，因此工具数与 API 数不能混用。

黄色说明框包含功能介绍、必填参数、可选参数、调用示例和返回示例。这些结构化资料帮助模型理解调用方式。

课件第 62 页的“6000+”是粗略规模表述；原论文按过滤阶段细分：初始 10,853 个工具、53,190 个 API，筛选后保留 **3,451 个工具、16,464 个 API**。写数量时需要注明统计对象与阶段，而不是把几千个服务等同于 16k 个接口。

### 5.3 第 63 页右边：用文档生成任务

从已有 API 中采样，将文档交给 ChatGPT，生成自然语言任务与相关 API 列表：

```text
输入：一组 API 的名称、功能、参数和示例
输出：Instruction（用户需求）＋ Relevant APIs（相关接口）
```

| 类型 | 采样范围 | 学习重点 |
| --- | --- | --- |
| Single-tool | 一个工具内的 API | 使用单一服务；不等于只调用一次 |
| Intra-category multi-tool | 同一大类别中的多个工具 | 组合功能相关的不同服务 |
| Intra-collection multi-tool | 同一主题集合中的多个工具 | 组合共享用途或特点的一组工具 |

Category 是粗粒度类别；Collection 是按共同特征/用途组织的集合，同一 Collection 的工具可以来自不同 Category。依照层级采样比完全随机拼接工具更容易得到自然、合理的综合任务。

图中“在山里举办电影之夜”的需求，是从工具能力出发合成用户指令的示意。右下角输出相关 API 列表，**还不等于完整执行方案**；后续的 solution path annotation 才进一步生成调用顺序、参数与结果交互轨迹。

## 6. Gorilla：生成正确 API 调用，减少幻觉

论文：[Gorilla: Large Language Model Connected with Massive APIs](https://arxiv.org/abs/2305.15334) · [[L04-Gorilla-Large-Language-Model-Connected-with-Massive-APIs.pdf|本地 PDF]]。

### 6.1 第 41–42 页：API 数据与指令微调

![课件第41页：Gorilla训练与推理，PDF第40页](阅读材料/images/lec4/s41-gorilla.png)

数据来自 Hugging Face、PyTorch Hub、TensorFlow Hub。课件整理 1,645 个 API 条目，每个条目有 domain、framework、functionality、api_name、api_call、api_arguments、environment_requirements、example_code、performance、description 等字段。

用 GPT-4 根据 API 资料合成用户指令，再以“用户指令 → API 调用”的形式微调 LLaMA 7B。目标包括选对接口、模型/仓库标识以及关键参数。

### 6.2 第 43 页：检索感知训练 RAT

![课件第43页：检索感知训练与两条推理路径，PDF第42页](阅读材料/images/lec4/s43-gorilla-retrieval.png)

用户：“我想看到一些猫在跳舞庆祝。”

**检索路径**：

```text
需求 → API 文档检索器 → 文本生成图片的接口文档
→ 需求＋文档送给 Gorilla → 生成调用代码 → 外部程序执行并产图
```

**Zero-shot 路径**：用户需求直接送给 Gorilla，根据已学知识生成 API 调用。这里 zero-shot 特指推理时不检索，不表示模型没有经过 API 训练。

RAT 在指令微调时把检索文档作为输入的一部分，使模型学习如何依据文档生成正确调用。课件还强调让模型接触不相关/错误检索，以提高面对噪声时的稳定性。

例如需要文生图，检索器却返回图像分类 API；两者都与图片有关，但无法完成同一个任务。训练的目标是让模型利用相关资料、减少错误资料的误导，不是保证所有检索错误都能被识别。

论文也指出：**仅在测试时加检索，并不总会改善结果，低质量检索可能误导模型。** 阅读文档的能力需要与训练和使用方式匹配。参考：[原文 §3.2](https://arxiv.org/html/2305.15334#S3.SS2)。

### 6.3 第 44 页：AST 子树匹配

![课件第44页：AST子树匹配，PDF第43页](阅读材料/images/lec4/s44-ast-matching.png)

模型生成：

```python
torch.hub.load(
    'pytorch/vision:v0.10.0',
    'densenet121',
    pretrained=True,
)
```

将调用解析成结构，再在已知 API 数据中检查关键路径与参数。图中简化为：

```text
torch → hub → load → pytorch/vision → densenet121
```

右侧大树是数据库中已知的 API、仓库与模型选择，橙色路径表示匹配成功；中间的 $\in$ 表示生成调用的关键结构属于数据库中已有的结构。

实际 AST 是语法结构，课件把它画成了便于理解的层级示意。匹配结构可减少空格、换行、单双引号等表面差异的影响。不同参数是否必须比较，由评测定义；本例原论文没有将可选的 `pretrained=True` 作为必须匹配项。不能据此认定所有可选参数在实际任务中都不重要。

| 情况 | 原论文中的区别 |
| --- | --- |
| 已知 API 且满足任务要求 | 正确调用 |
| 已知 API，但不满足任务或关键参数不对 | 调用错误 |
| 无法对应数据库中任何 API | 按该评测定义为 API 幻觉 |

“匹配数据库”与“满足任务要求”需要分开判断。数据库也不是世界上所有 API 的全集，因此这里的 hallucination 是数据库参照下的操作性定义。AST 匹配不能独自证明完整程序一定运行成功或完成业务目标。

参考：[原论文 §3.3](https://arxiv.org/html/2305.15334#S3.SS3)。

## 7. REST、Function Calling 与 MCP

### 7.1 第 48–51 页：三个层面可以配合

![课件第49页：三种接口层面，PDF第48页](阅读材料/images/lec4/s49-interfaces.png)

| 层面 | 解决什么 | 例子 |
| --- | --- | --- |
| REST API | 服务如何通过 HTTP 提供能力 | `GET /v1/current?city=Stanford` |
| Function Calling | 如何把工具能力与参数交给模型，让模型生成结构化调用 | `get_weather(city="Stanford")` |
| MCP | 不同宿主如何统一连接服务、发现能力、发送调用 | `tools/list`、`tools/call` |

三者可以叠加：**模型生成函数调用，宿主通过 MCP 调用服务，MCP server 再访问 REST API。** REST 是接口风格，Function Calling 是模型与应用协作方式，MCP 是连接与能力交互协议，不能简单当成互相替代的三个模型版本。

课件对 REST “no machine-readable contract”的说法是对比式简化。REST API 可以用 OpenAPI 提供机器可读合同，第 56 页就是直接利用这种合同生成 MCP server。

### 7.2 第 51 页：工具定义与调用请求

![课件第51页：工具Schema与模型输出，PDF第50页](阅读材料/images/lec4/s51-function-schema.png)

工具定义示意：

```json
{
  "name": "get_weather",
  "description": "Current weather",
  "parameters": {
    "type": "object",
    "properties": {
      "city": {"type": "string"}
    },
    "required": ["city"]
  }
}
```

模型调用示意：

```json
{
  "name": "get_weather",
  "arguments": {"city": "Stanford"}
}
```

Schema 描述参数结构；调用填入这次任务的值。实际外层格式取决于模型服务，不能把课件 JSON 当作所有厂商统一格式。Schema 可以约束“字段是字符串”，但参数是否合理、用户是否有权限、执行是否成功，还需要应用处理。

### 7.3 MCP 的 Host、Client、Server

![MCP架构：Host、Client与Server，PDF第52页](阅读材料/images/lec4/s53-mcp-architecture.png)

| 角色 | 职责 |
| --- | --- |
| Host | 用户使用的 AI 应用，组织模型、上下文与服务连接 |
| Client | 位于 Host 内，负责某个 MCP server 的协议连接 |
| Server | 暴露 tools、resources、prompts 等能力，运行于本地或远端 |

图中一个 Host 内有多个 Client，通过专门连接接入不同 Server。**Server 执行程序，模型根据宿主提供的工具信息作出调用决策。** MCP 标准化交互方式，不会自动把所有服务端实现或模型决策变得正确。

课程指定规范：[MCP 2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18) · [本地网页](阅读材料/web/L04-Model-Context-Protocol-Specification-2025-06-18-Edge.html)。

### 7.4 第 54 页：tools/list 发现工具

![课件第54页：工具发现请求与响应，PDF第53页](阅读材料/images/lec4/s54-mcp-list.png)

客户端发送 JSON-RPC 请求，询问“你有哪些工具”：

```json
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
```

服务端返回工具清单，每项包含 name、description 和 inputSchema。课件天气工具中，`location` 必填，`units` 可以选择 metric 或 imperial。

模型通过这些信息理解可用能力，不需要开发者把工具名单永久写死在提示里。`id` 用来关联请求和响应，不是工具编号。

规范支持分页等机制。课件响应中的 `ttlMs` 不应当作 2025-06-18 规范必备字段；下面的调用响应也补齐了标准 JSON-RPC 外层。参考：[规范 Tools](https://modelcontextprotocol.io/specification/2025-06-18/server/tools)。

### 7.5 第 55 页：tools/call 执行工具

![课件第55页：工具调用与内容返回，PDF第54页](阅读材料/images/lec4/s55-mcp-call.png)

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "weather_current",
    "arguments": {"location": "Stanford", "units": "imperial"}
  }
}
```

name 选择工具，arguments 符合此前发现的 inputSchema。示意返回：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [{"type": "text", "text": "68°F, partly cloudy"}],
    "isError": false
  }
}
```

`content` 是内容数组，不是只能返回一个字符串；MCP 可以承载多种内容类型。宿主把结果交回模型，模型据此回答或继续调用。业务执行失败和协议请求本身出错，也需要在应用中区分处理。

### 7.6 第 56 页：把课程 LMS 的 REST API 包装成 MCP

![课件第56页：OpenAPI生成MCP工具，PDF第55页](阅读材料/images/lec4/s56-openapi-mcp.png)

LMS 是 Learning Management System，即课程管理系统。

| 原 REST 路由 | MCP 工具 | 功能 |
| --- | --- | --- |
| `GET /assignments` | `list_assignments` | 查询作业 |
| `GET /submissions` | `get_submissions` | 查询提交记录 |
| `POST /grade` | `post_grade` | 写入成绩 |

课件核心代码：

```python
# 课件片段；await 需要在异步上下文中运行。
from fastmcp import FastMCP
import httpx

api = httpx.AsyncClient(
    base_url="https://lms.stanford.edu/api/v1"
)
spec = (await api.get("/openapi.json")).json()
mcp = FastMCP.from_openapi(
    openapi_spec=spec,
    client=api,
    name="Course MCP",
)
```

1. `AsyncClient`：创建访问底层 LMS 的 HTTP 客户端。
2. `/openapi.json`：获取机器可读的接口说明，包括路由、参数与返回结构。
3. `from_openapi`：根据说明生成 MCP 能力；执行这些能力时，通过 `client` 请求原 REST 服务。

**这是增加适配层，不是重写课程系统。** 表中的工具名称是示例；实际命名由 OpenAPI 的 operationId 等信息和配置决定。

调用链：`用户需求 → list_assignments → MCP server → GET /assignments → LMS 数据 → Agent`。

文档：[FastMCP OpenAPI integration](https://gofastmcp.com/integrations/openapi)。示例地址用于解释课件，不表示此地址公开可用；运行代码需要对应服务和版本配置。

### 7.7 第 57 页：Inbound 与 Outbound 两段认证

![课件第57页：入站与出站认证，PDF第56页](阅读材料/images/lec4/s57-auth.png)

```text
Agent 客户端
   │ AGENT_TOKEN（入站：Agent → MCP）
   ▼
Course MCP server
   │ LMS_TOKEN（出站：MCP → LMS）
   ▼
LMS REST API
```

**入站和出站都以 MCP server 为参照。**

| 方向 | 凭证 | 谁检查 | 回答的问题 |
| --- | --- | --- | --- |
| Inbound | AGENT_TOKEN | MCP server | 谁在请求这个 MCP 服务？ |
| Outbound | LMS_TOKEN | LMS | 这个服务端请求是否能访问课程数据？ |

课件出站设置：

```python
headers={
    "Authorization": f"Bearer {os.environ['LMS_TOKEN']}"
}
```

从服务器环境变量读出 `LMS_TOKEN`，作为 HTTP 请求头发给 LMS。Agent 不需要直接持有这份底层凭证。

入站设置使用课件版本的 `StaticTokenVerifier`：

```python
who_may_call = StaticTokenVerifier(tokens={
    os.environ["AGENT_TOKEN"]: {"client_id": "ta-agent"}
})
```

把某个允许的 token 对应到客户端身份 `ta-agent`，再用 `auth=who_may_call` 接入 MCP server。`client_id` 是身份标识，不自动代表具有助教全部权限；逐工具权限还需要相应规则。

最后 `mcp.run(transport="http", port=8001)` 启动 HTTP 服务。

以查询作业为例：先校验 Agent 的入站凭证，再用 MCP server 的出站凭证访问 LMS。**通过第一段认证，不等于第二段也一定通过。** 两者可以分别失败、分别更换凭证。

文档：[FastMCP Token Verification](https://gofastmcp.com/servers/auth/token-verification)。上面保留课件代码来解释职责，类的导入与配置需和实际安装版本匹配。

## 8. 评估：BFCL、ToolBench 与 τ-bench

### 8.1 第 59–61 页：BFCL 评什么

![课件第60页：BFCL评测范围，PDF第59页](阅读材料/images/lec4/s60-bfcl.png)

BFCL 是 Berkeley Function Calling Leaderboard，评测模型选函数、填参数、组织多次调用以及识别无适用工具的能力。第 59 页排行榜是课件注明的 2025 年 11 月快照，不作为当前排名。

| 评分方式 | 检查对象 | 例子 |
| --- | --- | --- |
| AST 离线评估 | 调用结构、名称、参数 | `add(a=2,b=3)` 是否正确 |
| 执行评估 | 实际运行后的结果 | 函数是否返回期望结果 |
| 状态评估 | 多轮、多步操作后的系统状态 | 日历会议是否真的改到目标时间 |

状态评估关注可观察任务结果；模型说“已经改好”不是状态已经改变的证据。不同任务不一定都同时使用三种评分方式。

![课件第61页：多函数、并行和相关性检测，PDF第60页](阅读材料/images/lec4/s61-bfcl-examples.png)

| 类型 | 输入 | 希望得到的行为 |
| --- | --- | --- |
| Multiple Functions | 用户问 2+3，候选为 add、mult | 选择 add，填入 2 和 3 |
| Parallel Functions | 用户问 2+3 和 4+5 | 生成两次独立 add 调用 |
| Relevance Detection | 用户问乘法，只提供 add | 按该题的工具匹配设定识别无直接适用工具 |

不要把第三个玩具例子泛化成“任何乘法都绝不能用加法实现”；这里考的是给定工具定义和评测预期下的相关性判断。也不能编造不存在的 multiply 函数。

BFCL 还涵盖多语言接口与多轮任务。其价值不仅是检查格式，而是区分单次调用、依赖调用、并行调用、信息补充和不调用等行为。

论文：[The Berkeley Function Calling Leaderboard (BFCL): From Tool Use to Agentic Evaluation of Large Language Models](https://proceedings.mlr.press/v267/patil25a.html) · [官方排行榜](https://gorilla.cs.berkeley.edu/leaderboard.html)。

### 8.2 ToolBench 的评测侧

前面 [[#5. ToolLLM 与 ToolBench：从少量工具扩展到上万 API]] 的数据构造同时服务训练和评测。评估不只检查一个 API 名称，还要观察在大量真实接口候选中能否找到调用路径、完成用户需求。

**指令和相关 API 列表、带结果的调用轨迹、最终任务是否完成，是不同层次的信息。** 自动评估器有自己的判定条件，真实 API 可用性也会影响结果；工具数量大不自动等于每个任务都更难。

### 8.3 第 64 页：τ-bench 的工具、用户和业务规则

![课件第64页：τ-bench交互与航班任务，PDF第63页](阅读材料/images/lec4/s64-tau-bench.png)

τ-bench 同时包含：

- **工具与数据库**：查用户、查预订、创建/取消预订等。
- **业务规则**：哪些票种可修改、什么条件下允许取消等。
- **模拟用户**：通过对话提出需求、补充信息、改变意愿。
- **Agent**：结合规则和交互，使用工具完成任务。

图中航班例子：

```text
用户要求改航班
→ Agent 查询预订
→ 发现票种是 basic economy，按规则不能直接修改
→ 根据时间条件说明可取消并重新预订的替代方案
→ 用户改为要求取消
→ Agent 执行取消，数据库状态变为 cancelled
```

具体票种与 24 小时条件属于这个基准环境的规则示例，不能当成所有航空公司的现实退改政策。

评估将对话结束后的数据库状态与标注的目标状态比较。任务不仅要求工具能调用，还要求遵循规则并与用户沟通；不能因为修改接口存在就跳过规则检查。

论文：[τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/abs/2406.12045)。

## 9. pass@k 与 pass^k：偶尔成功和稳定成功

### 9.1 第 65 页：两个指标的成功条件不同

![课件第65页：两种指标及环境规模，PDF第64页](阅读材料/images/lec4/s65-pass-k.png)

| 指标 | 对同一个任务运行 k 次的标准 | 关注什么 |
| --- | --- | --- |
| pass@k | 至少一次成功 | 多次尝试能否找到可行解 |
| pass^k | 每次都成功 | 相同任务重复执行是否可靠 |

每次 trial 是**从相同初始任务条件完整运行一次**，不是一次工具调用；其中可以包含多轮对话与多次调用。用户模拟和模型采样使各次执行产生随机变化。

### 9.2 公式里的符号

| 符号 | 含义 |
| --- | --- |
| $n$ | 对某个任务已运行的总次数 |
| $c$ | 成功次数 |
| $n-c$ | 失败次数 |
| $k$ | 希望估计联合表现的尝试次数，要求 $1\leq k\leq n$ |
| $\binom ak$ | 从 a 个不同记录中，不计顺序地选 k 个的方法数 |
| $\mathbb E_{\mathrm{task}}$ | 逐任务计算，再对任务取平均 |

组合数不是除法 $a/k$：

$$
\binom ak=\frac{a!}{k!(a-k)!}
$$

例如 $\binom52=10$。当 $a<k$ 时约定组合数为 0，因为选不出足够记录。

### 9.3 左边 pass^k：k 次都成功

$$
\widehat{\mathrm{pass}^k}
=\mathbb E_{\mathrm{task}}
\left[\frac{\binom ck}{\binom nk}\right]
$$

分母：从全部 n 次运行记录中选 k 次的总方法数。
分子：只从 c 次成功记录中选 k 次的方法数。
两者之比就是从记录中不放回抽 k 次，全部成功的比例。

### 9.4 右边 pass@k：先算全部失败，再取补集

$$
\widehat{\mathrm{pass@}k}
=1-\mathbb E_{\mathrm{task}}
\left[\frac{\binom{n-c}{k}}{\binom nk}\right]
$$

核心等式：

$$
P(\text{至少一次成功})=1-P(\text{全部失败})
$$

分子从失败记录中选 k 次，因此计数的是**全失败**，不是成功。外面的 $1-$ 将它转换成“至少一次成功”。

先对单个任务计算，再取平均，与先平均全失败概率再用 1 减掉它等价。不要先把所有任务的成功次数混在一起算一个比值。

### 9.5 完整例子：5 次里成功 3 次，取 k=2

把结果编号：成功 A、B、C；失败 D、E。

从五次记录中选两次，共十种组合：

```text
AB  AC  AD  AE  BC  BD  BE  CD  CE  DE
```

**两次都成功**的组合只有 AB、AC、BC：

$$
\widehat{\mathrm{pass}^2}=\frac{\binom32}{\binom52}=\frac3{10}=30\%
$$

**两次都失败**的组合只有 DE，所以：

$$
\widehat{\mathrm{pass@}2}
=1-\frac{\binom22}{\binom52}
=1-\frac1{10}=90\%
$$

同一组记录，pass@2 达到 90%，但 pass^2 只有 30%。前者体现有多次机会时找到成功的可能性，后者要求每次都可靠。

课件直接写成等号；严格说，组合数公式是根据 n 次观测构造的无偏估计量，这里加帽号帮助区分真实概率与样本估计。

### 9.6 为什么不是直接算成功率的 k 次方

若某任务单次真实成功概率为 $p_t$，且试验独立同分布，则：

$$
\mathrm{pass}^k=\mathbb E_t[p_t^k],\qquad
\mathrm{pass@}k=\mathbb E_t[1-(1-p_t)^k]
$$

但 $p_t$ 通常未知，才用前面的组合数进行估计。把样本成功率 $c/n$ 直接代入并取幂，与不放回抽样得到的无偏估计并不相同。

也不能先算所有任务的平均成功率 $\bar p$，再用 $\bar p^k$ 当作 pass^k；不同任务的难度不同，**先取幂再平均与先平均再取幂通常不等价**。

- $k=1$ 时，两指标都等于平均单次成功率。
- 随 $k$ 增加，pass@k 不下降，pass^k 不上升。
- pass^k 的上标是指标记号，不表示把汇总后的 pass@1 直接取 k 次方。

### 9.7 第 65 页下表：环境规模，而非模型成绩

| 环境 | 数据库 | API 工具 | 任务 |
| --- | --- | --- | ---: |
| τ-retail | 500 用户、50 商品、1000 订单 | 7 write、8 non-write | 115 |
| τ-airline | 500 用户、300 航班、2000 预订 | 6 write、7 non-write | 50 |

write 会修改数据库，如取消订单、更新预订；non-write 主要读取信息。对于会改变外部状态的 Agent，重复执行的稳定性尤其有意义。这里是原始环境的规模，不表示后续版本保持不变。

## 10. 常见失败、方法对比与复习

### 10.1 第 46 页：四种学习方法放在一起看

![课件第46页：四种工具学习方法，PDF第45页](阅读材料/images/lec4/s46-method-comparison.png)

| 方法 | 调用表示 | 主要训练对象 | 数据如何得到 | 课件实验规模 |
| --- | --- | --- | --- | --- |
| Toolformer | 正文内的调用文本 | GPT-J | 少量示范，采样、执行、loss 筛选 | 5 类工具 |
| ToolkenGPT | 工具专用 token，再生成参数 | 新增工具向量 | 已标注或合成的工具使用数据 | 某知识库实验 234 个工具 |
| ToolLLM | 多步调用轨迹 | ToolLLaMA 与检索器 | ChatGPT 生成指令与求解轨迹 | 约 16k API |
| Gorilla | API 调用代码 | LLaMA 7B | API 文档与 GPT-4 合成指令 | 约 1.6k API |

ToolkenGPT 的 embedding 也帮助区分具体工具；不能把课件表中“learns what: in-context”理解成完全不通过向量学工具选择。更准确地说：**向量用于选工具，上下文示范用于填参数。**

这些数字的统计对象、任务和训练条件不同，不应直接用“支持工具数”给方法排能力高低。标准接口与上述学习方法也不冲突：训练好的调用模型仍可以通过 MCP 连接服务。

### 10.2 单次调用、多步链、对话的失败

![工具使用失败类型，PDF第67页](阅读材料/images/lec4/sfailure-modes.png)

| 层面 | 失败方式 | 具体表现 |
| --- | --- | --- |
| 单次调用 | Selection | 选错工具，或不需要时调用 |
| 单次调用 | Arguments | 编造参数、类型错误、单位错误 |
| 单次调用 | Hallucinated tool | 调用不存在或未提供的工具 |
| 多步链 | Sequencing | 跳过查询 ID 等前置步骤，调用顺序错误 |
| 多步链 | Recovery | 收到错误后原样重试，不调整参数或计划 |
| 对话 | Policy | 执行业务规则不允许的动作 |
| 对话 | Interaction | 缺少必要信息时自行猜测 |
| 对话 | Non-determinism | 同一任务一次成功，再运行就失败 |

一个航班改签任务可能同时需要：查询预订、阅读票种、检查规则、获取用户选择、再执行变更。单个工具调用的参数全对，也不表示整条路径符合要求。

### 10.3 本节概念之间的联系

```text
RAG 的局限：有资料也可能用不好
        ↓
工具：补充知识、精确计算、访问与操作外部系统
        ↓
学习调用：Toolformer / ToolkenGPT / ToolLLM / Gorilla
        ↓
标准接入：REST + Function Calling + MCP
        ↓
评估：调用结构、执行结果、最终状态、规则与重复可靠性
```

### 10.4 重点易混点速查

| 容易混淆 | 正确区分 |
| --- | --- |
| 输入窗口大 = 能稳定利用所有内容 | 容量与有效信息利用能力要分别测 |
| 有引用编号 = 有证据 | 引用来源必须支持对应陈述 |
| 工具输出正确 = 调用有用 | Toolformer 还检查是否降低当前模型对后文的预测 loss |
| $\tau_s$ 与 $\tau_f$ | 前者筛候选位置，后者筛实际收益 |
| Toolformer 的 loss 与 ToolkenGPT 的 loss | 一个用于数据筛选，一个用于参数训练 |
| 只训练工具向量 = 只算工具位置 loss | 更新对象与计分位置不同，普通词也可参与 loss |
| 选中 toolken = 工具已经执行 | 之后还有参数生成、程序执行与结果回填 |
| API 数 = Tool 数 | 一个服务工具可以提供多个接口 |
| AST 匹配成功 = 整个任务成功 | 还需检查任务要求、执行与业务状态 |
| REST、Function Calling、MCP 三选一 | 三个层面可配合使用 |
| AGENT_TOKEN = LMS_TOKEN | 分别用于 Agent→MCP 与 MCP→LMS 两段连接 |
| pass@k = 每次都成功 | pass@k 至少一次，pass^k 全部成功 |

### 10.5 复习时尝试自己回答

1. 为什么答案文档放在中间时，检索召回没变，回答准确率仍会下降？
2. Citation precision 和 recall 分别以什么为观察单位？为什么后者的补数不是幻觉率？
3. 在 Pittsburgh 例子中，查询所在国家为什么可能被过滤？
4. $L_i^-$ 为什么要取两个对照的最小值？如果只取“不调用”，会漏掉什么？
5. Toolformer 筛选完成后，微调阶段的训练目标是什么？
6. ToolkenGPT 为什么把第一个结果 token 改成 toolken，剩余结果标成 N/A？
7. 原模型冻结时，普通词位置的 loss 怎样影响“是否调用工具”的选择？
8. 为什么 API 检索器和调用模型需要分工？
9. 数据库里存在一个 API，为什么仍可能调用错误？
10. 一个 MCP 工具调用最终怎样变成 HTTP 请求？两段 token 分别由谁验证？
11. 一次完整 trial 与一次工具调用有何区别？
12. 若 $n=5,c=3,k=2$，为什么 pass@2 是 90%，pass^2 是 30%？

## 阅读记录

> 以下保留为个人阅读记录；整理课件和补全笔记不代表已经逐篇精读论文，也不自动改变课程学习状态。

### Toolformer: Language Models Can Teach Themselves to Use Tools

### Gorilla: Large Language Model Connected with Massive APIs

### Model Context Protocol Specification

## 我的疑问

# 导航

[[stanford_cs329Z/Introduction|课程首页]] · [[课程学习记录]]
