---
tags:
  - cs224N
  - nlp
date: 2026-05-18
---
# 阅读材料

[[cs224n-2019-notes03-neuralnets.pdf]]
[[cs224n-2026-lecture03-neuralnets.pdf]]

Suggested Readings:
1. [matrix calculus notes](https://web.stanford.edu/class/cs224n/readings/gradient-notes.pdf)
2. [Review of differential calculus](https://web.stanford.edu/class/cs224n/readings/review-differential-calculus.pdf)
3. [CS231n notes on network architectures](http://cs231n.github.io/neural-networks-1/)
4. [CS231n notes on backprop](http://cs231n.github.io/optimization-2/)
5. [Derivatives, Backpropagation, and Vectorization](http://cs231n.stanford.edu/handouts/derivatives.pdf)
6. [Learning Representations by Backpropagating Errors](http://www.iro.umontreal.ca/~vincentp/ift3395/lectures/backprop_old.pdf) (seminal Rumelhart et al. backpropagation paper)

Additional Readings:
7. [Yes you should understand backprop](https://medium.com/@karpathy/yes-you-should-understand-backprop-e2f06eab496b)
8. [Natural Language Processing (Almost) from Scratch](http://www.jmlr.org/papers/volume12/collobert11a/collobert11a.pdf)
# 深度学习分类：命名实体识别 (NER)

拓展阅读：
> Sequence Labeling for Parts of Speech and Named Entities

[[speech_and_language_processing.pdf#page=390&selection=31,0,32,25|speech_and_language_processing, 页面 390]]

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
    
- 要对所有单词进行分类：对句子中以每个单词为中心的向量，分别运行各个类别的分类器

以下是针对您提供的两张幻灯片图片的中文翻译与详细解释：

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

阅读：[[gradient-notes.pdf]] [[review-differential-calculus.pdf]]

- **矩阵求导 (Matrix calculus)**：用于计算完全向量化 (Fully vectorized) 的梯度。
    
- **核心理念**：“如果使用矩阵，多变量微积分就像单变量微积分一样简单。”
    
- **向量化 vs 非向量化**：
    
    - **向量化计算**：速度快得多，在实际工程中更有用。
        
    - **非向量化计算**：虽然慢，但对于初学者建立直觉 (intuition) 很有帮助。

