---
论文source: https://doi.org/10.1145/3366424.3386195
tags:
  - two-tower
  - negative-sampling
  - mixed-negative-sampling
  - selection-bias
  - retrieval
  - recsys
论文题目: "Mixed Negative Sampling for Learning Two-tower Neural Networks in Recommendations"
论文会议: WWW 2020 Companion
论文年份: 2020
---

# Mixed Negative Sampling for Learning Two-tower Neural Networks in Recommendations

> [!info] 资料与核验
> - **阅读全文依据**：已阅读本地归档的 [归档 PDF](file:///Users/vinayking/Documents/work/paper/RecSys/%E5%8F%AC%E5%9B%9E%E4%B8%8E%E8%B4%9F%E9%87%87%E6%A0%B7/Mixed%20Negative%20Sampling%20for%20Learning%20Two-tower%20Neural%20Networks%20in%20Recommendations.pdf)（Google Research 官方发布的 WWW ’20 Companion 正式出版版 PDF，出版商仅提供 PDF 无 LaTeX 源码，已记录于同名目录 `download_info.json`）；全部公式、图表与实验数据均经原文 PDF 逐页核对。
> - **版本口径**：本文节号、式号与图表号均对应 *Companion Proceedings of the Web Conference 2020 (WWW ’20 Companion)* 正式版（pp. 441–447，共 7 页、5 张图、3 张表）。
> - **发表信息**：WWW 2020 Companion（Taipei, Taiwan, Apr. 20–24, 2020；DOI: [10.1145/3366424.3386195](https://doi.org/10.1145/3366424.3386195)）。
> - **代码**：截至阅读日论文未提供官方公开代码仓库。

## 1. 论文简介

本文由 Google（Google Play 推荐与核心推荐团队）的 Ji Yang、Xinyang Yi、Derek Zhiyuan Cheng、Ed H. Chi 等发表于 WWW 2020 Companion，是 RecSys 2019 流式纠偏双塔论文的正统续作，核心提出面向大规模双塔召回训练的 **Mixed Negative Sampling（MNS，混合负采样）** 策略（§1、§3.3）。论文指出：即便已经使用批内负采样（In-Batch Negatives）并做 $\log Q$ 纠偏，仅从用户正反馈日志中采样负例仍会陷入严重的**选择偏差（Selection Bias）**——大量未获曝光或反馈稀疏的低质/长尾 App 根本不会进入训练日志，从而从未作为负样本被打压，导致线上全库召回时误召回大量不相关长尾 App（§1、§3.3、§5.1）。为此，MNS 在原有训练数据流之外引入第二路**索引全库均匀随机负样本流**，兼顾长尾分辨力与采样分布可调性。

**工作类型**：工业界方法与案例落地论文；在百万级应用库 Google Play 应用详情页推荐场景上完成了系统的离线消融实验（滚动 30+1 天、7 轮均值）及为期 2 周的线上 A/B 实验（§4、§5）。

**一句话结论**：通过混合批内正样本流（$B$ 条，unigram 分布）与全库索引均匀采样流（$B'$ 条，uniform 分布）构造 $B \times (B+B')$ logits 矩阵，MNS 有效弥补了纯批内负采样的选择偏差；在 Google Play 线上 A/B 中，纯批内负采样双塔相比生产单塔 Sampled Softmax 反而下降 `-1.46%`，而 MNS 双塔实现高质量 App 安装量 **`+1.54%`** 的统计显著提升（§5 表 1–3）。

## 2. 论文解决的问题

### 任务定义：基于重要性采样的双塔极端多分类训练

给定查询特征 $x$（用户、上下文、当前浏览的种子 App）与全量候选物品库 $\mathcal{C}$，双塔模型分别通过 $u(x;\theta)$ 与 $v(y;\theta)$ 输出内积 logit $\varepsilon(x, y) = \langle u(x;\theta), v(y;\theta) \rangle$，并在全库上定义 Softmax 概率与单条正例 $(x, y_l)$ 的交叉熵损失（§3.1–§3.2，式 1–2）：

$$P(y \mid x) = \frac{e^{\varepsilon(x, y)}}{\sum_{j \in \mathcal{C}} e^{\varepsilon(x, y_j)}}, \qquad L = -\log P(y_l \mid x)$$

对其求梯度得到（式 3）：

$$\nabla_\theta \big(-\log P(y_l \mid x)\big) = -\nabla_\theta \langle u, v_l \rangle + \sum_{j \in \mathcal{C}} P(y_j \mid x)\,\nabla_\theta \langle u, v_j \rangle$$

全库遍历第二项期望不可行，通常借助提案分布 $Q$ 采样小子集 $\mathcal{C}'$ 并使用带 $\log Q$ 修正的重要性采样近似（式 4）：

$$\mathbb{E}_P\big[\nabla_\theta \langle u, v_j \rangle\big] \approx \sum_{j \in \mathcal{C}'} \frac{\omega_j}{\sum_{j' \in \mathcal{C}'} \omega_{j'}}\,\nabla_\theta \langle u, v_j \rangle, \qquad \omega_j = e^{\langle u, v_j \rangle - \log(Q_j)}$$

