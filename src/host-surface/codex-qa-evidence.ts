import { isAbsolute, resolve } from 'node:path';
import { canonical } from '../job-runtime/storage-identity.ts';
import { parseNativeJson } from './d1-native-records.ts';
import type { ExternalQaChallenge } from './external-qa-evidence.ts';

export type CodexQaPolicy = {
  format: 'xdev-codex-qa-policy-1';
  coordinator_thread_id: string;
  executable: string;
  executable_sha256: string;
};
export type CodexQaLocator = {
  format: 'xdev-codex-qa-locator-1';
  qa_thread_id: string;
  turn_id: string;
};
type Command = { id: string; argv: string[]; timeout_ms: number; required_output: string[] };
export type CodexQaProbe = { node: string; script: string; control_root: string; request: { path: string; sha256: string } };
type Obj = Record<string, unknown>;
export type CodexQaObservation = { thread: unknown; turn: unknown };
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const digest = /^[0-9a-f]{64}$/;
const maxOutput = 49152;

function need(value: unknown, reason: string): asserts value {
  if (!value) throw new Error('SUPERVISED_CODEX_QA_' + reason);
}
function object(value: unknown, reason: string): Obj {
  need(value && typeof value === 'object' && !Array.isArray(value), reason);
  return value as Obj;
}
function exact(value: unknown, fields: string[], reason: string): Obj {
  const record = object(value, reason);
  need(Object.keys(record).length === fields.length && fields.every(k => Object.hasOwn(record, k)), reason);
  return record;
}
function match(value: unknown, re: RegExp): value is string {
  return typeof value === 'string' && re.test(value);
}
export function codexQaPolicy(value: unknown): CodexQaPolicy {
  const row = exact(value, ['format', 'coordinator_thread_id', 'executable', 'executable_sha256'], 'POLICY_INVALID');
  need(row.format === 'xdev-codex-qa-policy-1' && match(row.coordinator_thread_id, uuid)
    && typeof row.executable === 'string' && isAbsolute(row.executable) && resolve(row.executable) === row.executable
    && match(row.executable_sha256, digest), 'POLICY_INVALID');
  return row as CodexQaPolicy;
}
export function codexQaLocator(value: unknown): CodexQaLocator {
  const row = exact(value, ['format', 'qa_thread_id', 'turn_id'], 'LOCATOR_INVALID');
  need(row.format === 'xdev-codex-qa-locator-1' && match(row.qa_thread_id, uuid) && match(row.turn_id, uuid), 'LOCATOR_INVALID');
  return row as CodexQaLocator;
}

/** The QA agent runs this exact body in Codex. XDev does not run it. */
export function validateCodexQaArgv(command: Command) {
  need(command.argv.length > 0 && isAbsolute(command.argv[0]!) && /\.exe$/i.test(command.argv[0]!)
    && command.argv.every(arg => !/[\x00-\x1f]/.test(arg)
    && Buffer.from(arg, 'utf8').toString('utf8') === arg), 'COMMAND_INVALID');
}
export function codexQaCommand(command: Command, claim: string, manifest: string, probe: CodexQaProbe): string {
  validateCodexQaArgv(command);
  need(match(claim, digest) && match(manifest, digest), 'COMMAND_INVALID');
  const quote = (arg: string) => `([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${Buffer.from(arg, 'utf8').toString('base64')}')))`;
  const guard = [probe.node, '--experimental-strip-types', probe.script, probe.control_root, probe.request.path,
    probe.request.sha256, manifest, claim].map(quote).join(' ');
  const body = [
    `$ErrorActionPreference='Stop'; if ($PSVersionTable.PSVersion -lt [version]'7.3') { throw 'XDEV_QA_POWERSHELL_7_3_REQUIRED' }`,
    `$PSNativeCommandArgumentPassing='Standard'; $PSNativeCommandUseErrorActionPreference=$false; $env:XDEV_QA_CLAIM='${claim}'`,
    `& ${guard} BEFORE; if ($LASTEXITCODE -ne 0) { exit 1 }`,
    `$global:LASTEXITCODE=$null; & ${command.argv.map(quote).join(' ')}; $xdevQaExit=$LASTEXITCODE`,
    `if ($xdevQaExit -isnot [int]) { exit 1 }; & ${guard} AFTER; if ($LASTEXITCODE -ne 0) { exit 1 }`,
    `Microsoft.PowerShell.Utility\\Write-Output 'XDEV_QA_COMPLETE=${claim}'; exit $xdevQaExit`,
  ].join('; ');
  need(Buffer.byteLength(body) <= 8192, 'COMMAND_INVALID');
  return body;
}

