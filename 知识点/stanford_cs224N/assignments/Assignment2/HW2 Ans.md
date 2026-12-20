# Pt 1

## (a)

 $y_o=1 , y_w = 0 (w\neq o)$ 

所以求和 $\displaystyle -\sum_{w\in\text{Vocab}} y_w \log(\hat{y}_w)=-\log(\hat{y}_o)$ 除了 $w=o$ 那一项，其它项都被 $y_w=0$ 乘没了。

## (b)

### (i)

$$
\begin{align}
J &= -\log P(O=o\mid C=c) \\
  &= -\log\frac{\exp(u_o^\top v_c)}{\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)} \\
  &= \log\!\left(\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)\right) - u_o^\top v_c
\end{align}
$$

令 $f(v_c)=\log\!\left(\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)\right)$，$g(v_c)=u_o^\top v_c$，则 $J=f-g$。

**对 $f$ 求导**：先对第 $i$ 个分量求偏导（得到标量）：

$$
\frac{\partial f}{\partial v_{ci}}
= \frac{\sum_{w\in\text{Vocab}} u_{wi}\,\exp(u_w^\top v_c)}{\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)}
$$

整向量梯度 $\frac{\partial f}{\partial v_c}$ 就是把这 $d$ 个标量分量竖着摞成列向量。关键在于：在每一行 $i$ 中，词 $w$ 都带着**同一个**系数 $\exp(u_w^\top v_c)$，只是分别乘上它的第 $i$ 个分量 $u_{wi}$。因此把分子**按"词 $w$"重新分组**（而不是按"分量 $i$"），就能把整个向量 $u_w$ 提出来：

$$
\begin{bmatrix}
\sum_w \exp(u_w^\top v_c)\,u_{w1} \\
\sum_w \exp(u_w^\top v_c)\,u_{w2} \\
\vdots \\
\sum_w \exp(u_w^\top v_c)\,u_{wd}
\end{bmatrix}
=
\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)
\begin{bmatrix} u_{w1}\\u_{w2}\\\vdots\\u_{wd} \end{bmatrix}
=
\sum_{w\in\text{Vocab}}\exp(u_w^\top v_c)\,u_w
$$

**举例**：设嵌入维度 $d=2$，词表仅 $\{ \text{cat}, \text{dog} \}$，且 $u_{\text{cat}}=(1,2)^\top,\;u_{\text{dog}}=(3,4)^\top$。则分子向量为
$$
\begin{bmatrix}
\exp(u_{\text{cat}}^\top v_c)+3\exp(u_{\text{dog}}^\top v_c)\\[2pt]
2\exp(u_{\text{cat}}^\top v_c)+4\exp(u_{\text{dog}}^\top v_c)
\end{bmatrix}
=
\exp(u_{\text{cat}}^\top v_c)\,u_{\text{cat}}
+
\exp(u_{\text{dog}}^\top v_c)\,u_{\text{dog}}
$$
可见每个词都用「一个标量系数 $\times$ 它的整向量 $u_w$」来贡献——这就是"提出 $u_w$"的来历。推广到一般词表即得：

$$
\frac{\partial f}{\partial v_c}
= \frac{\sum_{w\in\text{Vocab}} \exp(u_w^\top v_c)\,u_w}{\sum_{w'\in\text{Vocab}}\exp(u_{w'}^\top v_c)}
= \sum_{w\in\text{Vocab}} \underbrace{\frac{\exp(u_w^\top v_c)}{\sum_{w'}\exp(u_{w'}^\top v_c)}}_{\hat{y}_w}\,u_w
= \sum_{w\in\text{Vocab}} \hat{y}_w\,u_w
= U \hat{y}
$$

其中 $\hat{y}_w=P(O=w\mid C=c)$ 是预测分布 $\hat{y}$ 的第 $w$ 个分量，$U\hat{y}=\sum_w u_w\hat{y}_w$ 为矩阵–向量乘积（$U$ 的列即各外部词向量 $u_w$）。

**对 $g$ 求导：**

$$
\frac{\partial g}{\partial v_c}=u_o
$$

由于真实分布 $y$ 是 one-hot 向量（仅 $y_o=1$，其余 $y_w=0$），有 $u_o=\sum_w u_w y_w = U^\top y$。合并两项得：

$$
\boxed{\frac{\partial J_{\text{naive-softmax}}(v_c,o,U)}{\partial v_c}
= U \hat{y}-u_o
= U(\hat{y}-y)
= \sum_{w\in\text{Vocab}}u_w(\hat{y}_w-y_w)}
$$

该结果满足形状约定：与 $v_c$ 同为 $d$ 维列向量（$U\in\mathbb{R}^{d\times|V|}$）。

### (ii)

梯度为零的充要条件是 $U(\hat{y}-y)=\vec{0}$，即

$$
\sum_{w\in\text{Vocab}} u_w(\hat{y}_w-y_w)=0
$$

最典型（也是模型收敛时）的情形是预测分布等于真实分布，即 $\hat{y}=y$（对所有 $w$ 都有 $\hat{y}_w=y_w$），此时梯度为 $0$。

### (iii)

梯度是两项之差：

$$
\frac{\partial J}{\partial v_c}
= \underbrace{\sum_{w\in\text{Vocab}}\hat{y}_w\,u_w}_{\text{模型“想象”的上下文词向量加权均值}}
\;-\;
\underbrace{u_o}_{\text{真实外部词向量}}
$$

梯度下降更新 $v_c\leftarrow v_c-\alpha\frac{\partial J}{\partial v_c}$ 时，这两项分别这样改进 $v_c$：

- **减去 $\sum_w \hat{y}_w u_w$（推离项）**：使 $v_c$ 朝「远离模型当前预测的上下文词的加权中心」移动，对每个词 $w$ 的位移方向是 $-\hat{y}_w u_w$，权重正是模型给它的预测概率 $\hat{y}_w$。即模型越是把某个非 $o$ 的词 $w$ 误判为 $c$ 的上下文（$\hat{y}_w$ 越大），这一项就把 $v_c$ 推得离 $u_w$ 越远，从而压低 $P(O=w\mid C=c)$。它负责「纠偏」——抑制对错误词的过度自信。

- **减去 $(-u_o)$，即加上 $u_o$（拉正项）**：使 $v_c$ 朝「真实外部词向量 $u_o$」移动，把中心词向量 $v_c$ 拉向它真正应共现的词 $o$ 的向量，从而增大 $u_o^\top v_c$、提升 $P(O=o\mid C=c)$。它负责「拉正」——强化正确的共现关系。

直观理解：梯度 = 模型当前「想象中的上下文词向量均值」$-$「真实的上下文词向量」。减去这个梯度，就相当于让 $v_c$ 朝真实外部词 $o$ 靠拢、同时远离模型误以为的上下文，最终使预测分布 $\hat{y}$ 逼近真实分布 $y$。

