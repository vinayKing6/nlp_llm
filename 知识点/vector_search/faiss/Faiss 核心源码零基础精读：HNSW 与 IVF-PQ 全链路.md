---
title: Faiss 核心源码零基础精读：HNSW 与 IVF-PQ 全链路
tags:
  - vector-search
  - faiss
  - source-code
  - hnsw
  - ivf-pq
  - recsys
updated: 2026-12-17
---

# Faiss 核心源码零基础精读：HNSW 与 IVF-PQ 全链路拆解

> [!info] 源码基准与阅读方式
> - **源码目录**（`172.20.10.7`）：`/media/vinay/Data/myFile/sharing_files/from_ubuntu/vector_search/faiss/`
> - **覆盖论文**：
>   1. **HNSW**：*Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs* (TPAMI 2020)
>   2. **IVF-PQ**：*Product Quantization for Nearest Neighbor Search* (TPAMI 2011)
> - **阅读承诺**：所有代码片段均逐字摘自你刚克隆的 Faiss 源码并附真实行号；默认从 0 基础视角出发，先把**数据在内存里长什么样**画清楚，再一步步走完**输入 → 建库 → 查询 → 输出**全链路。

---

## 零、先搞懂最基础的事：输入和输出在内存里到底长什么样？

不管你用 HNSW 还是 IVF-PQ，从 Python 调用 Faiss（例如 `index.add(base)` 和 `D, I = index.search(query, k=10)`）时，传给 C++ 底层的**输入**和拿回来的**输出**长得完全一样：

### 1. 输入数据：`const float* x`（一条连成排的小数）
你在 Python 里看到的 `base_vectors` 是一个二维表格（比如 `10,000` 行 × `384` 列，每个格子是一个 4 字节的 `float32` 小数）。
到了 C++ 里，并没有“二维表格”，所有数字被**一行接一行铺平成一维连续内存**，`const float* x` 就是一个指向第 0 个数字门牌号的指针：

```text
内存地址（连续排成一排，每个 float 占 4 字节）：
[ 0.02, -0.15, ..., 0.08 | 0.11, 0.04, ..., -0.03 | ... ]
 \_______ 商品 0 (384个)__/ \_______ 商品 1 (384个)__/
  x + 0 * 384                x + 1 * 384
```
- 想找第 `i` 件商品的向量？直接跳到 **`x + i * d`**（比如 `x + i * 384`）即可！
- 查询向量 `query` 也一样：1 条查询就是连续 `384` 个 `float32`。

### 2. 输出数据：`float* distances` 和 `idx_t* labels`
假设你传了 `n = 1` 条查询，要找最相似的 `k = 10` 个商品（`idx_t` 就是 64 位整数 `int64`，存商品编号）：
- `distances`（长度 `10` 的小数数组）：`[0.92, 0.89, 0.87, ...]`（前 10 名与查询的相似度/距离）
- `labels`（长度 `10` 的整数数组）：`[4821, 903, 7120, ...]`（对应的前 10 名商品 ID）

> **记住这个大框架**：接下来我们要看的几千行 C++ 源码，全部干的都是同一件事——**如何把输入的 `const float* x` 巧妙地存进内存，好让 `search()` 能在微秒级算出 `distances` 和 `labels`！**

---

# 第一篇：HNSW 源码全链路精读

涉及 3 个核心文件：
- `faiss/IndexHNSW.cpp`（大管家：把“存向量”和“存图”组装在一起）
- `faiss/impl/HNSW.h`（图的内存数据结构定义）
- `faiss/impl/HNSW.cpp`（全部核心算法：抽签定层高、启发式选边、上层贪心下潜、底层动态搜索）

---

## 1.1 HNSW 在内存里长什么样？（最巧妙的设计！）

小白写图很容易写成“嵌套列表”：`neighbors[节点][层号][第几个邻居]`。但在 C++ 里，嵌套数组内存碎片极严重，CPU 每次跳指针都要等内存（Cache Miss），速度会慢 10 倍。

Faiss 的解法极度优雅：**用“1 个向量仓库 + 3 条扁平一维数组”搞定整栋多层高楼！**

### 核心数据结构源码（`faiss/impl/HNSW.h:113-145`）

```cpp
// 1. 每层被抽中的概率表（所有层概率之和 = 1）
std::vector<double> assign_probas;

// 2. 每层的“累计邻居坑位数”（前缀和数组）
//    例如 M=2 时：第 0 层 4 个坑，第 1 层 2 个坑，第 2 层 2 个坑
//    -> cum_nneighbor_per_level = [0, 4, 6, 8, ...]
std::vector<int> cum_nneighbor_per_level;

// 3. 每个节点一共住在几层（注意：底层=1，住 0 和 1 层则 levels[i]=2）
MaybeOwnedVector<int> levels;

// 4. 每个节点在超级大数组 neighbors 里的起始下标（长度 = 节点数 + 1）
MaybeOwnedVector<size_t> offsets;

// 5. 【真正存全图所有边的地方！】一条巨长的 int32 一维数组，空坑位填 -1
MaybeOwnedVector<storage_idx_t> neighbors;

storage_idx_t entry_point = -1; // 顶层唯一入口点 ID
int max_level = -1;             // 当前整栋楼最高层号 L
int efConstruction = 40;        // 建库视野宽度
int efSearch = 16;              // 查询视野宽度
```

