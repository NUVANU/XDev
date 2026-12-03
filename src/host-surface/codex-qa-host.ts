import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, lstatSync, openSync, readFileSync, readSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JsonlRpcClient, record, type JsonlConnection } from '../integrations/codex/rpc.ts';
import { parseNativeJson } from './d1-native-records.ts';
import { codexQaLocator, codexQaPolicy, selectCodexQaObservation,
  type CodexQaLocator, type CodexQaObservation, type CodexQaPolicy } from './codex-qa-evidence.ts';

const self = fileURLToPath(import.meta.url);
const timeLimit = 15000;
function need(value: unknown, reason: string): asserts value {
  if (!value) throw new Error('SUPERVISED_CODEX_QA_' + reason);
}
function verifyExecutable(policy: CodexQaPolicy) {
  need(process.platform === 'win32', 'HOST_UNSUPPORTED');
  const bin = join(homedir(), 'AppData', 'Local', 'OpenAI', 'Codex', 'bin');
  const name = relative(bin, policy.executable);
  need(/^[0-9a-f]{16}\\codex\.exe$/i.test(name), 'HOST_EXECUTABLE_UNTRUSTED');
  for (let path = policy.executable;; path = dirname(path)) {
    need(!lstatSync(path).isSymbolicLink(), 'HOST_EXECUTABLE_UNTRUSTED');
    if (path === bin || dirname(path) === path) break;
  }
  need(realpathSync.native(policy.executable).toLowerCase() === policy.executable.toLowerCase(), 'HOST_EXECUTABLE_UNTRUSTED');
  const before = lstatSync(policy.executable, { bigint: true });
  need(before.isFile() && before.nlink === 1n && before.size > 0n && before.size <= 536870912n, 'HOST_EXECUTABLE_UNTRUSTED');
  const fd = openSync(policy.executable, 'r');
  try {
    const opened = fstatSync(fd, { bigint: true });
    need(opened.ino === before.ino && opened.dev === before.dev && opened.size === before.size, 'HOST_EXECUTABLE_DRIFT');
    const hash = createHash('sha256'), bytes = Buffer.alloc(1024 * 1024);
    let total = 0, count = 0;
    while ((count = readSync(fd, bytes, 0, bytes.length, null)) !== 0) {
      total += count;
      need(BigInt(total) <= before.size, 'HOST_EXECUTABLE_DRIFT');
      hash.update(bytes.subarray(0, count));
    }
    const after = lstatSync(policy.executable, { bigint: true });
    need(BigInt(total) === before.size && after.ino === before.ino && after.dev === before.dev
      && after.size === before.size && after.mtimeNs === before.mtimeNs
      && hash.digest('hex') === policy.executable_sha256, 'HOST_EXECUTABLE_DRIFT');
  } finally { closeSync(fd); }
}

