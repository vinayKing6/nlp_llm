---
title: 基于用户的协同过滤（UserCF）（02_Retrieval_03）
aliases:
  - UserCF
  - 基于用户的协同过滤
  - UserCF召回
tags:
  - 推荐系统
  - 王树森
  - 召回
  - 协同过滤
  - UserCF
created: 2026-12-15
source:
  - Slides/02_Retrieval_03.pdf
---

# 基于用户的协同过滤（UserCF）（Retrieval 03）

> [!abstract] 本节知识脉络
> 本文整理自王树森《工业界的推荐系统》第 2 章“召回”第 3 讲（`02_Retrieval_03`），与 [[02_Retrieval_01_基于物品的协同过滤ItemCF|ItemCF]] 呈完美对偶关系，涵盖三大内容：
> 1. **原理与打分**：寻找“兴趣相似的网友”，用其对物品的喜欢程度加权预估目标用户兴趣。
> 2. **用户相似度与热门降权**：从基础余弦相似度出发，引入 $\frac{1}{\log(1 + n_l)}$ 惩罚热门物品，消除“全民爆款”带来的虚假相似。
> 3. **工程落地与对比**：离线维护“用户→用户”和“用户→物品”双索引，线上四步查表召回，并与 ItemCF 做系统对比。

---

## 一、UserCF 的基本原理与兴趣预估

### 1.1 核心思想

**基于用户的协同过滤（User-based Collaborative Filtering, UserCF）** 的逻辑直觉是“物以类聚，人以群分”：

- 系统找到很多与目标用户（$\text{user}_1$）**兴趣非常相似的网友**（$\text{user}_2$）；
- 其中某个相似网友对某篇笔记产生了点赞、转发等正反馈；
- 目标用户尚未看过这篇笔记；
- 则将这篇笔记推荐给目标用户。

> [!note] 推荐系统如何找到与我兴趣相似的网友？
> 常见的两种核心信号：
> - **方法一（内容交互重合）**：两人点击、点赞、收藏、转发的笔记有很大重合；
> - **方法二（社交关注重合）**：两人关注的作者列表有很大重合。

### 1.2 预估用户对候选物品的兴趣

对于目标用户 $\text{user}$ 和候选物品 $\text{item}$，UserCF 遍历与目标用户最相似的一组网友 $\text{user}_j$，将“用户间的相似度”与“相似网友对该物品的兴趣分”相乘再累加：

$$\widehat{\text{like}}(\text{user}, \text{item}) = \sum_{j} \text{sim}(\text{user}, \text{user}_j) \times \text{like}(\text{user}_j, \text{item})$$

其中：
- $\text{sim}(\text{user}, \text{user}_j)$：目标用户与相似网友 $\text{user}_j$ 之间的相似度；
- $\text{like}(\text{user}_j, \text{item})$：网友 $\text{user}_j$ 对候选物品 $\text{item}$ 的兴趣分数（未交互则为 $0$）。

![UserCF 预估用户对候选物品的兴趣](assets/02_Retrieval/02_03_p08_interest_prediction.png)

如上图示例，4 位相似网友与目标用户的相似度分别为 $0.9, 0.7, 0.7, 0.4$，他们对候选物品的兴趣分数分别为 $0, 1, 3, 0$，则预估目标用户对该候选物品的兴趣为：

$$0.9 \times 0 + 0.7 \times 1 + 0.7 \times 3 + 0.4 \times 0 = 2.8$$

---

## 二、用户相似度的计算

**直觉**：两个用户喜欢的物品集合重合度越高，两个用户越相似。

### 2.1 基础公式（稀疏向量余弦相似度）

- 用户 $u_1$ 喜欢的物品记作集合 $\mathcal{J}_1$；
- 用户 $u_2$ 喜欢的物品记作集合 $\mathcal{J}_2$；
- 定义交集 $I = \mathcal{J}_1 \cap \mathcal{J}_2$。

基础的用户相似度公式为：