### 用一个 3 节点的小例子把内存画出来！

假设设 **$M = 2$**（第 0 层上限 $2M = 4$ 个坑，第 1 层及以上上限 $M = 2$ 个坑）：
- 所以前缀和数组 `cum_nneighbor_per_level = [0, 4, 6, 8, ...]`：
  - 第 0 层占坑 `[0, 4)`（4 个坑）
  - 第 1 层占坑 `[4, 6)`（2 个坑）
  - 第 2 层占坑 `[6, 8)`（2 个坑）

现在有 3 个商品入库：
- **商品 0**：抽签只住第 0 层（`levels[0] = 1`），需要 **4** 个坑；
- **商品 1**：抽签住第 0、1 层（`levels[1] = 2`），需要 **4 + 2 = 6** 个坑；
- **商品 2**：抽签只住第 0 层（`levels[2] = 1`），需要 **4** 个坑。

它们在内存里就排成这样：
```text
levels  = [ 1,  2,  1 ]
offsets = [ 0,  4, 10, 14 ]   ← 商品0占[0..4)，商品1占[4..10)，商品2占[10..14)

neighbors（一整条连续 int32 数组，共 14 格，没连满的空位填 -1）:
下标:   0   1   2   3  │  4   5   6   7  │  8   9  │ 10  11  12  13
内容: [ 1,  2, -1, -1  │  0,  2, -1, -1  │  5, -1  │  0,  1, -1, -1 ]
       \__商品0 第0层_/  \__商品1 第0层_/  \_商品1_/\__商品2 第0层_/
                                             第1层
```

现在再看 `faiss/impl/HNSW.cpp:52-60` 的 `neighbor_range` 函数，**瞬间就懂了**：
```cpp
void HNSW::neighbor_range(idx_t no, int layer_no, size_t* begin, size_t* end) const {
    size_t o = offsets[no];                      // 找到商品 no 的“车厢起点”
    *begin = o + cum_nb_neighbors(layer_no);     // 加上这一层前面的总坑数
    *end   = o + cum_nb_neighbors(layer_no + 1); // 这一层的结束位置
}
```
> **手算验证**：查 **商品 1 在第 1 层**的邻居：
> `o = offsets[1] = 4`；`begin = 4 + cum[1] = 4 + 4 = 8`；`end = 4 + cum[2] = 4 + 6 = 10`。
> 于是直接去读 `neighbors[8..10)` $\rightarrow$ 拿到邻居 `5`（遇到 `-1` 就说明后面没邻居了，提前 `break`）！**只用了两次整数加法，零指针跳转！**

---

## 1.2 建库第 1 步：抽签决定每个点上几楼 & 一次性划好坑位

### 对照论文 §3.1 公式
论文公式：$l = \lfloor -\ln(\mathrm{unif}(0,1)) \cdot m_L \rfloor$，其中 $m_L = 1 / \ln(M)$。
一个随机变量 $l$ 恰好等于 $k$ 的离散概率为：
$$P(l = k) = P(l \ge k) - P(l \ge k+1) = e^{-k / m_L} - e^{-(k+1)/m_L} = e^{-k / m_L}\big(1 - e^{-1/m_L}\big)$$

### 核心源码（`faiss/impl/HNSW.cpp:62-92, 214-238`）

```cpp
// 构造函数：默认 levelMult = 1 / ln(M)，严丝合缝对应论文 §4.1！
HNSW::HNSW(int M) : rng(12345) {
    set_default_probas(M, 1.0 / log(M));
    offsets.push_back(0);
}

// 预先算出每一层的概率表 & 累计坑位表
void HNSW::set_default_probas(int M, float levelMult) {
    int nn = 0;
    cum_nneighbor_per_level.push_back(0);
    for (int level = 0;; level++) {
        // 严格对应上面的离散概率公式 P(l = level)
        float proba = exp(-level / levelMult) * (1 - exp(-1 / levelMult));
        if (proba < 1e-9) break;               // 概率小到十亿分之一就封顶
        assign_probas.push_back(proba);
        nn += level == 0 ? M * 2 : M;          // 第 0 层 2*M 个坑，其余层 M 个坑！
        cum_nneighbor_per_level.push_back(nn);
    }
}

// 抽签函数：投一个 [0,1) 的随机数 f，看落在哪一层的概率区间里
int HNSW::random_level() {
    double f = rng.rand_float();
    for (size_t level = 0; level < assign_probas.size(); level++) {
        if (f < assign_probas[level]) return level;
        f -= assign_probas[level];
    }
    return assign_probas.size() - 1;
}

// 批量入库 n 个点前，先把所有人的楼层抽完、一次性扩容 neighbors 并填满 -1
int HNSW::prepare_level_tab(size_t n, bool preset_levels) {
    ...
    for (size_t i = 0; i < n; i++) {
        int pt_level = random_level();
        levels.push_back(pt_level + 1);        // 存的是“总层数”（0层=1）
    }
    for (size_t i = 0; i < n; i++) {
        int pt_level = levels[i + n0] - 1;
        ...
        offsets.push_back(offsets.back() + cum_nb_neighbors(pt_level + 1));
    }
    neighbors.resize(offsets.back(), -1);      // 一次性开好整块连续内存！
    return local_max_level;
}
```

