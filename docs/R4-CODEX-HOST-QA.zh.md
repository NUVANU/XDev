# Codex 本机独立 QA 原始回执

Codex 统筹者按已确认的 XSpec 切分和派发最小验收模块，安排没参与实现的独立 verifier。独立 Review 放行后，QA 在同一候选上实跑测试并自然提交最终判定。XDev 在验收登记时读取该 QA 回合的原始命令、退出、相关输出与最终判定。

## 使用流程

1. 统筹者准备 v5 请求与确认规格，冻结 QA 命令、验收判据和执行上限。选用 Codex 本机回执时，两份材料的 `external_qa` 固定为 `{format:"xdev-codex-qa-policy-1",coordinator_thread_id,executable,executable_sha256}`。`executable` 由统筹者从这台机器的 Codex Desktop 安装解析并计算摘要。QA agent 由 Codex 按原授权派发，不写进开工规格。外部签名方式使用原协议。 [原签名回执](R4-EXTERNAL-QA.zh.md)
2. 沿用原已批准的 Job。项目 MCP 对这项任务使用 `write_jobs` 和 `accept_qa_evidence`。QA 领用既有 `xdev_qa_claim` 或 `task qa-claim` 后，在同一工程目录通过 Codex 的 PowerShell 工具逐条原样运行返回的 `codex_command`。命令中的只读核对在实跑前后各比较一次冻结候选。QA 最终消息保留精确 JSON，字段为 `format:"xdev-codex-qa-final-1"`、`role:"qa"`、`session_ref`、`job_id`、`task_id`、`spec_sha256`、`manifest_sha256`、`claim_sha256`、`decision:"PASS"|"FAIL"`、`qa_pass` 和 `checks`。逐条 `checks` 包含验收项 `id`、`passed` 和有证据依据的 `reason`。
3. QA 自然结束后，统筹者用 `xdev_qa_admit` 或 `task qa-admit` 提交 `{format:"xdev-codex-qa-locator-1",qa_thread_id,turn_id}`。线程和回合取自宿主原生记录。XDev 在 Windows 用户的本机 Codex 默认会话存储读回直接子代理身份、选定原回合、绑定命令和最终判定，核对实跑前后候选与冻结判据。统筹者用原最终消息和此时生成的 `qa_receipt` 调用 `xdev_record` 或 `task record`，使用 `xdev_deliver` 或 `task deliver` 核对交付。

## 运行边界

当前支持 Windows 本机 Codex Desktop 的已持久化直接 QA 子代理。执行使用 PowerShell 7.3 或更新版本及冻结的绝对路径 `.exe`，Python 等测试通过对应的解释器执行。读取仅调用该安装的本机 App Server 的线程元数据和有界回合读回。回执保存与本次领取标记匹配的原始命令项及同回合最终消息。QA 只需让项目测试产出可复查的关键证据。例如 Windows 开窗验收的证据应绑定冻结候选、实际系统浏览器窗口、目标页面和结果。

缺少本机原记录、超时、输出不完整、原 QA 最终消息缺失、候选漂移或命令与结果不一致，沿原 Job 对账并保留阻塞。其他宿主、隔离桌面或远程 CI 的结果仍可走已确认签名来源。Codex 回合读回只适用于读取本机原结果，继续复用原授权、独立 Review 与正式交付检查。
