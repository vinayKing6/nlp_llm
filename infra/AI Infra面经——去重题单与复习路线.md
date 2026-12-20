---
title: AI Infra面经——去重题单与复习路线
date: 2026-11-01
tags:
  - AIInfra
  - 面经
  - 推理优化
  - 分布式训练
  - CUDA
---

# AI Infra面经——去重题单与复习路线

> 基于牛客 **12 篇来源的可见内容**，整理 **73 个复习条目**。按主题合并同义问法，保留不同追问；不是 73 道经核实的完整真题。每条直接链接原帖，作者、时间与范围见 [[AI Infra面经——牛客来源摘记]]。
>
> I11 的引擎实现内容来自作者主动讲项目，相关条目标为“项目主题改写”。I01/I06 附解答未当作正确答案；2023/2024 样本标为基础补充。题目中的架构前提和缩写仍需核验。

## 先按方向选题

| 方向 | 优先章节 | 应准备的证据 |
| --- | --- | --- |
| LLM 推理优化 | A、B、E，加 C/D 相关部分 | 模型与请求负载、KV显存估算、调度和性能对照 |
| GPU/算子开发 | C、G，补 A/E | 参考实现、正确性/精度、kernel profile、形状覆盖 |
| 分布式训练/通信 | D，补 C/E | 状态显存分解、通信路径、最小复现、训练配置 |
| Infra 平台/后端 | F、H，补 B | RPC/数据/资源链路、并发故障与项目源码 |

P0/P1 是整理者复习建议，不是题频统计。Infra 岗位范围较广，不能用一套 CUDA 题替代所有岗位准备。

## 去重题单

来源只支持该行全部或部分主题，多个来源不代表同一道完整题被多次独立问到。编码中的边界、精度和复杂度练习为整理者补充，实际约束以题面为准。