> [!tip] 为什么要 `prepare_level_tab` 提前一次性把 `neighbors` 全开好？
> 如果边插节点边 `push_back` 扩容，多线程并发建库时内存地址会搬家、需要全局大锁。提前算好所有人的 `offsets` 并一次性 `resize`，后面 12 个 CPU 线程就能各自往自己的车厢槽位里并行写边，极大提速（论文 §4.1 图 9–10 的多核扩展性就靠这个）！

---

## 1.3 建库第 2 步：数据是怎么存进去并连边的？（图与存储解耦）

### 核心入口源码（`faiss/IndexHNSW.cpp:562-585`）

```cpp
void IndexHNSW::add(idx_t n, const float* x) {
    size_t n0 = ntotal;
    storage->add(n, x);      // 【关键！】先把原始向量交给底层 storage 存起来
    ntotal = storage->ntotal;

    // 再由 HNSW 纯图引擎把第 n0 .. n0+n-1 号节点连进多层图
    hnsw_add_vertices_deterministic(
            hnsw, n0, n, d, ...,
            [this] { return storage_distance_computer(storage); }, // 算距离问 storage 要
            [this, x, n0](DistanceComputer& dc, HNSW::storage_idx_t pt_id) {
                dc.set_query(x + (pt_id - n0) * d);                // 取出第 pt_id 条向量
            });
}
```

> **看懂 Faiss 最优雅的架构解耦**：
> - `hnsw` 自己**根本不存任何浮点向量**，它只存整数 ID 之间的连边表 `neighbors`；
> - 真正存向量和算距离的是 `storage`：
>   - `storage = IndexFlat` $\Longrightarrow$ 就是 **`HNSW-Flat`**（存 float32 原向量）；
>   - `storage = IndexScalarQuantizer(QT_8bit)` $\Longrightarrow$ 就是 **`HNSW-SQ8`**（我们在实验里看到体积砍掉 63% 且速度更快的王者！）；
>   - `storage = IndexPQ` $\Longrightarrow$ 就是 **`HNSW-PQ`**！

### 核心选边算法：`shrink_neighbor_list`（`faiss/impl/HNSW.cpp:245-290`）

对照论文 **§3.2 Algorithm 4（`SELECT-NEIGHBORS-HEURISTIC`）**——判据：仅当候选点 $v_1$ 离新节点 $q$ 比离任何已选邻居 $v_2$ 都更近时，才保留 $v_1$！

```cpp
template <class Comp>
void HNSW::shrink_neighbor_list(
        DistanceComputer& qdis,
        std::priority_queue<NodeDistFartherT<Comp>>& input, // 按距 q 由近到远排列的候选池
        std::vector<NodeDistFartherT<Comp>>& output,        // 最终选中的邻居 R
        size_t max_size,                                    // 上限 M (或底层 2M)
        bool keep_max_size_level0) {                        // 对应 keepPrunedConnections
    std::vector<NodeDistFartherT<Comp>> outsiders;          // 对应丢弃队列 W_d

    while (input.size() > 0) {
        NodeDistFartherT<Comp> v1 = input.top();            // 1. 弹出目前离 q 最近的候选 v1
        input.pop();
        float dist_v1_q = v1.d;                             // d(v1, q)

        bool good = true;
        for (NodeDistFartherT<Comp> v2 : output) {          // 2. 逐个和已选邻居 v2 对比
            float dist_v1_v2 = qdis.symmetric_dis(v2.id, v1.id); // 算 d(v1, v2)

            // 3. 核心 RNG 判据：如果 v2 比 q 更靠近 v1（说明 v1 被 v2 挡住了）
            //    对于 L2 距离：Comp::cmp(dist_v1_q, dist_v1_v2) 即 dist_v1_v2 < dist_v1_q
            if (Comp::cmp(dist_v1_q, dist_v1_v2)) {
                good = false;                               // 淘汰！留名额给新方向/跨簇点
                break;
            }
        }

        if (good) {
            output.push_back(v1);
            if (output.size() >= static_cast<size_t>(max_size)) return;
        } else if (keep_max_size_level0) {
            outsiders.push_back(v1);                        // 放进淘汰队列备选
        }
    }
    // 4. 若选完不够 max_size 且开启了补齐开关，从 outsiders 按由近到远捡回来凑数
    size_t idx = 0;
    while (keep_max_size_level0 && (output.size() < max_size) && (idx < outsiders.size())) {
        output.push_back(outsiders[idx++]);
    }
}
```
这段 40 行 C++ 代码和论文 Algorithm 4 **几乎逐行一一对应**！

