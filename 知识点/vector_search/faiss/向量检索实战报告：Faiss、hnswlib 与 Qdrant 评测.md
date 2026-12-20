---
title: 向量检索实战报告：Faiss、hnswlib 与 Qdrant 评测
tags:
  - vector-search
  - faiss
  - hnsw
  - ivf-pq
  - qdrant
  - recsys
updated: 2026-12-17
---

# 向量检索实战报告：结果讲解、代码原理与 Faiss 源码导览

> [!info] 实验环境与产物位置（`vinay@172.20.10.7`）
> - **实验目录**：`/media/vinay/Data/myFile/sharing_files/from_ubuntu/vector_search`
> - **Faiss 源码已克隆至**：`/media/vinay/Data/myFile/sharing_files/from_ubuntu/vector_search/faiss`
> - **数据规模**：Amazon Reviews 2023 `Electronics`（`10,000` 入库向量 + `300` 查询向量，`BAAI/bge-small-en-v1.5` 384 维 float32，L2 归一化）
> - **硬件**：AMD Ryzen 7 4800H（16 核 AVX2 + FMA）、15 GiB RAM，全程纯 CPU 运行

---

## 一、实验结果展示与深度讲解

### 1. Faiss 8 组索引对比：Recall–延迟帕累托前沿

![Faiss Recall@10 vs 平均查询延迟（对数横轴，越靠左上角越优）](./images/faiss_recall_latency.png)

这张图直接复现了 **PQ (TPAMI 2011)** 与 **HNSW (TPAMI 2020) 图 13 / 图 15** 的全部核心现象：

1. **绿色（`IVF128-PQ48`）与红色（`OPQ48+IVF128-PQ48`）两条“死线” = 量化误差天花板**：
   - 无论你把搜索桶数 `nprobe` 从 `1` 一路拉满到 `128`（相当于把全库 100% 桶都扫一遍，延迟涨了 10 倍到 `0.34 ms`），绿线死死卡在 **`0.7163`**、红线死死卡在 **`0.7497`**，再也上不去！
   - 原因：PQ 把 384 维浮点向量压缩成 48 字节的码本编号，丢失的精度无法靠多搜桶找回。
   - **OPQ 旋转的价值**：红线整条比绿线高出 **+3.3 个百分点**（`0.7163 → 0.7497`），因为 OPQ 先做了一次正交旋转，让切分后的 48 个子空间方差分布更均匀，降低了量化失真（代价是训练耗时从 `21.6s` 翻倍到 `42.2s`）。
2. **紫色（`IVF128-PQ48+Refine(10x)`）= 打破 PQ 天花板的工业解法**：
   - 用 PQ 粗筛出前 `10 × 10 = 100` 个候选，再用完整 float32 原向量重排选出 Top-10，Recall@10 瞬间从 `0.716` 飙升到 **`0.9957`**！
   - *图上小细节*：紫线左端有一个微小的 V 形折返，是因为 `nprobe=1`（`0.057 ms`）和 `nprobe=2`（`0.054 ms`）在微秒级有轻微系统抖动，画图按延迟排序把 `nprobe=2` 排在了左边。
3. **左上角绝对王者：HNSW 家族（棕 / 粉 / 灰）**：
   - `HNSW32-Flat`（粉线）在 `efSearch=16`、仅 **`0.045 ms`**（单线程 QPS `21,347`）就达到 **`0.9807`** 召回；`efSearch=32`（`0.066 ms`）达 **`0.9930`**，比精确暴搜 `Flat`（`0.758 ms`）快 **11–17 倍**。
   - **最惊艳的是灰线 `HNSW32-SQ8`**（HNSW 图导航 + 8-bit 标量量化）：在 **`0.033 ms`** 就冲到 **`0.9763`** 召回，比纯 float32 的 `HNSW32-Flat` **还快**（因为 8-bit 向量占内存带宽更少、CPU L2/L3 缓存命中率更高！），高召回也能达到 **`0.9923`**。

---

### 2. 索引体积对比：内存账算得清清楚楚