### A. 模型架构与 KV Cache｜推理方向 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF001 | Transformer 相比 MLP 的特点是什么？Attention、FFN 的职责、激活与参数量怎样分析？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF002 | Q/K/V 如何计算与交互？只保留 QK 或 KV 是否可行，为什么？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |
| [ ] | INF003 | MHA、GQA、MLA 与 Hybrid 架构怎样比较计算、缓存及实现代价？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df)、[I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF004 | 原帖 MLA、SFA 与线性注意力分别指什么？明确语境后比较与 GQA 的缓存开销。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF005 | 如何按 batch、序列长度、层数、KV heads 和精度估算 GQA 的 KV Cache 显存？维度要求为整理者练习补充。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF006 | 现有 KV Cache 管理如何适配新注意力架构？长序列与聚合阶段的优化限制怎样解释？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF007 | Mamba/SSM 的 State 保存什么，是否可逆，原帖 Replay 机制指什么？先确认架构和术语。 | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF008 | 投机解码与原帖 DFlash 的原理和目标是什么？先确认对应技术资料。 | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF009 | MTP 如何与自回归生成配合？原帖“半自回归”指什么，不能只凭名词推断并行机制。 | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |

### B. 推理引擎、调度与性能｜推理方向 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF010 | 从模型输入到 token 输出，主要瓶颈在哪？区分 Prefill/Decode 并结合实际 workload 分析。 | [I01](https://www.nowcoder.com/discuss/944282956095320064)、[I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF011 | PagedAttention 解决什么问题？如何解释 KV 块管理与缓存开销？ | [I01](https://www.nowcoder.com/discuss/944282956095320064)、[I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF012 | Continuous Batching、动态不等长请求与调度层怎样配合？I11 为项目主题改写。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |
| [ ] | INF013 | Chunked Prefill 如何实现，如何评估它对 TTFT 的影响？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF014 | 流水线调度优化的动机、延迟预测、序列切割位置与吞吐收益如何说明？如何比较原调度和 MTP 相关方案？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF015 | 为什么做 PD 分离，怎样决定资源配比，并将 Prefill 的 KV 高效传到 Decode 节点？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0)、[I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF016 | Decode 中 CPU/GPU 同步、往返拷贝与空闲间隙怎样定位和优化？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF017 | Router GEMM 如何保证确定性，Split-K 在哪些实现条件下会改变结果？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF018 | Persistent Kernel 在小 M 或动态 shape 下有哪些代价，如何选择路径并降级？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF019 | 离线推理怎样提升吞吐？为什么延迟降低不必然代表吞吐升高，组 batch 后怎样检查随机性？ | [I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729) |
| [ ] | INF020 | 如何判断优化达到瓶颈、验证吞吐收益？I11 的自述提升需复测，不直接引用为效果结论。 | [I06](https://www.nowcoder.com/discuss/904326953174323200)、[I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |
| [ ] | INF021 | 用过哪些推理框架，了解什么模块？结合正文涉及的 vLLM/SGLang 说明选型与实践边界。 | [I01](https://www.nowcoder.com/discuss/944282956095320064) |

### C. CUDA、算子与硬件｜算子方向 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF022 | GPU 的 global/shared、L1/L2 等内存层级如何组织？具体 cache 规格需指定卡与架构。 | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9)、[I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF023 | SIMT 与 block/SM 调度如何理解？原帖“block能否被调度到不同SM”应如何明确执行条件？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF024 | Occupancy 受什么影响，如何控制，并与实际性能比较？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF025 | Shared memory 的 bank conflict 粒度与访问模式是什么，怎样优化？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9)、[I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF026 | float4/向量化全局读写何时有效？对齐、访问模式怎样解释“向量化后没有更快”？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9)、[I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF027 | GEMM 的分块大小受哪些硬件与形状条件限制？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF028 | 分支分歧和指令级并行如何影响性能？ | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF029 | 算子融合的收益、边界和实现难点是什么？如何检查布局、资源压力与数值变化？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I06](https://www.nowcoder.com/discuss/904326953174323200) |
| [ ] | INF030 | 项目访存优化怎样定位并验证？原帖“k散度”算子名称需确认后再讲具体改动。 | [I06](https://www.nowcoder.com/discuss/904326953174323200)、[I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF031 | Triton 与 CUDA 的编程、开发及优化方式怎样比较？原帖拼写作 Trition。 | [I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF032 | Triton 算子出现精度异常时，怎样缩小问题并定位？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF033 | 模型量化、TensorRT/PTQ 的目标与代价如何分析？I06 的金融量化解答不采用。 | [I06](https://www.nowcoder.com/discuss/904326953174323200)、[I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF034 | CUDA 图像预处理、ARM/RK3588 环境与部署链路怎样说明？端侧 CV 样本不能直接外推为 LLM 部署。 | [I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF035 | GPU/NPU 与异构算力适配怎样理解？框架、算子和部署实践分别面临什么问题？ | [I01](https://www.nowcoder.com/discuss/944282956095320064)、[I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF036 | GPU 资源如何管理，弹性扩缩容与资源池化策略怎样选？区分实际经验和作者应对建议。 | [I01](https://www.nowcoder.com/discuss/944282956095320064) |

### D. 分布式训练与通信｜训练方向 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF037 | 分布式训练/推理分别解决哪些问题，代价和适用边界是什么？ | [I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729) |
| [ ] | INF038 | Pipeline Parallel 如何实现，调度优化怎样减轻短板和提升效率？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729) |
| [ ] | INF039 | ZeRO-2/ZeRO-3 的状态分片、显存与通信开销怎样逐项估算？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF040 | AdamW 的参数、梯度、优化器状态分别占多少显存？原帖“4倍”要按精度与实现核算。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF041 | NCCL Ring/Tree AllReduce 的工作方式与延迟/带宽权衡是什么？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF042 | TP 与 CUDA Graph 组合超时，如何用 TP=1、2 与更大规模最小复现，区分触发条件和根因？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF043 | 多卡双方如何判断缓冲区状态？常规路径正常而特定通信路径失败如何排查？ | [I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF044 | 实际训练项目用了哪些 DeepSpeed 功能，自己的改动、配置和结果怎样验证？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |

### E. 框架、编译与引擎实现｜框架方向 P0/P1

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF045 | PyTorch Dispatch 如何选择并执行 kernel？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF046 | torch.compile、Dynamo、Inductor 的工作链路怎样解释？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF047 | CUDA Graph 与编译优化各解决什么问题？组合后的稳定性与收益如何验证？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I03](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) |
| [ ] | INF048 | 项目主题改写：API server 与引擎分离后，异步 scheduler 的职责和请求生命周期怎样组织？ | [I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |
| [ ] | INF049 | 项目主题改写：变长 kernel 中 query_start_loc、flat_input_ids 的布局与边界如何处理？ | [I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |
| [ ] | INF050 | 项目主题改写：static state、state slot/指针和 graph padding 如何配合？这些字段只代表原帖项目语境。 | [I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |

### F. 平台后端与 C/C++ 基础｜按 JD 选择

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF051 | int、指针和 sizeof(数组/指针) 的结果取决于什么平台与类型上下文？ | [I07](https://www.nowcoder.com/discuss/899808901892239360) |
| [ ] | INF052 | 堆与栈的分配、生命周期及使用方式有何区别？ | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49)、[I07](https://www.nowcoder.com/discuss/899808901892239360) |
| [ ] | INF053 | 原帖“MP和read”具体指什么？先确认原题，不直接改成 mmap/read。 | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF054 | 进程间有哪些通信方式，适用场景如何比较？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF055 | Go/Java 如何比较？Spring Bean 的概念与生命周期是什么？ | [I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |
| [ ] | INF056 | gRPC 为何采用二进制编码，与 TCP 等底层通信如何关联？ | [I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |
| [ ] | INF057 | MySQL 联合索引、Redis 分布式锁与高并发系统设计怎样准备？按具体岗位展开。 | [I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729)、[I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |
| [ ] | INF058 | embedding、rerank、HNSW、RAG 分块怎样工作？平台侧如何追到模型生成链路与源码数据结构？ | [I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |

### G. 编码与算子手写｜题面不足时先澄清约束

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF059 | 用 CUDA 实现 Softmax 与 Online Softmax。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF060 | 用 CUDA 实现 RMSNorm。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF061 | 用 CUDA 实现 SwiGLU。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF062 | 手写矩阵转置，明确布局、形状与访存要求。 | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF063 | 手写向量外积。 | [I10](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) |
| [ ] | INF064 | 手写多头注意力；C++编程另题未给完整题面。 | [I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF065 | 口述 CUDA 对一百万个浮点数求和的实现思路。 | [I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |
| [ ] | INF066 | 实现 LRU Cache，解释 O(1) 操作所需的数据结构。 | [I02](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) |
| [ ] | INF067 | 求数组中最长无重复元素子数组的长度。 | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) |
| [ ] | INF068 | 链表表示的两数相加。 | [I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729) |
| [ ] | INF069 | 链表平移/旋转。原帖未给完整限制，先澄清方向与步数。 | [I07](https://www.nowcoder.com/discuss/899808901892239360) |

### H. 项目与岗位表达｜两类共同 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | INF070 | 算法、底层引擎、Infra平台与上层产品的工作重点有什么区别？自己的贡献和兴趣对应哪层？ | [I01](https://www.nowcoder.com/discuss/944282956095320064)、[I09](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) |
| [ ] | INF071 | 如何沿项目源码、类与数据结构解释实现？I11 可用作项目讲解练习，不能等同于逐问实录。 | [I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5)、[I11](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) |
| [ ] | INF072 | AI Coding 怎样用于 Infra 工作，自动优化工具出现后自己的能力与验证责任体现在哪里？ | [I01](https://www.nowcoder.com/discuss/944282956095320064)、[I05](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729)、[I08](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) |
| [ ] | INF073 | 模型部署后还有哪些上线步骤？如何说明环境搭建、性能需求和部署过程？ | [I04](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420)、[I12](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) |

## 整理者建议：把概念变成可验证的准备材料

| 练习 | 产物 | 对应主题 |
| --- | --- | --- |
| 选一个模型，明确 batch/序列/精度，估算并实测 KV 与训练状态显存 | 假设、公式、观测值、误差原因 | A、D |
| 固定模型、硬件、输入输出长度与并发，比较调度配置 | 吞吐、TTFT、每 token 延迟、总延迟及资源占用 | B |
| 选 Softmax/RMSNorm/转置中的一个实现，覆盖多形状与精度 | 正确性对照、误差阈值、基准与 profiler 证据 | C、G |
| 对通信/编译问题缩成最小可复现案例 | 变量、对照配置、日志和根因证据 | D、E |
| 沿一个服务请求追到 scheduler、kernel 或存储 | 调用链与代码位置，明确个人贡献 | E、F、H |

以上是练习方案，**本次未运行这些实验**。性能数字必须带硬件、软件版本、shape、精度、负载、预热与测量方法；原帖自述的加速百分比不代替自己的结果。

### 建议复习顺序

1. 先明确岗位方向，完成模型链路、显存与性能指标的基本叙述。
2. 推理方向精读调度/KV/PD；算子方向动手实现一个 kernel；训练方向拆解状态与通信。
3. 按技术栈补 C++、OS、RPC、数据库，不把平台岗和算子岗混为一类。
4. 用项目失败样例练追问：哪里慢、证据是什么、改了什么、何时无效。
5. 最后按 G 章限时练习；题面不完整的只做题型准备，不猜原题细节。

## 术语与来源限制

- SFA、DFlash、SSM Replay、“半自回归”、“MP和read”、“k散度”等按来源保留；先确认对应论文、产品和实现语境。
- “AdamW显存4倍”“向量化必然更快”“某阶段必然受带宽或算力限制”等不能当成无条件定律。
- I06 的量化解答跑到金融领域，已排除；I11 是非标准引擎案例，专有字段不当作框架通用接口。
- 本题单侧重采集与复习组织，**暂不含逐题标准答案**；具体技术答案需查一手资料与源码。

与 Agent 的共同基础可参照 [[Agent开发与算法面经——去重题单与复习路线]]，但两类题单数量不相加为全局去重题数。