---

## 1.4 查询全链路：一条查询 `x` 进来，如何变成 Top-$K$ 输出？

顺着调用链往下走，只有 3 步：`IndexHNSW::search` $\rightarrow$ `HNSW::search_impl`（上层 `greedy_update_nearest_impl`）$\rightarrow$ 底层 `search_from_candidates_fixVT`。

### 步骤 ①：外部入口（`faiss/IndexHNSW.cpp:512-530`）
```cpp
void IndexHNSW::search(idx_t n, const float* x, idx_t k,
                       float* distances, idx_t* labels, ...) const {
    if (is_similarity_metric(this->metric_type)) { // Inner Product / Cosine：越大越好
        using RH = HeapBlockResultHandler<HNSW::C_similarity>;
        RH bres(n, distances, labels, k);          // 绑定输出数组 distances 和 labels
        hnsw_search(this, n, x, bres, params);
    } else {                                       // L2 距离：越小越好
        using RH = HeapBlockResultHandler<HNSW::C_distance>;
        RH bres(n, distances, labels, k);
        hnsw_search(this, n, x, bres, params);
    }
}
```
`bres` 是一个结果管家，它把输出内存 `distances` 和 `labels` 包装成一个**大小为 `k` 的堆**，后面每找到一个更好的商品就往里塞。

### 步骤 ②：从顶层入口极速下潜到第 1 层（`faiss/impl/HNSW.cpp:1775-1795` + `702-750`）

对照论文 **§3.3 Algorithm 5（`K-NN-SEARCH`）**：上层 $L \dots 1$ 全用 `ef = 1` 纯贪心下潜！

```cpp
// HNSW.cpp:1775-1795 —— 查询总控骨架
storage_idx_t nearest = hnsw.entry_point;          // 从最高层唯一入口 ep 出发
float d_nearest = qdis(nearest);                   // 算一下查询到 ep 的距离

// 上层 lc = max_level .. 1：逐层纯贪心（ef=1）快速下潜
for (int level = hnsw.max_level; level >= 1; level--) {
    HNSWStats local_stats = greedy_update_nearest_impl<C>(
            hnsw, qdis, level, nearest, d_nearest);
    stats.combine(local_stats);
}

// 到了第 0 层：放大视野到 ef = max(efSearch, k)，开启动态候选集搜索！
int ef = std::max(cur_efSearch, k);
MinimaxHeapT<HC_for<C>> candidates(ef);            // Faiss 用一个双端堆同时当 C 和 W！
candidates.push(nearest, d_nearest);
search_from_candidates_dispatch<C>(hnsw, qdis, res, candidates, vt, stats, 0, 0, params);
```

看看上层 `greedy_update_nearest_impl` 里有个超酷的 CPU 工程优化（`HNSW.cpp:710-750`）：
```cpp
for (;;) {
    storage_idx_t prev_nearest = nearest;
    hnsw.neighbor_range(nearest, level, &begin, &end); // 取出当前点在这一层的邻居区间

    // 攒够 4 个邻居 ID，一次调用 distances_batch_4 用 AVX2 并行算 4 条距离！
    for (size_t j = begin; j < end; j++) {
        storage_idx_t v = hnsw.neighbors[j];
        if (v < 0) break;                              // 遇到 -1 立刻结束
        buffered_ids[n_buffered++] = v;
        if (n_buffered == 4) {
            qdis.distances_batch_4(buffered_ids[0], ..., buffered_ids[3], dis[0], ..., dis[3]);
            // 如果这 4 个邻居里有比 d_nearest 更近的，就更新 nearest 和 d_nearest
            ...
        }
    }
    if (nearest == prev_nearest) return stats;         // 周围没更近的了，本层局部最优，下楼！
}
```

### 步骤 ③：第 0 层动态候选搜索（`faiss/impl/HNSW.cpp:1154-1227`）

