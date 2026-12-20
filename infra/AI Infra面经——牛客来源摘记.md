---
title: AI Infra面经——牛客来源摘记
date: 2026-11-01
tags:
  - AIInfra
  - 面经
  - 牛客
source: Microsoft Edge 中的牛客网页
---

# AI Infra面经——牛客来源摘记

> 2026-11-01 通过 Microsoft Edge 在牛客检索「AI infra 面经」「推理优化 面经」「CUDA 面经」，读取 **12 篇来源的可见内容**。以下为概括摘记，不转载全文；不是随机样本、全站抓取或经验证的官方题库。
>
> 只显示月日时不补推年份；明确显示 2023/2024 的较早样本单独标注。标题中的届别不代替发布时间。汇总、题目记录、作者主动讲项目与单场自述分别说明。

复习题单：[[AI Infra面经——去重题单与复习路线]]。目录入口：[[AI Infra面经索引]]。

## 来源总表

| 编号 | 原帖 | 作者 | 页面时间 | 方向 | 类型与读取范围 |
| --- | --- | --- | --- | --- | --- |
| I01 | [科大讯飞（星火-推理工程部）AI Infra 面经](https://www.nowcoder.com/discuss/944282956095320064) | 接个offer好吧 | 10-26 17:23；正文注明2026-10-26 | 推理引擎、国产算力、GPU资源 | 复盘与应对思路混排；6 组面试官提问及作者解释可见。只将提问作为考点。 |
| I02 | [滴滴AI Infra 算法岗一二面面经](https://www.nowcoder.com/feed/main/detail/e5bfb229590649e585137484383a9f49) | 算法打工人小旺 | 10-01 10:02 | 注意力、调度、训练、编译、CUDA | 两轮各 12 项题目完整可见；未明确是否本人经历。 |
| I03 | [阿里AI Infra 二面 面经](https://www.nowcoder.com/feed/main/detail/328e2dada5f246889e354707926f6da0) | 算法打工人阿旺 | 09-18 22:26 | TP排障、GEMM、NCCL、PD分离 | 15 项题目完整可见；未明确是否本人经历。 |
| I04 | [百度AI Infra提前批一面面经](https://www.nowcoder.com/feed/main/detail/09c161adbf1f459f8e2799d908321420) | 找工小橙子 | 08-13 17:04 | 模型架构、推理、部署、系统基础 | 作者称“昨天面的”；25 项正文完整可见。 |
| I05 | [快手 AI Infra 算法岗二面面经](https://www.nowcoder.com/feed/main/detail/34b0e91cbc3549ae9da50dcb4d824729) | 算法打工人小旺 | 09-29 22:37，已编辑 | 分布式训练推理、吞吐、后端 | 1 张图片已放大完整阅读；12 项含第 11 项“面试官延伸”。 |
| I06 | [2026 校招快手 AI infra 面经](https://www.nowcoder.com/discuss/904326953174323200) | 雾中列车 | 07-08 11:12 | 访存、融合、负载均衡、量化 | 正文 5 个题目标题及附解答可见；附件未读取。未核实为本人逐问记录。 |
| I07 | [华为海思-图灵业务部 ai-infra](https://www.nowcoder.com/discuss/899808901892239360) | Leon_zhu | 08-10 16:27，已编辑 | C/C++基础、编码、项目 | 作者自述算子开发暑期实习，一面与主管面正文可见。 |
| I08 | [阿里云AI infra暑期实习一面面经分](https://www.nowcoder.com/feed/main/detail/4af4214d67734e3aa2a02a6c6244cee5) | 空镜粒子 | 05-06 09:30 | 后端平台、检索、模型链路 | 作者分享的一面记录，15 项完整可见。 |
| I09 | [拼多多AI Infra面经](https://www.nowcoder.com/feed/main/detail/9e1f4f4b8642496e85cf7802d03112df) | 心有所梦 | 02-28 13:34 | 访存、注意力、算子 | 9 项正文完整可见；未明确是否本人经历。 |
| I10 | [CUDA面经](https://www.nowcoder.com/feed/main/detail/d8c2f7acc55745ea8caa24257d8da1c9) | 寄了的秋招侠很靠谱 | 2023-09-01 01:01 | GPU硬件、访存、GEMM、CUDA编码 | 作者自述多场高性能计算面试汇总；11 个可见主题，非单场实录。 |
| I11 | [机器人厂 面经](https://www.nowcoder.com/feed/main/detail/8cd1f362ea1248389d3f49475d272fbd) | 水煮咸鱼三段突 | 07-03 21:53，已编辑 | 自研引擎、调度、变长kernel、静态图 | 作者自述大模型推理加速岗；正文主要是自己讲解项目，非完整面试官题单。 |
| I12 | [模型部署面经-某小厂-实习](https://www.nowcoder.com/feed/main/detail/b810e5ac43e944c6a3a80406412b534c) | 我是阿猩 | 2024-04-23 22:25 | CV部署、TensorRT、CUDA、ARM | 作者自述；部署、CUDA 与规划问题完整可见，编码只需口述思路。 |

## I01｜科大讯飞（星火-推理工程部）AI Infra 面经

从华为相关经历追到异构算力实践、GPU 资源与弹性策略、开源推理框架模块和瓶颈、岗位侧重及 AI Coding。正文涉及 vLLM/SGLang、昇腾、池化和扩缩容，但很多细节是作者给出的应对思路。

**取舍与边界**：区分实际提问与作者解释。不采纳“某阶段必定受某资源限制”等不带工作负载条件的结论；也不采用职业表态话术。

## I02｜滴滴AI Infra 算法岗一二面面经

涉及 Attention 优化、长序列、KV Cache、MLA/SFA 与线性注意力、GQA 显存估算、流水线调度、DeepSpeed ZeRO 与 AdamW；二面追延迟预测、动态序列调度、吞吐、Dispatch、编译、CUDA Graph 与精度排查。编码涉及 RMSNorm、Softmax/Online Softmax、SwiGLU 和 LRU。

**取舍与边界**：原帖 SFA 缩写未展开；“AdamW占4倍”是提问中的前提，需要按精度和状态组成核算，不记成固定常数。搜索出现另一账号同标题同摘要版本，未重复计数。

## I03｜阿里AI Infra 二面 面经

围绕 TP 与 CUDA Graph 超时的最小复现、通信缓冲区状态、特定路径故障；再问 Router GEMM 的确定性、Split-K、Persistent Kernel 与动态 shape 回退、Decode 的同步与拷贝、Ring/Tree AllReduce、PD 分离及跨节点 KV 传输。

**取舍与边界**：重点准备实验对照和排障证据。Split-K、固定 kernel、通信拓扑的性能或确定性都需要结合实现；题目不是普遍结论。同文其他账号版本未重复收录。

## I04｜百度AI Infra提前批一面面经

覆盖 Transformer/Attention/FFN、投机解码、DFlash、MTP、DeepSeek 相关机制、PD 比例、融合、GQA/MLA/Hybrid、Mamba/SSM、部署流程、NPU/GPU、PagedAttention、进程通信；编码为最长无重复元素子数组。

**取舍与边界**：原文“MP和read”含义不清，不改写成 mmap/read 的确定题目。DFlash、半自回归、SSM Replay 等只保留考点，先确认论文/架构及术语语境。

## I05｜快手 AI Infra 算法岗二面面经

图片包含分布式训练/推理的作用、PP 实现与短板、离线吞吐、延迟与吞吐的区别、组 batch 后的随机性、AI 自动优化下的个人能力、Java/MySQL、高并发设计；手撕链表两数相加。

**取舍与边界**：不是 CUDA 细节题单。保留它的后端与架构侧内容，不因标题含 Infra 推断所有题都属于算子或训练。与 I02 同发布者。

## I06｜2026 校招快手 AI infra 面经

正文题目标题包括项目访存优化、算子融合难点、负载均衡、如何判断优化达到瓶颈、常见量化策略。

**取舍与边界**：附解答把“量化策略”解释成金融交易策略，明显偏离本次 AI Infra 语境。只收题目标题，不采用解答和固定阈值；量化的具体问题需再澄清。同标题其他版本未叠加计数。

## I07｜华为海思-图灵业务部 ai-infra

专业面问 int/指针大小、数组与指针 sizeof、堆栈、项目及链表平移。主管面主要是项目、规划和 AI 使用感受。作者明确说有问题未听懂。

**取舍与边界**：作者未听清的“C中int和堆的区别”不整理成确定题目。字节大小和 sizeof 需要明确平台与类型上下文。不能据岗位名补出 CUDA 题。

## I08｜阿里云AI infra暑期实习一面面经分

Go/Java、Spring Bean、gRPC/TCP、MySQL 联合索引、Redis 分布式锁；再问 embedding/rerank、HNSW、模型生成链路、项目源码与数据结构、RAG 分块和 AI Coding。

**取舍与边界**：作为平台/后端侧样本，和算子开发侧分开复习。RAG/检索部分与 Agent 题单有交集，不把它们视为 Infra 独有考点。

## I09｜拼多多AI Infra面经

Transformer 与 MLP、MHA/GQA/MLA、算法与 Infra 的工作侧重、训练访存、算子优化、PagedAttention、Triton/CUDA；手撕 MHA 和未给题面的 C++ 编程。

**取舍与边界**：原帖写作“k散度”“Trition”，保留术语待确认，不据此扩写为某个确定算子或方法；C++题仅主题可见。

## I10｜CUDA面经

SIMT、occupancy、bank conflict、GEMM 分块、float4 全局内存读写、block 与 SM 调度、cache、分支分歧、指令级并行；手写矩阵转置与向量外积。

**取舍与边界**：较早记录用于基础补充。具体 GPU cache 容量、调度和指令行为要按架构核对；float4“不一定总更快”，原帖问句不是性能定理。

## I11｜机器人厂 面经

作者介绍 continuous batching、API server/引擎分离、异步 scheduler、变长输入布局、static state、CUDA Graph 与 padding，并讲自己的性能对比。

**取舍与边界**：题单中由这些项目主题改写的练习加“项目主题改写”标记。原帖说引擎并非常规 Transformer，引擎专有字段不通用化；性能提升百分比未验证，不作结论。

## I12｜模型部署面经-某小厂-实习

TensorRT/PTQ 与速度需求、CUDA 图像预处理、向量化未加速及对齐、GPU 内存层级、shared memory/bank conflict、RK3588 环境与 ARM 优化；口述 CUDA 对一百万浮点数求和。

**取舍与边界**：2024 年 CV/端侧部署样本，不当成当前 LLM Infra 全貌。特定算子为何不加速需要实际 profiling，不能只凭面试官转述判断根因。

## 去重与可信度处理

- 滴滴、阿里二面、快手校招等搜索结果有同标题/同摘要版本，本批只选一条，不为重复发布增加支持次数。
- I02/I05 同发布者，I03 与其账号昵称相似但不据此认定同一人；作者关系和题目重复不能当成独立面试验证。
- I01 混有应对建议，I06 有明显答非所问，I11 是项目讲解；题单保留题源类型，不把附解答或自述性能作为已核实结论。
- 仅使用已读正文及 I05 已放大的图片；未使用站内 AI 搜索总结替代原帖，也未展开购买“真题解析”。
- 本次不提供逐题标准答案。技术术语、API、模型架构、GPU 规格与性能结论需查对应官方文档、论文和源码。