![Faiss 8 组索引序列化体积对比](./images/faiss_memory_compare.png)

| 索引类型 | 序列化体积 | 相对原向量 | 核心组成拆解 |
| :--- | :---: | :---: | :--- |
| `Flat (Exact)` | `14.7 MB` | `1.00x` | $10000 \times 384 \times 4\text{ bytes} = 14.65\text{ MB}$ 纯原向量 |
| **`IVF128-PQ48`** | **`1.1 MB`** | **`0.075x`（压缩 13 倍）** | 每条向量仅 `48 bytes` 编码（0.46 MB）+ PQ 码本与倒排结构 |
| `OPQ48+IVF128-PQ48` | `1.7 MB` | `0.11x` | 比上者多一个 $384 \times 384$ 旋转矩阵（`0.56 MB`） |
| `IVF128-PQ48+Refine(10x)` | `15.8 MB` | `1.07x` | `1.1 MB` PQ 索引 + `14.7 MB` 精排原向量（生产中常把原向量放 SSD） |
| `HNSW16-Flat` | `16.0 MB` | `1.09x` | `14.7 MB` 原向量 + **`1.3 MB` 图边表（≈ 136 bytes/对象）** |
| `HNSW32-Flat` | `17.2 MB` | `1.17x` | `14.7 MB` 原向量 + **`2.5 MB` 图边表（≈ 262 bytes/对象）** |
| **`HNSW32-SQ8`** | **`6.3 MB`** | **`0.43x`（省 63%）** | 8-bit 向量 `3.7 MB`（原向量 1/4）+ `2.5 MB` 图边表 |

> [!tip] 印证 HNSW 论文 §4.2.3 内存公式
> 原论文算出的纯索引结构（不含原向量）开销为 **60–450 bytes/对象**；我们在 Amazon 数据上实测 `M=16` 为 **136 bytes/对象**、`M=32` 为 **262 bytes/对象**，严丝合缝落在论文理论区间内！

---

### 3. `hnswlib` 三联专项实验：验证 HNSW 的架构特性与工程死穴

![hnswlib 三组深度实验：流式顺序插入 / M 与 efConstruction 权衡 / Tombstone 逻辑删除退化](./images/hnswlib_analysis.png)

1. **左图（Exp A：随机打乱插入 vs. 按类目+价格排序插入）**：
   - 蓝线和橙线**几乎完全重合**（`ef=64` 时 Recall@10 为 `0.9957` vs `0.9937`，延迟 `0.099 ms` vs `0.095 ms`）。
   - **结论**：直接验证了论文 §3.1——HNSW 靠“每个节点独立随机抽签决定层高”构造长程边，完全摆脱了单层 NSW 对全局随机 shuffle 的依赖，**真正支持业务数据流式实时写入**。
2. **中图（Exp B：$M$ 与 `efConstruction` 的三方权衡）**：
   - 对比橙线（`M=16, efC=40`，建库 `0.09s`，`16.1 MB`）和绿线（`M=16, efC=200`，建库 `0.44s`，`16.1 MB`）：**索引体积分毫不差，但绿线整条位于橙线左上方**！印证论文 Table 3——调大 `efConstruction` 不增加一丁点内存，是用建库时间换更高质量的图连通性。
   - 1 万条规模下蓝线（`M=8`）在低延迟端显得很快，是因为数据小、度数少导致单步算得少；但当规模放大到 50 万–100 万条时，`M=16 / 32` 会在高召回区反超 `M=8`。
3. **右图（Exp C：Tombstone 逻辑删除退化——线上推荐系统大坑！）**：
   - 调用 `mark_deleted()` 模拟商品不断下架（删掉 `0% → 30% → 50% → 70%`），在同样 `ef=32` 下：
     - 存活商品少了 70%，但查询延迟反而从 **`0.074 ms → 0.097 ms → 0.123 ms → 0.177 ms`（慢了 2.4 倍）**；
     - `ef=128` 延迟从 **`0.183 ms → 0.442 ms`（同样慢了 2.4 倍）**！
   - **原因**：`mark_deleted` 只是打上“墓碑标记（Tombstone）”而不真正删节点拆边。查询遍历图时，必须不断跳进这些“死节点”再往外找活邻居才能凑够 `ef` 个有效候选。所以工业界高换手率物料库（电商/短视频）必须配合**定期重建（Compaction）或局部重连**。

