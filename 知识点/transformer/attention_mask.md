# attention_mask

## 1. attention_mask 是什么

Attention mask（注意力遮罩）用于规定：**计算一个位置的表示时，允许读取哪些位置的信息。**

例如，对于序列 `[A, B, C]`，我们可以允许 B 读取 A、B，同时禁止它读取 C。这里控制的是信息可见性，而不是直接指定 A、B 各占多少注意力权重。

需要区分这个词的两种常见用法：

- **广义的 attention mask**：查询位置与被关注位置之间的可见性规则，可以表示 padding、因果限制、局部窗口等。
- **Hugging Face 输入里的二维 `attention_mask`**：通常标记哪些位置是真实输入，哪些位置是 padding。常见约定为 1 表示有效，0 表示填充。

因此，看到变量名 `attention_mask` 时，应继续确认它的形状、数据类型和接口约定。

## 2. 为什么需要 padding mask

### 2.1 不同长度的句子需要补齐

模型通常以 batch 为单位处理输入。普通稠密张量要求同一批序列具有相同长度：

```text
序列 A：[我, 喜欢, 自然, 语言, 处理]
序列 B：[你好, 世界]
```

可以把较短的 B 补齐到长度 5：

```text
序列 A：[我, 喜欢, 自然, 语言, 处理]
序列 B：[你好, 世界, PAD, PAD, PAD]
```

上面的词只表示示意位置，实际 tokenizer 不一定按这样的粒度切分。

PAD 用于对齐形状，不代表句子的真实内容。但它仍对应一个 token ID；即使 PAD 的初始向量是零，也不能据此假定后续计算一定不受它影响。

### 2.2 告诉模型哪些位置是补出来的

对应的二维 padding mask 为：

```python
attention_mask = [
    [1, 1, 1, 1, 1],
    [1, 1, 0, 0, 0],
]
```

常见形状：

```text
input_ids：      [batch_size, sequence_length]
attention_mask：[batch_size, sequence_length]
```

对于 B，有效 token 不应把后面三个 PAD 当作语义上下文。padding mask 提供的就是这类信息。

### 2.3 屏蔽不等于删除

mask 不会把张量中的 PAD 位置直接删除，也不必然让这些位置的输出向量全部变成零。

尤其需要区分：

- **屏蔽 PAD 作为 key/value**：其他位置不能读取 PAD。
- **PAD 自己作为 query**：这个位置仍可能计算一个输出，只是后续通常不使用它或不对其计算损失。

因此，padding mask 与 padding 标签的 loss 忽略通常需要分别设置。

## 3. causal mask：为什么不能读取未来

### 3.1 训练时答案已经在输入中

自回归语言模型学习根据前面的 token 预测下一个 token。训练时通常把完整序列一次输入，以便并行计算多个位置的预测。

如果不限制信息流，前面的位置可能直接读到后面的正确答案，形成与实际逐步生成不一致的信息泄漏。

causal mask（因果遮罩）要求位置 i 只能读取自己及之前的位置。

### 3.2 下三角可见关系

对 `[A, B, C, D]`，行表示 query，列表示 key，1 表示允许读取：

```text
             key
          A  B  C  D
query A   1  0  0  0
      B   1  1  0  0
      C   1  1  1  0
      D   1  1  1  1
```

例如 B 可以读取 A 和 B，不能读取 C 或 D。

包含对角线是合理的：在常见 causal LM 对齐方式下，位置 i 的输出用来预测位置 i+1 的 token，而不是通过读取当前位置来预测它自己。

### 3.3 全 1 的二维 mask 不代表能读取未来

```text
tokens：        [A, B, C, D]
attention_mask：[1, 1, 1, 1]
```

这里只说明没有 padding。模型仍可以另外应用 causal mask，限制每个位置读取未来。

二维 padding mask 与因果可见关系描述的是不同维度的条件，二者可以同时生效。

## 4. mask 怎样作用到注意力公式

### 4.1 先计算相关性分数

缩放点积注意力中：

$$
S = \frac{QK^\top}{\sqrt{d_k}}
$$

- Q（query）：当前位置用来查询信息的向量。
- K（key）：各位置用来与查询匹配的向量。
- V（value）：各位置真正被加权汇总的信息。
- `S[i,j]`：query i 与 key j 的相关性分数。

### 4.2 在 softmax 之前加入遮罩

