---
title: Agent开发与算法面经——去重题单与复习路线
date: 2026-10-31
updated: 2026-11-01
sources:
  - 小红书
  - 牛客
tags:
  - Agent
  - 面经
  - 算法实习
  - Agent开发
  - 复习路线
---

# Agent开发与算法面经——去重题单与复习路线

> **小红书 + 牛客合并版：104 个复习条目，25 篇来源记录。** 将原小红书 60 条、牛客 64 条逐项归并；同义问题合并，独立追问保留，原来一行里的不同编码题拆开。104 是整理后的条目数，不是原始真题数量或独立面试场次。
>
> 每行直接链接原帖：**S = 小红书，N = 牛客**。多来源表示分别覆盖该行的核心问题或部分追问，不表示每篇原帖都问过整行全部内容。原文范围、作者与日期见 [[Agent开发与算法面经——小红书来源摘记]]、[[Agent开发与算法面经——牛客来源摘记]]。

## 来源与去重口径

- 同主题采用一个主条目，具体差异保留在追问中；例如压缩触发、保留约束与信息恢复合为 M014。
- 不把不同故障窗口混在一起：租约失效 M021、模型成功但未落库 M022、会话恢复 M023 分别保留。
- 独立编码题拆开；同为随机题也不直接视为同题。旧 Q01–Q60、NK01–NK64 均有对应关系，见 [[Agent面经——合并题号映射]]。
- **S11 与 N11 高度相似，可能同源**；两条链接用于追溯和补足阅读范围，不能当作两次独立考到。牛客同文重复版本没有重新加入。
- N10 只使用已开放内容，N09 带辅导推广，S03 为匿名投稿；其他回忆版、截断范围与同作者关系保留在来源摘记。
- P0/P1、练习要求与准备材料为整理者建议；本文没有逐题标准答案，也不按来源数推算题频。

## 按岗位复习

| 方向 | 重点章节 | 建议先完成的材料 |
| --- | --- | --- |
| Agent 开发 / 全栈 / 后端 | A–D，再选 F–G | 请求链路图、失败恢复时序、工具与知识链路、后端数据结构 |
| Agent 算法 / 后训练 | A、E–G，补项目涉及的 B–D | 一条完整轨迹、样本与 loss、奖励与评测口径、实际实验记录 |
| 两类都投 | 共同主题只准备一套，按岗位扩展实现与训练细节 | 3 分钟项目介绍、个人负责边界、一个失败案例及验证证据 |

## 合并题单

完成栏用于复习标记。没有完整题面的条目保留限制，不复原为可直接判题的题目。编码练习需依据实际题面补充输入输出、符号/溢出等边界和复杂度说明；这些练习要求不当作原帖逐字记录。

### A. 项目、架构与协作｜开发 P0，算法 P0/P1

