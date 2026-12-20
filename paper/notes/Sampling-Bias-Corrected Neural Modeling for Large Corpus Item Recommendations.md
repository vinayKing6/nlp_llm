---
论文source: https://doi.org/10.1145/3298689.3346996
tags:
  - two-tower
  - negative-sampling
  - sampling-bias-correction
  - streaming-estimation
  - retrieval
  - recsys
论文题目: "Sampling-Bias-Corrected Neural Modeling for Large Corpus Item Recommendations"
论文会议: ACM RecSys 2019
论文年份: 2019
---

# Sampling-Bias-Corrected Neural Modeling for Large Corpus Item Recommendations

> [!info] 资料与核验
> - **阅读全文依据**：已阅读本地归档的 [归档 PDF](file:///Users/vinayking/Documents/work/paper/RecSys/%E5%8F%AC%E5%9B%9E%E4%B8%8E%E8%B4%9F%E9%87%87%E6%A0%B7/Sampling-Bias-Corrected%20Neural%20Modeling%20for%20Large%20Corpus%20Item%20Recommendations.pdf)（Google Research 官方发布的 ACM RecSys ’19 正式出版版 PDF，出版商仅提供 PDF 无 LaTeX 源码，已记录于同名目录 `download_info.json`）；全部公式、算法、图表与实验数字均经原文 PDF 逐页核对。
> - **版本口径**：本文节号、式号、算法编号与图表号均对应 *Proceedings of the 13th ACM Conference on Recommender Systems (RecSys ’19)* 正式版（共 9 页、5 张图、3 张表）。
> - **发表信息**：ACM RecSys 2019（Copenhagen, Denmark, Sept. 16–20, 2019；DOI: [10.1145/3298689.3346996](https://doi.org/10.1145/3298689.3346996)）。
> - **代码**：截至阅读日论文未提供官方公开代码仓库（文中实现基于内部 TensorFlow 分布式 Parameter Server 架构，§5.2）。

## 1. 论文简介

本文由 Google（YouTube 推荐团队）的 Xinyang Yi、Ji Yang、Ed Chi 等发表于 ACM RecSys 2019，聚焦千万级以上超大规模物品库（Large Corpus）的神经召回建模，提出了**带采样偏差纠正的双塔神经召回框架（Sampling-Bias-Corrected Two-Tower DNN）**与**无固定词表的流式物品频率估计算法（Streaming Frequency Estimation）**（§1、§3、§4）。论文的核心洞察在于：双塔模型通过物品塔编码丰富内容特征以缓解冷启动与长尾稀疏，但无法像单塔 MLP 那样廉价地从固定词表采样大量负样本，因此通常采用**批内负采样（In-Batch Softmax）**；然而真实推荐数据呈严重幂律分布，直接做批内 Softmax 会使热门物品作为负样本被过度惩罚，必须通过实时估计采样概率 $p_j$ 并做 **$\log Q$ 纠偏** 才能恢复无偏逼近（§1、§3）。

**工作类型**：工业界方法与系统落地论文；包含流式频率估计的理论偏差/方差分析与仿真实验、5.3M 页面 Wikipedia 链接检索离线实验，以及千万级视频库 YouTube 推荐的离线评测与线上 A/B 实验（§4、§6）。

**一句话结论**：通过“基于全局步长间隔的流式哈希频率估计 + Batch Softmax $\log Q$ 纠偏 + L2 归一化与温度缩放 + 顺序流式训练”，双塔召回模型无需固定物品词表即可稳定适配动态分布漂移，在 Wikipedia 与 YouTube 离线 Recall 及 YouTube 线上参与度指标上均显著优于未纠偏的 Batch Softmax 与 MSE-Gramian 基线（§6 表 1–3）。

## 2. 论文解决的问题

### 任务定义：带连续交互权重的大规模双塔召回

给定训练集 $\mathcal{T} := \{(x_i, y_i, r_i)\}_{i=1}^{T}$，其中 $x_i \in \mathcal{X}$ 为包含用户与上下文（如当前正在观看的种子视频）的查询特征，$y_i \in \mathcal{Y}$ 为物品内容与 ID 特征，$r_i \in \mathbb{R}$ 为反映用户参与深度的连续奖励权重（如观看完成度，§3、§5.1）。双塔模型通过两个参数化神经网络 $u(\cdot, \theta): \mathcal{X} \to \mathbb{R}^k$ 和 $v(\cdot, \theta): \mathcal{Y} \to \mathbb{R}^k$ 映射至同一 $k$ 维向量空间，以内积打分 $s(x, y) = \langle u(x, \theta), v(y, \theta) \rangle$，并在全量 $M$ 个物品上定义多分类 Softmax 概率与加权对数似然损失（式 1–2）：

$$P(y \mid x; \theta) = \frac{e^{s(x, y)}}{\sum_{j \in [M]} e^{s(x, y_j)}}, \qquad L_T(\theta) := -\frac{1}{T}\sum_{i \in [T]} r_i \cdot \log P(y_i \mid x_i; \theta)$$

### 现有方法的痛点 / 瓶颈

1. **单塔 MLP + Sampled Softmax 难以编码复杂物品内容特征**：传统极端多分类模型（如 YouTube DNN 2016）将右侧退化为固定词表的物品 ID Embedding 查表，难以融合多模态/内容特征处理冷启动与新上传视频；而在深层物品塔下若为每条样本额外独立采样大量负例，右侧塔前向与反向计算开销过高（§1、§2.2）。
2. **朴素 In-Batch Softmax 存在严重流行度采样偏差**：直接使用 mini-batch 内其他正样本构成批内 Softmax 分母（式 3）虽然复用计算高效，但 batch 中物品服从曝光/点击的幂律分布——热门物品高频出现在 batch 中，作为负样本被过度打压，严重扭曲对全量 Softmax 的逼近（§1、§3）。
3. **动态流式场景下缺乏无固定词表的在线频率估计算法**：YouTube 每日涌入海量新视频且热度快速漂移，无法预先维护静态物品词表与静态采样概率表，同时还需要兼容多 Worker + Parameter Server 的异步分布式训练（§1、§4）。

## 3. 论文使用的方法

### 3.1 带 $\log Q$ 纠偏的批内 Softmax 与归一化温度缩放

给定大小为 $B$ 的随机 mini-batch $\{(x_i, y_i, r_i)\}_{i=1}^{B}$，记 $p_j$ 为物品 $y_j$ 在随机 batch 中被采样到的概率。受 Sampled Softmax 重要性采样纠偏启发，对每个 logit 做 **$\log Q$ 修正**（§3）：

$$s^c(x_i, y_j) = s(x_i, y_j) - \log(p_j)$$

纠偏后的批内 Softmax 概率与加权批损失函数为（式 4）：

$$P_B^c(y_i \mid x_i; \theta) = \frac{e^{s^c(x_i, y_i)}}{e^{s^c(x_i, y_i)} + \sum_{j \in [B],\, j \neq i} e^{s^c(x_i, y_j)}}, \qquad L_B(\theta) := -\frac{1}{B}\sum_{i \in [B]} r_i \cdot \log P_B^c(y_i \mid x_i; \theta)$$

**工程关键细节（Normalization & Temperature，§3）**：实验发现对双塔输出做 $L_2$ 归一化（$u \leftarrow u / \|u\|_2,\; v \leftarrow v / \|v\|_2$）能显著提升可训练性与稳定性；为弥补余弦相似度值域受限于 $[-1, 1]$ 导致的分布过于平缓问题，引入温度超参 $\tau$ 锐化 logits：

$$s(x, y) = \frac{\langle u(x, \theta), v(y, \theta) \rangle}{\tau}$$

### 3.2 无固定词表的流式物品频率估计算法（Algorithm 2 & 3）

作者将“估计物品出现概率 $p$”巧妙转化为“估计该物品相邻两次被采样之间间隔的全局训练步数期望 $\delta = \mathbb{E}[\Delta]$”，则采样概率 $\hat{p} = 1/\hat{\delta}$（例如每 50 步命中一次则 $p = 0.02$，§4）。这样做带来两大优势：一是多 Worker 通过 Parameter Server 共享全局步长 $t$ 天然实现分布式隐式同步；二是可通过**指数滑动平均（EMA)**在线自适应分布变化。

- **单哈希版本（Algorithm 2）**：维护长度为 $H$ 的两个哈希数组 $A$（记录上次命中的全局步长）和 $B$（记录平均间隔估计 $\hat{\delta}$）。当物品 $y$ 在全局步 $t$ 出现时，通过哈希函数 $h(y) \in [H]$ 执行更新（式 6）：

$$B[h(y)] \leftarrow (1 - \alpha) \cdot B[h(y)] + \alpha \cdot \big(t - A[h(y)]\big), \qquad A[h(y)] \leftarrow t$$

推理/计算损失时直接取 $\hat{p} = 1 / B[h(y)]$。

- **理论保证（Proposition 4.1，§4）**：在无哈希冲突且间隔序列 $\{\Delta_i\}$ 独立同分布（均值 $\delta$）条件下，在线更新 $\delta_i = (1-\alpha)\delta_{i-1} + \alpha \Delta_i$ 满足偏差随 $t \to \infty$ 指数衰减至 $0$，且方差受上界约束：
  $$\mathbb{E}\big[(\delta_t - \mathbb{E}[\delta_t])^2\big] \le (1-\alpha)^{2t}(\delta_0 - \delta)^2 + \alpha \cdot \mathbb{E}\big[(\Delta_1 - \delta)^2\big]$$
  （*注：原论文第 4 页命题陈述式 (7) 与式 (8) 中存在两处微小印刷笔误——将 $\mathbb{E}[\delta_t]-\delta=(1-\alpha)^t(\delta_0-\delta)$ 误印为 $(1-\alpha)^t\delta_0-(1-\alpha)^{t-1}\delta$、将式 (8) 中 $\Delta_1-\delta$ 误印为 $\Delta_1-\alpha$，但同页紧随其后的 Proof 推导末尾明确给出了正确的 $\mathbb{E}[(\Delta_1-\delta)^2]$。*）公式清晰揭示了学习率 $\alpha$ 的权衡：$\alpha$ 越大对分布突变响应越快（第一项衰减快），但稳态方差越高（第二项正比于 $\alpha$）。
- **多哈希抗冲突改进（Algorithm 3，受 Count-Min Sketch 启发）**：哈希冲突会使多个物品共用同一桶，导致测得的间隔 $B[h(y)]$ 偏小、进而**高估**频率 $\hat{p}$。为此维护 $m$ 组独立哈希函数 $\{h_i\}_{i=1}^{m}$ 与数组 $\{A_i, B_i\}_{i=1}^{m}$，每步同步更新全部 $m$ 组，查询时取**最大间隔**以抑制冲突造成的频率高估：
  $$\hat{p} = \frac{1}{\max_{i \in [m]} B_i[h_i(y)]}$$

### 3.3 YouTube 神经召回系统：架构、顺序流式训练与索引服务

在 YouTube “基于当前观看种子视频（Seed Video）推荐相关视频”的召回场景中，整套端到端落地架构包含三大核心设计（§5）：

![YouTube 双塔神经召回模型架构图](../images/sampling-bias-corrected-two-tower/01-youtube-two-tower-architecture.png)

*图注补充（原论文图 2）：左塔融合 Seed Video 特征（video id、channel id、views、likes 等）与用户近期观看历史（BOW 平均池化）；右塔编码候选视频特征；同类型 ID（如 video id、channel id）在双塔及历史序列间共享 Embedding 表；双塔输出经 L2 归一化后进入 In-batch Softmax 训练，右塔输出用于离线建库。*

1. **特征与 OOV 处理（§5.1）**：正样本取点击视频，奖励 $r_i$ 按观看完成度加权（几乎未观看为 $0$，完整观看为 $1$）；对于未登录/新上传实体（OOV），随机映射到固定哈希桶学习嵌入，支持持续吸纳新视频。作者验证不共享双塔 ID Embedding 并未带来显著收益，因此统一共享。
2. **顺序流式训练（Sequential Training，§5.2）**：训练数据按天组织，Trainer 按时间顺序从最早数据追赶至最新一天后阻塞等待次日新数据，使模型与流式频率估计数组 $A, B$ 持续追踪最新数据分布。
3. **三阶段索引与线上服务（§5.3）**：每隔数小时周期性生成线上 TensorFlow `SavedModel`：先筛选约 10M 候选视频抽取特征（Candidate Example Generation），再用右塔推理向量（Embedding Inference），接着基于树与乘积量化哈希训练近似 MIPS 索引（Index Training），最终将左塔与索引模型拼接打包上线。

![YouTube 神经召回离线建索引与线上服务流水线](../images/sampling-bias-corrected-two-tower/02-youtube-index-pipeline.png)

*图注补充（原论文图 3）：左侧持续顺序训练的双塔模型定期导出右塔权重用于候选视频批量推理建库，并将左塔权重与最新索引打包为单一 `SavedModel` 供线上实时召回。*

## 4. 论文的实验结果

### 4.1 实验设置

| 实验模块                   | 数据规模与特征                                                                              | 模型结构与训练超参                                                                                                  | 基线与评估指标                                                                                  |     |         |                 |         |
| :--------------------- | :----------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- | --- | ------- | --------------- | ------- |
| 流式频率估计仿真（§6.1）         | $M=1000$ 物品，$B=128$，前 10000 步 $q_i \propto i^2$，第 10000 步翻转为 $q_i \propto (M-1-i)^2$ | $\alpha \in \{0.01, 0.05, 0.1\}$；多哈希对比保持总桶数恒定（$m\times H=4000$）                                            | 缩放 $L_1$ 误差 $\frac{1}{2                                                                  | B   | }\sum_i | \hat{p}_i - p_i | $（越低越好） |
| Wikipedia 站内链接检索（§6.2） | 英文维基 5.3M 页面、430M 链接、510K 标题 n-gram、403.4K 类目；留出 10% 链接评测                            | 双塔各 `[512, 128]` ReLU + 共享特征嵌入 + L2 归一化；$B=1024$，Adagrad `lr=0.01`，10M 步；$m=1, H=40\text{M}, \alpha=0.01$  | `mse-gramian`、`plain-sfx` vs. `correct-sfx`（$\tau \in \{0.05, 0.07, 0.14\}$）；全库 Recall@K |     |         |                 |         |
| YouTube 离线与线上实验（§6.3）  | 每日数十亿点击，索引库约 10M 视频（覆盖 >90% 训练样本）；15 天追赶后连续 7 天每日留出 10% 评测                           | 双塔各 `[1024, 512, 128]`；$B=8192$，Adagrad `lr=0.2`；$m=1, H=50\text{M}, \alpha=0.01$；离线 $r_i=1$，线上按参与度设 $r_i$ | 离线 Recall@K（$\tau \in \{0.1, 0.025, 0.05\}$）；线上 A/B 用户参与度指标提升                            |     |         |                 |         |

### 4.2 主实验结果

#### （1）Wikipedia 5.3M 全库链接检索（§6.2，表 1，第 8 页，越高越好）

| Method | Recall@10 | Recall@50 | Recall@100 | Recall@300 |
| :--- | :---: | :---: | :---: | :---: |
| `mse-gramian` [26] | 0.0432 | 0.1326 | 0.2027 | 0.3530 |
| `plain-sfx` ($\tau=0.05$) | 0.0579 | 0.2259 | 0.3573 | 0.5931 |
| `plain-sfx` ($\tau=0.07$) | 0.0643 | 0.2423 | 0.3746 | 0.5991 |
| `plain-sfx` ($\tau=0.14$) | 0.0614 | 0.2216 | 0.3341 | 0.5200 |
| **`correct-sfx` ($\tau=0.05$)** | 0.0987 | **0.3202** | **0.4835** | **0.7413** |
| **`correct-sfx` ($\tau=0.07$)** | **0.1065** | 0.3079 | 0.4664 | 0.7234 |
| `correct-sfx` ($\tau=0.14$) | 0.0807 | 0.2411 | 0.3519 | 0.5529 |

- **显著纠偏收益**：在 $\tau=0.05$ 下，`correct-sfx` 相比 `plain-sfx` 在 Recall@100 上提升 **12.62 个百分点**（相对提升 **35.3%**），Recall@300 提升 **14.82 个百分点**（相对提升 **25.0%**）；对比最优 $\tau$（0.07）下的 Recall@10，纠偏提升 **4.22 个百分点**（相对提升 **65.6%**）。
- **温度敏感性**：L2 归一化后，温度 $\tau$ 对两类 Softmax 影响均很大（$\tau=0.14$ 时性能显著回落），表明工程落地中必须仔细调优 $\tau$。

#### （2）YouTube 10M 视频库离线召回（§6.3，表 2，第 8 页，越高越好）

| Method | Recall@5 | Recall@10 | Recall@30 | Recall@50 |
| :--- | :---: | :---: | :---: | :---: |
| `mse-gramian` [26] | 0.0554 | 0.0768 | 0.1149 | 0.1338 |
| `plain-sfx` ($\tau=0.1$) | 0.1916 | 0.2512 | 0.3658 | 0.4246 |
| `plain-sfx` ($\tau=0.025$) | 0.1958 | 0.2609 | 0.3839 | 0.4456 |
| `plain-sfx` ($\tau=0.05$) | 0.2069 | 0.2728 | 0.3964 | 0.4586 |
| `correct-sfx` ($\tau=0.1$) | 0.1957 | 0.2689 | 0.4125 | 0.4796 |
| `correct-sfx` ($\tau=0.025$) | 0.2014 | 0.2790 | 0.4314 | 0.5082 |
| **`correct-sfx` ($\tau=0.05$)** | **0.2150** | **0.2960** | **0.4537** | **0.5322** |

- 在最优温度 $\tau=0.05$ 下，`correct-sfx` 相比 `plain-sfx` 在 Recall@50 上提升 **7.36 个百分点**（相对提升 **16.0%**），在 Recall@30 上提升 **5.73 个百分点**（相对提升 **14.5%**），且两类 Batch Softmax 均以数倍优势领先 `mse-gramian`。

#### （3）YouTube 线上 A/B 实验（§6.3，表 3，第 8 页）

将本文双塔模型作为新增召回路（Nominator）接入线上生产系统后：

| Method | 线上用户参与度指标相对提升 |
| :--- | :---: |
| `plain-sfx` ($\tau=0.05$) | `+0.20%` |
| **`correct-sfx` ($\tau=0.05$)** | **`+0.37%`** |

在千万级流量的 YouTube 生产系统中，采样偏差纠偏使新增神经召回路带来的线上参与度增益近乎翻倍（从 `+0.20%` 提升至 `+0.37%`）。

### 4.3 消融实验、效率与扩展分析

![流式频率估计学习率仿真曲线](../images/sampling-bias-corrected-two-tower/03-frequency-estimation-lr.png)

*图注补充（原论文图 4）：第 10000 步人为翻转物品分布后，较大 $\alpha$（如 $0.1$）收敛追赶速度明显更快，但稳态误差基线高于较小 $\alpha$（$0.01$），精准印证 Proposition 4.1 的偏差-方差权衡。*

![多哈希函数降低流式频率估计误差曲线](../images/sampling-bias-corrected-two-tower/04-frequency-estimation-multihash.png)

*图注补充（原论文图 5）：在总哈希桶数恒定（$m \times H = 4000$）的同等内存预算下，将单哈希拆分为 $m=2$ 和 $m=4$ 组哈希取最大间隔，稳态估计误差从约 `0.17` 依次降至约 `0.12` 与 `0.10`，有效缓解哈希冲突引起的频率高估。*

## 5. 论文方法还存在的问题

### 作者明确指出

1. **连续奖励 $r_i$ 的离线评测口径缺失（§6.3）**：离线实验因难以直接定义适配连续参与度奖励的召回指标，统一退化为 $r_i = 1$（纯点击召回），与线上带时长/完播加权的训练目标存在口径差异。
2. **固定超参 $\alpha$ 与温度 $\tau$ 依赖经验调优（§3、§6.1、§6.2）**：$\alpha$ 在适应速度与稳态方差间存在固有权衡，$\tau$ 对 L2 归一化后的 Recall 高度敏感，均需人工针对场景调参。
3. **未涵盖近似 MIPS 索引细节与联调误差（§5.3）**：论文略过了离线树/量化哈希索引训练细节，未分析离线近似索引误差与模型本身排序误差的耦合影响。

### 阅读者分析：依据和待验证部分

| 问题 | 依据与含义 | 还需要怎样验证 |
| :--- | :--- | :--- |
| 未解决曝光选择偏差（Selection Bias） | 本文仅用训练 batch 内的点击正样本充当负样本，即便做完 $\log Q$ 纠偏，零曝光或极低曝光的长尾/低质物品依然几乎不可能作为负样本出现（这正是续作 WWW 2020 MNS 明确指出的核心缺陷） | 在离线评测中按物品热度分桶（头部/腰部/长尾/零曝光）统计 Recall 与误召回比例，并与 Mixed Negative Sampling 对照 |
| 批内重复物品与假负样本（Accidental Hits） | 当 batch size 很大（如 YouTube $B=8192$）且物品呈强幂律分布时，同一 batch 内极易出现相同的热门视频或用户也喜欢的其他视频，将其计入分母负样本会产生梯度噪声 | 统计 $B=8192$ 时同 batch 内重复 item 比例，对比“去除同 item 碰撞（Accidental Hit Removal）”前后的 Recall 变化 |
| 大规模真实实验未开启多哈希（$m=1$） | 尽管 §4 与 §6.1 仿真重点论证了 Algorithm 3 多哈希（$m=2,4$）的优势，但 §6.2 Wikipedia 与 §6.3 YouTube 主实验均仅使用 $m=1$（依赖大 $H=40\text{M}/50\text{M}$ 降低冲突） | 在真实千万级业务数据与受限内存预算下，消融 $m=1$ vs. $m=2,4$ 对实际 Recall@K 的端到端影响 |

## 6. 与论文相关的其他论文

### 已有论文笔记

- [[paper/notes/Mixed Negative Sampling for Learning Two-tower Neural Networks in Recommendations|Mixed Negative Sampling (WWW 2020)]] — 本文原班作者团队的正统续作；在本文 `In-Batch + logQ` 基础上进一步引入全库均匀采样负例（MNS），专门解决纯批内负采样对未曝光长尾物品的选择偏差问题。
- [[paper/notes/Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs|HNSW (TPAMI 2020)]] — 向量检索主流内存图索引算法，可作为本文 §5.3 线上 ANN 检索服务层的核心索引方案之一。

### 待补充阅读（尚无独立笔记）

| 论文 | 与本文的联系和差异 | 原文 |
| :--- | :--- | :--- |
| Deep Neural Networks for YouTube Recommendations (Covington et al., RecSys 2016) | YouTube 第一代深度学习召回（单塔 MLP + 固定词表 Sampled Softmax）；本文将其升级为可编码物品内容特征的双塔 + 流式纠偏架构 | [DOI: 10.1145/2959100.2959190](https://doi.org/10.1145/2959100.2959190) |
| Adaptive Importance Sampling to Accelerate Training of a Neural Probabilistic Language Model (Bengio & Sénécal, IEEE TNN 2008) | 本文 §3 $\log Q$ 重要性采样纠偏公式的理论来源，原用于静态词表语言模型 | [DOI: 10.1109/TNN.2007.912312](https://doi.org/10.1109/TNN.2007.912312) |
| Efficient Training on Very Large Corpora via Gramian Estimation (Krichene et al., ICLR 2019) | 本文 §6.2–§6.3 重点对比的 `mse-gramian` 非线性隐式反馈全库训练基线 | [ICLR 2019](https://openreview.net/forum?id=ryxI2j0cKm) |
| Embedding-based Retrieval in Facebook Search (Huang et al., KDD 2020) | Facebook 向量召回工业实践，与本文互补，系统研究了简单负样本与困难负样本（Hard Negatives）的挖掘与配比策略 | [arXiv:2006.11632](https://arxiv.org/abs/2006.11632) |
