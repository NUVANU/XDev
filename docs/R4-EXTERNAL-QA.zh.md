# 接收独立 QA 的项目测试证据

新版项目内 XDev 支持按任务接入可信 QA 取证方。项目继续使用自己已获批准的测试方式，XDev 记录独立 Review，约束本次验收，并校验原始结果与正式交付资格。此入口适用于采用新协议的任务。

## 批准一项任务

统筹者根据已确认的范围生成 request-5 和规格材料，向 Owner 说明项目、候选范围、行为与回归验收项、完整测试命令、时限、测试环境与可信取证方。Owner 批准后，由本机协调者将本次 request 的准确 FileRef 放入项目的 `approved_requests`。FileRef 包含 `input_root` 内的规范绝对路径与当前 SHA-256。项目内布局可沿用 `.xdev/local-config.json`、`.xdev/control` 和 `.xdev/input`。

在已确认规格和 request 中写入完全相同的 `external_qa` 对象：

```json
{
  "format": "xdev-external-qa-policy-1",
  "public_key_spki": "BASE64_OF_APPROVED_ED25519_DER_SPKI"
}
```

公钥应来自 Owner 确认过的独立 QA 取证方。私钥由该取证方在候选、项目输入和 XDev 控制域之外保管。签名把内容绑定到所配置公钥。对实际运行与执行者的信任依赖该取证方核实原始进程、候选和身份。项目作者、统筹者的自报以及历史测试回执都不足以登记成当前 Job 的 QA。现有公开会话证据仍按其原来的非原生身份认证语义核验。

外部 QA 的每条冻结命令使用完整 argv，首项是项目测试运行时的规范绝对路径。命令仍关联已确认 AC 与输出判据，并保留已批准的项目根与独立测试环境。XDev 保存这些命令作为验收的比对对象。实际运行由独立 QA 按本次具体授权执行。

在本机配置开启本任务所需的 `write_jobs` 与 `accept_qa_evidence`。`execute_qa` 用于 XDev 内置 Node 执行器，可保持关闭。现有暂存开关仍由项目单独决定。配置更新后重新加载该项目的 MCP 进程，调用 `xdev_context` 和 `xdev_preflight` 核对项目根、授权和同一请求。配置和精确 FileRef 的批准不代替真实 Review、运行或 QA 最终判定。

## 领用、实跑和登记

1. 沿用 `xdev_start` 或既有本地 `task start` 建立正式 Job，按同一候选登记实施和独立 Review。Review 通过后，由实际 QA 会话使用当前 QA request 调用 `xdev_qa_claim` 或 `task qa-claim`。保存返回的完整挑战及冻结命令。这一步记在原 Job 的一次执行占用里。
2. 独立 QA 按该挑战实际运行已批准的测试。取证方记录每条命令对应的时间、进程退出、完整 stdout/stderr 和失败/跳过，并用本任务冻结的公钥所对应的私钥签署整份结果。记录完整输出源，原始输出丢失或仍有未知写入时先核对原执行。
3. 使用 `xdev_qa_admit` 或本地 `task qa-admit` 提交原签名回执。MCP 提交使用项目 `input_root` 内的精确 FileRef；本地 CLI 使用绝对来源。签名正确后还要核对原 claim、Job、当前候选、执行者、命令、AC、退出和原始流。只将已验真的实际结果写入当前 Job。
4. QA 会话依据实际结果提交自己的自然 final，准确引用 XDev 返回的 `qa_receipt`。以 `xdev_record` 或 `task record` 登记后，同时查询 `xdev_status` / `xdev_result` 或本地 `task run-status` / `task run-result`。以同一候选的 `delivery_allowed` 作为 XDev 的正式质量判定。

失败执行仍保留一次占用与真实回执。未知提交先查原 Job、claim 和证据原件。旧运行、既有授权、初始公钥配置和独立性各按原记录解释。签名不授予发布权限。

## 取证方协议

签名回执封套包含 `format`（`xdev-external-qa-receipt-1`）、`challenge`（领用结果原对象）、`manifest_sha256_before`、`manifest_sha256_after`、`outputs` 和 `signature`。候选摘要是项目实际运行前后的清单摘要，回执按冻结命令的顺序写入 `outputs`。每项记录 `id`、完整 `argv`、`cwd`、`executable_sha256`、`started_at`、`ended_at`、`status`（`COMPLETED`、`ERROR` 或 `TIMED_OUT`）、`exit_code`、`signal`、`skipped_or_failed_summary`，以及 `stdout`、`stderr` 两个流对象。每个流包含 `base64`、`bytes` 和 `sha256`。保留原始流并遵循当前入口的容量限制。

每条命令必须在冻结的时限和任务授权窗口内。每个原始流最多 65,536 字节，MCP 签名回执的规范 JSON 上限为 512 KiB。无法提供完整原始流时，应保留原执行记录并报告证据缺口。MCP 的 Node 同步执行时限只适用于内置 Node QA。外部测试的运行时间属于该任务原有授权，领用和提交本身均为短时调用。

取证方从回执移除顶层 `signature` 后，以 XDev Store 的 `canonical` 生成规范 JSON。用当前获准的 Ed25519 私钥签这段 JSON 的 UTF-8 字节（无需追加换行），把签名字节按标准 Base64 写入 `signature`。可直接使用 `src/job-runtime/store.ts` 导出的 `canonical`，再调用 Node `sign(null, Buffer.from(canonical(payload), 'utf8'), privateKey)`，或在取证方自己的工具中产生同样的字节。私钥只在取证方读取。XDev 在验收入口只读取批准的公钥及回执。