---

### 4. Qdrant 向量数据库实战：量化精排、过滤检索与并发压测

![Qdrant Filtered ANN 三档过滤通过率 & 多线程并发 QPS / P99 延迟](./images/qdrant_filtered_concurrency.png)

1. **全精度纯内存 HNSW vs. `SQ8 (int8)` 量化 + 原向量落盘（`on_disk=True`）+ `rescore` 精排**：
   | Collection 配置 | `ef=64` Recall@10 | Mean Latency | P99 Latency |
   | :--- | :---: | :---: | :---: |
   | `amazon_hnsw_fp32`（纯内存） | `1.0000` | `4.22 ms` | `5.08 ms` |
   | `amazon_hnsw_sq8_disk`（**关精排** `rescore=False`） | **`0.9465`** | `3.99 ms` | `4.78 ms` |
   | `amazon_hnsw_sq8_disk`（**开精排** `rescore=True`） | **`1.0000`** | **`3.79 ms`** | **`4.68 ms`** |
   - **结论**：把原向量赶到 SSD、内存只留 `int8` 量化向量能省下 ~75% 向量内存；纯量化搜会掉 5.3 个百分点召回，但打开 `rescore=True`（2 倍 oversampling 回查原向量重排）就能**无痛拉回 `1.0000` 召回，延迟几乎无增加**！
2. **左图（Filtered ANN 跨三档通过率）**：
   - 无过滤（100%）$\to$ 宽松（`rating>=4.0`，66.7%）$\to$ 中等（`Television & Video`，7.1%）$\to$ 极严（类目+`price<=9.2`，**`0.92%`**，仅 92 个商品满足条件）：
   - 依赖预先建立的 Payload Index，Qdrant 全程保持 **`Recall@10 = 1.0000`**，且在 7.1% 和 0.92% 严格过滤下，P99 延迟反而从 `5.0–5.5 ms` 降到了 **`4.6 ms`**（说明引擎识别出极低通过率，自动走高效过滤路径/局部子集扫描，避免了纯 HNSW 陷入被过滤节点包围的孤岛）。
3. **右图（多线程并发压测）**：
   - 1 线程 `243 QPS (P99 5.2 ms)` $\to$ 4 线程 `390 QPS (P99 15.4 ms)` $\to$ 8 线程 `391 QPS (P99 34.4 ms)` $\to$ 16 线程 `386 QPS (P99 73.7 ms)`。
   - **为什么 4 线程后 QPS 卡在 ~390 且 P99 飙升？** 因为 1 万条数据的向量搜索本身只耗 **~0.1 ms**，而单次 `query_points` 走 **HTTP/1.1 JSON + Python GIL** 光网络序列化开销就要 `~3.8 ms`！高并发压测的瓶颈完全在 Python HTTP 客户端而不是 Qdrant 引擎——生产里通常切 **gRPC（端口 6334）** + **批量查询（`query_batch_points`）** 才能打满 Qdrant 多核吞吐。

---

## 二、4 个实验脚本是怎么运行的？（代码结构逐个拆解）

整体数据流是一条干净的 4 步流水线：**上游一次下载编码落盘，下游 3 个引擎复用同一份 `.npy` / `.parquet` 和 Ground Truth，保证 100% 公平对比**。

```mermaid
flowchart LR
    A["UCSD Amazon 2023\nmeta_Electronics.jsonl.gz"] -->|01_prepare_data.py| B["data/\nbase_vectors.npy\nquery_vectors.npy\ngt_ids.npy\nmetadata.parquet"]
    B -->|02_faiss_benchmark.py| C["results/\nfaiss_benchmark.csv\nfaiss_*.png"]
    B -->|03_hnswlib_experiments.py| D["results/\nhnswlib_experiments.csv\nhnswlib_analysis.png"]
    B -->|04_qdrant_benchmark.py| E["Docker Qdrant :6333\nresults/qdrant_*.png"]
```

