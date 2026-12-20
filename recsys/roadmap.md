---
title: 推荐系统学习路线（Roadmap）
tags:
  - 推荐系统
  - Roadmap
  - MOC
updated: 2026-12-17
---

# 推荐系统 Roadmap

> [!info] 说明
> 基于王树森《工业界的推荐系统》整理的知识点索引地图，点击链接可直达对应笔记或章节。

## 一、推荐系统基础

总览笔记：[[01_Basics_01-03_推荐系统基础|推荐系统基础（01–03）]]

- [[01_Basics_01-03_推荐系统基础#一、推荐系统的基本概念与评价指标（Basics 01）|评价指标与上线流程（01）]]：用户转化漏斗、消费指标、北极星指标（DAU/留存/消费/发布）及离线→小流量→全量上线流程。
- [[01_Basics_01-03_推荐系统基础#二、推荐系统链路（Basics 02）|推荐系统四级链路（02）]]：召回 → 粗排 → 精排 → 重排漏斗架构、多路召回、多目标打分与重排多样性。
- [[01_Basics_01-03_推荐系统基础#三、A/B 测试（Basics 03）|A/B 测试与实验机制（03）]]：随机分桶、同层互斥/不同层正交、Holdout 部门考核与推全反转实验。

---

## 二、召回（Retrieval）

### 协同过滤召回

- [[02_Retrieval_01_基于物品的协同过滤ItemCF|ItemCF（01）]]：利用“用户历史兴趣 × 物品相似度”预估兴趣，包含受众重合与余弦相似度推导、离线双索引与线上查表召回。
- [[02_Retrieval_02_Swing召回通道|Swing（02）]]：仅改动 ItemCF 物品相似度，通过用户对行为重合度降权抑制微信群/小圈子虚假相似，附与 ItemCF 对比。
- [[02_Retrieval_03_基于用户的协同过滤UserCF|UserCF（03）]]：基于相似网友推荐，引入 User-IIF 降低热门物品权重，含 `用户→用户` / `用户→物品` 双索引及与 ItemCF 对比。

### 向量召回：双塔模型

总览笔记：[[02_Retrieval_06-09_双塔模型|双塔模型合集（06–09）]]

- [[02_Retrieval_06-09_双塔模型#一、双塔模型：架构与训练（Retrieval 06）|模型架构与训练（06）]]：用户塔/物品塔独立编码与余弦相似度，Pointwise/Pairwise/Listwise 训练范式，以及前期拼接网络不适用于召回的原因。
- [[02_Retrieval_06-09_双塔模型#二、双塔模型：正负样本（Retrieval 07）|正负样本与纠偏（07）]]：全库 $0.75$ 次方简单负采样、Batch 内负样本与 LogQ 纠偏、困难负样本混合配比，以及曝光未点击为何召回禁用。
- [[02_Retrieval_06-09_双塔模型#三、双塔模型：线上召回和更新（Retrieval 08）|线上召回与更新（08）]]：离线物品向量库 ANN 检索 + 线上现算用户向量，每日全量更新（shuffle）与白天增量更新（仅 ID Embedding）协同。
- [[02_Retrieval_06-09_双塔模型#四、双塔模型 + 自监督学习（Retrieval 09）|双塔 + 自监督学习（09）]]：物品侧对比学习与互信息关联特征遮挡（CFM），联合训练提升长尾与新物品表征。

### 召回经典论文精读

专题索引：[[paper/推荐系统召回|推荐系统召回论文索引]] · [[paper/向量检索|向量检索论文索引]]

- [[paper/notes/Product Quantization for Nearest Neighbor Search|PQ / IVFADC（TPAMI 2011）]]：倒排文件 + 乘积量化（IVF-PQ）开山之作，通过子空间笛卡尔积量化、非对称查表距离（ADC）与粗聚类残差编码支撑十亿级低内存向量检索。
- [[paper/notes/Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs|HNSW（TPAMI 2020）]]：向量检索内存图索引标杆，通过跳表式多层尺度分离与启发式选边实现近似 $O(\log N)$ 高召回近邻搜索。
- [[paper/notes/Sampling-Bias-Corrected Neural Modeling for Large Corpus Item Recommendations|Sampling-Bias-Corrected Two-Tower（RecSys 2019）]]：YouTube 双塔召回工业经典，提出无固定词表流式频率估计 + Batch Softmax $\log Q$ 纠偏与顺序流式训练。
- [[paper/notes/Mixed Negative Sampling for Learning Two-tower Neural Networks in Recommendations|Mixed Negative Sampling / MNS（WWW 2020）]]：Google Play 双塔负采样续作，混合批内正样本流与全库索引均匀负样本流以缓解曝光选择偏差。

### 向量检索工程实战与源码精读

- [[知识点/vector_search/faiss/向量检索实战报告：Faiss、hnswlib 与 Qdrant 评测|向量检索实战：Faiss / hnswlib / Qdrant 评测]]：基于 Amazon Reviews 2023 的 CPU 端到端压测，复现 PQ 量化天花板、OPQ 与精排收益、HNSW-SQ8 权衡、Tombstone 逻辑删除退化、Qdrant 过滤检索与并发分析，附 4 个实验脚本代码拆解。
- [[知识点/vector_search/faiss/Faiss 核心源码零基础精读：HNSW 与 IVF-PQ 全链路|Faiss 核心源码精读：HNSW 与 IVF-PQ 全链路]]：对照两篇论文从零精读 `IndexHNSW.cpp` / `HNSW.cpp` 与 `IndexIVFPQ.cpp` / `ProductQuantizer.cpp` / `IVFPQScanner`，含内存布局图、核心 C++ 源码、公式映射与手算示例。

### 召回待补充

- [ ] 离散特征处理（04）
- [ ] 矩阵补充（05）
- [ ] Deep Retrieval 召回（10）
- [ ] 其它召回通道（11）
- [ ] 曝光过滤（12）

---

## 三、后续路线（待整理）

- [ ] **排序（Rank）**：多目标排序模型、MMoE、预估分数融合、播放时长建模、推荐特征、粗排三塔模型
- [ ] **交叉结构（Cross）**：FM、DCN、LHUC、SENet & FiBiNET
- [ ] **用户行为序列（LastN）**：行为序列特征、DIN、SIM
- [ ] **多样性与重排（Rerank）**：多样性度量、MMR、规则约束、DPP
- [ ] **物品冷启动（ColdStart）**：评价指标、冷启动召回、聚类召回、Look-Alike、流量调控、冷启动 A/B
- [ ] **涨指标的方法（Improvement）**：召回、排序、多样性、特殊人群、交互行为优化