$$
A = \operatorname{softmax}(S + M)
$$

$$
O = AV
$$

M 是加性遮罩，常见定义是：

$$
M_{ij} =
\begin{cases}
0, & \text{允许 query }i\text{ 读取 key }j \\
-\infty, & \text{禁止读取}
\end{cases}
$$

softmax 沿 key 维度进行。被加上负无穷的位置，其指数为零，因此不会分到注意力权重。

允许位置加的是 0，不是 1。这里的加性数值约定与二维 0/1 有效位置标记不同。

### 4.3 为什么不能简单把分数乘以 0

被屏蔽位置如果只是把分数变成 0，softmax 仍然会计算 `exp(0)=1`，这个位置仍有可能获得非零权重。

所以常见处理是 softmax 前将禁止位置设成负无穷，或采用等价的布尔 mask 接口。

如果先做 softmax 再把某些权重乘零，剩余权重一般不再加和为 1；若想等价，需要另外正确归一化。

## 5. 一个手算得出的例子

假设某个 query 对三个 key 的分数为：

```text
原始 scores：[2, 1, 9]
允许读取：  [是, 是, 否]
```

加入遮罩后：

```text
masked scores：[2, 1, -∞]
```

softmax 的分母为：

$$
e^2 + e^1 + e^{-\infty} = e^2 + e^1
$$

最终权重约为：

```text
[0.7311, 0.2689, 0.0000]
```

第三个位置即使原始分数最高，只要被禁止，也不能贡献 value 信息。

下面是可直接运行的标准库版本：

```python
import math

scores = [2.0, 1.0, 9.0]
allowed = [True, True, False]

masked = [
    score if keep else -math.inf
    for score, keep in zip(scores, allowed)
]

# 减去最大值可以改善指数运算的数值稳定性。
offset = max(masked)
unnormalized = [math.exp(score - offset) for score in masked]
denominator = sum(unnormalized)
weights = [value / denominator for value in unnormalized]

assert weights[2] == 0.0
assert math.isclose(sum(weights), 1.0)
print([round(weight, 4) for weight in weights])
# [0.7311, 0.2689, 0.0]
```

这个例子至少保留一个允许位置。如果一整行都设成负无穷，直接使用朴素 softmax 会遇到未定义的归一化和 NaN；具体注意力后端可能有特殊处理，不能一概假定输出一定相同。

## 6. padding mask 与 causal mask 如何组合

考虑一个右侧补齐的序列：

```text
tokens：[A, B, C, PAD]
padding 有效标记：[1, 1, 1, 0]
```

因果条件是：

```text
j <= i
```

key 有效条件是：

```text
padding_mask[j] == 1
```

组合起来：

$$
\operatorname{allowed}(i,j)
=(j\le i)\land\operatorname{valid\_key}(j)
$$

得到：

```text
              key
          A  B  C  PAD
query A   1  0  0   0
      B   1  1  0   0
      C   1  1  1   0
    PAD   1  1  1   0
```

最后一行仍允许 PAD query 读取真实 key。这是因为这里只组合了因果关系和 key padding，没有主动屏蔽 query 行。

这并不要求把 PAD 位置也作为有效训练目标；通常会用 loss mask 忽略它。

若额外把 PAD query 的整行全部设成禁止，还需要考虑全屏蔽行的数值处理，不能直接假设这一步总是必要。

## 7. 从二维 mask 到注意力矩阵：形状与广播

定义：

```text
B：batch size
H：attention heads
Lq：query 序列长度
Lk：key/value 序列长度
D：每个 head 的向量维度
```

常见形状：

```text
Q：                 [B, H, Lq, D]
K：                 [B, H, Lk, D]
Q @ K.transpose：   [B, H, Lq, Lk]
padding mask：      [B, Lk]
```

二维 padding mask 只记录 key 是否有效，尚未区分不同 query。因此通常要扩展成：

```text
[B, Lk] → [B, 1, 1, Lk]
```

它可以沿 head 和 query 维度广播。

普通不带缓存的自注意力中，`Lq=Lk=L`。一个 `[L,L]` 的因果关系可以扩展成 `[1,1,L,L]`，再与 padding mask 合并，得到可广播到 `[B,H,L,L]` 的约束。

交叉注意力或带 KV cache 的解码中，`Lq` 和 `Lk` 可能不同。此时不能机械套用正方形下三角；还需要考虑 query 对应的绝对位置和接口的因果对齐规则。

