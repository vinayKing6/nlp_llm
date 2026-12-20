---
论文source: https://arxiv.org/abs/1706.03762
tags:
  - transformer
  - attention
  - self-attention
  - multi-head-attention
  - sequence-modeling
  - model-architecture
  - neural-machine-translation
论文题目: "Attention Is All You Need"
论文会议: NeurIPS 2017
论文年份: 2017
---

# Attention Is All You Need

> [!info] 资料与核验
> - **阅读全文依据**：已阅读本地归档的 [归档 PDF](file:///Users/vinayking/Documents/work/paper/LLM-Architecture/Attention%20Is%20All%20You%20Need.pdf) 及同名目录 `latex/` 下的完整 LaTeX 源码（主文件 `ms.tex` 及 `introduction.tex`、`background.tex`、`model_architecture.tex`、`why_self_attention.tex`、`training.tex`、`results.tex`、`visualizations.tex`）；文中全部公式、表格数值与图号均经源码直接核对。
> - **版本口径**：本文节号、图表号和实验数字均对应 [arXiv v7（2023-08-02）](https://arxiv.org/abs/1706.03762v7)，共 15 页、5 张图（正文图 1–2，附录注意力可视化图 3–5）。v7 另附 Google 对图表用于学术/新闻引用的复用许可声明。
> - **发表信息**：正式发表于 **NeurIPS 2017**（*Advances in Neural Information Processing Systems 30*），可核验 [NeurIPS 2017 官方摘要页](https://proceedings.neurips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html) 与 [官方会议版 PDF](https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf)。首次预印本提交日期为 `2017-06-12`。
> - **代码**：论文 §7 给出官方实现仓库 [tensorflow/tensor2tensor](https://github.com/tensorflow/tensor2tensor)。
> - **库内相关背景**：[[知识点/transformer/attention_mask|attention_mask 专题笔记]]。

## 1. 论文简介

本论文提出 **Transformer**——第一个完全抛弃循环神经网络（RNN/LSTM/GRU）与卷积（CNN）、仅依赖注意力机制（Attention）构建的序列转换（Sequence Transduction）架构。其核心做法是在经典 Encoder-Decoder 框架中，用堆叠的 **Multi-Head Self-Attention**、**Encoder-Decoder Cross-Attention** 和逐位置前馈网络（Position-wise FFN）建模输入与输出之间的全局依赖。（§1、§2、§3）

论文的核心直觉在于：RNN 按时间步顺序计算隐藏状态 $h_t = f(h_{t-1}, x_t)$，本质上阻断了单条训练样本内部的并行化；而卷积架构（如 ConvS2S、ByteNet）虽支持并行，但任意两个远距离位置之间的信号交互路径长度仍随距离线性或对数增长。相比之下，Self-Attention 在单层内即可用 $O(1)$ 顺序操作和 $O(1)$ 最大路径长度直接建立任意位置间的连接。（§1、§2、§4）

**工作类型**：奠基性模型架构论文；以 WMT 2014 机器翻译（EN-DE、EN-FR）为主实验，辅以组件消融实验（newstest2013）与英语成分句法分析（WSJ）泛化验证，并在附录给出注意力头可视化分析。

**一句话结论**：在 WMT 2014 EN-DE 上，Transformer (big) 以明显更低的训练 FLOPs 达到 **28.4 BLEU**（超过此前包括集成模型在内的全部基线 2.0+ BLEU），在 EN-FR 上单模型达到 **41.8 BLEU**（表 2），证明纯注意力架构在质量与训练并行效率上均可超越循环和卷积序列模型；但其在极长序列上的 $O(n^2 \cdot d)$ 计算复杂度与自回归解码的串行瓶颈仍留待后续研究。（§6、§7）

## 2. 论文解决的问题

### 任务定义：序列到序列的并行建模与长距离依赖学习

设输入符号表示序列为 $(x_1, \dots, x_n)$，Encoder 将其映射为等长连续表示序列 $\mathbf{z} = (z_1, \dots, z_n)$；给定 $\mathbf{z}$，Decoder 以自回归（auto-regressive）方式逐个生成输出序列 $(y_1, \dots, y_m)$，在预测第 $t$ 个符号时依赖已生成的前缀 $(y_1, \dots, y_{t-1})$。（§3）

在单层表示变换层面（将等长序列 $(x_1, \dots, x_n) \in \mathbb{R}^{n \times d}$ 映射为 $(z_1, \dots, z_n) \in \mathbb{R}^{n \times d}$），作者提出衡量序列层设计的**三项核心准则**（§4）：

1. **每层总计算复杂度**（Complexity per Layer）；
2. **可并行程度**，以所需最少顺序操作数（Sequential Operations）衡量；
3. **长距离依赖的最大路径长度**（Maximum Path Length）：前向与反向传播信号在任意两个位置间必须跨越的最短网络跳数越短，越容易学习长距离依赖。

| 层类型 | 每层计算复杂度 | 顺序操作数 | 最大路径长度 |
| --- | :---: | :---: | :---: |
| Self-Attention | $O(n^2 \cdot d)$ | $O(1)$ | $O(1)$ |
| Recurrent（RNN） | $O(n \cdot d^2)$ | $O(n)$ | $O(n)$ |
| Convolutional（核宽 $k$） | $O(k \cdot n \cdot d^2)$ | $O(1)$ | $O(\log_k(n))$ |
| Self-Attention（局部窗口 $r$） | $O(r \cdot n \cdot d)$ | $O(1)$ | $O(n/r)$ |

来源：§4，表 1（$n$ 为序列长度，$d$ 为表示维度，$k$ 为卷积核宽度，$r$ 为局部受限注意力的邻域大小；注：卷积项的 $O(\log_k(n))$ 对应空洞卷积，普通连续卷积需 $O(n/k)$ 层）。

### 现有方法的三个核心瓶颈

1. **RNN 的顺序计算限制训练并行化。** 隐藏状态 $h_t$ 强依赖 $h_{t-1}$，无法在单样本内跨时间步并行；当序列变长时，显存压力进一步限制跨样本 batching，导致训练吞吐受限。（§1）
2. **RNN 与 CNN 的长距离交互路径过长。** RNN 任意两位置的最大路径长度为 $O(n)$；CNN 即使借助空洞卷积（如 ByteNet）也需 $O(\log_k(n))$ 层、普通卷积（如 ConvS2S）需 $O(n/k)$ 层才能沟通远端位置，增加了梯度传播与远距依赖学习难度。（§2、§4）
3. **注意力长期仅作为 RNN 附属模块使用。** 在多数序列转换模型中，Attention 仅用于连接循环编解码器，未发挥纯 Self-Attention 在全局并行交互上的结构潜力。（§1、§2）

此外，当 $n < d$（常见于 BPE / WordPiece 编码后的句子级机器翻译，例如 $n \approx 50\text{–}100 < d = 512$）时，Self-Attention 的 $O(n^2 \cdot d)$ 理论复杂度甚至低于 RNN 的 $O(n \cdot d^2)$。（§4）

## 3. 论文使用的方法

### 3.1 整体架构：Encoder-Decoder 堆叠与 Post-LN 残差连接

Transformer 由左半部分 **Encoder** 与右半部分 **Decoder** 构成，所有子层与词嵌入层统一输出维度 $d_{\text{model}} = 512$，以便直接做残差相加。（§3.1，图 1）

![Transformer 整体架构（Encoder-Decoder 堆叠）](../images/transformer/01-transformer-architecture.png)

*原论文图 1：左侧为 $N=6$ 层 Encoder 堆叠（Multi-Head Self-Attention + FFN），右侧为 $N=6$ 层 Decoder 堆叠（Masked Multi-Head Self-Attention + Encoder-Decoder Cross-Attention + FFN），底部将词嵌入与 Positional Encoding 相加。*

- **Encoder**：堆叠 $N = 6$ 个结构相同的层。每层含 2 个子层：
  1. Multi-Head Self-Attention；
  2. Position-wise Fully Connected Feed-Forward Network（FFN）。
- **Decoder**：同样堆叠 $N = 6$ 个相同层。每层含 3 个子层：
  1. **Masked Multi-Head Self-Attention**：配合右移一位的输出嵌入，对未来位置施加因果遮罩（masking），保证预测位置 $i$ 只能依赖小于 $i$ 的已知输出；
  2. **Encoder-Decoder Attention**：Query 来自上一 Decoder 子层，Key 与 Value 来自 Encoder 最终输出；
  3. **Position-wise FFN**。
- **残差与归一化（Post-LN）**：每个子层外部都包裹残差连接与 Layer Normalization：
  $$
  \mathrm{Output} = \mathrm{LayerNorm}\big(x + \mathrm{Sublayer}(x)\big).
  $$

### 3.2 Scaled Dot-Product Attention 与缩放因子 $1/\sqrt{d_k}$

给定查询矩阵 $Q$（维度 $d_k$）、键矩阵 $K$（维度 $d_k$）与值矩阵 $V$（维度 $d_v$），Scaled Dot-Product Attention 定义为（§3.2.1，式 1）：

$$
\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V.
$$

![Scaled Dot-Product Attention 结构](../images/transformer/02-scaled-dot-product-attention.png)

*原论文图 2（左）：先计算 $QK^\top$，经 $1/\sqrt{d_k}$ 缩放与可选因果 Mask（将非法未来位置 logits 置为 $-\infty$）后通过 Softmax 得到权重，再与 $V$ 做矩阵乘法。*

- **为何选用点积注意力而非加性注意力（Additive Attention）**：两者理论复杂度相近，但点积注意力可直接调用高度优化的矩阵乘法（GEMM），在实践中更快且更省显存。（§3.2.1）
- **为何必须除以 $\sqrt{d_k}$**：假设向量 $q, k$ 的各分量是均值为 $0$、方差为 $1$ 的独立随机变量，则内积 $q \cdot k = \sum_{i=1}^{d_k} q_i k_i$ 的均值为 $0$、方差为 $d_k$。当 $d_k$ 较大时，内积幅值增大，会将 Softmax 推入梯度极小的饱和区；除以 $\sqrt{d_k}$ 可将方差拉回 $1$，稳定梯度。（§3.2.1，脚注 4）

### 3.3 Multi-Head Attention 与模型中的三种注意力用法

单头注意力对所有位置做单一加权平均，会降低有效分辨率（§2、§3.2.2）。Multi-Head Attention 将 $Q, K, V$ 通过 $h$ 组不同的可学习线性投影分别映射到 $d_k, d_k, d_v$ 维，并行计算注意力后再拼接并做一次输出线性投影（§3.2.2）：

$$
\mathrm{MultiHead}(Q, K, V) = \mathrm{Concat}(\mathrm{head}_1, \dots, \mathrm{head}_h)\, W^O,
$$

$$
\mathrm{head}_i = \mathrm{Attention}\!\left(Q W_i^Q,\; K W_i^K,\; V W_i^V\right),
$$

其中投影矩阵尺寸为 $W_i^Q \in \mathbb{R}^{d_{\text{model}} \times d_k}$、$W_i^K \in \mathbb{R}^{d_{\text{model}} \times d_k}$、$W_i^V \in \mathbb{R}^{d_{\text{model}} \times d_v}$、$W^O \in \mathbb{R}^{h d_v \times d_{\text{model}}}$。

![Multi-Head Attention 并行多头结构](../images/transformer/03-multi-head-attention.png)

*原论文图 2（右）：输入 $V, K, Q$ 分别经 $h$ 组独立线性层投影后并行执行 Scaled Dot-Product Attention，再通过 Concat 与线性层融合。*

- **Base 模型默认配置**：$h = 8$，$d_k = d_v = d_{\text{model}} / h = 64$。由于每个头的维度缩小为 $1/h$，多头总计算开销与全维单头注意力相近，却允许模型在不同位置同时关注不同表示子空间的信息。（§3.2.2）
- **三种注意力形态**（§3.2.3）：
  1. **Encoder Self-Attention**：$Q, K, V$ 均来自上一层 Encoder 输出，每个位置可双向关注全部输入位置；
  2. **Masked Decoder Self-Attention**：$Q, K, V$ 均来自上一层 Decoder 输出，但 Softmax 前将所有未来位置 logits 置为 $-\infty$，防止信息向左泄露以维持自回归性质；
  3. **Encoder-Decoder Cross-Attention**：$Q$ 来自上一层 Decoder，$K, V$ 来自 Encoder 顶层输出，使解码器的每个位置都能对齐全部源序列位置。

### 3.4 Position-wise FFN、词嵌入权重共享与 Positional Encoding

1. **Position-wise FFN**（§3.3，式 2）：对每个位置独立且参数共享地施加两层线性变换加 ReLU（等价于两个 kernel size 为 1 的卷积），不同层参数不共享：
   $$
   \mathrm{FFN}(x) = \max(0,\, x W_1 + b_1)\, W_2 + b_2.
   $$
   Base 模型输入输出维度 $d_{\text{model}} = 512$，中间隐藏层维度 $d_{\text{ff}} = 2048$。
2. **Embeddings 与 Softmax 权重共享**（§3.4）：源端词嵌入、目标端词嵌入以及 Decoder 顶层 pre-softmax 线性变换**共享同一份权重矩阵**；词嵌入层输出会额外乘以 $\sqrt{d_{\text{model}}}$。
3. **正弦 Positional Encoding**（§3.5）：由于模型不含循环和卷积，必须在 Encoder 和 Decoder 底部将维度为 $d_{\text{model}}$ 的位置编码直接加到词嵌入上。论文采用多频率正余弦函数：
   $$
   PE_{(pos, 2i)} = \sin\!\left(\frac{pos}{10000^{2i / d_{\text{model}}}}\right),
   \qquad
   PE_{(pos, 2i+1)} = \cos\!\left(\frac{pos}{10000^{2i / d_{\text{model}}}}\right),
   $$
   其中 $pos$ 为位置，$i$ 为维度索引，各维度波长呈从 $2\pi$ 到 $10000 \cdot 2\pi$ 的几何级数分布。选择该形式有两个动机：
   - 对任意固定偏移 $k$，$PE_{pos+k}$ 可表示为 $PE_{pos}$ 的线性变换，便于模型学习相对位置关系；
   - 与可学习位置嵌入在开发集上效果几乎一致（表 3 行 E），但正弦函数有望外推到超出训练长度的序列。

### 3.5 训练机制与正则化

- **优化器与 Noam 学习率调度**（§5.3，式 3）：使用 Adam（$\beta_1 = 0.9, \beta_2 = 0.98, \epsilon = 10^{-9}$），学习率先线性预热再按步数平方根倒数衰减：
  $$
  \mathrm{lrate} = d_{\text{model}}^{-0.5} \cdot \min\!\left(\mathrm{step\_num}^{-0.5},\; \mathrm{step\_num} \cdot \mathrm{warmup\_steps}^{-1.5}\right),
  $$
  其中 $\mathrm{warmup\_steps} = 4000$。
- **正则化**（§5.4）：
  - **Residual Dropout**：对每个子层输出（残差相加与归一化前）以及编解码器底部的“词嵌入 + 位置编码”之和施加 dropout，Base 模型 $P_{\text{drop}} = 0.1$；
  - **Label Smoothing**：设置 $\epsilon_{ls} = 0.1$，虽会损害困惑度（PPL），但能提升准确率与 BLEU。
  - *注*：源码 `training.tex` §5.4 开头写了“We employ three types of regularization”，但正文仅保留上述两项（源码中 `Attention Dropout` 与 `Symbol Dropout` 段落被注释，仅在 §6.3 句法分析段落提及同时调了 attention 和 residual dropout）。

## 4. 论文的实验结果

### 4.1 实验设置与训练成本口径

| 任务 | 数据集与词表 | Batch 与训练配置 | 推理与解码设置 |
| --- | --- | --- | --- |
| WMT 2014 EN-DE | 约 4.5M 句对；共享 BPE 词表约 37,000 tokens | 按近似序列长度分桶，每 batch 约 25K 源 + 25K 目标 tokens；8 × NVIDIA P100；Base 100K 步（0.4s/步，12 小时），Big 300K 步（1.0s/步，3.5 天） | Base 取最后 5 个 checkpoint 平均（每 10 分钟保存），Big 取最后 20 个平均；beam search（`beam=4`，$\alpha=0.6$），最大长度 `input + 50` |
| WMT 2014 EN-FR | 约 36M 句对；32,000 WordPiece 词表 | 同上；Big 模型在 EN-FR 上使用 $P_{\text{drop}} = 0.1$（EN-DE Big 为 $0.3$） | 同上 |
| 英语成分句法分析（WSJ） | WSJ 仅监督约 40K 句（16K 词表）；半监督约 17M 句（32K 词表） | 4 层 Transformer，$d_{\text{model}}=1024$，仅在 Section 22 开发集上微调 dropout、学习率和 beam size | `beam=21`，$\alpha=0.3$，最大输出长度 `input + 300`；在 WSJ Section 23 上评测 F1 |

依据：§5.1、§5.2、§6.1、§6.3。表 2 中的训练算力（FLOPs）按 `训练时长 × GPU 数 × 单卡持续单精度算力估算值` 计算（K80/K40/M40/P100 分别取 2.8 / 3.7 / 6.0 / 9.5 TFLOPS；§6.1 脚注 5）。

### 4.2 机器翻译主结果（WMT 2014 newstest2014）

下表转录原论文表 2（BLEU 越高越好，Training Cost 越低越好）：

| Model | EN-DE BLEU | EN-FR BLEU | EN-DE Training Cost (FLOPs) | EN-FR Training Cost (FLOPs) |
| --- | ---: | ---: | ---: | ---: |
| ByteNet | 23.75 | — | — | — |
| Deep-Att + PosUnk | — | 39.2 | — | $1.0 \times 10^{20}$ |
| GNMT + RL | 24.6 | 39.92 | $2.3 \times 10^{19}$ | $1.4 \times 10^{20}$ |
| ConvS2S | 25.16 | 40.46 | $9.6 \times 10^{18}$ | $1.5 \times 10^{20}$ |
| MoE | 26.03 | 40.56 | $2.0 \times 10^{19}$ | $1.2 \times 10^{20}$ |
| Deep-Att + PosUnk Ensemble | — | 40.4 | — | $8.0 \times 10^{20}$ |
| GNMT + RL Ensemble | 26.30 | 41.16 | $1.8 \times 10^{20}$ | $1.1 \times 10^{21}$ |
| ConvS2S Ensemble | 26.36 | **41.29** | $7.7 \times 10^{19}$ | $1.2 \times 10^{21}$ |
| **Transformer (base model)** | 27.3 | 38.1 | **$3.3 \times 10^{18}$** | **$3.3 \times 10^{18}$** |
| **Transformer (big)** | **28.4** | **41.8** | $2.3 \times 10^{19}$ | $2.3 \times 10^{19}$ |

来源：§6.1，表 2（原表最后两行 FLOPs 跨 EN-DE 与 EN-FR 两列合并标注）。

- **EN-DE**：`Transformer (big)` 达到 **28.4 BLEU**，比此前最强集成模型 ConvS2S Ensemble（26.36）高出 **+2.04 BLEU**，训练算力约为其 $30\%$（$2.3 \times 10^{19}$ vs $7.7 \times 10^{19}$）；仅训练 12 小时的 `Transformer (base)`（27.3 BLEU）也已超过全部已有单模型与集成模型，算力仅 $3.3 \times 10^{18}$ FLOPs。
- **EN-FR**：`Transformer (big)` 单模型达到 **41.8 BLEU**，以 $2.3 \times 10^{19}$ FLOPs（不到之前最强单模型 ConvS2S / MoE 训练算力的 $1/5$）刷新单模型纪录并超过所有列出的集成模型。

> [!note] v7 文本与表格的细微口径差异
> 在 arXiv v7 中，摘要与表 2 均报告 EN-FR 上 `Transformer (big)` 的得分为 **41.8 BLEU**，但 §6.1 正文第二段仍残留早期修订版本的表述 **41.0 BLEU**（源码 `results.tex` 第 39 行）。引用单模型 EN-FR 最终成绩时以摘要与表 2 的 **41.8** 为准，同时知悉正文的旧版笔误。

### 4.3 架构变体消融实验（EN-DE newstest2013 开发集）

消融实验基于 Base 模型逐项改动超参，使用 beam search 但**不做 checkpoint 平均**；PPL 为按 BPE 子词计算的 per-wordpiece perplexity（不可与按词 PPL 直接比较）。转录原论文表 3：

| 组别 | $N$ | $d_{\text{model}}$ | $d_{\text{ff}}$ | $h$ | $d_k$ | $d_v$ | $P_{\text{drop}}$ | $\epsilon_{ls}$ | train steps | PPL (dev) ↓ | BLEU (dev) ↑ | params ($\times 10^6$) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **base** | 6 | 512 | 2048 | 8 | 64 | 64 | 0.1 | 0.1 | 100K | 4.92 | 25.8 | 65 |
| (A) | | | | 1 | 512 | 512 | | | | 5.29 | 24.9 | |
| (A) | | | | 4 | 128 | 128 | | | | 5.00 | 25.5 | |
| (A) | | | | 16 | 32 | 32 | | | | 4.91 | 25.8 | |
| (A) | | | | 32 | 16 | 16 | | | | 5.01 | 25.4 | |
| (B) | | | | | 16 | | | | | 5.16 | 25.1 | 58 |
| (B) | | | | | 32 | | | | | 5.01 | 25.4 | 60 |
| (C) | 2 | | | | | | | | | 6.11 | 23.7 | 36 |
| (C) | 4 | | | | | | | | | 5.19 | 25.3 | 50 |
| (C) | 8 | | | | | | | | | 4.88 | 25.5 | 80 |
| (C) | | 256 | | | 32 | 32 | | | | 5.75 | 24.5 | 28 |
| (C) | | 1024 | | | 128 | 128 | | | | 4.66 | 26.0 | 168 |
| (C) | | | 1024 | | | | | | | 5.12 | 25.4 | 53 |
| (C) | | | 4096 | | | | | | | 4.75 | 26.2 | 90 |
| (D) | | | | | | | 0.0 | | | 5.77 | 24.6 | |
| (D) | | | | | | | 0.2 | | | 4.95 | 25.5 | |
| (D) | | | | | | | | 0.0 | | 4.67 | 25.3 | |
| (D) | | | | | | | | 0.2 | | 5.47 | 25.7 | |
| (E) | — | 可学习 Positional Embedding 替代正弦编码 | — | — | — | — | — | — | — | 4.92 | 25.7 | — |
| **big** | 6 | 1024 | 4096 | 16 | 64 | 64 | 0.3 | 0.1 | 300K | **4.33** | **26.4** | 213 |

来源：§6.2，表 3（空白项与 `base` 相同；注：原表 `big` 行未重印的列默认继承 `base`，即 $d_k=d_v=64, \epsilon_{ls}=0.1$）。

核心消融发现（§6.2）：
- **(A) 注意力头数**：保持总计算量不变时，单头（$h=1$）比最优设置（$h=8$ 或 $16$）低 **0.9 BLEU**；但头数过多（$h=32, d_k=16$）质量也会回落。
- **(B) 键维度 $d_k$**：单独缩小 $d_k$ 会明显拉低质量（25.8 → 25.1），说明衡量 Query-Key 兼容性并非易事。
- **(C) 模型规模**：增大 $d_{\text{model}}$ 与 $d_{\text{ff}}$ 带来稳定收益（$d_{\text{ff}}=4096$ 将 dev BLEU 提到 26.2）；在 Base 配置下仅将层数增至 $N=8$ 时 PPL 略降（4.92 → 4.88）但 dev BLEU 略降（25.8 → 25.5）。
- **(D) 正则化**：关闭 dropout（$P_{\text{drop}}=0.0$）导致严重退化（25.8 → 24.6）；关闭 label smoothing（$\epsilon_{ls}=0.0$）虽把 PPL 降到 4.67，但 BLEU 从 25.8 降至 25.3。
- **(E) 位置编码**：可学习位置嵌入与正弦位置编码结果几乎持平（PPL 4.92 vs 4.92，BLEU 25.7 vs 25.8）。

### 4.4 泛化实验（英语成分句法分析）与注意力可视化

为验证架构在强结构约束、输出远长于输入且小数据场景下的泛化能力，作者在 WSJ 成分句法分析上评测 4 层 Transformer（$d_{\text{model}}=1024$），结果见表 4（WSJ Section 23 F1，越高越好）：

| Parser | Training 设置 | WSJ 23 F1 ↑ |
| --- | --- | ---: |
| Vinyals & Kaiser et al. (2014) | WSJ only, discriminative | 88.3 |
| Petrov et al. (2006)（BerkeleyParser） | WSJ only, discriminative | 90.4 |
| Zhu et al. (2013) | WSJ only, discriminative | 90.4 |
| Dyer et al. (2016)（RNNG） | WSJ only, discriminative | 91.7 |
| **Transformer (4 layers)** | **WSJ only, discriminative** | **91.3** |
| Zhu et al. (2013) | semi-supervised | 91.3 |
| Huang & Harper (2009) | semi-supervised | 91.3 |
| McClosky et al. (2006) | semi-supervised | 92.1 |
| Vinyals & Kaiser et al. (2014) | semi-supervised | 92.1 |
| **Transformer (4 layers)** | **semi-supervised** | **92.7** |
| Luong et al. (2015) | multi-task | 93.0 |
| Dyer et al. (2016)（RNNG） | generative | 93.3 |

来源：§6.3，表 4。即使仅在 40K 句子的 WSJ 训练集上且几乎不做任务特化改造，Transformer（91.3）就超过了 RNN seq2seq（88.3）和 BerkeleyParser（90.4）；半监督设置下达到 92.7，超越所有对比的判别式与半监督基线。

附录图 3–5 进一步展示了 Encoder 第 5 层不同注意力头的分工：部分头自动学会捕捉跨越多词的长距离短语依赖（如下图中动词 `making` 关注远处的 `more difficult`），另一些头则专门处理指代消解（如 `its` 指向 `Law`）与句法结构。（附录 *Attention Visualizations*，图 3–5）

![Encoder 第 5 层自注意力捕捉长距离依赖（making ... more difficult）](../images/transformer/04-long-distance-attention-vis.png)

*原论文图 3（Encoder 第 5/6 层 Self-Attention 可视化）：不同颜色代表不同注意力头；多个头清晰地将动词 `making` 与远距离补语 `more difficult` 关联，形成完整的长距离短语依赖。*

## 5. 论文方法还存在的问题

### 作者明确指出

1. **极长序列与多模态输入上的二次复杂度瓶颈。** 全局 Self-Attention 的每层复杂度为 $O(n^2 \cdot d)$；当面对图像、音频、视频等极长序列时计算成本过高，作者提出未来探索局部受限注意力（restricted attention，窗口 $r$，复杂度降至 $O(r \cdot n \cdot d)$、路径升至 $O(n/r)$）。（§4、§7）
2. **解码过程仍为顺序自回归。** 虽然训练阶段彻底并行化，但推理生成阶段仍逐 token 自回归执行；作者明确将“让生成过程更少串行化（making generation less sequential）”列为后续目标。（§7）
3. **注意力加权平均导致的有效分辨率下降。** 用单步注意力替代卷积/循环会因对多个位置做加权平均而降低有效分辨率，本文靠 Multi-Head 缓解而非根除。（§2）
4. **点积兼容性函数在低维 $d_k$ 下表达受限。** 消融（B）显示减小 $d_k$ 会明显损伤质量，作者据此推断更复杂的兼容性函数可能优于简单点积。（§6.2）

### 阅读者分析：依据和待验证部分

| 问题 | 依据与含义 | 还需要怎样验证 |
| --- | --- | --- |
| Post-LN 在深层堆叠时的训练稳定性 | 本文采用 $\mathrm{LayerNorm}(x+\mathrm{Sublayer}(x))$，且表 3(C) 中将 $N$ 从 6 增至 8 时 dev BLEU 未继续上升，训练高度依赖 4000 步 warmup 与精确学习率调度 | 在更深网络（如 24–96 层）上系统对比 Post-LN、Pre-LN 与 RMSNorm 对梯度范数和 warmup 敏感度的影响 |
| 绝对正弦位置编码的长度外推假设未经实证验证 | §3.5 仅“假设（hypothesized）”正弦编码有利于外推到更长序列，正文表 2–4 并未报告超训练长度的外推评测 | 在长文本建模/检索任务上对比正弦绝对编码与相对位置编码（如 ALiBi、RoPE）在不同外推倍率下的退化曲线 |
| 表 2 训练算力 FLOPs 属于粗粒度估算 | 脚注 5 以 GPU 数量 × 时长 × 标称持续 TFLOPS 估算，未计入通信开销、硬件利用率差异及实际内存带宽瓶颈 | 在统一硬件和框架下同步报告实际墙钟时间、MFU（模型算力利用率）、峰值显存与端到端吞吐 |
| 缺少跨随机种子的方差与统计显著性报告 | 表 2–4 仅报告单次运行或单次 checkpoint 平均分数，未给出多种子均值与置信区间 | 对关键消融组（如表 3 中 0.1–0.3 BLEU 的细微差异）进行多种子复现并做统计检验 |
| 仅验证中等长度文本序列转换任务 | 论文主实验集中在句级机器翻译与句法分析，未涵盖纯 Decoder 预训练语言模型、长上下文推理（$n \gg d$）或推理期 KV cache 显存瓶颈 | 在现代长上下文与大规模预训练基准上评估注意力变体（GQA/MLA、FlashAttention、线性/稀疏注意力）的效率与质量权衡 |

## 6. 与论文相关的其他论文

### 已有论文笔记

**暂无与本文直接相关的已有论文笔记。** 当前 `paper/notes/` 目录下仅有提示词优化方向的 [[paper/notes/GEPA - Reflective Prompt Evolution Can Outperform Reinforcement Learning|GEPA]] 笔记，与底层序列架构无直接承接关系，此处不创建悬空论文链接。

### 待补充阅读（尚无独立笔记）

| 论文 | 与本文的联系和差异 | 原文 |
| --- | --- | --- |
| Neural Machine Translation by Jointly Learning to Align and Translate（Bahdanau et al., 2014） | 开创性地将加性注意力引入 RNN 编解码机器翻译；Transformer 将其进一步推广为纯 Self-Attention + 点积多头架构并移除 RNN | [arXiv:1409.0473](https://arxiv.org/abs/1409.0473) |
| Convolutional Sequence to Sequence Learning（ConvS2S, Gehring et al., 2017） | 本文最直接的并行化对比基线之一：用卷积 + GLU 替代 RNN 并配注意力；但跨距依赖路径长度随距离线性增长，训练成本也高于 Transformer | [arXiv:1705.03122](https://arxiv.org/abs/1705.03122) |
| Neural Machine Translation in Linear Time（ByteNet, Kalchbrenner et al., 2017） | 另一重要并行化基线，通过空洞卷积将路径长度压缩到 $O(\log_k(n))$；Transformer 用 Self-Attention 进一步压到 $O(1)$ | [arXiv:1610.10099](https://arxiv.org/abs/1610.10099) |
| On Layer Normalization in the Transformer Architecture（Pre-LN, Xiong et al., 2020） | 针对本文 Post-LN 依赖 warmup、深层梯度不稳的问题，系统分析并奠定现代 LLM 普遍采用的 Pre-LN 范式 | [arXiv:2002.04745](https://arxiv.org/abs/2002.04745) |
| RoFormer: Enhanced Transformer with Rotary Position Embedding（RoPE, Su et al., 2021） | 延续本文 §3.5“通过三角函数编码相对位置”的思想，改为在 $Q, K$ 内积中通过旋转矩阵显式注入相对位置，成为主流 LLM 标配 | [arXiv:2104.09864](https://arxiv.org/abs/2104.09864) |
| FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness（Dao et al., 2022） | 针对本文标准 Self-Attention 的 $O(n^2)$ HBM 读写瓶颈，通过分块与在线 Softmax 在不改变数学结果的前提下显著降低显存与延迟 | [arXiv:2205.14135](https://arxiv.org/abs/2205.14135) |

相关背景入口：[[知识点/transformer/attention_mask|attention_mask 专题笔记]]详细拆解了 Transformer 中的 padding mask 与 Decoder 因果 mask 实现细节。

## 7. 补充：Transformer 端到端具体数值计算示例（矩阵形式）

> [!note] 与 2017 原论文的架构口径说明
> 原论文采用 **Encoder-Decoder + Post-LN（LayerNorm）** 架构；为便于手算并直接对接现代主流大模型（GPT / LLaMA 风格），本示例采用 **单层 Decoder-only + Pre-Norm（RMSNorm）**，以完整矩阵运算演示从输入 `"猫 吃"` 到预测下一个词 `"鱼"` 的全部前向计算（每一步矩阵乘法均严格验算）。

### 全局数据流与迷你配置

```text
文字 "猫 吃"
  │  ① Embedding + 位置编码
  ▼
X0 ∈ R^(2×4)
  │  ┌──────────── Transformer Block (真实大模型叠 32~80 层) ────────────┐
  │  │  ② RMSNorm → ③ MHA(开会交流) → ④ 残差 X1 = X0 + M               │
  │  │  ⑤ RMSNorm → ⑥ FFN(独自消化) → ⑦ 残差 X2 = X1 + F               │
  │  └───────────────────────────────────────────────────────────────────┘
  ▼
X2 ∈ R^(2×4)  (取最后一行 "吃" 的向量)
  │  ⑧ 最终 RMSNorm → ⑨ LM Head(词表打分) → ⑩ Softmax(概率分布)
  ▼
输出下一个词："鱼" (96.2%)
```

- **词表（$V = 4$）**：`0: "猫"`，`1: "吃"`，`2: "鱼"`，`3: "草"`
- **任务**：输入 **`"猫 吃"`**（省略 batch 维 $B = 1$，序列长度 $T = 2$，第 1 行对应 `"猫"`、第 2 行对应 `"吃"`）
- **超参数**：$d_{\text{model}} = 4$，$h = 2$（每头 $d_k = d_v = 2$），FFN 中间层 $d_{\text{ff}} = 6$，层数 $N = 1$

### 第 1 步：Embedding + 位置编码（$X_0 \in \mathbb{R}^{2 \times 4}$）

`"猫 吃"` 分词得 Token ID $[0, 1]$，查词嵌入表得 $E_{\text{tok}}$，加上位置编码矩阵 $P$：

$$
X_0 = \underbrace{\begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 3 & 0 & 0 \end{bmatrix}}_{E_{\text{tok}}\;(\text{词0猫, 词1吃})} + \underbrace{\begin{bmatrix} 0 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \end{bmatrix}}_{P\;(\text{位置0, 位置1})} = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 4 & 0 & 0 \end{bmatrix}.
$$

### 第 2 步：RMSNorm 1（$\tilde{X}_0 \in \mathbb{R}^{2 \times 4}$）

对每一行求均方根 $\mathrm{RMS}(v) = \sqrt{\frac{1}{4}\sum_{i=1}^4 v_i^2}$（设缩放参数 $\gamma = \mathbf{1}$）：
- 第 1 行（猫）：$\mathrm{RMS}_0 = \sqrt{(1^2 + 1^2 + 1^2 + (-1)^2)/4} = 1$
- 第 2 行（吃）：$\mathrm{RMS}_1 = \sqrt{(0 + 4^2 + 0 + 0)/4} = 2$

写成左乘对角缩放矩阵：

$$
\tilde{X}_0 = \begin{bmatrix} 1 & 0 \\ 0 & \frac{1}{2} \end{bmatrix} \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 4 & 0 & 0 \end{bmatrix} = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 2 & 0 & 0 \end{bmatrix}.
$$

### 第 3 步：MHA 多头因果自注意力（$M \in \mathbb{R}^{2 \times 4}$）

#### 3.1 线性投影得到 $Q, K, V \in \mathbb{R}^{2 \times 4}$

$$
Q = \tilde{X}_0 W^Q = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 2 & 0 & 0 \end{bmatrix} \begin{bmatrix} 0.5 & 0 & 0 & 0.5 \\ 0.5 & 0 & 0 & 0.5 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 0 \end{bmatrix} = \begin{bmatrix} 1 & 0 & 0 & 1 \\ 1 & 0 & 0 & 1 \end{bmatrix},
$$

$$
K = \tilde{X}_0 W^K = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 2 & 0 & 0 \end{bmatrix} \begin{bmatrix} 2 & 0 & 0 & 0 \\ 0 & 0.5 & 0 & 1 \\ 0 & 0 & 0 & 0 \\ 0 & 0.5 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 2 & 0 & 0 & 0 \\ 0 & 1 & 0 & 2 \end{bmatrix},
$$

$$
V = \tilde{X}_0 W^V = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 2 & 0 & 0 \end{bmatrix} \begin{bmatrix} 10 & 0 & 0 & 10 \\ 0 & 5 & 5 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 5 & 5 & 0 \end{bmatrix} = \begin{bmatrix} 10 & 0 & 0 & 10 \\ 0 & 10 & 10 & 0 \end{bmatrix}.
$$

#### 3.2 按列拆成 2 个头（各 $2 \times 2$）

- **头 0（前 2 列）**：
  $$
  Q_0 = \begin{bmatrix} 1 & 0 \\ 1 & 0 \end{bmatrix}, \quad K_0 = \begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}, \quad V_0 = \begin{bmatrix} 10 & 0 \\ 0 & 10 \end{bmatrix}.
  $$
- **头 1（后 2 列）**：
  $$
  Q_1 = \begin{bmatrix} 0 & 1 \\ 0 & 1 \end{bmatrix}, \quad K_1 = \begin{bmatrix} 0 & 0 \\ 0 & 2 \end{bmatrix}, \quad V_1 = \begin{bmatrix} 0 & 10 \\ 10 & 0 \end{bmatrix}.
  $$

#### 3.3 缩放点积 + 因果 Mask + Softmax + 乘 $V$

因果掩码矩阵为 $M_{\text{causal}} = \begin{bmatrix} 0 & -\infty \\ 0 & 0 \end{bmatrix}$，缩放因子 $\sqrt{d_k} = \sqrt{2} \approx 1.414$：

- **头 0**：
  $$
  S_0 = \frac{Q_0 K_0^\top}{\sqrt{2}} + M_{\text{causal}} = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 & 0 \\ 1 & 0 \end{bmatrix} \begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix} + \begin{bmatrix} 0 & -\infty \\ 0 & 0 \end{bmatrix} \approx \begin{bmatrix} 1.41 & -\infty \\ 1.41 & 0 \end{bmatrix},
  $$
  $$
  A_0 = \mathrm{softmax}(S_0) \approx \begin{bmatrix} 1.0 & 0.0 \\ 0.8 & 0.2 \end{bmatrix}, \qquad
  H_0 = A_0 V_0 = \begin{bmatrix} 1.0 & 0.0 \\ 0.8 & 0.2 \end{bmatrix} \begin{bmatrix} 10 & 0 \\ 0 & 10 \end{bmatrix} = \begin{bmatrix} 10 & 0 \\ 8 & 2 \end{bmatrix}.
  $$
- **头 1**：
  $$
  S_1 = \frac{Q_1 K_1^\top}{\sqrt{2}} + M_{\text{causal}} = \frac{1}{\sqrt{2}} \begin{bmatrix} 0 & 1 \\ 0 & 1 \end{bmatrix} \begin{bmatrix} 0 & 0 \\ 0 & 2 \end{bmatrix} + \begin{bmatrix} 0 & -\infty \\ 0 & 0 \end{bmatrix} \approx \begin{bmatrix} 0 & -\infty \\ 0 & 1.41 \end{bmatrix},
  $$
  $$
  A_1 = \mathrm{softmax}(S_1) \approx \begin{bmatrix} 1.0 & 0.0 \\ 0.2 & 0.8 \end{bmatrix}, \qquad
  H_1 = A_1 V_1 = \begin{bmatrix} 1.0 & 0.0 \\ 0.2 & 0.8 \end{bmatrix} \begin{bmatrix} 0 & 10 \\ 10 & 0 \end{bmatrix} = \begin{bmatrix} 0 & 10 \\ 8 & 2 \end{bmatrix}.
  $$

#### 3.4 拼头（Concat）+ 输出投影 $W^O$

将 $H_0, H_1$ 左右拼接为 $C = [H_0 \mid H_1] \in \mathbb{R}^{2 \times 4}$，再右乘 $W^O \in \mathbb{R}^{4 \times 4}$ 融合跨头信息：

$$
M = C W^O = \begin{bmatrix} 10 & 0 & 0 & 10 \\ 8 & 2 & 8 & 2 \end{bmatrix} \begin{bmatrix} 0.1 & 0.1 & 0.1 & 0.0 \\ 0.2 & -1.0 & 0.2 & 0.3 \\ 0.1 & -0.1 & 0.1 & 0.2 \\ 0.0 & 0.0 & 0.0 & -0.1 \end{bmatrix} = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 2 & -2 & 2 & 2 \end{bmatrix}.
$$

### 第 4 步：第 1 次残差连接（$X_1 = X_0 + M$）

$$
X_1 = X_0 + M = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 0 & 4 & 0 & 0 \end{bmatrix} + \begin{bmatrix} 1 & 1 & 1 & -1 \\ 2 & -2 & 2 & 2 \end{bmatrix} = \begin{bmatrix} 2 & 2 & 2 & -2 \\ 2 & 2 & 2 & 2 \end{bmatrix}.
$$

### 第 5 步：RMSNorm 2（$\tilde{X}_1 \in \mathbb{R}^{2 \times 4}$）

两行的均方根均为 $\sqrt{(2^2 + 2^2 + 2^2 + 2^2)/4} = 2$：

$$
\tilde{X}_1 = \begin{bmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{2} \end{bmatrix} \begin{bmatrix} 2 & 2 & 2 & -2 \\ 2 & 2 & 2 & 2 \end{bmatrix} = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 1 & 1 & 1 & 1 \end{bmatrix}.
$$

### 第 6 步：FFN 前馈网络（$4 \to 6 \to 4$）

先右乘升维矩阵 $W_1 \in \mathbb{R}^{4 \times 6}$：

$$
Z_1 = \tilde{X}_1 W_1 = \begin{bmatrix} 1 & 1 & 1 & -1 \\ 1 & 1 & 1 & 1 \end{bmatrix} \begin{bmatrix} 1 & -1 & 1 & 0 & 1 & -1 \\ 1 & 0 & 1 & -1 & 0 & -1 \\ 0 & -1 & 1 & 0 & 1 & 0 \\ 1 & 0 & 1 & 0 & 0 & -1 \end{bmatrix} = \begin{bmatrix} 1 & -2 & 2 & -1 & 2 & -1 \\ 3 & -2 & 4 & -1 & 2 & -3 \end{bmatrix}.
$$

逐元素施加非线性激活 $\mathrm{ReLU}(z) = \max(0, z)$（负数归零）：

$$
H_{\text{ffn}} = \mathrm{ReLU}(Z_1) = \begin{bmatrix} 1 & 0 & 2 & 0 & 2 & 0 \\ 3 & 0 & 4 & 0 & 2 & 0 \end{bmatrix}.
$$

再右乘降维矩阵 $W_2 \in \mathbb{R}^{6 \times 4}$ 得到 $F \in \mathbb{R}^{2 \times 4}$：

$$
F = H_{\text{ffn}} W_2 = \begin{bmatrix} 1 & 0 & 2 & 0 & 2 & 0 \\ 3 & 0 & 4 & 0 & 2 & 0 \end{bmatrix} \begin{bmatrix} 1 & -1 & 1 & 1 \\ 0 & 1 & 0 & 0 \\ -1 & -1 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 1 & 1 & -1 & -1 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 1 & -1 & -1 & -1 \\ 1 & -5 & 1 & 1 \end{bmatrix}.
$$

### 第 7 步：第 2 次残差连接（$X_2 = X_1 + F$）

$$
X_2 = X_1 + F = \begin{bmatrix} 2 & 2 & 2 & -2 \\ 2 & 2 & 2 & 2 \end{bmatrix} + \begin{bmatrix} 1 & -1 & -1 & -1 \\ 1 & -5 & 1 & 1 \end{bmatrix} = \begin{bmatrix} 3 & 1 & 1 & -3 \\ 3 & -3 & 3 & 3 \end{bmatrix}.
$$

至此 **1 层 Transformer Block** 计算完毕（深层模型将第 2–7 步重复堆叠 $N$ 层）。

### 第 8 步：最终 RMSNorm + LM Head（预测词表 Logits）

预测 `"猫 吃"` 之后的第 3 个词时，仅取 $X_2$ 的**最后一行**（`"吃"`）$x_{\text{last}} = \begin{bmatrix} 3 & -3 & 3 & 3 \end{bmatrix}$：

1. **Final RMSNorm**：$\mathrm{RMS} = \sqrt{(3^2 + (-3)^2 + 3^2 + 3^2)/4} = 3$，得
   $$
   h_{\text{final}} = \frac{1}{3} \begin{bmatrix} 3 & -3 & 3 & 3 \end{bmatrix} = \begin{bmatrix} 1 & -1 & 1 & 1 \end{bmatrix}.
   $$
2. **LM Head（$1 \times 4$ 乘以 $W_{\text{lm}} \in \mathbb{R}^{4 \times 4}$，4 列分别对应 `"猫"、"吃"、"鱼"、"草"`）**：
   $$
   \text{logits} = h_{\text{final}} W_{\text{lm}} = \begin{bmatrix} 1 & -1 & 1 & 1 \end{bmatrix} \begin{bmatrix} 0 & 1 & 1 & -1 \\ 1 & 1 & -1 & 1 \\ 0 & 0 & 1 & 0 \\ 1 & 0 & 1 & 0 \end{bmatrix} = \begin{bmatrix} 0 & 0 & 4 & -2 \end{bmatrix}.
   $$

### 第 9 步：Softmax 概率分布与自回归生成

对 $\text{logits} = \begin{bmatrix} 0 & 0 & 4 & -2 \end{bmatrix}$ 做 Softmax（$e^0 = 1.00,\; e^4 \approx 54.60,\; e^{-2} \approx 0.14$，总和 $56.74$）：

$$
p = \mathrm{softmax}\!\left(\begin{bmatrix} 0 & 0 & 4 & -2 \end{bmatrix}\right) \approx \begin{bmatrix} \underset{\text{猫}}{0.018} & \underset{\text{吃}}{0.018} & \underset{\text{鱼}}{\mathbf{0.962}} & \underset{\text{草}}{0.002} \end{bmatrix}.
$$

模型以 **96.2%** 的概率输出下一个词 **`"鱼"`**；随后将其拼回输入序列变为 `"猫 吃 鱼"`（此时矩阵变为 $3 \times 4$），重复上述矩阵前向流程继续自回归生成后续 token，直至输出结束符。