/** Retain only the public role, terminal state, matching commands and final. */
export function selectCodexQaObservation(threadSource: unknown, turnSource: unknown, claim: string): CodexQaObservation {
  const thread = object(threadSource, 'THREAD_UNAVAILABLE');
  const spawn = object(object(object(thread.source, 'THREAD_SOURCE').subAgent, 'THREAD_SOURCE').thread_spawn, 'THREAD_SOURCE');
  const turn = object(turnSource, 'TURN_UNAVAILABLE');
  need(Array.isArray(turn.items) && turn.items.length <= 192, 'ITEM_LIMIT');
  const items = turn.items.map(value => object(value, 'ITEM_INVALID'));
  const retain = items.filter(item => item.type === 'agentMessage' && item.phase === 'final_answer'
    || item.type === 'commandExecution' && Array.isArray(item.commandActions)
       && item.commandActions.some(action => action && typeof action === 'object' && typeof action.command === 'string' && action.command.includes(claim)));
  need(retain.length <= 9, 'ITEM_LIMIT');
  for (const item of retain) {
    if (item.type === 'commandExecution') need(typeof item.aggregatedOutput === 'string' && Buffer.byteLength(item.aggregatedOutput) <= maxOutput, 'OUTPUT_UNAVAILABLE');
  }
  return {
    thread: { id: thread.id, cwd: thread.cwd, parentThreadId: thread.parentThreadId, threadSource: thread.threadSource,
      ephemeral: thread.ephemeral, agentRole: thread.agentRole, source: { subAgent: { thread_spawn: {
        parent_thread_id: spawn.parent_thread_id, depth: spawn.depth, agent_path: spawn.agent_path, agent_role: spawn.agent_role,
      } } } },
    turn: { id: turn.id, status: turn.status, itemsView: turn.itemsView, startedAt: turn.startedAt,
      completedAt: turn.completedAt, error: turn.error, items: retain.map(item => item.type === 'agentMessage'
        ? { type: item.type, phase: item.phase, id: item.id, text: item.text, completedAtMs: item.completedAtMs }
        : { type: item.type, id: item.id, source: item.source, cwd: item.cwd, pluginId: item.pluginId,
          commandActions: item.commandActions, aggregatedOutput: item.aggregatedOutput, status: item.status,
          exitCode: item.exitCode, startedAtMs: item.startedAtMs, completedAtMs: item.completedAtMs }) },
  };
}