## 8. PyTorch 中手工构造并使用 mask

下面演示普通、无 KV cache、右侧 padding 的自注意力。需要安装 PyTorch。

```python
import torch
import torch.nn.functional as F

torch.manual_seed(0)

batch_size, num_heads, length, head_dim = 2, 2, 4, 8
q = torch.randn(batch_size, num_heads, length, head_dim)
k = torch.randn(batch_size, num_heads, length, head_dim)
v = torch.randn(batch_size, num_heads, length, head_dim)

# True 表示对应 key 是真实输入。
valid_keys = torch.tensor([
    [True, True, True, True],
    [True, True, False, False],
])

# True 表示允许读取：包含对角线的下三角。
causal_allowed = torch.ones(length, length, dtype=torch.bool).tril()

# [B, 1, L, L]，可以广播到各个 head。
allowed = (
    causal_allowed[None, None, :, :]
    & valid_keys[:, None, None, :]
)

output = F.scaled_dot_product_attention(
    q, k, v,
    attn_mask=allowed,
    dropout_p=0.0,
    is_causal=False,
)

assert output.shape == q.shape
```

这里 `is_causal=False` 是因为我们已经在 `allowed` 中手工加入因果限制，并不表示最终采用了双向注意力。

如果没有 padding 或其他自定义约束，可以在合适的普通自注意力场景下，直接让接口通过 `is_causal=True` 应用因果约束。两种写法不能只看一个参数判断最终可见范围。

此处将 `dropout_p` 显式设为 0，便于观察确定的注意力计算。SDPA 的 dropout 是否启用由传入概率决定，调用方需要按训练／评估状态设置。

## 9. 不同 API 的 mask 约定

### 9.1 布尔 True 不一定都表示允许

| 接口或参数 | 常见形状 | True／1 的含义 |
| --- | --- | --- |
| HF tokenizer 返回的二维 `attention_mask` | `[B,L]` | 有效输入位置 |
| PyTorch SDPA 的布尔 `attn_mask` | 可广播到 `[B,H,Lq,Lk]` | 允许参与注意力 |
| PyTorch MultiheadAttention 的布尔 `key_padding_mask` | `[B,Lk]` | 忽略对应 key |
| PyTorch MultiheadAttention 的布尔 `attn_mask` | `[Lq,Lk]` 或指定的批量形状 | 禁止对应位置对之间的注意力 |

所以，把 HF 的有效位置标记交给 MHA 的 `key_padding_mask` 时，通常需要取反：

```python
key_padding_mask = ~attention_mask.bool()
```

这只是在转换语义，形状等条件仍需符合具体接口要求。

### 9.2 浮点 mask 常表示加性偏置

对于采用加性语义的浮点 mask：

```text
允许：0.0
禁止：-∞
```

不能直接把 `[1.0,1.0,0.0]` 当作“有效、有效、屏蔽”传进去；如果接口将它加到分数上，那只是给前两个位置加 1，第三个位置仍没有被屏蔽。

不同框架和注意力后端可能使用不同的表示，最终以具体 API 为准。

## 10. attention mask 与 loss mask 的区别

### 10.1 二者发生在不同阶段

```text
attention mask：注意力计算时，控制允许读取的信息。
loss mask：      计算损失时，控制哪些目标参与评分。
```

以通用的问答微调为例：

```text
输入：[问题内容, 回答内容, PAD]
```

如果只监督回答：

| 区域 | attention_mask | labels |
| --- | --- | --- |
| 问题 | 1 | `-100` |
| 回答 | 1 | 对应目标 token ID |
| PAD | 0 | `-100` |

问题仍要被回答位置读取，所以不能仅因为问题不算 loss，就把其 attention_mask 设为 0。

### 10.2 -100 是损失忽略约定

PyTorch `CrossEntropyLoss` 默认使用 `ignore_index=-100`。当目标标签是该值时，对应目标不直接贡献这项交叉熵损失。

`-100` 不是词表中的 token，也不应该作为正常文本 token 放进 input_ids。

另外，不直接监督某个位置，不等于这个位置完全不影响梯度。它仍可以作为上下文影响其他被监督位置的预测。

### 10.3 padding 还需要 loss mask

仅有 attention mask，不能保证补齐位置不计算语言模型损失；仅有 loss mask，也不能保证真实 token 不会读取 PAD 信息。