$$\text{sim}(u_1, u_2) = \frac{|I|}{\sqrt{|\mathcal{J}_1| \cdot |\mathcal{J}_2|}} = \frac{\sum_{l \in I} 1}{\sqrt{|\mathcal{J}_1| \cdot |\mathcal{J}_2|}}$$

- **几何本质**：与 ItemCF 对称，把**每个用户表示为一个以全体物品为维度的稀疏向量**（喜欢为 $1$、不喜欢为 $0$，或填入实际兴趣分 $\text{like}$），上述公式正是两个用户向量的**余弦相似度**。
- **分母的作用**：$\sqrt{|\mathcal{J}_1| \cdot |\mathcal{J}_2|}$ 用于归一化用户活跃度，避免“什么都点赞的超高活用户”与所有人都算出虚高的相似度。

### 2.2 核心改进：降低热门物品权重（User-IIF）

**基础公式的缺陷**：分子 $\sum_{l \in I} 1$ 对交集里的每个共同物品都一视同仁地赋予权重 $1$，**没有区分物品是热门还是冷门**。

![降低热门物品权重案例](assets/02_Retrieval/02_03_p14_popular_item_example.png)

如上图所示：
- 左侧用户看的是《Deep Learning for NLP》、《Deep Learning》、《System Design Interview》（典型 AI/后端工程师）；
- 右侧用户看的是《金瓶梅》、《红楼梦》、《巴菲特传》（偏文学/投资兴趣）；
- 两人唯一重合的书是全民爆款《哈利波特》。**大家都看过热门爆款，并不能说明两人兴趣相似**；反之，如果两人共同喜欢一本小众冷门书，才强烈说明他们口味一致。

**改进公式**：把分子中物品 $l$ 的权重从 $1$ 替换为随热门程度递减的惩罚项 $\frac{1}{\log(1 + n_l)}$：

$$\text{sim}(u_1, u_2) = \frac{\sum_{l \in I} \frac{1}{\log(1 + n_l)}}{\sqrt{|\mathcal{J}_1| \cdot |\mathcal{J}_2|}}$$

其中 **$n_l$ 表示喜欢物品 $l$ 的用户数量**，反映物品的热门程度。

![降低热门物品权重公式](assets/02_Retrieval/02_03_p16_user_similarity_downweight.png)

> [!tip] 理解 $\frac{1}{\log(1 + n_l)}$ 的设计
> - 思想上等同于文本检索中的 **IDF（逆文档频率）**，在推荐领域常称为 **User-IIF（Inverse Item Frequency）**。
> - **冷门物品**（$n_l$ 小）：$\log(1 + n_l)$ 小 → 权重**大**，共同喜欢冷门小众物品大幅拉高用户相似度；
> - **热门物品**（$n_l$ 极大）：$\log(1 + n_l)$ 大 → 权重**小**，有效削弱全民爆款的噪音干扰；
> - 取 $\log(1 + n_l)$ 而非直接除以 $n_l$：避免对中热门物品惩罚过度，同时 $+1$ 保证 $n_l = 1$ 时分母不为 $0$。

---

## 三、UserCF 召回的完整工程流程

与 ItemCF 类似，工业界通过**离线构建双索引 + 线上两跳查表打分**来实现毫秒级 UserCF 召回。

### 3.1 离线计算：建立两个索引

1. **“用户 → 物品”索引（User-to-Item Index）**
   - 记录每个用户最近点击、交互过的 $n$ 个物品 ID 及兴趣分数（`last-n`），与 ItemCF 可直接复用同一份索引。
   - 作用：给定任意用户 ID，快速取出他近期感兴趣的物品列表。
2. **“用户 → 用户”索引（User-to-User Index）**
   - 离线计算用户两两相似度，对每个用户只保留最相似的 Top-$k$ 个用户及相似度分数。
   - 作用：给定任意用户 ID，快速查出与他最相似的 $k$ 个网友。

   ![用户到用户索引](assets/02_Retrieval/02_03_p25_user_user_index.png)

