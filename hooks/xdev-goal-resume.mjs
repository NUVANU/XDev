import { isAbsolute, resolve } from "node:path";

const MAX_INPUT_BYTES = 32 * 1024;
const continuationPrompts = new Set([
  "继续开发",
  "继续按旧目标推进",
  "继续自主开发",
  "继续按原计划开发",
]);

export function matchesContinuationPrompt(prompt) {
  return typeof prompt === "string"
    && continuationPrompts.has(prompt.trim().replace(/[.!?。！？]$/u, "").trimEnd());
}

async function readInput() {
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size <= MAX_INPUT_BYTES) chunks.push(chunk);
  }
  if (size > MAX_INPUT_BYTES) return null;
  const raw = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks, size));
  return JSON.parse(raw);
}

async function resumeOutput(input) {
  const { cwd, prompt } = input ?? {};
  if (input?.hook_event_name !== "UserPromptSubmit" || !matchesContinuationPrompt(prompt)
    || typeof cwd !== "string" || !isAbsolute(cwd) || resolve(cwd) !== cwd) return {};

  const { loadSessionLocalConfig } = await import("../mcp/configure.ts");
  loadSessionLocalConfig(cwd);

  return {
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: "XDev 接续提醒：本轮若已获准第一次实质继续旧里程碑，请按里程碑 Goal 流程在当前会话核对原生 Goal、任务卡和授权，符合条件时当次提供选项。纯只读交接只核对资料。Goal 须经用户明确选择。未启用 Goal 时，同一回合继续剩余已授权且未受阻的工作，直至原验收或停止条件。",
    },
  };
}

if (import.meta.main) {
  const output = await readInput().then(resumeOutput).catch(() => ({}));
  process.stdout.write(JSON.stringify(output) + "\n");
}