async function readHost(policy: CodexQaPolicy, locator: CodexQaLocator, claim: string, cwd: string) {
  verifyExecutable(policy);
  const profile = join(homedir(), '.codex');
  need(!lstatSync(profile).isSymbolicLink() && lstatSync(profile).isDirectory()
    && realpathSync.native(profile).toLowerCase() === profile.toLowerCase(), 'HOST_PROFILE_UNSUPPORTED');
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.toUpperCase() !== 'CODEX_HOME'));
  const child = spawn(policy.executable, ['--no-daemon', 'app-server', '--stdio'], { cwd, shell: false,
    env: { ...env, CODEX_HOME: profile }, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  let bytes = 0, timedOut = false, readFailure = '';
  const close = new Promise<boolean>(done => child.once('close', (code, signal) => done(code === 0 && signal === null)));
  const connection: JsonlConnection = {
    evidence_scope: 'PRODUCTION',
    write(frame) { child.stdin.write(frame); },
    onData(onBytes) {
      const read = (chunk: Buffer) => {
        bytes += chunk.length;
        if (bytes > 4 * 1024 * 1024) { readFailure = 'OUTPUT_LIMIT'; child.kill(); return; }
        onBytes(chunk);
      };
      child.stdout.on('data', read);
      return () => child.stdout.off('data', read);
    },
    onFailure(onError) {
      const fail = () => onError(readFailure || 'CODEX_PROCESS_CLOSED');
      child.once('error', fail);
      child.stdin.once('error', fail);
      child.once('exit', fail);
      return () => { child.off('error', fail); child.stdin.off('error', fail); child.off('exit', fail); };
    },
    close() { child.stdin.end(); },
  };
  child.stderr.resume();
  const deadline = setTimeout(() => { timedOut = true; child.kill(); }, timeLimit);
  const rpc = new JsonlRpcClient(connection, { timeoutMs: timeLimit, maxMessageBytes: 2 * 1024 * 1024 });
  try {
    const init = await rpc.request('initialize', { clientInfo: { name: 'xdev-qa-readback', version: '1' },
      capabilities: { experimentalApi: true } }, { phase: 'qa_readback', mutating: false });
    need(record(init.value) && typeof init.value.userAgent === 'string' && init.value.userAgent.startsWith('Codex Desktop/'), 'HOST_UNSUPPORTED');
    rpc.notify('initialized', {});
    const scope = { phase: 'qa_readback', thread_ref: locator.qa_thread_id, turn_ref: locator.turn_id, mutating: false };
    const metadata = await rpc.request('thread/read', { threadId: locator.qa_thread_id, includeTurns: false }, scope);
    need(record(metadata.value) && record(metadata.value.thread) && metadata.value.thread.id === locator.qa_thread_id
      && metadata.value.thread.cwd === cwd, 'THREAD_UNAVAILABLE');
    let cursor: string | undefined, selected: CodexQaObservation | undefined;
    const seen = new Set<string>();
    for (let pageIndex = 0; pageIndex < 4; pageIndex++) {
      const page = await rpc.request('thread/turns/list', { threadId: locator.qa_thread_id, limit: 2,
        itemsView: 'full', ...(cursor ? { cursor } : {}) }, scope);
      need(record(page.value) && Array.isArray(page.value.data) && page.value.data.length <= 2, 'TURN_UNAVAILABLE');
      const turns = page.value.data.filter(turn => record(turn) && turn.id === locator.turn_id);
      need(turns.length <= 1, 'TURN_UNAVAILABLE');
      if (turns.length === 1) {
        selected = selectCodexQaObservation(metadata.value.thread, turns[0], claim);
        break;
      }
      const next = page.value.nextCursor;
      if (next === null || next === undefined) break;
      need(typeof next === 'string' && next.length > 0 && next.length <= 8192 && !seen.has(next), 'TURN_UNAVAILABLE');
      seen.add(next);
      cursor = next;
    }
    need(selected, 'TURN_UNAVAILABLE');
    child.stdin.end();
    need(await close && !timedOut && !readFailure, 'HOST_NOT_CLOSED');
    return selected;
  } finally {
    await rpc.close();
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await close;
    clearTimeout(deadline);
  }
}

export function readCodexQaObservation(policy: CodexQaPolicy, locator: CodexQaLocator, claim: string, cwd: string): CodexQaObservation {
  const result = spawnSync(process.execPath, ['--experimental-strip-types', self], { cwd, shell: false, windowsHide: true,
    timeout: timeLimit + 5000, maxBuffer: 1024 * 1024, input: JSON.stringify({ policy, locator, claim }), encoding: 'utf8' });
  need(result.status === 0 && !result.error && result.signal === null, 'HOST_READ_FAILED');
  const value = parseNativeJson(result.stdout);
  need(record(value) && Object.hasOwn(value, 'thread') && Object.hasOwn(value, 'turn'), 'HOST_READ_INVALID');
  return value as CodexQaObservation;
}

if (process.argv[1] === self) {
  try {
    const input = readFileSync(0);
    need(input.length <= 16384, 'HOST_INPUT_INVALID');
    const data = parseNativeJson(input.toString('utf8'));
    need(record(data) && typeof data.claim === 'string' && /^[0-9a-f]{64}$/.test(data.claim), 'HOST_INPUT_INVALID');
    const result = await readHost(codexQaPolicy(data.policy), codexQaLocator(data.locator), data.claim, process.cwd());
    process.stdout.write(JSON.stringify(result) + '\n');
  } catch {
    process.exitCode = 1;
  }
}