export function checkCodexQaObservation(observed: CodexQaObservation, policy: CodexQaPolicy, locator: CodexQaLocator,
    challenge: ExternalQaChallenge, commands: Command[], criteria: string[], probe: CodexQaProbe, admittedAt: string) {
  const view = selectCodexQaObservation(observed.thread, observed.turn, challenge.claim_sha256);
  const thread = object(view.thread, 'THREAD_UNAVAILABLE');
  const spawn = object(object(object(thread.source, 'THREAD_SOURCE').subAgent, 'THREAD_SOURCE').thread_spawn, 'THREAD_SOURCE');
  need(thread.id === locator.qa_thread_id && thread.id !== policy.coordinator_thread_id
    && thread.threadSource === 'subagent' && thread.ephemeral === false
    && thread.parentThreadId === policy.coordinator_thread_id && spawn.parent_thread_id === policy.coordinator_thread_id
    && spawn.depth === 1 && thread.agentRole === 'verifier' && spawn.agent_role === 'verifier'
    && spawn.agent_path === challenge.qa_session_ref && thread.cwd === challenge.project_root, 'AGENT_BINDING');
  const turn = object(view.turn, 'TURN_UNAVAILABLE');
  const observedAt = Date.parse(admittedAt), claimed = Date.parse(challenge.claimed_at), expires = Date.parse(challenge.expires_at);
  need(turn.id === locator.turn_id && turn.status === 'completed' && turn.itemsView === 'full' && turn.error === null
    && typeof turn.startedAt === 'number' && Number.isSafeInteger(turn.startedAt)
    && typeof turn.completedAt === 'number' && Number.isSafeInteger(turn.completedAt)
    && turn.startedAt <= turn.completedAt && turn.completedAt * 1000 <= observedAt
    && (turn.completedAt + 1) * 1000 > claimed && observedAt <= expires, 'TURN_NOT_COMPLETE');
  const items = (turn.items as unknown[]).map(item => object(item, 'ITEM_INVALID'));
  const turnStart = (turn.startedAt as number) * 1000, turnEnd = ((turn.completedAt as number) + 1) * 1000;
  need(items.every(item => typeof item.id === 'string' && item.id.length <= 128)
    && new Set(items.map(item => item.id)).size === items.length, 'ITEM_ID');
  const finals = items.filter(item => item.type === 'agentMessage');
  need(finals.length === 1 && typeof finals[0]!.text === 'string' && Buffer.byteLength(finals[0]!.text) <= 7168, 'ORIGINAL_FINAL_REQUIRED');
  const final = exact(parseNativeJson(finals[0]!.text as string),
    ['format', 'role', 'session_ref', 'job_id', 'task_id', 'spec_sha256', 'manifest_sha256', 'claim_sha256', 'decision', 'qa_pass', 'checks'], 'FINAL_INVALID');
  need(final.format === 'xdev-codex-qa-final-1' && final.role === 'qa' && final.session_ref === challenge.qa_session_ref
    && final.job_id === challenge.job_id && final.task_id === challenge.task_id && final.spec_sha256 === challenge.spec_sha256
    && final.manifest_sha256 === challenge.manifest_sha256 && final.claim_sha256 === challenge.claim_sha256
    && (final.decision === 'PASS' || final.decision === 'FAIL') && final.qa_pass === (final.decision === 'PASS'), 'FINAL_BINDING');
  need(Array.isArray(final.checks) && final.checks.length === criteria.length, 'FINAL_CHECKS');
  const checks = final.checks.map(value => exact(value, ['id', 'passed', 'reason'], 'FINAL_CHECKS'));
  need(new Set(checks.map(value => value.id)).size === criteria.length && checks.every(value =>
    typeof value.id === 'string' && criteria.includes(value.id) && typeof value.passed === 'boolean'
      && typeof value.reason === 'string' && value.reason.trim().length > 0)
    && (final.decision !== 'PASS' || checks.every(value => value.passed)), 'FINAL_CHECKS');
  const results = items.filter(item => item.type === 'commandExecution');
  need(results.length === commands.length, 'COMMAND_COUNT');
  let previousEnd = claimed;
  const outputs = commands.map(command => {
    const body = codexQaCommand(command, challenge.claim_sha256, challenge.manifest_sha256, probe);
    const matches = results.filter(item => Array.isArray(item.commandActions) && item.commandActions.length === 1
      && canonical(item.commandActions[0]) === canonical({ type: 'unknown', command: body }));
    need(matches.length === 1, 'COMMAND_BINDING');
    const item = matches[0]!;
    const { startedAtMs, completedAtMs, aggregatedOutput: output } = item;
    need(item.cwd === challenge.project_root && item.source === 'unifiedExecStartup' && item.pluginId === null
      && typeof startedAtMs === 'number' && Number.isSafeInteger(startedAtMs) && startedAtMs >= previousEnd && startedAtMs >= turnStart
      && typeof completedAtMs === 'number' && Number.isSafeInteger(completedAtMs) && completedAtMs >= startedAtMs
      && completedAtMs < expires && completedAtMs < turnEnd && completedAtMs <= observedAt
      && completedAtMs - startedAtMs <= command.timeout_ms
      && typeof item.exitCode === 'number' && Number.isSafeInteger(item.exitCode)
      && (item.exitCode === 0 ? item.status === 'completed' : item.status === 'failed'), 'COMMAND_NOT_COMPLETE');
    previousEnd = completedAtMs;
    const end = 'XDEV_QA_COMPLETE=' + challenge.claim_sha256;
    need(typeof output === 'string' && output.trimEnd().split(/\r?\n/).at(-1) === end
      && !/\b(?:output truncated|truncated output)\b/i.test(output), 'OUTPUT_END_MISSING');
    const lines = output.trimEnd().split(/\r?\n/);
    const marker = challenge.claim_sha256 + ':' + challenge.manifest_sha256;
    const before = 'XDEV_QA_BEFORE=' + marker, after = 'XDEV_QA_AFTER=' + marker;
    need(lines.filter(line => line === before).length === 1 && lines.filter(line => line === after).length === 1
      && lines.at(-2) === after && lines.indexOf(before) < lines.length - 2, 'MANIFEST_OBSERVATION_MISSING');
    const testOutput = lines.slice(lines.indexOf(before) + 1, -2).join('\n');
    const skipped = /(?:#|ℹ)\s*(?:skipped|cancelled|todo|fail)\s+[1-9]\d*\b/.test(testOutput);
    return { command_id: command.id, item_id: item.id, passed: item.exitCode === 0 && !skipped
      && command.required_output.every(text => testOutput.includes(text)) };
  });
  need(new Set(outputs.map(output => output.item_id)).size === commands.length, 'COMMAND_REUSED');
  const finalAt = finals[0]!.completedAtMs;
  need(typeof finalAt === 'number' && Number.isSafeInteger(finalAt) && finalAt >= previousEnd
    && finalAt < expires && finalAt < turnEnd && finalAt <= observedAt, 'FINAL_TIME');
  return { view, outputs, finalText: finals[0]!.text as string,
    passed: final.decision === 'PASS' && outputs.every(output => output.passed) };
}
