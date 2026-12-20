---
tags:
  - cs224N
  - nlp
date: 2026-08-14
---
# 阅读材料

- [ ] [[cs224n-2019-notes03-neuralnets.pdf]] (可读)
- [x] [[cs224n-2026-lecture03-neuralnets.pdf]] (以包含在笔记，不必读)
Suggested Readings:
- [ ] [CS231n notes on network architectures](http://cs231n.github.io/neural-networks-1/)
- [ ]  [CS231n notes on backprop](http://cs231n.github.io/optimization-2/)
- [ ] [Derivatives, Backpropagation, and Vectorization](http://cs231n.stanford.edu/handouts/derivatives.pdf)
- [ ] [Learning Representations by Backpropagating Errors](http://www.iro.umontreal.ca/~vincentp/ift3395/lectures/backprop_old.pdf) (seminal Rumelhart et al. backpropagation paper)

Additional Readings:
- [ ] [Yes you should understand backprop](https://medium.com/@karpathy/yes-you-should-understand-backprop-e2f06eab496b)
- [ ] [Natural Language Processing (Almost) from Scratch](http://www.jmlr.org/papers/volume12/collobert11a/collobert11a.pdf)

# 深度学习分类：命名实体识别 (NER)

拓展阅读：
> Sequence Labeling for Parts of Speech and Named Entities

- [ ] [[speech_and_language_processing.pdf#page=390&selection=31,0,32,25|speech_and_language_processing, 页面 390]]

神经网络基础：
> Neural Network

- [ ] [[speech_and_language_processing.pdf#page=128&selection=19,0,19,14|speech_and_language_processing, 页面 128]] (有基础可不读)

- **任务：** 通过对单词词元 (word tokens) 进行标注，在文本中**查找 (find)** 并**分类 (classify)** 名称。例如：
    
    > Last night, **Paris Hilton** wowed in a sequin gown.
    > 
    > _(昨晚，帕丽斯·希尔顿身穿亮片礼服惊艳全场。)_
    > 
    > 标签：**Paris Hilton** -> `PER PER` (人物)
    
    > **Samuel Quinn** was arrested in the **Hilton Hotel** in **Paris** in **April 1989**.
    > 
    > _(塞缪尔·奎因于1989年4月在巴黎的希尔顿酒店被捕。)_
    > 
    > 标签：**Samuel Quinn** -> `PER PER` (人物)
    > 
    > 标签：**Hilton Hotel** -> `LOC LOC` (地点)
    > 
    > 标签：**Paris** -> `LOC` (地点)
    > 
    > 标签：**April 1989** -> `DATE DATE` (日期)
    
- **可能的用途：**
    
    - 在文档中追踪特定实体的提及情况。
        
    - 用于问答系统（答案通常是命名实体）。
        
    - 将情感分析与正在讨论的实体关联起来。
        
- 通常在此之后会进行**实体链接/规范化 (Entity Linking/Canonicalization)**，将其存入诸如 Wikidata 之类的知识库 (Knowledge Base) 中。
## 简单 NER：使用二元逻辑分类器进行窗口分类

- **思想：** 在其相邻词的上下文窗口中对每个词进行分类
    
- 基于窗口中**词向量的拼接** (concatenation of word vectors)，在手工标注的数据上训练逻辑分类器，以对每个类别的中心词进行 {是/否} 分类
    
    - 实际上，我们通常使用多类别 softmax，但我们这里为了尽量保持简单 😊
        
- **示例：** 在窗口长度为 2 的句子上下文中，将“Paris”（巴黎）分类为 +/- 地点：
    
    the museums in Paris are amazing to see .
    
    $X_{window} = [ x_{museums} \quad x_{in} \quad x_{Paris} \quad x_{are} \quad x_{amazing} ]^T$
    
- 结果向量 $x_{window} = x \in R^{5d}$ (将五个向量首尾拼接)
    
- 要对所有单词进行分类：对句子中每个单词的中心向量分别运行分类器

## **分类问题回顾与符号表示**

- 监督学习：我们有一个由**样本**组成的**训练数据集**
    
    $$\{x_i, y_i\}_{i=1}^N$$
    
- $x_i$ 是**输入**，例如，单词（索引或向量！）、句子、文档等。
    
    - 维度为 $d$
        
- $y_i$ 是我们试图预测的**标签**（$C$ 个类别之一），例如：
    
    - 类别：情感（+/-）、命名实体、买入/卖出决策
        
    - 其他单词
        
    - 后续：多词序列
        

## **神经网络分类**

- **典型的机器学习/统计学 softmax 分类器：** $p(y|x) = \frac{\exp(W_y \cdot x)}{\sum_{c=1}^C \exp(W_c \cdot x)}$
    
- 学习到的参数 $\theta$ 仅仅是权重矩阵 $W$ 中的元素（而不是输入表示 $x$，因为 $x$ 具有稀疏的符号特征，即 one-hot）
    
- 分类器给出的是线性决策边界，这可能存在局限性
    
- **神经网络分类器**的不同之处在于：
    
    - 我们**同时学习权重 $W$ 和单词的（分布式！）表示**
        
    - 词向量 $x$ 重新表示了独热 (one-hot) 向量，将它们在中间层向量空间中移动，以便使用（线性的）softmax 分类器进行轻松分类
        
        - 概念上，我们有一个嵌入层 (embedding layer)：$x = Le$
            
    - 我们使用深度网络——更多的层——这让我们能够多次重新表示和组合我们的数据，从而得到一个非线性分类器
        
![[Pasted image 20260613142215.png#pic_center|200]]

## 命名实体识别（NER）二分类神经网络模型

- **任务名称**：NER 词义二分类（Binary Classification）。
    
- **核心目的**：判断给定文本中“中心词”（Center Word）**是否为一个**地点（Location）。
    
- **训练目标**：通过监督学习（Supervised Training），如果中心词确实是地点（如例子中的 "Paris"），模型应当输出接近 $1$ 的高概率得分。
    ![[Pasted image 20260615145402.png|500]]

➊ 输入层（Input Layer）：$x$

- **公式**：$x \in \mathbb{R}^{5d}$
    
- **原理解析**：
    
    - 模型采用了滑动窗口（Window Approach）机制，窗口大小为 5。
        
    - 输入的连续 5 个词为：`[museums, in, Paris, are, amazing]`，其中最中间的 **`Paris`** 是我们需要分类的“中心词”。
        
    - 每个词都通过独热编码（1-hot words）转换成连续的低维稠密向量（词嵌入，Embedding），每个词向量的维度为 $d$。
        
    - 将这 5 个词向量首尾拼接（Concatenate）在一起，就组合成了一个总维度为 $5d$ 的长向量 $x$ 作为网络的整体输入。
        

 ➋ 隐藏层（Hidden Layer）：$h$

- **公式**：$h = f(Wx + b)$
    
- **原理解析**：
    
    - **$W$ 和 $b$**：$W$ 是权重矩阵（Weight），$b$ 是偏置向量（Bias），它们是模型需要通过训练去学习的参数。$Wx + b$ 完成了从输入空间到特征空间的线性变换。
        
    - **$f$（激活函数）**：代表**逐元素的非线性变换函数（Element-wise non-linear function）**。图片中列举了三种最常用的激活函数：
        
        - **Logistic (Sigmoid)**：将数值压缩到 $(0, 1)$。
            
        - **tanh**：双曲正切函数，将数值压缩到 $(-1, 1)$。
            
        - **ReLU**：线性整流函数（$max(0, x)$），大于0则原样输出，小于0则输出0。
            
    - **作用**：非线性激活函数为神经网络引入了非线性表达能力，使网络能学习到“词与词组合在一起”的复杂语义特征。
        

➌ 输出得分（Score）：$s$

- **公式**：$s = u^T h$
    
- **原理解析**：
    
    - $u$ 是一个权重向量。通过将隐藏层向量 $h$ 与 $u$ 进行内积（点乘）运算，将多维的隐藏层特征压缩提炼成一个**标量得分 $s$**。
        
    - 这个得分 $s$ 代表了模型对“中心词是地点”这一假设的原始信心大小（得分越高，信心越足）。
        

➍ 最终分类概率（Probability）：$J_t(\theta)$

- **公式**：$J_t(\theta) = \sigma(s) = \frac{1}{1 + e^{-s}}$
    
- **原理解析**：
    
    - 为了把任意范围的得分 $s$ 转化成直观的“概率值”，模型最后使用了一个 **Sigmoid 函数（$\sigma$）**。
        
    - Sigmoid 函数将得分 $s$ 映射在 $(0, 1)$ 区间内。
        
    - 最终的输出 $J_t(\theta)$ 就是模型预测“中心词是地点”的**概率**。训练时，我们希望如果中心词是地点，这个概率无限接近于 $1$。

## 激活函数
### 经典激活函数 (Old Non-linearities)

- Logistic (Sigmoid)：$f(z) = \frac{1}{1 + \exp(-z)}$。将输出压缩到 0~1 之间，通常用于获取概率分布。
- tanh：$tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}}$。值域为 \[-1, 1\]，本质上是缩放和平移后的 Sigmoid：$tanh(z) = 2\text{logistic}(2z) - 1$。
- ReLU (Rectified Linear Unit)：$ReLU(z) = \max(z, 0)$。深度网络的默认首选，计算快且梯度回传（gradient backflow）效果好。但其在 $z < 0$ 时存在“死区（dead zone）”导致神经元失活。
- Leaky ReLU / Parametric ReLU：针对 ReLU 死区问题的改进版，在负半轴保留了微小的线性斜率。
![[Pasted image 20260615151141.png]]
### 现代激活函数 (New Non-linearities)

近年来，更平滑且带有门控机制的激活函数在复杂网络中表现出色：

- GELU (Gaussian Error Linear Unit)：$\text{GELU}(x) \approx x \cdot \text{logistic}(1.702x)$。在 Transformers 架构中被极其频繁地使用。
- SiLU (Sigmoid Linear Unit)：$\text{SiLU}(x) = x \cdot \sigma(x)$。
- Swish：$\text{Swish}(x) = x \cdot \sigma(\beta x)$。
- GLU (Gated Linear Unit)：引入了门控开关机制：$\text{GLU}(x) = (xV + v) \otimes \sigma(xW + b)$。
- SwiGLU (Swish-Gated Linear Unit)：结合了 Swish 和 GLU 的特性。公式为 $\text{SwiGLU}(x) = (xV + c) \otimes \text{Swish}_\beta(xW + b)$。在目前最先进的大语言模型（如 LLaMa3, Qwen3）中被广泛采用。
![[Pasted image 20260615151505.png|500]]
### 为什么需要非线性 (Why they're needed)

- 核心作用：神经网络本质上是进行函数逼近（如分类或回归）。
- 打破线性：如果没有非线性激活函数，无论堆叠多少层，深度神经网络最终等价于一个单一的线性变换（$W_1 W_2 x = Wx$）。
- 万能逼近：加入非线性层后，模型获得了拟合任意复杂函数的能力，能够划分非线性的决策边界。

  ![[Pasted image 20260615151818.png|400]]
## 交叉熵损失

- **优化目标**：最大化正确类别 $y$ 的概率，这等价于**最小化该类别的负对数概率 (negative log probability)**。
    
- **交叉熵公式**（源自信息论）：
    
    $$H(p, q) = - \sum_{c=1}^{C} p(c) \log q(c)$$
    
    - $p$：真实的概率分布 (True probability distribution)
        
    - $q$：模型计算出的预测概率 (Computed model probability)
        
- **One-hot 简化**：由于真实的标签分布 $p$ 通常是 one-hot 向量（仅在正确类别处为 1，其余全为 0），公式中绝大多数项会被消掉。
    
- **最终损失函数**：化简后，只剩下真实类别 $y_i$ 对应的负对数概率：**$-\log p(y_i|x_i)$**。
    
    > _注：这是 PyTorch 训练中非常常用的机制。_
    
## 随机梯度下降 (Stochastic Gradient Descent, SGD)

- **全局更新公式**：
    
    $$\theta^{new} = \theta^{old} - \alpha \nabla_{\theta} J(\theta)$$
    
    - **$\alpha$**：步长 (step size) 或 学习率 (learning rate)。
        
    - **$\theta$**：模型参数。在深度学习中，$\theta$ 包含了数据的底层表示（例如词向量 Word Vectors）。
        
- **针对单个参数的更新**：
    
    $$\theta_j^{new} = \theta_j^{old} - \alpha \frac{\partial J(\theta)}{\partial \theta_j^{old}}$$
    
- **如何计算梯度 $\nabla_{\theta} J(\theta)$？**
    
    1. 手工推导计算 (By hand)
        
    2. 算法自动计算：**反向传播算法 (Backpropagation algorithm)**
        

### Matrix calculus (矩阵求导)

阅读:
- [x] [[gradient-notes.pdf]] (必读)
- [ ] [[review-differential-calculus.pdf]] （学过微积分可不看）

- **矩阵求导 (Matrix calculus)**：用于计算完全向量化 (Fully vectorized) 的梯度。
    
- **核心理念**：“如果使用矩阵，多变量微积分就像单变量微积分一样简单。”
    
- **向量化 vs 非向量化**：
    
    - **向量化计算**：速度快得多，在实际工程中更有用。
        
    - **非向量化计算**：虽然慢，但对于初学者建立直觉 (intuition) 很有帮助。

### Jacobian Matrix

#### 从梯度到雅可比矩阵

- **回顾：1 output, n inputs** 的函数 $f(\mathbf{x}) = f(x_1, x_2, \ldots, x_n)$，其**梯度 (gradient)** 是各输入的偏导组成的向量：
    
    $$\frac{\partial f}{\partial \mathbf{x}} = \left[ \frac{\partial f}{\partial x_1}, \frac{\partial f}{\partial x_2}, \ldots, \frac{\partial f}{\partial x_n} \right]$$
    
- **更一般：m outputs, n inputs** 的函数
    
    $$\mathbf{f}(\mathbf{x}) = [f_1(x_1, x_2, \ldots, x_n), \ldots, f_m(x_1, x_2, \ldots, x_n)]$$
    
    其**雅可比矩阵 (Jacobian)** 是一个 $m \times n$ 的偏导矩阵：
    
    $$\frac{\partial \mathbf{f}}{\partial \mathbf{x}} = \begin{bmatrix} \dfrac{\partial f_1}{\partial x_1} & \cdots & \dfrac{\partial f_1}{\partial x_n} \\ \vdots & \ddots & \vdots \\ \dfrac{\partial f_m}{\partial x_1} & \cdots & \dfrac{\partial f_m}{\partial x_n} \end{bmatrix}, \qquad \left( \frac{\partial \mathbf{f}}{\partial \mathbf{x}} \right)_{ij} = \frac{\partial f_i}{\partial x_j}$$
    
- **雅可比矩阵 = 梯度的推广**：当 $m=1$ 时退化为梯度行向量。
    
#### 链式法则 (Chain Rule) 的 Jacobian 形式

- **单变量函数复合**：把各导数相乘。
    
    $z = 3y,\ y = x^2 \implies \frac{dz}{dx} = \frac{dz}{dy}\frac{dy}{dx} = (3)(2x) = 6x$
    
- **多变量函数复合**：把各 Jacobian 相乘。
    
    $\mathbf{h} = f(\mathbf{z}),\ \mathbf{z} = \mathbf{W}\mathbf{x} + \mathbf{b}$
    
    $$\frac{\partial \mathbf{h}}{\partial \mathbf{x}} = \frac{\partial \mathbf{h}}{\partial \mathbf{z}} \frac{\partial \mathbf{z}}{\partial \mathbf{x}} = \cdots$$
    
    > 这就是反向传播 (backprop) 的数学本质：**Jacobian 沿计算图反向链式相乘**。
    
#### 示例：Elementwise Activation Function 的 Jacobian

设 $\mathbf{h} = f(\mathbf{z})$，其中 $h_i = f(z_i)$，$\mathbf{h}, \mathbf{z} \in \mathbb{R}^n$（$f$ 逐元素作用）。

- 函数有 $n$ 个输出、$n$ 个输入 → 得到一个 $n \times n$ 的 Jacobian。
- 由 Jacobian 定义逐项推导：

$$\left( \frac{\partial \mathbf{h}}{\partial \mathbf{z}} \right)_{ij} = \frac{\partial h_i}{\partial z_j} = \frac{\partial}{\partial z_j} f(z_i)$$

- 关键观察：$h_i$ 只依赖 $z_i$，因此

$$\left( \frac{\partial \mathbf{h}}{\partial \mathbf{z}} \right)_{ij} = \begin{cases} f'(z_i) & \text{if } i = j \quad (\text{常规单变量导数}) \\ 0 & \text{otherwise} \end{cases}$$

- 最终结果是一个**对角矩阵**：

$$\frac{\partial \mathbf{h}}{\partial \mathbf{z}} = \begin{pmatrix} f'(z_1) & & 0 \\ & \ddots & \\ 0 & & f'(z_n) \end{pmatrix} = \mathrm{diag}(\mathbf{f'(z)})$$

> **要点**：Elementwise 函数的 Jacobian 永远是对角阵，这是为什么反向传播时只需要存 $\mathbf{f'(z)}$ 一个向量、然后与上游梯度逐元素相乘 (Hadamard product) 即可。

---

## 反向传播 (Backpropagation)

### 回到神经网络：手工推导 ∂s/∂b, ∂s/∂W, ∂s/∂x

> 为简化讨论，本节先算 score $s$ 的梯度（不是 loss $J$）。最终对 $J$ 的梯度就是把 $\partial s/\partial \theta$ 替换成 $\partial J/\partial \theta$，结构相同。

**手工反向传播三步法：**

1. **拆分方程**：把大公式切成可独立求导的简单片段（关键：定义中间变量）。
2. **应用链式法则**：把导数/Jacobian 沿链路相乘。
3. **写出 Jacobian**：用 §3 的 "Useful Jacobians" 替换每一段。

**Step 1 — 拆分**

$$\begin{aligned}
s &= u^T h \\
h &= f(z) \\
z &= Wx + b \\
x &\quad \text{(input)}
\end{aligned}$$

把 $h = f(Wx + b)$ 拆成两层（$z = Wx+b$ 再 $h = f(z)$）是核心，否则链式法则没法干净地分段。

**Step 2 — ∂s/∂b 的链式法则**

$$\frac{\partial s}{\partial b} = \underbrace{\frac{\partial s}{\partial h}}_{u^T} \cdot \underbrace{\frac{\partial h}{\partial z}}_{\mathrm{diag}(f'(z))} \cdot \underbrace{\frac{\partial z}{\partial b}}_{I}$$

**Step 3 — 写出 Jacobian 并化简**

Jacobian 形式：

$$\frac{\partial s}{\partial b} = u^T \cdot \mathrm{diag}(f'(z)) \cdot I = u^T \odot f'(z)$$

其中 $\odot$ 是 Hadamard 积（对角阵乘向量 = 逐元素乘）。

按**形状约定**（$b$ 是列向量），最终结果应转置成列向量：

$$\boxed{\frac{\partial s}{\partial b} = \delta \quad \text{其中 } \delta \triangleq u \odot f'(z) \in \mathbb{R}^{n_h}}$$

---

### 误差信号 δ：复用上游计算，避免重复

![[Pasted image 20260814193850.png]]

观察：算 $\partial s/\partial W$ 和 $\partial s/\partial b$ 时，前两段（$\partial s/\partial h \cdot \partial h/\partial z$）**完全相同**。把它命名成 $\delta$：

$$\delta \triangleq \frac{\partial s}{\partial h} \frac{\partial h}{\partial z} = u^T \odot f'(z) \quad \text{(Jacobian 形式, 行向量)}$$

则同一层所有参数梯度都能**复用**这个 $\delta$：

$$\frac{\partial s}{\partial W} = \delta \cdot \frac{\partial z}{\partial W}, \qquad \frac{\partial s}{\partial b} = \delta \cdot \frac{\partial z}{\partial b} = \delta$$

> **关键洞察**：δ 就是到达 $z$ 这一层的**上游梯度**（upstream gradient / "error signal"）。backprop 的本质就是**把这个复用做成系统化的算法**

---

### ∂s/∂W：为什么答案是 $\delta^T x^T$？

![[Pasted image 20260814193900.png]]

直觉：**两个因子** —— $\delta$ 是 z 处的"上游梯度"（error signal），$x$ 是 z 的"局部输入信号"。

形状验证：

| 因子 | Jacobian 形式 | 形状约定 |
|------|---------------|----------|
| $\delta$ | $u^T \odot f'(z) \in \mathbb{R}^{1 \times n_h}$（行） | 转置成 $\delta^T \in \mathbb{R}^{n_h \times 1}$（列） |
| $x$ | $x \in \mathbb{R}^{n_x}$（列输入） | $x^T \in \mathbb{R}^{1 \times n_x}$（行） |
| $\partial s/\partial W$ | $\delta \cdot (\partial z/\partial W)$ —— 形状难处理 | $\delta^T x^T \in \mathbb{R}^{n_h \times n_x}$ ✓ 与 $W$ 同形 |

**为什么是外积（$\delta^T x^T$）而不是别的？**

看单权重推导就懂了。

![[Pasted image 20260814193910.png]]

- $W_{ij}$ 只贡献给 $z_i$（不影响 $z_k, k \neq i$）
- 因此 $\partial z_i / \partial W_{ij} = x_j$（$z_i = W_{i,\cdot} \cdot x + b_i$，对 $W_{ij}$ 求偏导 = $x_j$）

所以：

$$\frac{\partial s}{\partial W_{ij}} = \frac{\partial s}{\partial z_i} \cdot \frac{\partial z_i}{\partial W_{ij}} = \delta_i \cdot x_j$$

把所有 $(i,j)$ 拼起来正好是外积 $\delta^T x^T$ —— 这就是 $\partial s/\partial W = \delta^T x^T$ 的几何含义：**每行（每个 i）由 $\delta$ 加权，每列（每个 j）由 $x$ 加权**。

> **Hacky 检验法**：转置是因为维度要对得上（$\delta^T \in \mathbb{R}^{n_h \times 1}$，$x^T \in \mathbb{R}^{1 \times n_x}$）。如果你做反了，矩阵乘法维度会立刻报错——这是一个很有用的 debug 工具。

---

### 计算图 (Computation Graph) 与 Backprop

> 从 "怎么手工求 NN 的梯度" 抽象到 "反向传播算法"，核心工具是**计算图**——把 NN 的所有运算画成有向无环图 (DAG)。

#### 什么是计算图

**计算图的定义**：

- **source nodes**（源节点）：输入（$x$）
- **interior nodes**（内部节点）：运算（$\cdot, +, f, \max, \ldots$）
- **edges**（边）：沿边传递运算结果（前向）或梯度（反向）

![[Pasted image 20260814193920.png]]

把 $s = u^T f(Wx + b)$ 画成图：

$$x \longrightarrow \boxed{\cdot(W)} \xrightarrow{Wx} \boxed{+(b)} \xrightarrow{z} \boxed{f} \xrightarrow{h} \boxed{\cdot(u)} \longrightarrow s$$

- **Forward propagation**：沿边正向算每个节点的值
- **Backward propagation**：沿边反向传梯度

#### 单节点 Backprop 规则

![[Pasted image 20260814193930.png]]

每个节点都有：

- **upstream gradient**（上游梯度）：$\partial s/\partial \text{output}$，从下游流过来
- **local gradient**（局部梯度）：本节点输出对输入的偏导（节点的"内在属性"，只需算一次）
- **downstream gradient**（下游梯度）：$\partial s/\partial \text{input}$，要回传给上游

**核心公式**：

$$\boxed{\text{[downstream gradient]} = \text{[upstream gradient]} \times \text{[local gradient]}}$$

例：对 $h = f(z)$：

$$\frac{\partial s}{\partial z} = \frac{\partial s}{\partial h} \cdot \frac{\partial h}{\partial z}$$

其中 $\partial h/\partial z = \mathrm{diag}(f'(z))$ 是 elementwise Jacobian。

#### 多输入节点

![[Pasted image 20260814193940.png]]

节点有多个输入时（如 $z = Wx$），每个输入都各自有 local gradient：

$$\frac{\partial s}{\partial W} = \frac{\partial s}{\partial z} \cdot \frac{\partial z}{\partial W}, \qquad \frac{\partial s}{\partial x} = \frac{\partial s}{\partial z} \cdot \frac{\partial z}{\partial x}$$

一个上游梯度 $\partial s/\partial z$ 会被"扇出"成多个下游梯度。

#### 梯度在分叉处求和

![[Pasted image 20260814193950.png]]

如果一个节点 $y$ 被多个下游节点 $\{a, b\}$ 使用（**outward branches**），上游梯度必须**加起来**：

$$\frac{\partial f}{\partial y} = \frac{\partial f}{\partial a}\frac{\partial a}{\partial y} + \frac{\partial f}{\partial b}\frac{\partial b}{\partial y}$$

例：$a = x+y$，$b = \max(y, z)$，$f = ab$。$y$ 同时被 $a$ 和 $b$ 用了，所以反向时两个梯度汇合相加。

> **直觉**：如果某节点的输出"流向"多个下游，那么它的下游梯度是**所有上游路径贡献之和**（多元链式法则）。

---

### 节点直觉：+, ×, max 的梯度行为

![[Pasted image 20260814194000.png]]

用一个具体例子走一遍三种节点的 backprop：

$$f(x, y, z) = (x+y) \cdot \max(y, z), \quad x = 1,\ y = 2,\ z = 0$$

前向（黑色数字）：$a = 1+2 = 3$，$b = \max(2,0) = 2$，$f = 3 \cdot 2 = 6$。

反向（蓝色数字，从右往左算）：

| 节点  | 操作               | 反向行为                                                                | 直觉                                       |
| --- | ---------------- | ------------------------------------------------------------------- | ---------------------------------------- |
| ×   | $f = a \cdot b$  | $\partial f/\partial a = b = 2$，$\partial f/\partial b = a = 3$     | "**switches**"：把上游梯度乘以**另一支**的当前值        |
| +   | $a = x + y$      | $\partial f/\partial x = 2$，$\partial f/\partial y = 2$             | "**distributes**"：上游梯度**原样**分给每个 summand |
| max | $b = \max(y, z)$ | $\partial f/\partial y = 3$（因为 $y > z$），$\partial f/\partial z = 0$ | "**routes**"：上游梯度**只走**最大者那条边            |

然后 $\partial f/\partial y$ 在 $y$ 的分叉处求和：$\partial f/\partial y = 2\ (\text{from +}) + 3\ (\text{from max}) = 5$。

> **一句话总结**：**+ 把梯度摊出去，× 把梯度乘以另一支，max 把梯度挑一支走，分叉处再求和**。

---

### 效率：一次性算所有梯度（δ 的复用）

**错误做法**（naïve）：

1. 求 $\partial s/\partial W$：链式法则从 $s$ 一路展开到 $W$
2. 求 $\partial s/\partial b$：链式法则**又**从 $s$ 一路展开到 $b$
3. → 中间结果 $u^T \odot f'(z)$ 被算了 2 次

**正确做法**（backprop 本质）：

1. 沿图反向一次，算出 $\delta = \partial s/\partial z$
2. 一次性分发到本层所有参数：$\partial s/\partial W = \delta^T x^T$，$\partial s/\partial b = \delta$
3. → 没有重复计算

**这就是为什么叫"反向传播"**：先在每一层把上游梯度（$\delta$）算出来，再**一次分发**给这一层的所有参数梯度，而不是每个参数独立地从 $s$ 重新展开一遍链式法则。

---

### 通用计算图上的 Backprop 算法

![[Pasted image 20260814194010.png]]

不局限于 NN，任何可表示成 DAG（有向无环图） 的函数都可以这样算梯度。

**Fprop（Forward propagation）**：

1. 按**拓扑序**（topological order）访问每个节点
2. 给定前驱节点的值，计算当前节点的值

**Bprop（Backward propagation）**：

1. 初始化输出节点的梯度 = 1（$\partial s/\partial s = 1$）
2. 按**反向拓扑序**访问每个节点
3. 用后继节点（successors）的梯度，计算当前节点的梯度：

$$\frac{\partial z}{\partial x} = \sum_{i=1}^{n} \frac{\partial z}{\partial y_i} \cdot \frac{\partial y_i}{\partial x}$$

其中 $\{y_1, \ldots, y_n\}$ 是 $x$ 的所有后继节点（outward branches 的求和）。

> **关键复杂度声明**：做对的话，**fprop 和 bprop 的 big-O 复杂度相同**——backprop 本质上不会比 forward 慢（每条边正向、反向各走一次，常数因子差一倍）。

**对 NN 的应用**：NN 天然有规则的层结构（fully-connected, conv, ...），所以可以用**矩阵和 Jacobian** 而不是通用 DAG。PyTorch 的 autograd 引擎底层就是在跑这套 fprop/bprop，只是对 layer 自动展开成矩阵运算。

---

### 自动微分 (Automatic Differentiation)

**核心思想**：从 fprop 的符号表达式，自动推出梯度计算图。

每个节点类型只需实现两个函数：

1. **forward(inputs) → output**：怎么算输出
2. **backward(upstream_grad) → downstream_grad(s)**：给定 $\partial/\partial\text{output}$，怎么算 $\partial/\partial\text{input}$

现代框架（PyTorch, TensorFlow, JAX）自动完成 backprop。但**写新 layer 时仍需手算 local gradient**（即每个算子的 backward）——这是把新层接入 autograd 的唯一接口。

---

### 数值梯度检查 (Gradient Checking)

**定义**：用数值差分近似梯度，作为 analytic gradient 的 sanity check。

$$\frac{\partial f}{\partial x} \approx \frac{f(x+h) - f(x-h)}{2h}, \quad h \approx 10^{-4}$$

（用中心差分而非前向差分是因为它截断误差是 $O(h^2)$ 而非 $O(h)$，$h$ 较大时也精确）

**特点**：

| | 数值梯度 | 解析梯度（backprop） |
|---|---|---|
| 正确性 | 几乎不可能写错 | 写错率高，需要小心 |
| 速度 | 极慢（每个参数重算一次 $f$） | 与 forward 同阶 |
| 用途 | **单元测试**，检查 analytic 实现 | 训练时的实际梯度 |

> **现代最佳实践**：写新 layer 时至少跑一次 gradient check（PyTorch 提供 `torch.autograd.gradcheck`），确认 analytic 实现无误后再投入训练。框架高度可靠的今天，这种检查已不需要到处做，但写新组件时仍是金标准。

---

## 为什么还要学这些细节？

> 现代框架帮你算梯度，但你还得学为什么？

- 框架不是万能的——backprop 不会永远 out-of-the-box 工作
- **理解细节 → 调试和改进模型的能力**
- 未来 lecture 的反例：**exploding / vanishing gradients**——不深入理解梯度就无法诊断
- 课程推荐阅读：Karpathy 的 [Yes you should understand backprop](https://medium.com/@karpathy/yes-you-should-understand-backprop-e2f06eab496b)

# 总结

lec4 用最简单的 NER 神经网络把"模型 → 损失 → 梯度 → 反向传播"整条链路走通：先学模型如何用窗口词向量拼接、全连接、激活、打分、sigmoid 做分类，并用交叉熵损失和 SGD 更新参数；再学梯度计算，通过 Jacobian 矩阵和链式法则理解多维偏导的链式关系(感觉这一节最大收获就是学会矩阵求导)，尤其是 elementwise 激活函数的 Jacobian 是对角阵、可退化成逐元素相乘；最后学反向传播，用计算图把每个算子的局部梯度沿链相乘并复用误差信号 δ，高效算出所有参数的梯度，并指出 autograd 只负责编排链式法则、每个算子的导数仍需人为定义——理解这套机制是后续诊断梯度消失/爆炸、写自定义层的基础。

# NEXT

[[HW2 Word2Vec and Dependency Parsing]]