### 1. `01_prepare_data.py`（数据流式获取 + 编码 + Ground Truth）
- **`stream_amazon_meta()`**：直接用 Python 标准库 `urllib.request` + `gzip.GzipFile` 打开 UCSD 的 `.jsonl.gz` 压缩流，**边下载边按行解压解析**，凑够 `num_base + num_queries` 条有效商品就立刻断开连接——不用把 1.3 GB 整文件全下完，3 秒拉完 1 万条。
- **`build_text()` & `parse_price()`**：把 `title + categories + features` 拼成不超过 512 字符的商品描述文本，同时把 `price`、`average_rating`、`sub_category` 清洗成标准数值/字符串，供后面 Qdrant 过滤和 hnswlib 排序用。
- **`encode_texts()`**：脚本开头先注入 `os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")` 避免 HuggingFace 超时，再调用 `fastembed.TextEmbedding("BAAI/bge-small-en-v1.5", threads=12)` 跑 ONNX Runtime CPU AVX2 批量编码；编码完立刻除以 L2 范数（**L2 归一化后，内积 IP 严格等价于余弦相似度**），强转为连续内存 `float32`。
- **`compute_ground_truth()`**：用 `faiss.IndexFlatIP` 暴力算精确 Top-100 最近邻 ID 存成 `gt_ids.npy`，作为后面所有近似算法算 Recall 的唯一标准答案。

### 2. `02_faiss_benchmark.py`（8 组 Faiss 索引工厂化评测）
- **自适应参数**：`choose_nlist(n)` 按 $4\sqrt{N}$ 自动选最合适的 2 的幂桶数（同时保证每桶至少 50 条训练样本）；`choose_pq_m(dim)` 自动找整除 384 的子空间数（选 `48`），因此无论你跑 1 万条还是 50 万条都不用改代码。
- **`build_and_eval()` 统一封装**：
  1. 用 `faiss.index_factory(dim, factory_str, faiss.METRIC_INNER_PRODUCT)` 一行声明各种组合索引（如 `"OPQ48,IVF128,PQ48"`、`"HNSW32,SQ8"`）；若需要精排，则在 `train/add` **之前**用 `faiss.IndexRefineFlat(core)` 包装并设置 `k_factor=10.0`。
  2. 建库阶段切多线程（`omp_set_num_threads(12)`），查询计时阶段锁死单线程（`omp_set_num_threads(1)`），并先跑 100 次 **Warmup 预热**再逐条计时统计 `mean / P50 / P95 / P99` 延迟。
  3. 用 `faiss.write_index` 写临时文件测出精确的索引序列化大小（MB），每测完一组立刻 `del index; gc.collect()` 释放内存，防止 15 GB 机器 OOM。
  4. 用 `faiss.ParameterSpace().set_index_parameter(...)` 统一扫描 `nprobe` 或 `efSearch` 参数网格。

### 3. `03_hnswlib_experiments.py`（3 组 HNSW 深度验证）
- **`exp_a_order()`**：把商品索引分别按“随机排列”和 `meta.sort_values(["sub_category", "price"])` 排序后喂给 `hnswlib.Index(space="ip")`，对比两种建库顺序的 Recall–延迟曲线。
- **`exp_b_params()`**：遍历 `(M=8, efC=100)`、`(16, 40)`、`(16, 200)`、`(32, 200)` 4 组配置，对比建库时间、`.bin` 索引大小与查询曲线。
- **`exp_c_tombstone()`**：建好 `M=16, efC=100` 基础索引后，分阶段调用 `idx.mark_deleted(doc_id)` 逻辑删除 30% / 50% / 70% 的点；每删完一批，用分块矩阵乘法 `queries @ live_vecs.T` 重新算出**仅在剩余存活商品上的精确 Top-10 Ground Truth**，再测 `hnswlib` 查询延迟与召回。