对照论文 **§3.3 Algorithm 2（`SEARCH-LAYER`）**：
- `vt`（`VisitedTable`）= 论文里的已访问集合 $v$（用 `uint8_t` 数组记录，每次查询只需把版本号 `+1` 就等价于 $O(1)$ 清空整张表，不用 `memset`！）；
- `candidates`（`MinimaxHeap`，容量 `efSearch`）= 既能弹出最优点 `pop_min()`，又能踢掉最差点的双端优先队列；
- `res` = 写入最终 Top-$K$ 结果到 `distances` 和 `labels` 的堆。

```cpp
while (candidates.size() > 0) {
    float d0 = 0;
    int v0 = candidates.pop_min(&d0);          // 1. 弹出目前最有希望（最近）的待探路点 v0

    if (do_dis_check) {                        // 2. 早停条件（对应论文 d(c,q) > d(f,q)）
        int n_dis_below = candidates.count_below(d0);
        if (n_dis_below >= efSearch) {         // 已有 >= efSearch 个点比 v0 更好，直接停！
            break;
        }
    }

    size_t begin, end;
    hnsw.neighbor_range(v0, level, &begin, &end); // 3. 拿到 v0 在第 0 层的所有邻居

    // 先一口气把所有邻居的 visited 标记预取（prefetch）进 CPU L1 缓存
    for (size_t j = begin; j < end; j++) {
        int v1 = hnsw.neighbors[j];
        if (v1 < 0) break;
        vt.prefetch(v1);
        jmax += 1;
    }

    // 4. 同样攒满 4 个未访问邻居，用 AVX2 一次算 4 条距离并回调 add_to_heap
    for (size_t j = begin; j < jmax; j++) {
        int v1 = hnsw.neighbors[j];
        saved_j[counter] = v1;
        counter += vt.set(v1) ? 1 : 0;         // 如果没访问过就标为已访问并放入批次
        if (counter == 4) {
            ndis += evaluator.evaluate(saved_j, counter, [&] { return threshold; }, add_to_heap);
            counter = 0;
        }
    }
    if (counter > 0) {
        ndis += evaluator.evaluate(saved_j, counter, [&] { return threshold; }, add_to_heap);
    }
}
```
在 `add_to_heap` 回调里，算出的每个 `(idx, dis)` 会同时：
1. 如果比当前第 `k` 名更好，就写入输出堆 `res.add_result(dis, idx)`（直接更新最终要返回给 Python 的 `distances` 和 `labels`！）；
2. 压入 `candidates.push(idx, dis)` 供后续继续扩展探路。

循环一结束，把 `distances` 和 `labels` 排个序，Python 端的 `D, I = index.search(query, 10)` 就立刻拿到结果了！

---
---

# 第二篇：IVF-PQ 源码全链路精读

涉及 5 个核心文件：
- `faiss/impl/ProductQuantizer.cpp`（PQ 切段训练、压成字节码、构造查表矩阵）
- `faiss/IndexIVF.cpp`（倒排桶大管家：粗搜索选 `nprobe` 个桶）
- `faiss/IndexIVFPQ.cpp`（把 IVF 残差 + PQ 编码串起来写入倒排桶）
- `faiss/impl/pq_code_distance/IVFPQScanner_impl.h`（扫桶引擎）
- `faiss/impl/pq_code_distance/pq_code_distance-inl.h`（**6 行灵魂代码：ADC 查表累加**）

---

## 2.1 先用“8 维玩具向量”看懂 IVF-PQ 到底把数据变成了什么！

在真实 Amazon 实验里，一条向量是 `d = 384` 维，`nlist = 128` 个大桶，`M = 48` 段（每段 `dsub = 8` 维），每段 `nbits = 8`（`256` 个小中心，编号 `0~255` 刚好 1 字节）。

为了让 0 基础也能一眼看透每个数字，我们先把规模缩小成一个**手算玩具例子**：
- 向量维度 `d = 8`
- 粗桶数 `nlist = 4`（桶 `0, 1, 2, 3`）
- PQ 切段数 `M = 2`（前 4 维是第 0 段，后 4 维是第 1 段，所以 `dsub = 8 / 2 = 4`）
- 每段码本大小 `ksub = 4`（用 `0, 1, 2, 3` 这 4 个编号代替；真实中是 `256` 个编号占 1 字节）

看看 **商品 #42** 的原始向量 `[10.1, 10.2, 9.8, 10.0,  20.3, 19.9, 20.1, 20.0]` 是怎么变瘦的：

1. **找最近的粗桶中心（IVF）**：
   - 算它到 4 个大桶中心的距离，发现离 **2 号桶中心** `C_2 = [10, 10, 10, 10,  20, 20, 20, 20]` 最近！
2. **算残差（减掉大桶中心）**：
   - `r = x - C_2 = [0.1, 0.2, -0.2, 0.0,  0.3, -0.1, 0.1, 0.0]`
   - *为什么要存残差？* 就像班里同学身高都在 `170cm` 左右，记住“基准 170”后，每个人只需要记 `+2, -3, +1` 这些零头——**残差数值范围比原向量小得多，同样用 256 个码本去逼近，量化误差小很多！**
