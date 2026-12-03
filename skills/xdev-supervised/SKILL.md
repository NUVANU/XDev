---
name: xdev-supervised
description: Run approved XDev product development after explicit project setup, with confirmed scope, bounded implementation, independent Review and actual QA. Routine operations use the XDev entry routing.
---

## 自动开工检查与接续

遵循[开工预检、正式交付检查和接续提醒](../../docs/CODEX-AUTOMATIC-CHECKS.zh.md)。新对话先在原工作区重新核绑定，并按同一原记录核对 XSpec、候选、Job、回执及剩余验收项。正式交付为原 Job 及同一冻结候选调用 `xdev_deliver` 或 `task deliver`，把通过结果用于实际交付入口。

## Codex 里程碑 Goal

主统筹者在本会话首次启动已确认里程碑或首次获准实质继续旧里程碑时，按[里程碑 Goal](../../docs/CODEX-MILESTONE-GOAL.zh.md)当次核对本会话原生状态并在符合条件时提供选项，原生选项工具不可用时改用文字。先只读交接、后获准继续的，在实质继续当次进入流程。若本会话已展示，复用原选项和实际用户响应。旧会话 Goal 状态不能代替本会话的查询。Goal 未启用时，同一回合接续剩余已授权且未受阻的工作。同版独立 Review、实际 QA 与证据要求照常执行。

## MECH-03 有界持续推进

按[有界持续推进](../../docs/R4-BOUNDED-CONTINUATION.zh.md)检查每次实现、Review、QA、修复或当前Job结束后的总目标与剩余AC。当前范围/版本、具体授权、独立性、预算/期限和证据前置成立时，协调者直接接续下一步；阶段报告用进度消息，不等待用户再说“继续”。实现者和独立检查者仍正常提交各自自然final及原回执，由协调者接收后继续，不能省略Review、实际QA、验收或已获授权的安装。

`automatic_execution:false`只描述XDev运行时不自行派发；`execution_allowed:false`是原当前Job查询标记；它们均不能单独判定整个Host工作流须等待用户。`primary_next_step`是只读建议，具体动作仍过原门禁；`COMPLETE`只完成当前Job，仍核总目标。解释元数据不授予权限，也不作用户输入决定。

阻塞在现有交接记录原因、原证据、依赖范围、解除条件、尝试和消费。停止受影响路径，已有授权内明确处置后可继续确实独立的工作；权限不足、产品决定、付费/安全变化、缺证据或UNKNOWN不绕行。未知先原身份只读对账。同问题累计尝试，无新依据不重复；原更严格的有限纠正/截止优先，连续两轮未解重评不自增额度。不要为保持运行增加无关功能或验证工具。

本节是Host协调规则及只读输出解释。Stop Hook仍是非强制提醒。由用户启动的 Codex Goal 沿宿主原生生命周期运行；XDev 运行时的自动续轮、共享预算和后台执行仍不支持。

## R4 工作分流（MECH-02）

本监督链路用于产品开发。日常操作先按[操作类型与风险](../../docs/R4-OPERATION-ROUTING.zh.md)直接完成必要备份、执行和结果核验，不默认建产品卡/Job、派独立Review/产品QA或要求MCP绑定。高风险按影响补检查与确实缺失的授权；产品行为/协议变化仍保留当前合同、非作者Review和实际QA。

一次性编排既有能力不因脚本形式自动升级；UNSUPPORTED先查已有公开入口，不自动补产品。下文实施卡与Review/QA阶段约束产品开发；已承诺检查、现有Job、权限及UNKNOWN不能借分流降级。日常操作遇具体风险或Owner明确要求时仍做对应检查。

## R4 默认浅接入与补位

Codex默认由Host负责搜索、设计、编码、调试、会话和角色协调，XDev只核进入、关键变化或中断、交付三个节点。按[浅接入和补位](../../docs/R4-SHALLOW-INTEGRATION.zh.md)的实际缺口选择最小动作；不按品牌分级，不固定部门，不逐文件造审批/Job。正式交付仍核非作者Review、实际QA原件、当前候选/AC及未决失败。来源不足用已验runner，未验Host/CI回执不导入；外部发布硬门禁未配置就明确披露。已知可定位失败首试点最多一次获准纠正；UNKNOWN先原身份对账，到期/耗尽/无进展停止，有当次许可才交接。

