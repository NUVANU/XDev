# 开工预检、正式交付检查和接续提醒

## 开工

对当前工作目录有明确 `.xdev/local-config.json` 定位文件的 Codex 根会话，插件 SessionStart 在启动、恢复、分叉及压缩后默认读取本机配置，复用预检报告本地权限、已批准请求数量与宿主能力。未发现定位文件时安静跳过。项目本地 v24 布局也可按明确路径观察。会话预检为只读，不选择批准请求或重连宿主，也不运行 XMem。已注册的独立项目 MCP 仍以其实际加载的版本与配置为准。

正式 Node request-5 的绑定态 `xdev_start` 自动核对精确 FileRef、Job 写入权限、当前预检、受支持的宿主能力和用量上限，随后才进入原 Job 写入和预扣。`execute_qa` 在运行内置 Node QA 时单独核对。外部 QA request-5 按[项目回执接入](R4-EXTERNAL-QA.zh.md)分别核对 Job 写入与回执接收授权。没有可用权限或宿主能力时，已获授权且独立于正式 Job 的离线工作可继续。旧请求保留原入口规则。监督 CLI 沿用其显式授权、项目根和原内核守卫。

## 继续里程碑

Codex 实际加载且信任 `UserPromptSubmit` Hook 时，当前项目根会话收到「继续按旧目标推进」或「继续自主开发」等白名单短语后，会先只读核对该目录的 `.xdev/local-config.json`，再在本回合给统筹者添加静态提醒。提示开头和结尾的空白及句尾标点可省略。缺少有效配置、项目根不一致、引用这些短语或讨论其他事项时安静跳过。Hook 只读取本次输入和项目定位，不读转录、存储消息、创建 Goal 或自动派发工作。

纯只读交接完成后，用户明确批准实质继续旧里程碑的当次按[里程碑 Goal](CODEX-MILESTONE-GOAL.zh.md)核对本会话和现有任务。符合条件时提供原生选项，选项工具不可用时用文字说明。创建仍需要用户明确选择。Goal 尚未启用时，同一回合继续已授权且未受阻的工作。缺少信任或当前宿主尚未加载 Hook 时，技能流程仍按实际可用能力执行。

## 正式交付

绑定态 MCP 调用 `xdev_deliver`，提供 `job_id` 和要交付的 `manifest_sha256`。CLI 示例：

```text
node --experimental-strip-types src/owner-ux/xdev.ts task deliver --mode supervised --project-root ABS_PROJECT --control-root ABS_CONTROL --project-id PROJECT_ID --job job:UUID --manifest-sha256 CANDIDATE_SHA256
```

入口现场读取真实 Job 和原验收证据。只有原 Core 查询同一候选并有交付资格时返回 `SUPERVISED_DELIVERY_ALLOWED`。同版结果缺失、候选过时或查询异常时 CLI 退出非零，MCP 返回错误。调用方用本次结果决定是否发布对应候选。历史查询用 `run-status` 或 `run-result`。下游发布入口须实际调用此检查，任意 shell 或手工发布的拦截由其宿主负责。

## 换新对话

Codex 专用安装包使用显式声明 Hook 的 `.codex-plugin/plugin.json`，并保留完整源码中的便携版清单供其他宿主使用。当前 Codex 若选中根目录的便携版 `plugin.json`，不会发现这组 Hook，因此 Codex 安装包省略该便携版清单。每个 Hook 按 Codex 原生信任状态生效。

Codex 已加载并信任此 Hook 时，按根会话的实际压缩事件计数。第二次提醒在安全节点交接，第三次提醒优先完成交接。计数最多保留三个事件，只写插件状态目录，不读对话历史。插件状态目录不可用时显示计数未确认。

等旧对话写入、验证和登记安全收尾，整理 XSpec 和里程碑、候选与 Job、剩余验收项、原回执、失败和未知状态、下一步。启动新对话后，开工预检仍自动运行。接班者先读回交接与原记录，按原身份核对后继续当前 Job 或已获授权的下一步。更换对话不重置授权、失败或额度。已启用的 Codex Goal 与原生 Hook 信任规则各按宿主配置处理。