这就是常见 batch 同时设置以下内容的原因：

```text
PAD 的 attention_mask = 0
PAD 的 labels = -100
```

## 11. 左侧 padding、右侧 padding 与位置

### 11.1 两种补齐方式

```text
右侧 padding：[A, B, C, PAD, PAD]
mask：        [1, 1, 1, 0, 0]

左侧 padding：[PAD, PAD, A, B, C]
mask：        [0, 0, 1, 1, 1]
```

二者都能表示真实输入范围，但训练和生成接口的行为还取决于模型对位置与末尾 logits 的处理。

### 11.2 为什么 decoder-only 批量生成常要求左侧 padding

常见的 Hugging Face decoder-only 批量生成流程从输入张量最后一个位置取得下一 token 的预测。

若使用右侧 padding，短序列的最后位置是 PAD。即使 attention mask 排除了 PAD key，也没有把“最后一个 query 位置”自动移动回真实句尾。

左侧 padding 使每条输入的末尾都是实际上下文的最后一个 token，符合这种生成接口的使用方式。

这不表示训练时一律不能右侧 padding；训练通常可以通过正确的 attention mask 和标签忽略处理补齐位置。具体还需符合模型与训练接口的约定。

### 11.3 attention mask 不等于 position_ids

mask 规定可见性，位置编码规定位置如何参与表示。左侧 padding、缓存生成等场景中，模型可能需要根据有效 token 推导或接收正确的位置索引。

传入了 mask，不意味着任何自定义 forward 都自动处理好了位置；不要把这两个概念合并理解。

## 12. 常见误区

| 误解 | 正确理解 |
| --- | --- |
| mask 为 1 的 token 更重要 | 1 通常只代表允许，具体权重由 Q、K 等计算决定 |
| attention_mask 全 1 就可以看未来 | 还可能另有 causal mask |
| 不想对 prompt 算 loss，就把 prompt mask 为 0 | 通常应保留其可见性，通过 labels 忽略监督 |
| 屏蔽 token 就等于删除 token | 张量位置仍存在，计算与输出行为依实现而定 |
| 把分数乘 0 就能屏蔽 | softmax 对 0 仍分配正权重 |
| 任意布尔 mask 的 True 都表示屏蔽 | SDPA 和 MHA 的布尔语义就不同 |
| 二维 mask 可直接套到所有 attention API | 需要满足语义、形状、广播和类型约定 |
| 有 mask 就自动减少同等比例的计算量 | 普通稠密实现通常仍计算补齐后的形状，优化需要专门支持 |
| PAD 与 EOS 一样都是特殊 token，所以都设 0 | 真实结束符可能仍是有效输入／监督目标，不能按“特殊 token”一概屏蔽 |

如果 PAD 与 EOS 复用同一 token ID，仅靠 `input_ids != pad_token_id` 不能区分真实 EOS 与补齐 EOS，应该保留构造输入时的长度或 tokenizer 生成的 mask。

## 13. 教程与参考链接

1. [Hugging Face 官方中文课程：处理多个序列](https://huggingface.co/learn/llm-course/zh-CN/chapter2/5)：从 batch、padding 理解二维 attention_mask。
2. [Hugging Face Glossary：attention mask](https://huggingface.co/docs/transformers/glossary#attention-mask)：查阅有效输入与填充位置约定。
3. [Sebastian Raschka：从零实现注意力，第 3 章 Notebook](https://github.com/rasbt/LLMs-from-scratch/blob/main/ch03/01_main-chapter-code/ch03.ipynb)：重点看第 3.5 节的因果注意力。
4. [PyTorch SDPA 官方文档](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention)：核对布尔／浮点 mask、广播、因果和 dropout 参数。
5. [PyTorch MultiheadAttention 官方文档](https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html)：核对 key_padding_mask 与 attn_mask 的语义和形状。
6. [PyTorch SDPA 官方教程](https://docs.pytorch.org/tutorials/intermediate/scaled_dot_product_attention_tutorial.html)：进一步学习实现、因果对齐和性能。
7. [PyTorch CrossEntropyLoss 官方文档](https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)：理解 ignore_index 与损失忽略。
8. [Hugging Face 官方生成教程源码](https://github.com/huggingface/transformers/blob/main/docs/source/en/llm_tutorial.md)：查阅 decoder-only 批量生成的左侧 padding 要求。