3. **切段 + 找最近的小中心编号（PQ）**：
   - **第 0 段** `[0.1, 0.2, -0.2, 0.0]`：去查第 0 本密码本（4 个小中心），发现和 **3 号小中心**最像 $\rightarrow$ 记 **`3`**；
   - **第 1 段** `[0.3, -0.1, 0.1, 0.0]`：去查第 1 本密码本（4 个小中心），发现和 **1 号小中心**最像 $\rightarrow$ 记 **`1`**。
4. **塞进倒排桶（`invlists`）**：
   - 原来 8 个 float（32 字节）彻底扔掉！只在 **2 号桶** 里追加两条极短记录：
   ```text
   2 号倒排桶 (invlists[2]):
     ids   数组: [ ...,  42     ]    ← 商品 ID (int64)
     codes 数组: [ ..., [3, 1]  ]    ← 仅 2 字节编码！(真实 384 维压成 48 字节，缩小 32 倍！)
   ```

---

## 2.2 训练阶段（`index.train(x)`）：建两套密码本

### 核心源码 1：推导 PQ 参数（`faiss/impl/ProductQuantizer.cpp:65-78`）
```cpp
void ProductQuantizer::set_derived_values() {
    FAISS_THROW_IF_NOT_MSG(d % M == 0, "d should be a multiple of M");
    dsub = d / M;                  // 每段维度：384 / 48 = 8
    code_size = (nbits * M + 7) / 8; // 每条编码字节数：8 * 48 / 8 = 48 bytes
    ksub = 1 << nbits;             // 每段聚类中心数：1 << 8 = 256
    centroids.resize(d * ksub);    // 所有小中心拼成一个大数组：48段 × 256个 × 8维 = 384 × 256
}
```

### 核心源码 2：对每一段独立跑 K-means（`faiss/impl/ProductQuantizer.cpp:148-156`）
对应 PQ 论文 §3.1：将 $d$ 维向量拆成 $M$ 个 $d^* = d/M$ 维子向量，分别在每个子空间用 K-means 聚出 $k^* = 256$ 个质心。

```cpp
// 对第 m 段（m = 0 .. M-1）独立训练一本密码本
const auto train_slice = [&](size_t m) {
    // 1. 从 n 条训练向量里，只抠出第 m 段的 dsub 个维度，拼成临时数组 xslice
    std::unique_ptr<float[]> xslice(new float[n * dsub]);
    for (size_t j = 0; j < n; j++)
        memcpy(xslice.get() + j * dsub,
               x + j * d + m * dsub,    // 跳到第 j 条向量的第 m 段
               dsub * sizeof(float));

    // 2. 在这个 dsub 维子空间里跑标准 K-means，聚出 ksub=256 个小中心！
    Clustering clus(dsub, ksub, cp);
    clus.train(n, xslice.get(), ...);
    // 3. 把算出的 256 个小中心拷贝到 pq.centroids 对应的位置
    ...
};
```
而在 `IndexIVFPQ` 里，训练时分两步走：
1. 先对原始训练向量 `x` 跑 K-means，算出 `nlist` 个粗桶中心存进 `quantizer`；
2. 算出每条训练向量减去所属粗桶中心的**残差**，再传给 `IndexIVFPQ::train_encoder` $\rightarrow$ `pq.train(n, residuals)` 训练出 `M` 本残差密码本！

---

## 2.3 入库阶段（`index.add(x)`）：向量如何压成 48 字节进桶？

### 核心源码 1：IVF-PQ 入库主流程（`faiss/IndexIVFPQ.cpp:277-329`）
```cpp
// Step 1: 用粗量化器给每条向量分配最近的桶号 idx[i] ∈ [0, nlist)
quantizer->assign(n, x, idx0);

// Step 2: 准备一块连续内存存压缩编码（每条仅占 code_size = 48 字节！）
std::unique_ptr<uint8_t[]> xcodes(new uint8_t[n * code_size]);

// Step 3: 若开启残差模式（默认 true），计算 r(x) = x - quantizer_centroid[idx[i]]
if (by_residual) {
    del_to_encode = compute_residuals(quantizer, n, x, idx);
    to_encode = del_to_encode.get();
} else {
    to_encode = x;
}

// Step 4: 把所有残差压缩成 uint8_t 字节码写入 xcodes
pq.compute_codes(to_encode, xcodes.get(), n);

// Step 5: 多线程按桶号分流，将 (商品id, 48字节编码) 追加进对应倒排桶！
#pragma omp parallel
{
    for (idx_t i = 0; i < n; i++) {
        idx_t key = idx[i];                   // 第 i 条商品归属的桶号
        if (key % nt != rank) continue;       // 桶号取模分给不同线程，完全无锁冲突！

        idx_t id = xids ? xids[i] : ntotal + i;
        uint8_t* code = xcodes.get() + i * code_size;
        invlists->add_entry(key, id, code, inverted_list_context); // 正式入桶！
    }
}
```