### 3.2 线上召回：四步查表打分

当目标用户发起请求时，UserCF 召回通道执行以下 4 步：

1. **找相似网友**：给定目标用户 ID，查“用户 → 用户”索引，找到 Top-$k$ 最相似的用户及其相似度。
2. **捞网友物品**：对这 $k$ 个相似用户分别查“用户 → 物品”索引，各自取回其近期感兴趣的 $n$ 个物品（`last-n`），最多共取回 $nk$ 个候选物品。
3. **局部打分**：用公式 $\sum_j \text{sim}(\text{user}, \text{user}_j) \times \text{like}(\text{user}_j, \text{item})$ 预估目标用户对每个候选物品的兴趣分数（若同一物品被多位相似网友喜欢，将对应乘积累加）。
4. **截断返回**：按预估分数降序排序，返回分数最高的 Top 100 个物品作为 UserCF 召回结果。

![UserCF 线上召回完整流程](assets/02_Retrieval/02_03_p32_online_retrieval.png)

---

## 四、UserCF vs ItemCF 系统对比

| 对比维度 | ItemCF（`02_Retrieval_01`） | UserCF（`02_Retrieval_03`） |
| :--- | :--- | :--- |
| **核心逻辑** | 喜欢物品 $i_1$，且 $i_1 \approx i_2$ → 推 $i_2$ | 用户 $u_1 \approx u_2$，且 $u_2$ 喜欢 $i$ → 推 $i$ |
| **兴趣预估公式** | $\sum_j \text{like}(\text{user}, \text{item}_j) \times \text{sim}(\text{item}_j, \text{item})$ | $\sum_j \text{sim}(\text{user}, \text{user}_j) \times \text{like}(\text{user}_j, \text{item})$ |
| **向量视角** | 每个**物品**是用户维度的稀疏向量 | 每个**用户**是物品维度的稀疏向量 |
| **相似度公式（去偏版）** | 余弦：$\frac{\lvert\mathcal{W}_1 \cap \mathcal{W}_2\rvert}{\sqrt{\lvert\mathcal{W}_1\rvert \cdot \lvert\mathcal{W}_2\rvert}}$（Swing 进一步抑制小圈子） | User-IIF：$\frac{\sum_{l \in \mathcal{J}_1 \cap \mathcal{J}_2} \frac{1}{\log(1 + n_l)}}{\sqrt{\lvert\mathcal{J}_1\rvert \cdot \lvert\mathcal{J}_2\rvert}}$ |
| **离线双索引** | `用户 → 物品 (last-n)` + `物品 → 物品 (Top-k)` | `用户 → 用户 (Top-k)` + `用户 → 物品 (last-n)` |
| **线上查表路径** | 用户 $\to$ 历史 $n$ 物品 $\to$ 各查 $k$ 相似物品 | 用户 $\to$ 相似 $k$ 用户 $\to$ 各查 $n$ 历史物品 |
| **推荐侧重** | **强个性化、延展历史兴趣**（更偏长尾、细粒度兴趣） | **群体趋势、社会化发现**（更容易带出兴趣圈里的新热内容） |

---

## 五、小结

- **基本思想**：如果用户 $\text{user}_1$ 与 $\text{user}_2$ 相似，且 $\text{user}_2$ 喜欢某物品，则 $\text{user}_1$ 也很可能喜欢该物品。
- **核心公式**：
  - 兴趣预估：$\sum_j \text{sim}(\text{user}, \text{user}_j) \times \text{like}(\text{user}_j, \text{item})$；
  - 用户相似度（降权热门物品）：$\text{sim}(u_1, u_2) = \frac{\sum_{l \in I} \frac{1}{\log(1 + n_l)}}{\sqrt{|\mathcal{J}_1| \cdot |\mathcal{J}_2|}}$。
- **工程实现**：离线维护 `用户→用户 (Top-k)` 和 `用户→物品 (last-n)` 两个索引，线上查回最多 $nk$ 个候选物品打分并截断 Top 100。