梯度估计的偏差与方差取决于两点：（1）负样本规模 $|\mathcal{C}'|$；（2）采样分布 $Q$ 与真实目标分布 $P$ 之间的差异（§3.3）。

### 现有方法的痛点 / 瓶颈

1. **单塔 MLP + Sampled Softmax 存在冷启动缺陷**：生产基线（单塔 MLP + 静态词表 Sampled Softmax）将每个 App 表示为单个 ID Embedding，无法编码 App 类别、文本描述、开发者等内容特征，对新上架或长尾 App 泛化能力弱（§1、§2）。
2. **纯批内负采样（Batch Negative Sampling）存在严重选择偏差（Selection Bias）**：训练数据来自现有推荐系统产生的用户交互日志（安装记录），未获老系统偏爱的长尾/新/低质 App 极少出现在日志中，因而几乎从未被采作负样本；模型缺乏对稀疏反馈物品的判别力，线上全库检索时易将这些未被充分打压的低质长尾 App 误召回（§1、§3.3、§5.1）。
3. **采样分布 $Q$ 缺乏可调自由度**：纯批内负采样将提案分布 $Q$ 隐式锁死为训练日志的 unigram 频率分布，无法根据业务目标分布 $P$ 灵活调整平滑程度（§3.3）。

## 3. 论文使用的方法

### 3.1 Mixed Negative Sampling（MNS）双流混合负采样机制

MNS 在标准训练 batch 之外，引入一条独立的**索引数据流（Index Data）**——即包含全量候选库中全部 App 及其最新内容特征快照的数据集合（§3.3、§4.2）。在每个训练步中：

1. **训练数据流（Batch $B$）**：取出 $B$ 对正样本 $\{x_i, y_i\}_{i=1}^{B}$，分别经左塔和右塔编码得到查询矩阵 $U_B \in \mathbb{R}^{B \times K}$ 与批内物品矩阵 $V_B \in \mathbb{R}^{B \times K}$；
2. **索引数据流（Batch $B'$）**：从全库索引数据中**均匀随机采样** $B'$ 个候选物品，经**同一共享参数的右塔**编码得到额外负样本矩阵 $V'_B \in \mathbb{R}^{B' \times K}$；
3. **矩阵拼接与混合 Softmax 计算**：将 $V_B$ 与 $V'_B$ 按行拼接为 $V \in \mathbb{R}^{(B+B') \times K}$，一次矩阵乘法得到 $B \times (B+B')$ 的 logits 矩阵 $L = U_B V^\top$；对应的标签矩阵由左侧 $B \times B$ 单位对角阵与右侧 $B \times B'$ 全零阵拼接而成（图 3）。

![MNS 混合负采样双流训练矩阵计算示意图](../images/mixed-negative-sampling/01-mns-batch-computation.png)

*图注补充（原论文图 3）：蓝色部分为传统 Batch $B$ 的查询与物品正对，橙色部分为从全量索引库均匀采样的额外 $B'$ 个负样本；两者共用右塔编码后拼接计算 $B \times (B+B')$ 的 logits 与标签矩阵。*