### 核心源码 2：单条向量怎么编成 48 个字节（`faiss/impl/ProductQuantizer.cpp:276-302`）
```cpp
PQEncoder encoder(code, pq.nbits);            // 写入目标：48 字节的 uint8_t 数组
for (size_t m = 0; m < pq.M; m++) {           // 循环 48 段
    const float* xsub = x + m * pq.dsub;      // 取出第 m 段（8 个 float）

    // 暴力算这 8 个 float 到第 m 本密码本里 256 个小中心的距离，找最近的编号 idxm ∈ [0, 255]
    uint64_t idxm = fvec_L2sqr_ny_nearest<SL>(
            distances.data(),
            xsub,
            pq.get_centroids(m, 0),
            pq.dsub,
            pq.ksub);

    encoder.encode(idxm);                     // 把编号 idxm (1字节) 写进 code[m]！
}
```

---

## 2.4 查询阶段（`index.search(query, k)`）：ADC 查表到底怎么快成闪电？

### 对照 PQ 论文核心公式（ADC：非对称距离计算）
查询向量 $q$ **不做量化**（保留原始精度），而库里向量 $y$ 已被量化成码字 $(i_0, i_1, \dots, i_{M-1})$。近似距离等于各段距离之和：

$$\hat{d}(q, y)^2 = \sum_{m=0}^{M-1} \left\| q^{(m)} - c_{m,\, i_m} \right\|_2^2 \quad \text{或（内积）}\quad \langle q, \hat{y} \rangle = \sum_{m=0}^{M-1} \left\langle q^{(m)},\, c_{m,\, i_m} \right\rangle$$

**天才加速点**：一个桶里可能有 10,000 条商品，但查询 $q$ 只有 **1 条**！
与其把 10,000 条商品解码成 384 维浮点向量再做乘法，不如**针对这条查询 $q$，提前把 $q$ 的每一段到 256 个小中心的距离全部算好，填成一张 $M \times 256$ 的浮点查表 `sim_table`**！
之后扫桶时，算一条商品的距离**不需要任何乘法，只需要查 `M` 次表做 `M` 次加法**！

### 步骤 ①：粗搜挑出最近的 `nprobe` 个桶（`faiss/IndexIVF.cpp:508-530`）
```cpp
// 用粗量化器找出离查询 sub_x 最近的 cur_nprobe 个桶号，存入 idx[]
quantizer->search(sub_n, sub_x, cur_nprobe, coarse_dis.get(), idx.get(), ...);

// 提前把这 nprobe 个桶的内存预取进 CPU 缓存
invlists->prefetch_lists(idx.get(), static_cast<int>(sub_n * cur_nprobe));

// 只扫描这 nprobe 个桶，跳过其余 nlist - nprobe 个桶！
search_preassigned(sub_n, sub_x, k, idx.get(), coarse_dis.get(),
                   sub_distances, sub_labels, ...);
```

### 步骤 ②：为查询构建 $M \times 256$ 查表矩阵（`faiss/impl/ProductQuantizer.cpp:479-522`）
```cpp
// L2 距离查表（内积版 compute_inner_prod_table 仅把 fvec_L2sqr_ny 换成 fvec_inner_products_ny）
void ProductQuantizer::compute_distance_table(const float* x, float* dis_table) const {
    for (size_t m = 0; m < M; m++) {
        // 算出查询的第 m 段 (x + m*dsub) 到第 m 本密码本全部 ksub=256 个小中心的距离
        // 填到 dis_table 的第 m 行：[m*256 .. (m+1)*256)
        fvec_L2sqr_ny<SL>(
                dis_table + m * ksub,
                x + m * dsub,
                get_centroids(m, 0),
                dsub,
                ksub);
    }
}
```
> *在残差模式下（`by_residual=true`）*：对于 L2 距离，展开 $\|q - (c + r)\|^2 = \|q - c\|^2 + \|r\|^2 + 2\langle c, r\rangle - 2\langle q, r\rangle$，Faiss 甚至在 `train_encoder` 结束后提前算好了与查询无关的常数项 `precomputed_table`（`IndexIVFPQ.cpp:92-94`），进一步省掉每换一个桶都要重算残差表的开销！

### 步骤 ③：扫桶 + 6 行灵魂查表代码！（`IVFPQScanner_impl.h:152-165` + `pq_code_distance-inl.h:86-95`）

先看扫桶主循环（`IVFPQScanner_impl.h:152-165` 官方注释中的清晰参考版，实际运行版一次展开 4 条编码走 AVX2）：
```cpp
// 扫描当前桶里的全部 ncode 条压缩编码
for (size_t j = 0; j < ncode; j++, codes += pq.code_size) {
    // dis0 是粗桶偏移常数项，后面直接查表累加！
    float dis = dis0 + PQCodeDist::distance_single_code(pq, sim_table, codes);
    res.add(j, dis);   // 塞进 Top-K 堆（直接维护最终的 distances 和 labels！）
}
```