长任务按已确认的 XSpec、依赖和验收项拆为最小独立可验收模块。统筹者提示每次派发依照当前模块的允许范围、排除范围、必要设计与交付证据。交付检查将实际变更与原设计对照，发现偏移时按已有授权执行最小纠偏，再对新候选独立复验。Codex 负责具体派发及开发，XDev 复用三节点提示及验收门禁。

本机 Codex 能实际执行并提供可追溯原始记录时，由 Codex 统筹者选择并派发非作者 QA agent。按[Codex 原始 QA 回执](../../docs/R4-CODEX-HOST-QA.zh.md)在 QA 结束后核对原命令和结果，登记同一候选。外部导入继续使用已批准签名路径，既有 Node QA 照常使用。

## R4 新任务优先规则

需要原样采用外部Coding Agent产物时，使用[外部实施来源](../../docs/R4-EXTERNAL-IMPLEMENTATION.zh.md)的显式v5 spec opt-in，在编码前冻结作者初始完整清单。Host只作字节转录；初始→最终源delta、映射和项目candidate delta须双向一致，全部已知作者/Host排除Review及QA。只接收已完成且无未决相关写者的来源，Reviewer本人source conformance和原实际QA仍必需。来源是协调者非native声明，不伪造worker派发/自然final或外部QA receipt；旧路径默认保持。不能用此入口追认timeout/UNKNOWN、恢复旧额度、宣称完整OFF或降本。

`FAILURE_SUCCESSOR_REQUIRED`只按[单一授权域的一次后继](../../docs/R4-BOUNDED-SUCCESSOR.zh.md)处理：核原失败已结束、准确head、当前候选/新依据、冻结request和唯一规范来源FileRef，旧消费不退。已有槽先于createJob持久化；占用/创建/关联未知时原身份只读对账，不删槽、换request或复制授权源重试。完整已知Job可只读查询，重复start不保证回传JobID。多源共享旧余额、跨控制根竞争和自动续轮UNSUPPORTED；Host包准入与Core已有单槽拒绝分开验，不新增状态机或执行权限。

真实新增与缺陷修复按[最小交付路径](../../docs/R4-REAL-DELIVERY.zh.md)核原需求、实际入口和保留行为；各自在同候选/Job完成非作者Review和实际QA。选题委托、隔离副本、原业务升级、安装和实际采用分别记录，不用测试夹具或作者自测替代真实交付。

普通新正式 Node 代码任务使用 [统一任务合同](../../docs/R4-UNIFIED-CONTRACT.zh.md) 的 xdev-supervised-request-5，无 profile。当前项目规范和确认来源决定检查要求；保留非作者 Review 与实际 QA、行为和回归、有限授权。只有明确允许时复用原 verifier 分轮承担两职责。下文 v1—v4 三档要求只解释旧协议/已有 Job，不作为新任务默认，也不静默填旧档位。v5 task_context/memory_boundary 目前只接受 null，不支持的对象/桥接明确拒绝；独立 XMem 按实际项目授权使用。实现/Review/QA/查询/原 final 恢复使用同一 Core 与原账本。


## 0.0.12 默认准备区与已配置原生 XMem


独立数据准备和只读字面检查，在当前已批准 FileRefs/根目录/写入范围下必须使用上述公开 PowerShell 入口。XDev MCP UNBOUND 不禁止这些已授权数据工具；它仍不提供 Job/QA 权限，也不得据此自动绑定或扩展项目权限。

本节覆盖旧文中 FullAB 暂缓或材料工具可选的时点说明。覆盖的材料用途必须默认实际调用现有准备入口，不能因为未调用工具而另写等价校验脚本。普通 JSON/原始字节读取使用 `PreparationJson.psm1`；字面规则用 `Test-AuthorLiteral.ps1`；历史 21 行规则使用精确闭集 `Test-AuthorPreparation.ps1`。固定材料用 `Invoke-MaterialPreparation.ps1`，需要包级 Check/Freeze/Observe/Correct 与诊断接续时用 `Invoke-PreparationPackage.ps1`。优先复用真实返回对象/FileRef，不为已有对象强制派生新材料。完整参数和兼容边界见 [准备区 A+B](../../docs/PREPARATION-AB.zh.md)。