对应的批损失函数写作（§3.3，式 5）：

$$L_B \approx -\frac{1}{B}\sum_{i \in [B]} \log \left(\frac{e^{\langle u_i, v_i \rangle}}{e^{\langle u_i, v_i \rangle} + \sum_{j \in [B+B'],\, j \neq i} w_{ij}}\right), \qquad w_{ij} = e^{\langle u_i, v_j \rangle - \log(Q_j^*)}$$

其中混合采样分布 $Q^*$ 为“训练日志 unigram 分布”与“全库 uniform 分布”的加权混合，混合比例直接由超参 $B$ 与 $B'$ 之比控制（§3.3）。

MNS 同时化解上述两大痛点：
- **消除零曝光盲区**：全库每个 App（含新上架与极低频长尾 App）均有均匀概率作为负样本进入分母接受惩罚，提升全库分辨力；
- **显式可调采样分布**：在固定训练 batch size $B$ 下，只需调节 $B'$ 即可平滑地把 $Q^*$ 从纯 unigram 向 uniform 过渡，兼顾难例信号与全局覆盖。

### 3.2 Google Play 双塔应用召回系统与线上服务

本文以 Google Play 应用详情页“浏览种子 App（Seed App）推荐相关 App”为落地场景，采用经典的“召回（百万级 → 数百个）+ 重排（数百个 → 数十个）”两阶段架构（§4.1，图 4）。

![Google Play 双塔应用召回模型架构图](../images/mixed-negative-sampling/02-google-play-two-tower.png)

*图注补充（原论文图 5）：左塔融合用户特征、上下文特征与种子 App 特征生成 Query Embedding $u$；右塔编码候选 App ID 及内容特征生成 App Embedding $v$；训练端以点积接交叉熵损失优化，服务端右塔离线推断并构建近似近邻索引。*

- **训练样本构造（§4.2）**：以用户隐式正反馈 `{query, candidate app}` 为正样本，其中 `candidate app` 为用户在推荐列表中实际安装的下一个 App；索引数据流取全量可推荐 App 的最新特征快照。
- **离线索引与在线推理（§4.3）**：线上请求到达时，由左塔实时计算包含最新用户状态的 Query Embedding $u$；右侧全部百万级候选 App 的 Embedding $v$ 离线预计算，并通过**量化哈希与树检索（Quantized Hashing & Tree Search）**构建近似近邻索引，实现毫秒级 Top-$K$ 召回。

## 4. 论文的实验结果

### 4.1 实验设置

| 维度 | 具体配置（§5.1–§5.2） |
| :--- | :--- |
| 数据集与划分 | Google Play 真实日志；采用 **30 天训练 + 第 31 天评测** 的滚动窗口，每次前移 1 天重复 **7 轮**，取 7 次结果均值以消除周周期波动 |
| 离线指标 | 全库向量空间精确/近邻 Top-$K$ 召回率：`Recall@10`、`Recall@50`、`Recall@100`（越高越好） |
| 模型规模对齐 | 生产基线 `MLP with Sampled Softmax`（无 App 内容特征）：查询塔 `[1024, 128]`；两种双塔模型：左塔与右塔各 `[512, 128]`（与单塔基线总参数量大致持平，输入 Embedding 维度一致）；除顶层隐层外均用 ReLU |
| 训练超参 | Adagrad 优化器，`lr = 0.01`；主对照实验中统一控制有效负样本总规模为 **2048**（单塔/纯批内为 $B=2048$；MNS 为 $B=1024, B'=1024$） |
| 线上 A/B 设置 | 为期 **2 周**，对照组与两个实验组各随机抽取 **1% 流量**；核心北极星指标为 **High-quality App Install Gain**（安装后真实使用、而非 1 天内卸载或零使用的 App 安装量相对增益） |

### 4.2 主实验结果

#### （1）离线主实验：单塔 Sampled Softmax vs. 纯批内负采样 vs. MNS（§5.1，表 1，第 6 页，越高越好）

| Model | Training Batch Size ($B$) | Index Data Batch Size ($B'$) | Recall@10 | Recall@50 | Recall@100 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `MLP with Sampled Softmax`（生产基线） | 2048 | N.A. | 0.4283 | 0.7226 | 0.8351 |
| `Two-tower with Batch Negatives` | 2048 | N.A. | 0.3987 | 0.6439 | 0.7287 |
| **`Two-tower with MNS`** | **1024** | **1024** | **0.4473** | **0.7474** | **0.8590** |

- **惊人的反直觉对比（选择偏差的直接证据）**：在相同有效采样规模（2048）下，尽管双塔模型额外引入了丰富的 App 内容特征，但**纯批内负采样反而全面落后于无内容特征的单塔 Sampled Softmax**——Recall@100 大幅落后 **10.64 个百分点**（相对下降 **12.7%**）！人工抽检证实其召回结果中混入了大量不相关的低质长尾 App，因为这些长尾 App 极少作为负样本受到抑制（§5.1）。
- **MNS 的双重优势**：替换为 MNS（$B=1024, B'=1024$）后，相比纯批内负采样在 Recall@100 上暴涨 **13.03 个百分点**（相对提升 **17.9%**）；相比生产单塔 Sampled Softmax 也在 Recall@10 / 50 / 100 上分别超出 **+1.90 / +2.48 / +2.39 个百分点**（相对提升 **4.4% / 3.4% / 2.9%**）。

#### （2）Google Play 线上 2 周 A/B 实验（§5.2，表 3，第 6 页）

| Model | High-quality App Install Gain |
| :--- | :---: |
| `MLP with Sampled Softmax`（对照组） | `+0.00%` |
| `Two-tower with Batch Negative Sampling` | `-1.46%` |
| **`Two-tower with Mixed Negative Sampling`** | **`+1.54%`** |

线上结论与离线高度一致：纯批内负采样双塔显著劣于原线上模型（`-1.46%`），而 MNS 双塔带来 **`+1.54%`** 具有统计显著性的高质量 App 安装量提升。

### 4.3 消融实验、效率与扩展分析：索引批大小 $B'$ 的倒 U 型效应

固定训练批大小 $B = 1024$，调节全库均匀采样规模 $B'$ 的消融结果转录自原论文 **Table 2**（第 6 页，越高越好）：

| Training Batch Size ($B$) | Index Data Batch Size ($B'$) | Recall@10 | Recall@50 | Recall@100 |
| :---: | :---: | :---: | :---: | :---: |
| 1024 | 1024 | 0.4473 | 0.7474 | 0.8590 |
| 1024 | 2048 | 0.4501 | 0.7480 | 0.8577 |
| 1024 | 4096 | 0.4549 | 0.7576 | 0.8684 |
| **1024** | **8192** | **0.4780** | **0.7877** | **0.8939** |
| 1024 | 12000 | 0.4589 | 0.7567 | 0.8635 |
| 1024 | 16000 | 0.4443 | 0.7447 | 0.8575 |

- **最优甜点（$B' = 8192$，$B':B = 8:1$）**：相比 $B'=1024$，将 $B'$ 增至 $8192$ 可使 Recall@10 进一步提升 **3.07 个百分点**（相对提升 **6.9%**）、Recall@100 提升 **3.49 个百分点**（至 `0.8939`）。
- **过大 $B'$ 反而下降的机理（§5.1）**：当 $B'$ 继续增至 `12000` 和 `16000` 时，虽然总样本量更大，但混合分布 $Q^*$ 过度逼近纯均匀分布，偏离了线上服务时高相关性/热门候选占主导的目标分布 $P$（即缺少足够难度的热门负样本约束），同时显著推高右塔前向/反向训练开销，因此 $B'$ 必须作为关键超参权衡效果与算力成本。

## 5. 论文方法还存在的问题

### 作者明确指出

1. **过大的均匀采样比例会拉偏分布并推高训练开销（§5.1）**：$B'$ 过大一方面使采样分布过度接近纯均匀分布而损害 Recall（表 2 中 $B'=12000, 16000$ 明显回落），另一方面每步需多编码 $B'$ 个完整物品特征通过右塔，直接放大训练计算成本。

### 阅读者分析：依据和待验证部分

| 问题 | 依据与含义 | 还需要怎样验证 |
| :--- | :--- | :--- |
| 混合概率 $Q_j^*$ 的精确解析形式与估计细节未展开 | 式 (5) 仅定性说明 $Q^*$ 为 unigram 与 uniform 的混合分布（由 $B$ 与 $B'$ 比例决定），但全文未像 RecSys 2019 那样给出 $Q_j^*$ 的具体组合公式及流式估算实现，也未单独消融“是否对 $Q^*$ 做 $\log Q$ 纠偏” | 严格消融四种变体：`无纠偏 MNS`、`仅对 batch 负例做 logQ`、`精确混合概率 Q_j^* = (B·p_j + B'/|C|)/(B+B') 做 logQ`，检验式 (5) 中纠偏项的独立贡献 |
| 缺少对冷启动 / 新上架 App 分桶的定量指标 | 论文多次强调 MNS 缓解冷启动并减少低质长尾误召回（§1、§5.1、§6），但表 1–3 仅报告整体 Recall 与全局安装量增益，未拆分头部/腰部/冷启动新 App 的分桶 Recall | 按历史安装数/上架天数分桶汇报 Recall@K 与覆盖率，定量确认收益究竟来自“压低低质长尾假阳性”还是“提升优质新 App 召回” |
| 缺少与困难负样本（Hard Negative Mining）及高次幂平滑采样的对比 | MNS 仅混合了 unigram 与 uniform 两种简单分布，未对比经典的 $p^{0.75}$ 幂次平滑采样或基于当前模型/ANN 动态挖掘的困难负样本 | 在同等算力与 $B+B'$ 预算下对比 MNS、$0.75$ 次方采样以及“MNS + 在线/离线 Hard Negatives”组合 |

## 6. 与论文相关的其他论文

### 已有论文笔记

- [[paper/notes/Sampling-Bias-Corrected Neural Modeling for Large Corpus Item Recommendations|Sampling-Bias-Corrected Neural Modeling (RecSys 2019)]] — 本文直接前作（同团队）；前作聚焦用流式频率估计 + $\log Q$ 解决批内负采样的流行度偏差，本文在此基础上进一步揭示并解决了纯批内负采样的曝光选择偏差问题。
- [[paper/notes/Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs|HNSW (TPAMI 2020)]] — 向量检索图索引标杆，对应本文 §4.3 线上服务层离线建库与实时 Top-$K$ 近邻检索环节。

### 待补充阅读（尚无独立笔记）

| 论文 | 与本文的联系和差异 | 原文 |
| :--- | :--- | :--- |
| Deep Neural Networks for YouTube Recommendations (Covington et al., RecSys 2016) | 本文表 1 与表 3 中单塔 `MLP with Sampled Softmax` 生产基线的代表架构 | [DOI: 10.1145/2959100.2959190](https://doi.org/10.1145/2959100.2959190) |
| Embedding-based Retrieval in Facebook Search (Huang et al., KDD 2020) | 在“简单负样本（随机）+ 困难负样本（在线/离线挖掘）”配比上给出了工业级系统实证，与 MNS 的“批内 + 全局均匀”互补 | [arXiv:2006.11632](https://arxiv.org/abs/2006.11632) |
| Correcting the LogQ Correction: Revisiting Sampled Softmax for Large-Scale Retrieval (Khrylchenko et al., 2025) | 进一步分析正样本与负样本在 Sampled Softmax 中 $\log Q$ 纠偏的理论偏差并提出修正方案 | [arXiv:2507.09331](https://arxiv.org/abs/2507.09331) |