### 4. `04_qdrant_benchmark.py`（Qdrant Docker 服务端生产评测）
- **`recreate_and_upload()`**：通过 `QdrantClient("http://127.0.0.1:6333")` 建两张表：
  - `amazon_hnsw_fp32`：标准纯内存 HNSW；
  - `amazon_hnsw_sq8_disk`：开启 `ScalarQuantization(INT8, always_ram=True)` + `on_disk=True`（原向量落盘）；
  - 两张表都设了 `indexing_threshold=1000` 确保 1 万条也会真正构建 HNSW 索引，并为 `sub_category / average_rating / price` 建好 Payload Index；每批 1000 条 `upsert` 后轮询等待状态变 `green` 且 `indexed >= 90%`。
- **`pick_filter_scenarios()` & `compute_exact_filtered_gt()`**：自动从 `metadata.parquet` 里挑出 3 档通过率条件（宽松 ~67%、中等 ~7%、极严 ~1%），用 NumPy 掩码矩阵乘法算出**精确过滤后的 Ground Truth**，确保过滤召回率严格准确。
- **`eval_concurrency()`**：用 `ThreadPoolExecutor` 启动 1 / 4 / 8 / 16 个并发线程（每线程独立复用一个 `QdrantClient`），共发送 400 次请求统计总 QPS 与 P99。

---

## 三、已下载的 Faiss 源码核心文件导览

Faiss 官方源码已经浅克隆（`--depth 1`）至：
`/media/vinay/Data/myFile/sharing_files/from_ubuntu/vector_search/faiss`

对照你刚读完的两篇论文，建议按下面 6 个核心 C++ 文件直接精读源码：

| 对应论文知识点 | Faiss 核心源码路径（相对于 `vector_search/faiss/`） | 重点看什么函数 / 结构 |
| :--- | :--- | :--- |
| **PQ 码本训练与 ADC 查表距离** | `faiss/impl/ProductQuantizer.cpp` | `train()`（子空间 K-means）、`compute_codes()`、`compute_distance_table()`（查表加速） |
| **IVF-PQ 倒排桶 + 量化检索** | `faiss/IndexIVFPQ.cpp` | `add_core()`（残差编码写入倒排表）、`search_preassigned()`（扫 `nprobe` 个桶 + ADC 查表） |
| **HNSW 核心数据结构与参数** | `faiss/impl/HNSW.h` | `levels`、`offsets`、`neighbors`（看 Faiss 如何用扁平一维连续数组存多层图省内存和提缓存命中！） |
| **HNSW 插入、启发式选边与层内搜索** | `faiss/impl/HNSW.cpp` | `random_level()`（对应 §3.1 抽签）、`shrink_neighbor_list()`（对应 §3.2 Algorithm 4 启发式选边！）、`search_from_candidates()`（对应 §3.3 Algorithm 2！） |
| **HNSW 顶层封装（含 `HNSW+SQ8/PQ`）** | `faiss/IndexHNSW.cpp` | 看 `IndexHNSW` 如何把“图结构”与“底层向量存储 `storage`”解耦——从而无缝组合 `HNSW+Flat`、`HNSW+SQ8`、`HNSW+PQ`！ |
| **粗筛 + 原向量精排** | `faiss/IndexRefine.cpp` | `search()`（先查 `k * k_factor` 个粗排候选，再用 `refine_index` 精算重排） |

---

## 相关笔记

- 关联论文：[[paper/notes/Product Quantization for Nearest Neighbor Search|PQ / IVFADC（TPAMI 2011）]] · [[paper/notes/Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs|HNSW（TPAMI 2020）]]
- 源码精读：[[知识点/vector_search/faiss/Faiss 核心源码零基础精读：HNSW 与 IVF-PQ 全链路|Faiss 核心源码精读：HNSW 与 IVF-PQ 全链路]]
- 路线图：[[recsys/roadmap|推荐系统学习路线（Roadmap）]]