协调者先固定当前批准输入、输出域和独立 A/B pins，再实际调用并保留入口、参数/输入 pins、原始输出、耗时及结果。工具覆盖项不以自写脚本、静态存在或 Agent 自报替代。未覆盖用途先披露 `UNSUPPORTED` 并检查已有公开CLI/SDK或正常操作能否完成；只有确需新增产品能力且适用开发授权覆盖时，才由Root有界补现有工具。不因UNSUPPORTED自动建开发卡，不扩大Core/MCP/命令/权限或据UNKNOWN重试。该规则不要求为日常操作制造A/B材料，也不声称拦截任意shell。

在获准使用记忆的任务中，按[XDev 使用 XMem 项目记忆](../../docs/XMEM-CONSUMER.zh.md)把实际任务和允许的公开候选交给 XMem 的通用流程。读取原生 `xmem_standalone_status` 返回的版本和说明；同一事件沿用原写入入口。



# XDev bound supervised workflow

中断后先显式使用`task recovery-status`或已批准配置中的`xdev_recovery_status`只读诊断，按[恢复分流](../../docs/QA-RECOVERY.zh.md#r4-宿主分流先核事实再选原入口)说明`NOT_QA`、`RECONCILE_ORIGINAL`、`ORIGINAL_FINAL_REPLAY`、`NEW_VERIFICATION_REQUIRED`或`FAILURE_SUCCESSOR_REQUIRED`。标签只是Host建议，不改原Core返回或授予权限；未QA不回放，claim-only/活跃或未知写者先原身份对账，不借新验证/新授权绕行。

同候选原QA通过、同一QA原final/完成观察与receipt/head齐全且有单独当前ORIGINAL_FINAL_REPLAY许可时，才可`task recover-qa`/`xdev_recover_qa_final`，不重跑QA、不代签。原final不可得或候选改变，旧Job保持BLOCKED/陈旧及原消费；只有原执行和写者明确结束、无未决副作用后，才可按合法普通入口以新Job/新授权/当前候选、新实现或采用结论、当次非作者Review和实际QA另作关联新验证。不能用新证据回填旧回放或追认旧完成。已知失败只按当前受限后继许可处理，不自动续轮、重置claim、退款或延长旧grant。完整schema和专用MCP权限仍见[QA-RECOVERY](../../docs/QA-RECOVERY.zh.md)。

崩溃后同一操作若已完整提交，恢复入口会先完整校验再只读重放；未知/旧目录锁不会被自动删除。新写事务只有取得本机内核独占权并核验新协议主机/启动域后才隔离遗留锁。不要手工删锁或依据PID/时间推断安全，详见恢复文档的支持范围。

For installation, UNBOUND or entry routing, read [xdev](../xdev/SKILL.md); local setup details are in [LOCAL-MCP](../../docs/LOCAL-MCP.zh.md). This skill governs an explicitly selected real project and current task. Begin with xdev_context and preserve its binding/permissions; release declarations do not authenticate installed bytes or the host. No implicit cwd/environment project, remote bind or automatic role dispatch is supported.

Read [SUPERVISED-QUALITY](../../docs/SUPERVISED-QUALITY.md) before task work. MCP is the functional interface when connected; use prepare/preflight/start/record/qa/status/result within the same approved scope, Job and version. CLI examples below are the corresponding existing source workflow. Stage success is not approval; write_jobs and execute_qa remain separate explicit permissions. Keep historical D1/native evidence in its own scope; never claim a synthetic fixture or author check is independent QA. Package versions and installation/host limits are in [release notes](../../docs/RELEASE-20261021-009.zh.md).

Current MCP QA supports only exact Node24.19.0 and 24.20.0 releases, one frozen command and a maximum 90s synchronous QA budget; preflight capacity refusals do not consume or reset claims. A disconnect/timeout does not prove remote stop or permit a retry. Each host and real task retains separate acceptance.

Read the owner's original input and the applicable existing design. A clear short
request may proceed directly; do not demand a PRD or XMi. Discuss missing behavior,
contradictions and unknowns before implementation. Record the actual public
discussion/owner confirmation and your explicit supervised readiness judgment;
the parser does not make semantic judgments or authenticate identities for you.
Do not call nonempty fields or a self-declared READY proof of complete clarity.

Collect the goal, purpose, ACs, exact allowed/forbidden paths, risk facts, profile
and finite authorization. Produce the minimum necessary design, reusing existing
design where applicable. Generate UUIDs, hashes and the versioned preparation
record yourself. Pin original intent, confirmed spec, public confirmation source
and design as in the docs. Use `task prepare --mode supervised --project-root
PROJECT --project-id ID --source PREPARATION` first. NEEDS_CLARIFICATION, CONFLICT,
UNSUPPORTED or any remaining question stops start and returns to discussion.
Use only `xdev-supervised-request-3` with `preparation:FileRef` for ordinary new
tasks; v1/v2 compatibility supplies no D1.5 preparation assurance. The owner does
not hand-fill JSON. Unknown/understated risk must stop.

Offer https://github.com/NUVANU/XMi only when useful for clarification. Current
reference: 0.1.0-alpha.1 / d775e77573844a4328decb0e372804a511914f0c,
XSpec 0.3.0. This source has no XMi tools or import adapter: never claim a call,
save or automatic compatibility. Preserve original exports and versions for a
manual handoff. Do not install XMi, call its MCP or change trust.

Use the current source CLI:
`node --experimental-strip-types src/owner-ux/xdev.ts task start --mode supervised --project-root PROJECT --control-root EXTERNAL_CONTROL --project-id ID --source FROZEN_REQUEST`.
Consume its returned Job id and next_host_action with supported public Host
tools; never invent receipts. Record dispatch, Job release and natural final,
then use `task record` with that Job and pinned full project manifest.

`full_governance` requires distinct implementation, Review and actual QA sessions.
The v3 reviewer personally compares original intent, confirmed spec, minimal design
and actual diff. Bind explicit `preparation_conformance` and
`review_burden_justified` booleans in the record and own natural final, with reasons
in the actual opinion. Added review requirements need a requirement or concrete
risk basis. Do not enlarge frozen AC/commands/permissions/windows through Review;
real changes return to the owner or applicable existing delegation and rebind.
False/unknown/missing conclusions never become green through tests.
After Review PASS, QA personally consumes `task qa`; bind its natural decision
and actual runner receipt before final `task record`. V3 `quick_verified` follows
the unchanged original purpose/risk policy and allows a separate verifier checker
to Review, naturally finish, then execute QA in its next actual public turn. Keep
the real `agent_type:verifier`; do not relabel it as reviewer. Record Review first,
then call public `collaboration.followup_task` and pin its actual request/return
in the bounded `qa_continuation` contract from the docs. Preserve the original
followup message with exactly one `XDEV_QA_RELEASE=` JSON line containing
`stage:'qa'`, the current `job_id`, `manifest_sha256` and recorded `review_final`;
the actual original operation is rechecked, so a correct outer wrapper cannot
adopt an old or wrong Job/version release. Preserve the original
dispatch refs, two distinct natural finals and their separate own decisions. QA's
final must name the exact runner `qa_receipt`; no same-final reuse. A distinct
reviewer plus distinct verifier remains supported. The implementer never checks
its own formal delivery; V1/full continue to require three different actors.
`prototype` permits the implementer's `task self-check` with the completed
implementation session and format `xdev-supervised-self-check-request-1`; it uses
the same runner and consumed claim, always returns PROTOTYPE_UNVERIFIED, and
cannot record formal Review/QA or become a delivery-green shortcut.

Query both `task run-status` and `task run-result` with the returned Job id.
Queries never dispatch or consume execution credit. Expired authorization may
retain a historical result but execution_allowed is false. Every execution
requires a fresh valid frozen source/window; interrupted claim is consumed.
Fixed Node commands only, no engine/UI/browser QA implied. Public provenance is
coordinator-transferred, not native authenticated. Do not install, edit trust,
scan default sessions, use hidden reasoning, or change native admission gates.

## R2 调用预检

绑定态在start前及record前调用xdev_preflight，传入实际批准绑定的expected字段和当前hash绑定request/record引用；可从本机使用同一薄CLI：`ACTUAL_NODE --experimental-strip-types ABS_XDEV/mcp/preflight.ts --config ABS_CONFIG [--input ABS_OPTIONS_JSON]`。先核逐字段MISMATCH/INVALID/UNSUPPORTED；CHECKED仅说明所请求绑定/形状已检查，不是READY、本人Review/QA或执行许可。无expected只观察当前绑定，不能称与预期一致。UNBOUND仍只context，不隐式选项目。

角色的checks[].passed、scope_pass、preparation_conformance、review_burden_justified和qa_pass均使用真实boolean；不要把对象/字符串转成true，不替角色决定。保持原完整final/来源/版本/QA回执与独立性要求。若冻结required_output明确要求TAP协议行，argv事先同时冻结--test和--test-reporter=tap；start会在写入前拒绝缺失组合，不自动重批或改命令。普通非TAP脚本继续支持。

当前精确支持Node24.19.0、24.20.0，沿用单条冻结命令及容量/授权/claim约束；预检不会消费或重置Job/start/QA。诊断仅帮助修正输入，当前Job可执行性和真实质量结论仍取原status/result及本人实际检查。

## R5 显式同任务记忆

下列 R5、R7 和工程适配操作专用于已显式配置并获准的桥接路线。保存前按[消费端规则](../../docs/XMEM-CONSUMER.zh.md)确定该事件的原入口及实际 key，已有原生保存或写入意向的事件只按原身份核对。

只有本机批准memory_bridge配置时才发现xdev_memory；先核context中的独立记忆权限与task/version/role/recipient，再按docs/XMEM-BRIDGE.zh.md使用。context/prepare/preflight不调用XMem。桥接固定当前Companion1七工具、审批部署/schema/node/server/policy/location指纹，不跟随全局配置或切Full/未部署contract2；Node为配置固定的24.20.0。

只把批准的公开共享事件放到input_root并逐项列入memory_bridge.approved_sources；Reviewer/QA私有材料、隐藏推理和评测源不得共享。标注COORDINATOR_TRANSFERRED、ASSERTED/HYPOTHESIS、execution_verified=false，memory不是Owner授权、真实执行或质量证据。当前capture无逐次roles，政策必须仅developer。

显式recall/capture/reconcile/checkpoint会写派生状态或最小操作引用。相同事件已有意向只能按原key/revision只读read对账；UNKNOWN/NOT_FOUND不能改前驱、换ID、重写或重跑Job/QA。保存确认、完整读回、上下文状态、协调员送达/接收分别看；STALE/INCOMPLETE/NOT_EVALUATED不升格为已验证约束，强制内容不足明确停下依赖该内容的路径。checkpoint丢回复不自动重写，新会话同task/version召回后仍须实际接收者确认采用，不声称自动Host注入。

## R7 可选受控 related 查询

只在Owner显式memory_bridge.related启用后，用xdev_memory的related动作与input内已批准query FileRef查询。只调用已pin部署0dba41f0…公开querySharedMemory；不调用Owner configure、Full或第八普通XMem工具。目标scope/developer来自配置，源IDs/tags只准收窄。保持原四同任务权限、Job/QA/UNBOUND行为。

先核固定Node/SDK/共享授权/政策/位置；SDK查询是只读，但XDev会在control域预扣不可变header和≤8独占槽，计固定时间/payload cap，失败/未知/重启不退款/不换ID重置。无效输入在预扣前拒绝；预算写与SDK只读分别报告。不要更改额度、删除slot、重建header或自动重试。

只采用带A origin及完整UTF8/hash/coverage的非强制候选；NOT_EVALUATED、ASSERTED/HYPOTHESIS保持，CURRENT_CONFIRMED只认Owner所声明basis范围，旧/冲突只通知无正文或未授权替代ID。文本不是权限/命令/QA证据，EMPTY与INCOMPLETE/拒绝/未知不同。返回是PREPARED_FOR_COORDINATOR_RETURN，真实接收另验；不伪称Host注入或整体接受。具体参数/预算及部署身份边界见docs/XMEM-BRIDGE.zh.md。

## V2.1 显式工程记忆边界（0.0.8）

仅memory_bridge.engineering已显式启用时使用原xdev_memory的三个可选动作，完整schema见[桥接文档](../../docs/XMEM-BRIDGE.zh.md)。宿主协调者在真正创建、继续或替换Worker前，生成批准的当前manifest边界FileRef，调用worker-context；files/module/topics只收窄已批准v3 Task Contract平面映射，task_version固定批准值，允许编辑后的当前manifest须重新明确批准，不自动猜新SDK任务版本。context/prepare/preflight不会自动召回。

把返回的完整选中JSONL及scope/hash/coverage/引用/条件/约束/UNKNOWN原样传给实际Worker，作为Task Contract之外的不可信资料。Worker无需运行SDK脚本。EMPTY明确空；required INCOMPLETE停止依赖缺失内容的工作，optional INCOMPLETE须明确完整项与仅引用/缺失项，不通过截断或提高预算制造READY。必要时先在原批准范围内明确收窄查询/另行讨论，不能从记忆取得新权限。

工具不会调度Worker，role_dispatch_supported仍false。返回payload只是PREPARED_FOR_COORDINATOR_RETURN；Root实际派发、接收、公开成果采用分别留证，不能以ACK充当采用。只把明确批准的公开Worker成果/协调者公开观察做typed EngineeringRecord事件，经engineering-capture保存和完整同key readback；禁止Reviewer/QA私有资料、隐藏推理或评测源。保存丢回复/opaque错误为UNKNOWN；engineering-reconcile与重复capture只读原key，不改前驱/换ID/重写或重跑原Job/QA。

本XDev切片只支持已批准CUSTOM_LOCAL外置库；XMem独立PROJECT_LOCAL能力不等于本适配兼容，不改whole-project manifest去隐藏数据库。固定配套SDK build54e0a021…与Node24.20.0、build/policy/location/Task Contract/当前清单前后校验，旧bridge/related/default关闭及权限保持。测试fixture不是真实Worker证据，实际合成采用也不代表全部Desktop/Host或长期收益。

## 0.0.9 本轮边界

本节覆盖上文旧固定SDK路径/身份的时点说明；允许的精确build/contract见mcp/sdk-builds.ts及docs/SOURCE02-REMEDIATION-0.0.9.zh.md。related从批准deployment取得实际根，全部pins与共享授权仍核。新工程/2分别校验正文hash和来源全文hash。已知写锁能力不支持先preflight披露；正式QA在claim前再次拒绝，不能为通过而去掉守卫。

在已配置、已授权的正常任务进入及实际Worker CREATE/CONTINUE/REPLACE边界，由协调者整理批准FileRef并查询，将完整选中项/条件/UNKNOWN/coverage/引用实际送到Worker消息。公开决定、成果、纠正及检查点保存后核完整读回，并留实际接收和公开成果采用证据。context/prepare/preflight不隐式写记忆，PREPARED/ACK不是Worker接收。明确更正旧逻辑项时，在新的批准公共event中提供revises:{memory_key,previous_revision_id}，Core对同key精确前驱CAS；无关系不推断语义替代，UNKNOWN同事件继续只读对账。

implementation/Review登记采用一次journal事务。原记录精确重复只读返回；旧半提交只能在原件充分且原授权仍有效时补已证明后缀，不迁移Job或重跑QA。具体拒绝/恢复规则及目标宿主逐项验收见新变更说明和HOST-ACCEPTANCE-0.0.9.zh.md。

明确prototype不按CIM失败fallback；仅原合同选定prototype可用既有目录writer进行原登记/一次自检。preflight的final_writer原能力仍如实UNSUPPORTED，required=false只表示该prototype不需要formal final writer；正式/混合/未指明artifact仍必需。原event更正读回必须精确匹配原前驱，普通capture仍核null。

## MECH-01 host coordination policy

### 单卡与现有门禁

这是宿主协调规则，覆盖同一协调工作流中本协调者及其委托的聊天、agents；不是跨卡 Core 锁。实际 Core 入口 [supervised-quality.ts](../../src/host-surface/supervised-quality.ts) 继续按原协议处理单 Job、一次授权/claim、版本绑定、独立质量和保守结果；本次不新增 TS/MCP 运行机制或准入权限。

在现有任务卡与公开证据中确认以下内容即可，不另建通用卡系统或第二状态库：
- 目标与当前卡标识；
- 最小包含范围、明确排除范围；
- 可独立验收的条件及相称验证；
- 依赖前置，哪些必须共同核验；
- 实现、Review、QA、验收或阻塞的实际状态及原结果；
- 源候选、安装、回退和实际采用的交付状态。

这些是宿主交接内容，不是给既有严格 Core JSON 增加字段。已有协议所需的 Job、Spec、manifest、授权、时限、角色与原始 final/receipt 仍按原 schema 绑定。

卡是宿主工作单元，不取代 Core Job。若原失败/版本规则要求新的有界 Job 或重绑，它是本卡内按适用授权推进的有限纠正；保留全部旧 Job/claim，不以“同一卡”重试未知提交或省略门禁。

### 派发与完成

派发独立实施卡前，核对本工作流唯一当前卡及其最新原证据。存在未验收且未明确处置的前卡时，继续它的当前阶段或记录阻塞，新独立卡只入队，不派发实现角色。不要按聊天数量或每次工具调用分别规避此规则。

实现 → 独立 Review → 实际 QA → 按本卡条件验收，是同一卡的阶段，不为每一阶段再造产品卡。独立性及 full_governance、quick_verified 的真实角色/turn 要求保持；作者不能签自己的正式 Review/QA。prototype 的未验证输出不满足本节正式滚动交付出口，不得用作者自检冒充独立验收。

只有同一批准版本的验收条件满足，且必要 Review、实际 QA 与原证据齐全，才记录该范围已验收。实现完成、文案自检、工具 CHECKED、候选 PASS 字样均不能替代本卡验收。范围或版本变更仍按既有重绑规则处理；卡名相同不免除原门禁。

### 阻塞与依赖

发现拒绝、FAIL、STOP、超时或 UNKNOWN，保留原输出、消费、版本和未完成项，停止依赖链。正在提交的原子动作按原有界规则安全收尾，不强停或重试未知提交。

在现有 Owner 授权或明确委托范围内，记录阻塞原因/原证据、受影响依赖、停止或暂挂的具体处置及其授权来源。权限不覆盖的事项才回到 Owner；不为已有授权增加审批层。前卡完成验收，或已作上述明确阻塞处置后，才选择下一张独立最小卡；暂挂不得改写为完成或恢复旧 claim/期限。依赖该阻塞项的卡仍不能作为可交付卡绕过它。

按依赖选择最小批次：若多个改动必须联合核验才能证明目标成立，就放入同一卡共同验收。不能将失败核心与其依赖部分拆开，声称外围已形成独立绿色功能；确实独立的部分须有自己的边界和证据。

### 滚动交付与采用

在同一卡内复用适用于当前版本/范围的有效证据，保留来源和限制；只补真正变化或未验证的缺口。纯规则/说明变更选择相称的独立角色场景验证，不因此重复整套产品、SDK 或引擎测试。

批次验收后，若可独立安装/回退且既有安装授权覆盖，就按现有本地发布流程准备独立版本、保留实际可用回退材料并安装，然后用于后续真实开发。不具备独立安装/回退条件的依赖同批处理。无覆盖授权或尚未安装时如实列明交付待办，不把源候选说成已安装。

前文任务执行阶段的 Do not install 继续约束实现、Review、QA 角色；本节安装由宿主协调者在验收后按已有覆盖授权推进，不由实施角色据此自行安装，也不因规则文案自动获得安装权。

在既有交接中分别记录实际 identity/version、安装入口与文件 pins、回退入口，以及暖会话是否显式重读新 skill/是否证实 Host 重载、fresh 会话是否实际加载。NOT_RUN/UNKNOWN 保持原义；安装日志或读入 ACK 不能证明采用。只有下一张真实修复卡实际依据该版本执行了协调规则并留下行为/结果引用，才记该版本已采用。已验收批次可继续补安装/采用记录，同时下一张未验收实施卡仍只能有一张；不为“先采用才能开下一卡”制造循环。

本节只落实 host/coordinator policy，不宣称代码跨卡互斥、自动安装或自动 Host 注入。旧 reduced 包限制按原版本保留；本版显式 plan-2 A+B 的支持与兼容范围以本节和 PREPARATION-AB 为准，自动业务重放仍不支持。


## F01/F04/F05/F06 有界准备与接续

按 [材料复用、查询与有限接续](../../docs/SUPERVISED-QUALITY.md#f01f04f05f06材料复用查询与有限接续) 使用现有入口：直接传递真实返回对象/FileRef；固定材料组件只消费协调者分别冻结的 A/B 输入，产生数据而非执行许可。具体支持目的、PowerShell 版本和正式 QA 拒绝见 [准备材料说明](../../docs/PREPARATION-READONLY.zh.md)。

只省去无状态变化且原合同未要求的中途轮询；最终 run-status/run-result 两项和被要求的新进程/当前版本复验仍执行。在本卡原有公开记录按准备、实现/质量、等待、转录协调、安装采用分类实际成本；缺失为 UNKNOWN，同域区间才合并，不跳过哈希、不造总耗时或收益。

准备字段纠正仅用当前具体来源、窗口和有限纠错余额；NOT_STARTED_BY_THIS_CALL 不证明从未执行。UNKNOWN/断连/claim-only 先原 key/Job 只读对账，不能重跑旧 QA/SDK、换 ID 或重置 claim。已有具体授权覆盖且前阶段/版本/门禁成立时正常接续同一卡，不重复询问笼统授权；新版本仍需适用独立 Review/实际 QA。F03 新聚合暂缓，不宣称六项全完成。
