import { createHash } from "node:crypto";
import { closeSync, lstatSync, mkdirSync, openSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";
import { loadSessionLocalConfig, noLinks, within } from "../mcp/configure.ts";
import { observeSessionPreflight } from "../mcp/tools.ts";

async function readInput() {
  let raw = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 32 * 1024) return null;
  }
  try { return JSON.parse(raw); }
  catch { return null; }
}

function hasLocator(root) {
  // Do not walk up, infer a project, or execute a workspace registration.
  const locator = join(root, ".xdev", "local-config.json");
  try { lstatSync(locator); return true; }
  catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return false;
    throw error;
  }
}

function errorCode(error) {
  return typeof error?.message === "string" && /^[A-Z0-9_:.-]{1,120}$/.test(error.message)
    ? error.message
    : "XDEV_PREFLIGHT_UNAVAILABLE";
}

function readiness(binding) {
  const report = observeSessionPreflight(binding);
  const problems = [];
  if (!report.permissions.write_jobs) problems.push("Job 写入未授权");
  if (!report.permissions.execute_qa && !report.external_qa.accept_qa_evidence) {
    problems.push("正式 QA 执行未授权，外部 QA 回执接收未授权");
  }
  if (!report.approved_request_count) problems.push("没有已批准的请求");
  for (const check of report.checks) {
    if (check.status !== "CHECKED" && check.required !== false) {
      problems.push(errorCode({message: check.code ?? check.field.toUpperCase()}));
    }
  }
  return problems.length
    ? `XDev 正式流程受阻（${problems.join("；")}）。可继续具体已授权的独立离线工作。`
    : "XDev 项目及宿主预检通过。正式开工仍由原入口核对本次批准的精确请求。";
}

function observeCompaction(root, sessionId, dataRoot) {
  if (typeof sessionId !== "string" || !sessionId || sessionId.length > 128
    || typeof dataRoot !== "string" || !isAbsolute(dataRoot)
    || resolve(dataRoot) !== dataRoot || within(root, dataRoot) || within(dataRoot, root)) {
    throw new Error("XDEV_SESSION_COUNTER_UNAVAILABLE");
  }
  noLinks(dataRoot);
  const counters = join(dataRoot, "compaction-observations-v1");
  noLinks(counters);
  mkdirSync(counters, {recursive: true, mode: 0o700});
  noLinks(counters);
  const key = createHash("sha256").update(sessionId).digest("hex");
  // Exclusive markers count at most three actual events, even if two hooks overlap.
  for (const count of [1, 2, 3]) {
    const marker = join(counters, `${key}-${count}`);
    try { closeSync(openSync(marker, "wx", 0o600)); return count; }
    catch (error) {
      if (error.code !== "EEXIST") throw error;
      const info = lstatSync(marker);
      if (!info.isFile() || info.nlink !== 1 || info.size !== 0) throw error;
    }
  }
  return null;
}

const continuation = "等当前写入、验证和结果登记安全收尾后，整理 XSpec 与里程碑、候选与 Job、剩余验收项、原始回执与失败或未知状态、下一步。新对话先核对原记录与权限，再接续原 Job 或已授权的下一步。";

function sessionOutput(input) {
  const {cwd, source, session_id: sessionId} = input ?? {};
  if (input?.hook_event_name !== "SessionStart" || typeof cwd !== "string"
    || !isAbsolute(cwd) || resolve(cwd) !== cwd || !["startup", "resume", "compact", "fork"].includes(source)) return {};

  let binding, observation;
  try {
    if (!hasLocator(cwd)) return {};
    binding = loadSessionLocalConfig(cwd);
    observation = readiness(binding);
  } catch (error) {
    const reason = errorCode(error);
    if (reason === "MCP_SESSION_PROJECT_BINDING_MISMATCH") return {};
    observation = `XDev 会话预检暂不可用（${reason}）。正式工作仍须通过原入口检查。`;
  }

  let message = observation;
  if (source === "compact" && binding) {
    let count;
    try { count = observeCompaction(cwd, sessionId, process.env.PLUGIN_DATA); }
    catch { count = undefined; }
    if (count === 1 || count === null) {
      return {hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: observation}};
    }
    if (count === undefined) message += " 当前无法可靠累计对话压缩次数。";
    if (count === 2) message += ` XDev 已观察到本对话第二次压缩。请在安全节点交接，争取在第三次压缩前换新对话。${continuation}`;
    if (count === 3) message += ` XDev 已观察到本对话第三次压缩。请在下一个安全节点优先换新对话。${continuation}`;
  } else if (source !== "compact") {
    message += " 若接续旧对话，先读回原任务卡、XSpec、候选、Job 和剩余验收项。";
  }
  return {systemMessage: message, hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: message}};
}

process.stdout.write(JSON.stringify(sessionOutput(await readInput())) + "\n");