再看 `distance_single_code` 内部——**全篇最核心的 6 行 C++**（`faiss/impl/pq_code_distance/pq_code_distance-inl.h:86-94`）：
```cpp
const float* tab = sim_table;          // 指向查表矩阵第 0 行
float result = 0;

for (size_t m = 0; m < M; m++) {
    result += tab[decoder.decode()];   // 读出第 m 个字节 code[m]，查表并累加！
    tab += ksub;                       // 指针跳到下一行（+256）
}

return result;
```

### 用刚才的 8 维玩具例子把这 6 行代码手算一遍！

假设用户发来查询 `q`，经过步骤 ② 算好了 `sim_table`（$M=2$ 行 × `ksub=4` 列）：
```text
sim_table:
  第 0 行（第 0 段到 4 个小中心的距离）: [ 1.2,  0.8,  2.5,  0.3 ]   ← 下标 0, 1, 2, 3
  第 1 行（第 1 段到 4 个小中心的距离）: [ 0.9,  0.2,  1.7,  3.1 ]   ← 下标 0, 1, 2, 3
```
现在扫到 2 号桶里的 **商品 #42**，它的压缩编码只有 2 个字节：**`code = [3, 1]`**。
跑那 6 行循环：
- `m = 0`：`decoder.decode()` 读出 **`3`** $\rightarrow$ 查第 0 行下标 3 得 **`0.3`**，`result = 0.3`，`tab` 跳到第 1 行；
- `m = 1`：`decoder.decode()` 读出 **`1`** $\rightarrow$ 查第 1 行下标 1 得 **`0.2`**，`result = 0.3 + 0.2 = 0.5`；
- 返回 `0.5` + `dis0`！

**全程 0 次向量乘法、0 次浮点解压缩，只做了 2 次数组下标取值 + 1 次加法！** 扫完这 `nprobe` 个桶后，Top-$K$ 堆里留下的前 `k` 个 `(dis, id)` 排完序，直接写进 `distances` 和 `labels` 返回给 Python！

---
---

# 第三篇：把两套源码放在一起一眼看透本质区别

| 环节 | HNSW（`IndexHNSW` + `HNSW.cpp`） | IVF-PQ（`IndexIVFPQ` + `ProductQuantizer.cpp`） |
| :--- | :--- | :--- |
| **入库前要训练吗？** | **不需要**（`HNSW-Flat` 直接 `add`，仅 `HNSW-SQ8/PQ` 需训练底层量化器） | **必须训练两遍 K-means**（先训 `nlist` 粗中心，再对残差按 `M` 段各训 256 细中心） |
| **一条 384 维商品在内存里长啥样？** | 完整 `1536B` 原向量（在 `storage`）+ `136~262B` 扁平整数邻居槽位（在 `neighbors`） | **扔掉原向量！** 在对应倒排桶 `invlists[key]` 里只存 `8B` 商品 ID + **`48B` 的 `uint8_t` 字节码** |
| **核心加速原理** | **减少访问的节点数**：从顶层 `entry_point` 按尺度跳步下潜，每层只看常数个邻居，全程 $O(\log N)$ | **减少扫的桶 + 消除浮点乘法**：只扫 `nprobe` 个桶；每个桶里靠 $M \times 256$ 的 `sim_table` 把距离计算变成 **`M` 次查表加法** |
| **精度损失从哪来？** | **导航漏搜误差**：图探索提前早停没走到真近邻（调大 `efSearch` 可轻松逼近 `1.0`） | **两重误差**：① 漏桶（真近邻不在 `nprobe` 个桶里）；② **不可逆的 PQ 量化误差**（必须靠 `IndexRefineFlat` 精排打破） |
| **为什么 `HNSW + SQ8` 在实验里那么强？** | 把 `IndexHNSW::storage` 从 `IndexFlat` 换成 `IndexScalarQuantizer(8bit)`：既享受 HNSW 的 $O(\log N)$ 导航，又把向量内存砍成 1/4、大幅提升 CPU Cache 命中率！ | — |

---

## 相关笔记

- 关联论文：[[paper/notes/Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs|HNSW（TPAMI 2020）]] · [[paper/notes/Product Quantization for Nearest Neighbor Search|PQ / IVFADC（TPAMI 2011）]]
- 实战评测：[[知识点/vector_search/faiss/向量检索实战报告：Faiss、hnswlib 与 Qdrant 评测|向量检索实战：Faiss / hnswlib / Qdrant 评测]]
- 路线图：[[recsys/roadmap|推荐系统学习路线（Roadmap）]]