| 完成  | 题号   | 核心问题与追问                                                          | 来源原帖                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| --- | ---- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | M001 | 项目的业务目标、使用者、个人贡献与企业级标准是什么？准备最棘手问题、解决过程和效果证据。                     | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[小红书 S02](https://www.xiaohongshu.com/explore/6aca1533000000000a01ddfa)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d)、[小红书 S12](https://www.xiaohongshu.com/explore/6a9ad421000000002b026a1c)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76)、[牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711)、[牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8) |
| [ ] | M002 | 一条 Query 从入口到最终响应经过哪些模块？画出输入输出、业务上下游与调用链。                        | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec)、[小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| [ ] | M003 | 为什么选现成框架、自建 Runtime/Harness 或托管服务？解释各自职责、取舍和项目中的具体实现。            | [小红书 S02](https://www.xiaohongshu.com/explore/6aca1533000000000a01ddfa)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)、[牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711)                                                                                                                                                                                                                                      |
| [ ] | M004 | 规则路由与模型路由怎样选择？意图错分如何发现、纠正和评估？复合任务拆分另见 M005。                      | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| [ ] | M005 | 复合任务怎样拆分，如何判断粒度、耦合与依赖？哪些子任务能并行，无法隔离的共享修改怎么办？                     | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| [ ] | M006 | 什么时候选单 Agent、多 Agent 或固定 Workflow？说明收益、成本、适用边界及不采用其他方案的理由。       | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821)                                                                                                                                                                                                                                                |
| [ ] | M007 | ReAct、Plan-and-Execute、Reflection 怎样比较？简单任务是否需要完整规划？轮次和延迟差异怎样验证？ | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512)                                                                                                                                                                                                                                                                                                                                                                                                                |
| [ ] | M008 | Planner、Executor、Critic、Coordinator 以及模型层的边界是什么？分层如何映射到自己的实现？    | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536)、[牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| [ ] | M009 | 中心协调与 swarm 有何取舍？Coordinator 故障、瓶颈或多个 Coordinator 并存时，怎样处理容错与冲突？ | [牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| [ ] | M010 | 初始计划错误或执行中重规划时，怎样识别需要调整的部分，并控制已执行任务受到的影响？                        | [牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| [ ] | M011 | AI Coding 如何先形成可评审的 Spec，再安排多实例并发、任务隔离与代码检查？                     | [牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| [ ] | M012 | Computer Use 的原理和云电脑应用怎样理解？它与当前项目或 AI Coding 工作流如何衔接？            | [牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### B. 状态、记忆与可靠性｜开发 P0，算法按项目准备

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M013 | Context、短期状态、长期 Memory 与 RAG 有何边界？文件/Markdown 记忆和向量召回怎样提取、存储、检索及更新？ | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M014 | 长任务何时压缩上下文，阈值怎样定，哪些约束必须保留？旧信息丢失或被摘要化后如何发现与恢复？ | [小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536)、[牛客 N06](https://www.nowcoder.com/feed/main/detail/9d70e1b461fc481dba8f7d6875577d95)、[牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M015 | 为什么考虑用小模型做记忆提取或压缩？用什么证据判断质量、延迟和成本是否合适？ | [小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d) |
| [ ] | M016 | Agent 重复路径、反复调用工具或任务停滞，如何定位原因并使执行继续或收敛？订票流程另见 M104。 | [小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M017 | LangGraph 的状态流转、reducer、checkpoint 怎样配合，实现中断与恢复？ | [小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec) |
| [ ] | M018 | DAG 为 A→{B,C,D}→E，D 失败时如何恢复？已完成节点与外部副作用怎样影响重跑范围？ | [小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec) |
| [ ] | M019 | 多 Agent 如何通信、传递输入输出、控制并发和处理更新冲突？数据库 CAS 怎样实现？ | [小红书 S01](https://www.xiaohongshu.com/explore/6a918ac70000000021027cb0)、[小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec) |
| [ ] | M020 | 同一用户重复提交同一任务如何防重？单机/分布式 single-flight 的流程、局限及与 Redis HA 的关系是什么？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M021 | 租约持有节点失效后，如何防止旧节点恢复造成再次写入或双写？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M022 | 模型已返回成功，但结果没有写入数据库，会出现哪些故障窗口，如何恢复并控制重复执行风险？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M023 | 长会话运行态如何重建，冷热快照存什么，恢复失败怎样降级？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M024 | 面试/任务状态机有哪些状态、合法迁移与例外？如何约束执行流程？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M025 | 规则引擎怎样完成裁决，完整链路是什么，故障时如何降级？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M026 | Agent 服务上线高并发后，先暴露哪些问题？如何区分真实瓶颈与表面现象并验证优化？ | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |

### C. 工具、Skill、MCP 与 RAG｜两类共同 P0

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M027 | 一次 MCP 工具调用的流程是什么？MCP、REST API、Function Calling 与 Skill 文档调用各负责什么？ | [小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512) |
| [ ] | M028 | Tool、Skill、Prompt 的职责怎样区分？Skill 包含哪些资源，为什么这样组织？ | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6) |
| [ ] | M029 | 数百个 Tool/Skill 如何按需发现、检索和加载，避免上下文膨胀、错选与延迟？工具失败另见 M031。 | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M030 | 工具描述或返回结果超过上下文限制时，如何保留必要信息并控制体积？ | [小红书 S07](https://www.xiaohongshu.com/explore/6acc6af1000000000202b70d) |
| [ ] | M031 | MCP/工具调用超时、失败或返回异常时，重试、降级与错误反馈怎样设计？ | [牛客 N01](https://www.nowcoder.com/discuss/944882264687534080) |
| [ ] | M032 | 如何评价 Skill 的有效性、Token 开销和提示词放置方案？原帖产品行为前提需要怎样核验？ | [牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M033 | Agent 沙箱隔离哪些资源和操作？自动执行怎样设计权限、限额、验证、监控和回滚？ | [牛客 N01](https://www.nowcoder.com/discuss/944882264687534080) |
| [ ] | M034 | RAG 为什么接入，位于项目哪一环？知识库的文档/索引组织、接入、检索与增量更新怎样设计？ | [小红书 S02](https://www.xiaohongshu.com/explore/6aca1533000000000a01ddfa)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[牛客 N01](https://www.nowcoder.com/discuss/944882264687534080)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76) |
| [ ] | M035 | 固定、重叠与语义分块怎样比较准确性、成本和速度？为什么选择当前策略？ | [小红书 S02](https://www.xiaohongshu.com/explore/6aca1533000000000a01ddfa)、[小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6) |
| [ ] | M036 | 原始 Query 检索差、语义标签混淆或向量相似度误判时，怎样分析并改进？关键词、向量和改写如何取舍？ | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512) |
| [ ] | M037 | RAG 测试集、召回率与指标分母怎样定义？如何分析漏召回、假阳性、清洗及优化收益？ | [小红书 S02](https://www.xiaohongshu.com/explore/6aca1533000000000a01ddfa)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76) |

### D. 服务工程、数据库与数据质量｜开发 P0/P1

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M038 | SSE、WebSocket 与普通 HTTP 交互怎样选？流式连接中断如何处理？ | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6) |
| [ ] | M039 | HTTP/HTTPS 各解决什么问题？从客户端到服务、缓存和数据库的请求与连接链路是什么？ | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d)、[牛客 N03](https://www.nowcoder.com/feed/main/detail/9b098d808abd4bd3921a6c189b0daaf3) |
| [ ] | M040 | Redis 处于哪一层，常用数据结构及底层实现是什么？ | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d) |
| [ ] | M041 | 缓存雪崩怎样处理？MySQL、Redis、消息队列和其他存储怎样分工？ | [小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d) |
| [ ] | M042 | 新业务形态、多客户端版本、字段与表结构变更怎样保持兼容？ | [小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d) |
| [ ] | M043 | 多登录体系、用户角色和不同权限粒度如何设计？ | [小红书 S09](https://www.xiaohongshu.com/explore/6ac1c263000000000a020b3d) |
| [ ] | M044 | 后端如何获得当前操作人？Cookie、Session、JWT 在认证与请求链路中怎样使用？ | [牛客 N03](https://www.nowcoder.com/feed/main/detail/9b098d808abd4bd3921a6c189b0daaf3) |
| [ ] | M045 | Java 类加载机制怎样工作？ | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca) |
| [ ] | M046 | Java 的 Error 与 Exception 有什么区别？ | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6) |
| [ ] | M047 | 进程、线程、原子性和 Python GIL 如何影响 I/O 与计算？以云端大量数据下载、处理、保存设计并发方案。 | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6)、[小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7) |
| [ ] | M048 | MySQL 的 B+ 树、聚簇/非聚簇、主键与范围查询怎样解释？联合索引 (a,b,c) 怎样处理 a=1,b>2,c=3？ | [牛客 N04](https://www.nowcoder.com/feed/main/detail/be13a125168546249689fa406527859a) |
| [ ] | M049 | Spring Boot 自动装配、starter 与底层扫描怎样工作？ | [牛客 N04](https://www.nowcoder.com/feed/main/detail/be13a125168546249689fa406527859a) |
| [ ] | M050 | 如何让模型稳定产出可解析、符合约束的 JSON？数据有效性与整体质检另见 M051。 | [牛客 N03](https://www.nowcoder.com/feed/main/detail/9b098d808abd4bd3921a6c189b0daaf3) |
| [ ] | M051 | 如何定义有效样本并持续质检、降噪与观测？哪些检查由脚本完成，哪些交给模型？数据合成与配比另见 M068。 | [牛客 N03](https://www.nowcoder.com/feed/main/detail/9b098d808abd4bd3921a6c189b0daaf3)、[牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8)、[牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M052 | 调用模型 API 做 Code Review 的代码用于生产时，需要检查哪些问题？原帖未提供代码，作为审查主题练习。 | [牛客 N03](https://www.nowcoder.com/feed/main/detail/9b098d808abd4bd3921a6c189b0daaf3) |

### E. Agent 训练、奖励与后训练｜算法 P0，开发按 JD 选修

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M053 | Agentic RL/GRPO 解决什么业务问题？与单轮 LLM RL 相比，动作、交互与反馈怎样变化？ | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M054 | 多工具 Agent 的 SFT 数据与训练目标如何准备？loss 如何对应样本，预训练语料和结构化问答有何差异？ | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45)、[牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M055 | 多轮工具调用的 loss 如何对应完整 rollout？逐轮生成的数据怎样形成训练样本和优化目标？ | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45) |
| [ ] | M056 | 轨迹最终奖励怎样获得？Judge 是否需要 Observation，为什么引入 Verifier，怎样使用和验证？SFT 衔接另见 M073。 | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M057 | 比较 GRPO 与 GSPO 时，怎样检查 loss 与优化设计？不要预设某方法必然更优。 | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45) |
| [ ] | M058 | OPD 的目标是什么，与普通 RL、DPO 有何关系？为什么讨论 reverse/forward KL？ | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M059 | Rubric RL 的评分标准怎样构建，并与业务任务相连？ | [小红书 S05](https://www.xiaohongshu.com/explore/6aac8b7c000000002803338f) |
| [ ] | M060 | 训练与推理可能在哪些环节不一致，怎样定位与缓解？ | [小红书 S05](https://www.xiaohongshu.com/explore/6aac8b7c000000002803338f) |
| [ ] | M061 | Reward Hacking 的原因、识别与定位方法是什么？怎样处理长度利用等奖励高但任务失败的情况？ | [小红书 S05](https://www.xiaohongshu.com/explore/6aac8b7c000000002803338f)、[小红书 S12](https://www.xiaohongshu.com/explore/6a9ad421000000002b026a1c)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M062 | 怎样识别熵坍塌和训练效果变差，并据案例调整奖励策略？Reward Hacking 另见 M061。 | [牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M063 | Reward Model 如何训练？多文档评分排序怎样设计训练数据与目标？ | [小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7)、[小红书 S12](https://www.xiaohongshu.com/explore/6a9ad421000000002b026a1c) |
| [ ] | M064 | PPO 的 Value 与 Reward 模型怎样训练？GRPO 的奖励设计能否迁移？ | [牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M065 | 基模合版有哪些方案，原帖 mopd 的基础设施优化及 OPD 算法变体指什么？先确认缩写与语境。 | [小红书 S05](https://www.xiaohongshu.com/explore/6aac8b7c000000002803338f) |
| [ ] | M066 | 实际训练的数据规模、时长、硬件、配置、框架与多卡组织是什么？保留可核对的运行证据。 | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8)、[牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M067 | 红蓝对抗主体如何设计，奖励维度怎样划分、调优？ | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8) |
| [ ] | M068 | CoT/交互等合成数据怎样构造，自动化与人工如何分工，微调数据如何筛选及配比？质量验证见 M051。 | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8)、[牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M069 | 困惑度能否判断某类领域知识缺失，有哪些适用范围与局限？ | [牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M070 | 如何仿真用户交互并构造轨迹？trajectory 包含哪些字段，多步轨迹怎样做信用分配？ | [牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M071 | 概率论与训练有什么联系？交叉熵怎样推导，为什么与 MSE 作比较？ | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8)、[牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M072 | 写出并比较 PPO、DPO、GRPO 的目标、clip、组内 Advantage；解释显式 Reward Model、离线与 on-policy 的差异。 | [牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M073 | 何时由 SFT 转入 RL？如何判断 SFT 足够，并用什么指标决定是否继续？Verifier 见 M056。 | [牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |

### F. 评测、业务实验与模型基础｜两类按方向准备

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M074 | Agent 怎样评测过程、工具调用和最终结果？测试集、参考答案、评分者、成功率分母与隐藏测试如何定义？ | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45)、[小红书 S08](https://www.xiaohongshu.com/explore/6aa911370000000028035aec)、[小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76)、[牛客 N10](https://www.nowcoder.com/discuss/940391665104064512)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M075 | Reward Model 与 LLM-as-Judge 有什么区别，怎样选择？ | [小红书 S12](https://www.xiaohongshu.com/explore/6a9ad421000000002b026a1c) |
| [ ] | M076 | 同一报告的专家评分不一致，不训练模型时如何处理？ | [小红书 S12](https://www.xiaohongshu.com/explore/6a9ad421000000002b026a1c) |
| [ ] | M077 | 业务收益、时间节省、质量、Token/交互成本与效用函数如何定义？怎样通过 baseline、消融与重复实验验证改进不是随机波动？ | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca)、[牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M078 | 优质样例与 Bad Case 如何回流到知识、数据或后续迭代，为什么选择这些样本？ | [牛客 N05](https://www.nowcoder.com/feed/main/detail/23ca5750f8b340bda902be6bba046a76)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M079 | 如何设计能比较、选择并迭代广告投放方案的 Agent？先明确目标和执行约束。 | [小红书 S06](https://www.xiaohongshu.com/explore/6a7c7a5600000000290317ca) |
| [ ] | M080 | 怎样用实际源码解释记忆与上下文管理？比较实现时如何给出版本、文件、调用点和行为证据？ | [小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M081 | Pass@1/Pass@K 与 HumanEval、MBPP、APPS 怎样用于项目评估？明确数据结构、任务与评测方式。 | [牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace)、[牛客 N13](https://www.nowcoder.com/feed/main/detail/4aeb1a695e7b43c3935310cc12258821) |
| [ ] | M082 | 解释并手写多头注意力：缩放点积、张量形状、transpose、contiguous、拼接与数值行为。 | [小红书 S03](https://www.xiaohongshu.com/explore/6ab4e95b000000000b007a45) |
| [ ] | M083 | 混合精度、梯度累加如何工作？训练慢时怎样分层排查？ | [小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7) |
| [ ] | M084 | 多机多卡通信有哪些问题，项目实际怎样使用 DDP、DeepSpeed、Accelerate 等组织训练或任务并行？ | [小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7)、[牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M085 | Tokenizer 与词表怎样构建使用？编码/解码、RoPE 怎样解释？ | [小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7) |

### G. 编码与具体场景｜逐题保留，题面不足处注明

| 完成 | 题号 | 核心问题与追问 | 来源原帖 |
| --- | --- | --- | --- |
| [ ] | M086 | 和为 k 的子数组。 | [小红书 S10](https://www.xiaohongshu.com/explore/6942902a000000001e0177c7) |
| [ ] | M087 | 整数反转。 | [小红书 S11](https://www.xiaohongshu.com/explore/6a7db2270000000008013471)、[牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M088 | GPU 资源调度。仅主题可见，先澄清输入、资源和调度约束。 | [小红书 S04](https://www.xiaohongshu.com/explore/6ad5e46600000000250373a6) |
| [ ] | M089 | 枚举全部拓扑序，区别于仅判断依赖图能否完成。 | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M090 | 带额外竖线符号的字符串解压变体。原帖未给语法，不能自行假定符号含义。 | [牛客 N02](https://www.nowcoder.com/feed/main/detail/51cd1f865629448fb15baa44974a3536) |
| [ ] | M091 | 判断一棵树是否为另一棵树的子结构。 | [牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711) |
| [ ] | M092 | 用 random5 实现 random7；练习时说明随机性假设与均匀性。 | [牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711) |
| [ ] | M093 | 重排正整数，使拼接出的整数最大。 | [牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711) |
| [ ] | M094 | 不写脚本，仅用基础 Linux/Nginx 操作统计日志高频 IP。缺完整日志与规模条件。 | [牛客 N07](https://www.nowcoder.com/feed/main/detail/b4fb3bee56134c3d9bcde6a3166a1711) |
| [ ] | M095 | 大数加法。 | [牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M096 | 双栈模拟队列。 | [牛客 N12](https://www.nowcoder.com/feed/main/detail/6d80836574e647d39eb9842dc4131ace) |
| [ ] | M097 | 最长有效括号。 | [牛客 N09](https://www.nowcoder.com/feed/main/detail/cf5f2550778e4fb38a0b370b91e2003c) |
| [ ] | M098 | 单词拆分。 | [牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |
| [ ] | M099 | 数组最大值。 | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8) |
| [ ] | M100 | 最长公共前缀。 | [牛客 N08](https://www.nowcoder.com/feed/main/detail/ea456eb7238c4e44b099358ee6b5add8) |
| [ ] | M101 | IP 与端口编码为 uint64。仅题目标题，需澄清 IP 类型、字段范围与编码规则。 | [牛客 N10](https://www.nowcoder.com/discuss/940391665104064512) |
| [ ] | M102 | 链表对折。仅题目标题，需澄清输出顺序与边界。 | [牛客 N10](https://www.nowcoder.com/discuss/940391665104064512) |
| [ ] | M103 | 随机数生成/均匀抽样。未给完整题面；不直接等同于 random5→random7。 | [牛客 N10](https://www.nowcoder.com/discuss/940391665104064512) |
| [ ] | M104 | 设计预订机票 Agent 的完整链路。工具重复调用导致的停滞统一见 M016。 | [牛客 N11](https://www.nowcoder.com/feed/main/detail/bdc809fe7f2542e096c048d5b248c99f) |

## 整理者建议：怎样准备回答

每个重点主题准备四项：一句话解释、实际实现位置、一个失败例子、一份验证证据。看过源码与亲自开发应分别表述；没有做过的训练或实验不编造指标。

| 主题 | 可准备的证据 |
| --- | --- |
| 架构与协作 | 单/多 Agent 的取舍、模块输入输出、任务依赖与成本对照 |
| 状态与可靠性 | 重复请求、租约失效、写库失败、节点退出和恢复的时序 |
| 上下文与工具 | 压缩前后约束检查、错选工具样例、超时与大返回值处理 |
| 数据与检索 | 样本定义、校验脚本、分块/检索对照、误召回及漏召回 |
| 训练与评测 | 轨迹→样本→奖励→loss 的实例、配置、baseline 与消融结果 |

### 结合本地材料

- [[building effective agents]]、[[Agent算法实习知识体系与项目路线]]：梳理共同概念，随后落到真实项目。
- 本地 `agent/project/pi`、`agent/project/crewAI-main` 等已学习源码：选择实际入口，核对状态、工具与恢复机制，参考 [[如何阅读项目源码——小红书检索与实践笔记]]。
- [[Shopping GRPO 从 0 到 1 学习了解项目]]、[[project-learning-guide]]：整理轨迹、数据、奖励、配置与评测证据，区分已有结果和待验证设想。

### 一周复习安排

| 天 | 工作 | 产物 |
| --- | --- | --- |
| 第 1 天 | A：项目链路、架构与协作 | 3 分钟介绍、模块图与个人负责边界 |
| 第 2 天 | B：状态、记忆与故障 | 压缩丢信息、租约或写入失败的实例 |
| 第 3 天 | C：工具、Skill、MCP、RAG | 工具规模方案、检索错误与评测口径 |
| 第 4 天 | 开发选 D；算法选 E | 后端数据链路，或样本/loss/奖励对照 |
| 第 5 天 | F：评测与实验；回补 E | 指标分母、baseline、消融与失败样例 |
| 第 6 天 | G：编码与场景 | 限时练习、复杂度及题面约束清单 |
| 第 7 天 | 模拟面试、追问与回查来源 | 未答清问题、源码/论文/文档证据入口 |

产品版本、模型能力、框架 API 和训练方法的具体答案，需另核对一手资料与源码。题目中的前提也可能需要讨论，不能把问句当成技术结论。
