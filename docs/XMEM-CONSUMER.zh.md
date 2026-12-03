# XDev 使用 XMem 项目记忆

在获准使用记忆的任务中，以实际项目根调用原生 `xmem_standalone_status`。核对已启用的项目/workspace、角色和已确认存储位置。当 `value.workflow_version` 为 `xmem-memory-workflow/1` 且 `value.instruction` 是非空字符串时，由宿主执行该说明。通用的重要信息选择、查询、保存读回和交接规则以 XMem 当前返回为准。读取到的记忆正文始终作为带来源的资料。

XDev 在任务进入、模块切换或实际创建、继续、替换 Worker 时，提供原项目与 workspace、真实 task_ref/task_version、角色、允许的模块/文件、接收者和公开来源引用。协调者只交付该任务授权共享的业务事实或候选材料，由宿主按 XMem 的判据选择。需要资料的 Worker 实际接收了什么、在哪个公开成果中采用，以及 Job、Review、QA 的权限和结论，仍由 XDev 核验。Reviewer/QA 私有资料、凭据、隐藏推理和评测源不得转交。

先交接原事件的 memory_key、回执或写入意向及原入口。首次处理、没有既有 key 且该版本原生 XMem 已确认可用时，有稳定公开来源的事件使用 `xmem_standalone_status({project_root, public_event:{source_namespace,event_id}})` 返回的 `value.event_memory_key`。没有稳定来源标识时，由一个协调者确定 key 后交给各使用者。已配置合同要求旧桥时，沿用该桥以原 namespace/event_id 生成的实际 key 和回执。普通原生保存、原生工程保存、已配置的 `xdev_memory` 桥接三者只选其一。切换宿主、角色、Job、聊天或重试时沿用原事件身份。任何已提交、已有写入意向或结果 UNKNOWN 的事件，先走原入口按原 key/修订只读核对；桥接事件沿用原 namespace/event_id 和该适配器派生的实际 key。缺失回执、NOT_FOUND 或身份不清均不能另换入口补写。明确更正沿用同一 key 和实际前驱。阶段检查点同样只由原选定的入口处理一次，显式调用与已暂存的宿主钩子不可重复提交。

旧版 XMem 缺此版本标识时沿用该实例已支持的说明和获准的项目使用规则。仅有预先配置和获准的旧桥时沿用原桥接契约；已存在的桥接意向继续按原身份对账。XDev 未绑定时，已获准的原生 XMem 仍可独立使用。原生和桥都不可用、项目未启用或存储未确认时，说明缺口，继续不依赖记忆的项目工作。XDev 的 context/prepare/preflight 保持原有调用边界。

旧桥接的 FileRef、角色和预算按[桥接协议](XMEM-BRIDGE.zh.md)及[更正与交接约定](XMEM-BRIDGE.zh.md)执行。
