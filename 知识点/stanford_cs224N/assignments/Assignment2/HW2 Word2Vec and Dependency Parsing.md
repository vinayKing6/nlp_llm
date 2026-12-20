---
tags:
  - cs224N
  - nlp
  - python
date: 2026-08-15
---
# 环境配置

作业 2 的依赖安装与作业 1 基本一致（conda 环境、清华镜像源等），请直接参考： [[HW1 Exploring Word Vectors#环境配置]]

本作业额外需要 **PyTorch 2.1.2**（CUDA 选项设为 None）与 **tqdm** 进度条库。在开始写代码前，请先按照 `a2/README.txt` 安装所需依赖。官方 PyTorch 安装地址：<https://pytorch.org/get-started/locally/>

感谢我的老师 workbuddy 😍

# Introduction

在本作业中，你将复习 Word2Vec 背后的数学原理，并使用 PyTorch 构建一个神经网络依存句法分析器（dependency parser）。关于 PyTorch 基础知识的复习，请查看 Canvas 上的 PyTorch 复习课。

- 在 **Part 1** 中，你将使用朴素 softmax 损失（naive softmax loss）来探究训练 Word2Vec 模型所涉及的偏导数。
- 在 **Part 2** 中，你将学习两种通用的神经网络技术（Adam 优化器与 Dropout）。
- 在 **Part 3** 中，你将运用 Part 2 中的技术实现并训练一个依存句法分析器，然后分析几个错误的依存句法分析结果。

> 如果你使用 LaTeX，可以用 `\ifans{}` 来书写你的解答。
> 请在 Gradescope 上**正确标记题目**，否则如果你没有标记题目，助教将会扣分。

---

# Part 1: Understanding word2vec（理解 word2vec，20 分）

回想一下，word2vec 背后的核心思想是 **"观其伴而知其意"**（'a word is known by the company it keeps'）。具体来说，考虑一个"中心词（center word）" $c$，其前后被一定长度的上下文所包围。我们将这个上下文窗口中的词称为 **"外部词"（outside words, $O$）**。例如，在图 1 中，上下文窗口长度为 2，中心词 $c$ 是 "banking"，外部词是 "turning"、"into"、"crises" 和 "as"：

![[word2vec.png]]

**图 1**：窗口大小为 2 的 word2vec skip-gram 预测模型

复习 [[Lec2 Word Vectors#Skip-gram 模型]]

Skip-gram word2vec 旨在学习概率分布 $P(O|C)$。具体来说，给定特定的词 $o$ 和特定的词 $c$，我们要预测 $P(O=o|C=c)$：即词 $o$ 是 $c$ 的"外部词"的概率（也就是它落在 $c$ 的上下文窗口内的概率）。我们通过一系列向量点积上的 softmax 函数对这个概率建模：

$$P(O=o|C=c)=\frac{\exp(u_o^\top v_c)}{\sum_{w\in\text{Vocab}} \exp(u_w^\top v_c)} \tag{1}$$

对每个词，我们学习向量 $u$ 和 $v$，其中 $u_o$ 是表示外部词 $o$ 的**"外部向量"（outside vector）**，$v_c$ 是表示中心词 $c$ 的**"中心向量"（center vector）**。我们将这些参数存储在两个矩阵 $U$ 和 $V$ 中。$U$ 的列是所有"外部向量" $u_w$；$V$ 的列是所有"中心向量" $v_w$。$U$ 和 $V$ 都为词汇表中的每个 $w \in \text{Vocabulary}$ 包含一个向量。¹

> ¹ 假设我们词汇表中的每个词都对应一个整数编号 $k$。粗体的小写字母表示向量。$u_k$ 既是 $U$ 的第 $k$ 列，也是编号为 $k$ 的词的"外部词向量"；$v_k$ 既是 $V$ 的第 $k$ 列，也是编号为 $k$ 的词的"中心词向量"。为简化符号，我们将交替使用 $k$ 来指代"词 $k$"和"词 $k$ 的索引"。

## (a)（2 分）证明朴素 softmax 损失等于交叉熵损失

回忆课堂内容可知，对于一对词 $c$ 和 $o$，其损失为：

$$J_{\text{naive-softmax}}(v_c,o,U)=-\log P(O=o|C=c) \tag{2}$$

我们可以将该损失视为：对于特定的中心词 $c$ 和特定的外部词 $o$，真实分布 $y$ 与预测分布 $\hat{y}$ 之间的交叉熵²。这里，$y$ 和 $\hat{y}$ 都是长度等于词汇表单词数量的向量。此外，这些向量中的第 $k$ 个分量表示第 $k$ 个词是给定 $c$ 的"外部词"的条件概率。真实经验分布 $y$ 是一个 one-hot 向量，对于真实的外部词 $o$ 其值为 1，其余位置全为 0（针对这个特定的中心词 $c$ 和外部词 $o$ 的样本）³。预测分布 $\hat{y}$ 就是我们模型在公式 (1) 中给出的概率分布 $P(O|C=c)$。

> ² 真实（离散）概率分布 $p$ 与另一个分布 $q$ 之间的交叉熵损失为 $-\sum_i p_i \log(q_i)$。
> ³ 注意，针对整个训练集的上下文词真实条件概率分布并不是 one-hot 的。

**题目要求：** 证明朴素 softmax 损失（公式 2）与 $y$ 和 $\hat{y}$ 之间的交叉熵损失相同，即（注意 $y$（真实分布）、$\hat{y}$（预测分布）是向量，而 $\hat{y}_o$ 是标量）：

$$-\sum_{w\in\text{Vocab}} y_w \log(\hat{y}_w)=-\log(\hat{y}_o) \tag{3}$$

你的答案应该只有一行。你也可以用文字描述你的答案。

> **注意：** 在整个作业中，计算导数时请使用课堂上复习过的方法（即不要使用泰勒级数近似）。

## (b)（6 分）对 $v_c$ 求偏导

**i.** 计算 $J_{\text{naive-softmax}}(v_c,o,U)$ 对 $v_c$ 的偏导数。请用 $y$、$\hat{y}$、$U$ 表示你的答案，并**展示推导过程**以获得满分。

- **注意：** 你的偏导数的最终答案应遵循**形状约定**：任何函数 $f(x)$ 对 $x$ 的偏导数应与 $x$ 具有相同的形状。⁴
- 请以**向量化形式**给出偏导数。例如，当要求你用 $y$、$\hat{y}$、$U$ 表示答案时，你不能在最终答案中引用这些项的特定元素（如 $y_1, y_2, \ldots$）。你也不能引用特定向量如 $u_0, u_1$ 等。

**ii.** 你计算的梯度何时等于零？写出一个数学等式。
提示：你可能需要复习并使用一些线性代数入门概念。

**iii.** 你找到的梯度是两项之间的差值。请解释当该梯度从词向量 $v_c$ 中减去时，这两项各自是如何改进词向量的。

> ⁴ 这使我们能够高效地使用梯度下降来最小化函数，而无需担心重塑（reshape）或维度不匹配的问题。在遵循形状约定的同时，我们保证 $\theta := \theta - \alpha \frac{\partial J(\theta)}{\partial \theta}$ 是一个定义良好的更新规则。

## (c)（1 分）L2 归一化的利弊

复习: [[Lec4 Backpropagation and Neural Network Basics#简单 NER：使用二元逻辑分类器进行窗口分类]]

在许多使用词嵌入的下游应用中，会使用 **L2 归一化向量**（例如 $u/\|u\|$，其中 $\|u\|=\sqrt{\sum_i u_i^2}$）而不是它们的原始形式（例如 $u$）。我们考虑一个假设性的下游任务：对短语进行二分类（判断为正面或负面），你根据单词各自嵌入的**总和**来决定符号。

**L2 归一化何时会夺走对下游任务有用的信息？何时不会？**

提示：考虑对某些词 $x \neq y$ 和某个标量 $\alpha$，有 $u_x = \alpha u_y$ 的情况。当 $\alpha$ 为正时，归一化后的 $u_x$ 和 $u_y$ 的值会是多少？对于这些归一化如何影响或不会影响最终分类，$u_x$ 和 $u_y$ 可能如何相关？

## (d)（1 分）对 $U$ 求偏导

写出 $J_{\text{naive-softmax}}(v_c,o,U)$ 对 $U$ 的偏导数。请将你的答案按列向量分解为 $\frac{\partial J(v_c,o,U)}{\partial u_1}, \frac{\partial J(v_c,o,U)}{\partial u_2}, \cdots, \frac{\partial J(v_c,o,U)}{\partial u_{|Vocab|}}$（不要再进一步展开这些项）。不需要推导，只需以**矩阵形式**给出答案。

## (e)（5 分）对外部词向量 $u_w$ 求偏导

计算 $J_{\text{naive-softmax}}(v_c,o,U)$ 对每个"外部词向量" $u_w$ 的偏导数。会有两种情况：当 $w=o$ 时（真实的"外部词向量"），以及 $w \neq o$ 时（所有其他词）。请用 $y$、$\hat{y}$ 和 $v_c$ 表示你的答案。在这一小问中，你也可以使用这些项中的特定元素（如 $y_1, y_2, \ldots$）。注意 $u_w$ 是向量，而 $y_1, y_2, \ldots$ 是标量。**展示推导过程**以获得满分。

## (f)（2 分）Leaky ReLU 的导数

作为本问题的额外练习，你将计算一些常用损失函数的导数，这些损失函数可能用于 word2vec 的变体（如负采样变体）。**Leaky ReLU（带泄露修正线性单元）**激活函数由公式 4 和图 2 给出：

$$f(x)=\max(\alpha x, x) \tag{4}$$

![[leaky_relu_graph.png]]

**图 2**：Leaky ReLU

其中 $x$ 是标量且 $0<\alpha<1$，请计算 $f(x)$ 对 $x$ 的导数。你可以忽略在 0 处导数未定义的情况。⁵

> ⁵ 如果你对如何处理该点处的导数感兴趣，可以阅读有关"次导数（subderivatives）"的概念。

## (g)（3 分）Sigmoid 的导数

sigmoid 函数由公式 5 给出：

$$\sigma(x)=\frac{1}{1+e^{-x}}=\frac{e^x}{e^x+1} \tag{5}$$

请计算 $\sigma(x)$ 对 $x$ 的导数，其中 $x$ 是标量。请用 $\sigma(x)$ 表示你的答案。**展示推导过程**以获得满分。

---

# Part 2: Neural Networks Optimization（神经网络优化，8 分）

## (a)（4 分）Adam 优化器

回忆标准的随机梯度下降（SGD）更新规则：

$$\theta_{t+1} \leftarrow \theta_t - \alpha \nabla_\theta J_{\text{minibatch}}(\theta_t)$$

其中 $t+1$ 是当前时间步，$\theta$ 是一个包含所有模型参数的向量（$\theta_t$ 是时间步 $t$ 处的模型参数，$\theta_{t+1}$ 是时间步 $t+1$ 处的模型参数），$J$ 是损失函数，$\nabla_\theta J_{\text{minibatch}}(\theta)$ 是损失函数相对于参数在一个 minibatch 数据上的梯度，$\alpha$ 是学习率。Adam 优化⁶使用了一种更复杂的更新规则，包含两个额外的步骤。⁷

**i.（2 分）** 首先，Adam 使用了一种称为**动量（momentum）**的技巧，通过跟踪 $m$（梯度的滚动平均值）：

$$
\begin{aligned}
m_{t+1} &\leftarrow \beta_1 m_t + (1-\beta_1)\nabla_\theta J_{\text{minibatch}}(\theta_t) \\
\theta_{t+1} &\leftarrow \theta_t - \alpha m_{t+1}
\end{aligned}
$$

其中 $\beta_1$ 是介于 0 和 1 之间的超参数（通常设为 0.9）。请用 2–4 句话简要解释（你不需要数学证明，只需给出直觉）：使用 $m$ 如何减少更新的波动，以及为什么这种低方差总体上可能有助于学习。

**ii.（2 分）** Adam 通过跟踪 $v$（梯度幅值的滚动平均值）扩展了动量的思想，实现了**自适应学习率（adaptive learning rates）**：

$$
\begin{aligned}
m_{t+1} &\leftarrow \beta_1 m_t + (1-\beta_1)\nabla_\theta J_{\text{minibatch}}(\theta_t) \\
v_{t+1} &\leftarrow \beta_2 v_t + (1-\beta_2)\bigl(\nabla_\theta J_{\text{minibatch}}(\theta_t) \odot \nabla_\theta J_{\text{minibatch}}(\theta_t)\bigr) \\
\theta_{t+1} &\leftarrow \theta_t - \alpha \frac{m_{t+1}}{\sqrt{v_{t+1}}}
\end{aligned}
$$

其中 $\odot$ 和 $/$ 表示逐元素乘法和逐元素除法（因此 $z \odot z$ 是逐元素平方），$\beta_2$ 是介于 0 和 1 之间的超参数（通常设为 0.99）。由于 Adam 将更新除以 $\sqrt{v}$，哪些模型参数将获得更大的更新？为什么这可能有助于学习？请用 2–4 句话简要解释。

> ⁶ Kingma and Ba, 2015, <https://arxiv.org/pdf/1412.6980.pdf>
> ⁷ 真正的 Adam 更新还使用了一些不太重要的额外技巧，但我们在这里不关注它们。如果你想了解更多，可以查看：<http://cs231n.github.io/neural-networks-3/#sgd>

## (b)（4 分）Dropout

Dropout⁸是一种正则化技术。在训练期间，dropout 以概率 $p_{\text{drop}}$ 将隐藏层 $h$ 中的单元随机置零（每个 minibatch 丢弃不同的单元），然后将 $h$ 乘以一个常数 $\gamma$。我们可以这样写：

$$h_{\text{drop}} = \gamma d \odot h$$

其中 $d \in \{0,1\}^{D_h}$（$D_h$ 是 $h$ 的大小）是一个掩码向量，其中每个元素以概率 $p_{\text{drop}}$ 为 0，以概率 $(1-p_{\text{drop}})$ 为 1。$\gamma$ 的选择使得 $h_{\text{drop}}$ 的期望值等于 $h$：

$$\mathbb{E}_{p_{\text{drop}}}[h_{\text{drop},i}] = h_i \quad \text{对所有 } i\in\{1,\ldots,D_h\}$$

**i.（2 分）** $\gamma$ 必须等于 $p_{\text{drop}}$ 的什么？请使用上面给出的方程简要证明你的答案或展示你的数学推导。

**ii.（2 分）** 为什么应该在**训练期间**应用 dropout？为什么在**评估期间**不应该应用 dropout？请用 2–4 句话简要解释。提示：查看链接的 dropout 论文可能会有帮助。

> ⁸ Srivastava et al., 2014, <https://www.cs.toronto.edu/~hinton/absps/JMLRdropout.pdf>

---

# Part 3: Neural Transition-Based Dependency Parsing（基于转移的神经网络依存句法分析，40 分）

在本节中，你将实现一个基于神经网络的依存句法分析器，目标是最大化 **UAS（Unlabeled Attachment Score，无标号依存正确率）** 指标的性能。

在开始之前，请按照 README 安装本作业所需的全部依赖。我们将使用 PyTorch 2.1.2（CUDA 选项设为 None）以及 tqdm 包（它会在你的训练过程中产生进度条可视化）。PyTorch 官网是理解其 Tensor 库和神经网络的绝佳资源。

依存句法分析器分析句子的语法结构，建立**中心词（head words）**与修饰这些中心词的词之间的关系。依存句法分析器有多种类型，包括基于转移的（transition-based）、基于图的（graph-based）和基于特征的（feature-based）分析器。你的实现将是一个**基于转移的分析器**，它一步步地逐步构建分析结果。在每一步中，它维护一个**部分分析结果（partial parse）**，其表示如下：

- 一个**栈（stack）**，包含当前正在处理的词。
- 一个**缓冲区（buffer）**，包含尚未处理的词。
- 一个**依存关系列表**，由分析器预测得到。

初始时，栈中只包含 `ROOT`，依存关系列表为空，缓冲区按顺序排列包含句子的所有词。在每一步中，分析器对部分分析结果应用一个**转移（transition）**，直到缓冲区为空且栈的大小为 1。可以应用以下转移：

- **SHIFT（移入）**：从缓冲区中移除第一个词，并将其压入栈中。
- **LEFT-ARC（左弧）**：将栈中第二个（即倒数第二个加入的）元素标记为第一个元素的依存词（dependent），并将第二个元素从栈中移除，向依存关系列表中添加一条"第一个词 → 第二个词"的依存关系。
- **RIGHT-ARC（右弧）**：将栈中第一个（即最近加入的）元素标记为第二个元素的依存词，并将第一个元素从栈中移除，向依存关系列表中添加一条"第二个词 → 第一个词"的依存关系。

在每一步中，你的分析器将使用一个神经网络分类器来决定这三种转移中的哪一种。

![[dependency.jpg]]

## (a)（4 分）转移序列推演

请写出解析句子 **"I presented my findings at the NLP conference"** 所需的转移序列。该句子的依存树如下图所示。在每一步中，给出栈和缓冲区的配置，以及这一步应用了什么转移、添加了什么新的依存关系（如果有）。前三个步骤已作为示例提供如下。

| 栈（Stack） | 缓冲区（Buffer） | 新依存关系 | 转移（Transition） |
| --- | --- | --- | --- |
| `[ROOT]` | `[I, presented, my, findings, at, the, NLP, conference]` | — | 初始配置 |
| `[ROOT, I]` | `[presented, my, findings, at, the, NLP, conference]` | — | SHIFT |
| `[ROOT, I, presented]` | `[my, findings, at, the, NLP, conference]` | — | SHIFT |
| `[ROOT, presented]` | `[my, findings, at, the, NLP, conference]` | `presented→I` | LEFT-ARC |

> 请继续补全后续所有步骤（直到缓冲区为空且栈大小为 1）。

## (b)（2 分）步数分析

一个包含 $n$ 个词的句子将被解析为多少步（用 $n$ 表示）？请用 1–2 句话简要解释原因。

## (c)（6 分）实现转移机制

在 `parser_transitions.py` 的 `PartialParse` 类中实现 `init` 和 `parse_step` 函数。这实现了你的分析器将使用的转移机制。你可以通过运行 `python parser_transitions.py part c` 来运行基本（非穷尽）测试。

## (d)（8 分）实现 minibatch 解析

我们的网络将预测下一步应该对部分分析结果应用哪种转移。我们可以通过应用预测的转移直到解析完成，来解析单个句子。然而，神经网络在**一次性对一批（batch）数据进行预测**时（即同时预测任意不同部分分析结果的下一个转移）运行效率要高得多。我们可以用以下算法以 minibatch 的方式解析句子。

**算法 1：Minibatch 依存句法解析**

```
输入: sentences（待解析的句子列表）, model（做解析决策的模型）
初始化 partial parses 为 PartialParses 的列表，sentences 中每个句子对应一个
初始化 unfinished parses 为 partial parses 的浅拷贝（shallow copy）
while unfinished parses 不为空 do
    取 unfinished parses 中的前 batch size 个 parse 作为一个 minibatch
    用 model 为 minibatch 中每个 partial parse 预测下一个转移
    用其预测的转移对 minibatch 中每个 partial parse 执行一个 parse step
    从 unfinished parses 中移除已完成（缓冲区为空且栈大小为 1）的 parse
end while
返回: partial parses 中每个（现已完成）parse 的依存关系
```

在 `parser_transitions.py` 的 `minibatch_parse` 函数中实现该算法。你可以通过运行 `python parser_transitions.py part d` 来运行基本（非穷尽）测试。

> 注意：你需要正确实现 minibatch_parse 才能评估你将在 (e) 中构建的模型。但是，训练模型并不需要使用它，因此即使尚未实现 minibatch_parse，你也应该能够完成 (e) 的大部分内容。

## (e)（20 分）训练神经网络分析器

我们现在要训练一个神经网络，给定栈、缓冲区和依存关系的状态，预测下一步应该应用哪种转移。

首先，模型提取一个表示当前状态的特征向量。我们将使用原始神经网络依存句法分析论文 *A Fast and Accurate Dependency Parser using Neural Networks*⁹ 中提出的特征集。提取这些特征的函数已经为你实现在 `utils/parser_utils.py` 中。该特征向量由一组 token 组成（例如：栈中的最后一个词、缓冲区中的第一个词、栈中倒数第二个词的依存词（如果存在）等）。它们可以表示为一个整数列表 $w = [w_1, w_2, \ldots, w_m]$，其中 $m$ 是特征的数量，每个 $0 \le w_i < |V|$ 是词汇表中某个 token 的索引（$|V|$ 是词汇表大小）。然后我们的网络为每个词查找一个嵌入（embedding）并将它们拼接成一个单一的输入向量：

$$x = [E_{w_1}, \ldots, E_{w_m}] \in \mathbb{R}^{md}$$

其中 $E \in \mathbb{R}^{|V| \times d}$ 是一个嵌入矩阵，每一行 $E_w$ 作为特定词 $w$ 的向量，维度为 $d$。然后我们计算预测：

$$
\begin{aligned}
h &= \text{ReLU}(xW_1 + b_1) \\
l &= hU + b_2 \\
\hat{y} &= \text{softmax}(l)
\end{aligned}
$$

其中 $h$ 称为隐藏层，$l$ 称为 logits（逻辑值），$\hat{y}$ 称为预测结果，且 $\text{ReLU}(z)=\max(z,0)$。我们将训练模型以最小化交叉熵损失：

$$J(\theta) = \text{CE}(y,\hat{y}) = -\sum_{j=1}^3 y_j \log \hat{y}_j$$

其中 $y_j$ 表示 $y$ 的第 $j$ 个元素。为了计算训练集的损失，我们对所有训练样本取该 $J(\theta)$ 的平均值。

**i.** 计算 $h = \text{ReLU}(xW_1 + b_1)$ 对 $x$ 的导数。为简单起见，你只需展示某个索引 $i$ 和 $j$ 的导数 $\frac{\partial h_i}{\partial x_j}$。你可以忽略在 0 处导数未定义的情况。

**ii.** 回忆在 Part 1(b) 中，我们计算了 $J_{\text{naive-softmax}}(v_c,o,U)$ 的偏导数。类似地，请计算 $J(\theta)$ 对 $l$ 的第 $i$ 个分量（记为 $l_i$）的偏导数。具体来说，假设 $l \in \mathbb{R}^3$、$\hat{y} \in \mathbb{R}^3$、$y \in \mathbb{R}^3$，且真实标签为 $c$（即如果 $j=c$ 则 $y_j=1$），计算 $\frac{\partial \text{CE}(y,\hat{y})}{\partial l_i}$。
提示：使用链式法则：$\frac{\partial J}{\partial l} = \frac{\partial J}{\partial \hat{y}} \cdot \frac{\partial \hat{y}}{\partial l}$。

**iii.** 我们将使用 UAS 分数作为评估指标。UAS 指 Unlabeled Attachment Score（无标号依存正确率），计算为正确预测的依存关系数量与总依存关系数量（不考虑依存关系类型，因为我们的模型不预测这个）之比。

在 `parser_model.py` 中，你将找到用 PyTorch 实现这个简单神经网络的骨架代码。完成 `init`、`embedding_lookup` 和 `forward` 函数以实现该模型。然后在 `run.py` 文件中完成 `train_for_epoch` 和 `train` 函数。

最后执行 `python run.py` 来训练你的模型，并计算来自 Penn Treebank（标注了 Universal Dependencies）的测试数据上的预测。

> **注意：**
> - 对于本作业，你需要**自己实现 `Linear` 层和 `Embedding` 层**。请**不要**在你的代码中使用 `torch.nn.Linear` 或 `torch.nn.Embedding` 模块，否则本题将被扣分。
> - 请遵循我们 TODO 中的命名要求（如果有的话），例如，如果有关于变量名的明确要求，你必须遵循它们以获得满分。如果没有明确要求，你可以自由声明其他变量名。
>
> **提示：**
> - 你被要求声明的每个变量（`self.embed_to_hidden_weight`、`self.embed_to_hidden_bias`、`self.hidden_to_logits_weight`、`self.hidden_to_logits_bias`）都对应上述变量之一（$W_1$、$b_1$、$U$、$b_2$）。
> - 从算法反向推导（从 $\hat{y}$ 开始）并跟踪矩阵/向量的大小可能会有帮助。
> - 一旦你实现了 `embedding_lookup`（e）或 `forward`（f），就可以调用 `python parser_model.py` 并加上 `-e` 或 `-f` 标志（或两者）来对每个函数运行健全性检查。

⁹ Chen and Manning, 2014, <https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf>

---

# 调试与预期结果

在 `parser_model.py` 中，你可以通过以下方式对每个函数运行健全性检查：

```bash
python parser_model.py -e   # 检查 embedding_lookup
python parser_model.py -f   # 检查 forward
python parser_model.py -e -f # 同时检查两者
```

这些健全性检查非常基础，通过它们并不意味着你的代码没有 bug。

- 调试时，可以添加调试标志：`python run.py -d`。这将使代码在数据的较小子集上运行，从而训练模型不会花费太长时间。完成调试后，**务必移除 `-d` 标志**以运行完整模型。
- 在调试模式下，你应该能够在 dev 集上得到**小于 0.2 的损失**和**大于 65 的 UAS**（尽管在极少数情况下你的结果可能更低，因为训练中存在一定的随机性）。
- 当调试模式关闭时，在整个训练数据集（即未禁用调试模式）上训练模型最多应花费 **15 分钟**。
- 当调试模式关闭时，你应该能够在训练集上得到**小于 0.08 的损失**，并在 dev 集上得到**大于 87 的 UAS**。作为对比，原始神经网络依存句法分析论文中的模型获得了 92.5 UAS。如果你愿意，可以调整模型的超参数（隐藏层大小、Adam 的超参数、epoch 数量等）以提升性能（但这不是必须的）。

---

# Deliverables（交付物）

- 在 `parser_transitions.py` 中正确实现神经网络依存句法分析器所使用的**转移机制**。
- 在 `parser_transitions.py` 中正确实现 **minibatch 依存句法解析**。
- 在 `parser_model.py` 中正确实现**神经网络依存句法分析器**。（我们会查看并运行此代码用于评分。）
- 在 `run.py` 中正确实现用于**训练的函数**。（我们会查看并运行此代码用于评分。）
- 在实现 `embedding_lookup` 时请使用高效的函数，并**避免 for 循环**。否则，你可能会超过 GradeScope 的测试时间限制。
- 在你的书面提交中，报告你的模型在 **dev 集上达到的最佳 UAS**，以及它在 **test 集上达到的 UAS**。你可以在 PDF 中报告并标记该页。

# Submission Instructions（提交说明）

你应该在 GradeScope 上将此作业作为**两次提交**提交——一次是 Assignment 2 [coding]（编程），另一次是 Assignment 2 [written]（书面）：

1. 运行 `collect_submission.sh` 脚本以生成你的 `assignment2.zip` 文件。
2. 将你的 `assignment2.zip` 文件上传到 GradeScope 的 **Assignment 2 [coding]**。
3. 将你的书面解答上传到 GradeScope 的 **Assignment 2 [written]**。
