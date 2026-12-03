import { createHash, createPublicKey, verify } from 'node:crypto';
import { canonical } from '../job-runtime/storage-identity.ts';

export type ExternalQaPolicy = {
  format: 'xdev-external-qa-policy-1';
  public_key_spki: string;
};

export type ExternalQaChallenge = {
  format: 'xdev-external-qa-challenge-1';
  project_id: string;
  project_root: string;
  job_id: string;
  task_id: string;
  spec_sha256: string;
  request_sha256: string;
  manifest_sha256: string;
  review_receipt_sha256: string;
  claim_id: string;
  claim_sha256: string;
  qa_session_ref: string;
  commands_sha256: string;
  claimed_at: string;
  expires_at: string;
};

type Stream = {base64: string; bytes: number; sha256: string};

export type ExternalQaOutput = {
  id: string;
  argv: string[];
  cwd: string;
  executable_sha256: string;
  started_at: string;
  ended_at: string;
  status: 'COMPLETED' | 'ERROR' | 'TIMED_OUT';
  exit_code: number | null;
  signal: string | null;
  skipped_or_failed_summary: boolean;
  stdout: Stream;
  stderr: Stream;
};

export type ExternalQaReceipt = {
  format: 'xdev-external-qa-receipt-1';
  challenge: ExternalQaChallenge;
  manifest_sha256_before: string;
  manifest_sha256_after: string;
  outputs: ExternalQaOutput[];
  signature: string;
};

type Command = {id: string; argv: string[]; timeout_ms: number; required_output: string[]};

export const MAX_EXTERNAL_QA_TIMEOUT_MS = 60 * 60 * 1000;
export const MAX_EXTERNAL_QA_RECEIPT_BYTES = 1024 * 1024;
const MAX_STREAM_BYTES = 65536;

function need(value: unknown, reason: string): asserts value {
  if (!value) throw new Error('SUPERVISED_EXTERNAL_QA_' + reason);
}

function exact(value: unknown, fields: string[], reason: string): asserts value is Record<string, unknown> {
  need(value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key)), reason);
}

function base64(value: unknown, maxBytes: number, reason: string) {
  need(typeof value === 'string' && value.length <= Math.ceil(maxBytes / 3) * 4, reason);
  const bytes = Buffer.from(value, 'base64');
  need(bytes.length <= maxBytes && bytes.toString('base64') === value, reason);
  return bytes;
}

function sha(value: Buffer) {
  return createHash('sha256').update(value).digest('hex');
}

function isSha(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

function issuerKey(encoded: unknown) {
  const der = base64(encoded, 44, 'ISSUER_KEY_INVALID');
  let key: ReturnType<typeof createPublicKey>;
  try { key = createPublicKey({key: der, format: 'der', type: 'spki'}); }
  catch { throw new Error('SUPERVISED_EXTERNAL_QA_ISSUER_KEY_INVALID'); }
  need(key.asymmetricKeyType === 'ed25519' && key.export({type: 'spki', format: 'der'}).equals(der), 'ISSUER_KEY_INVALID');
  return key;
}

export function externalQaPolicy(value: unknown): ExternalQaPolicy {
  exact(value, ['format', 'public_key_spki'], 'POLICY_INVALID');
  need(value.format === 'xdev-external-qa-policy-1', 'POLICY_INVALID');
  issuerKey(value.public_key_spki);
  return value as ExternalQaPolicy;
}

function time(value: unknown) {
  need(typeof value === 'string', 'TIME_INVALID');
  const stamp = Date.parse(value);
  need(Number.isFinite(stamp) && new Date(stamp).toISOString() === value, 'TIME_INVALID');
  return stamp;
}

function stream(value: unknown) {
  exact(value, ['base64', 'bytes', 'sha256'], 'STREAM_INVALID');
  const raw = base64(value.base64, MAX_STREAM_BYTES, 'STREAM_INVALID');
  need(value.bytes === raw.length && value.sha256 === sha(raw), 'STREAM_DRIFT');
  return raw.toString('utf8');
}

function verifyOutput(output: unknown, command: Command, challenge: ExternalQaChallenge, admittedAt: number) {
  exact(output, ['id', 'argv', 'cwd', 'executable_sha256', 'started_at', 'ended_at', 'status', 'exit_code', 'signal', 'skipped_or_failed_summary', 'stdout', 'stderr'], 'OUTPUT_INVALID');
  need(output.id === command.id && canonical(output.argv) === canonical(command.argv)
    && output.cwd === challenge.project_root && isSha(output.executable_sha256), 'COMMAND_BINDING_MISMATCH');
  const startedAt = time(output.started_at);
  const endedAt = time(output.ended_at);
  need(startedAt >= time(challenge.claimed_at) && endedAt >= startedAt
    && endedAt <= admittedAt && endedAt < time(challenge.expires_at), 'WINDOW_MISMATCH');
  need((output.exit_code === null || Number.isSafeInteger(output.exit_code))
    && (output.signal === null || typeof output.signal === 'string' && output.signal.length > 0 && output.signal.length <= 64)
    && typeof output.skipped_or_failed_summary === 'boolean'
    && (output.status === 'COMPLETED' || output.status === 'ERROR' || output.status === 'TIMED_OUT'), 'PROCESS_STATUS_INVALID');
  if (output.status === 'COMPLETED') need(output.exit_code !== null && output.signal === null, 'PROCESS_STATUS_INVALID');
  const stdout = stream(output.stdout);
  const stderr = stream(output.stderr);
  return output.status === 'COMPLETED' && output.exit_code === 0 && !output.skipped_or_failed_summary
    && endedAt - startedAt <= command.timeout_ms
    && command.required_output.every(marker => stdout.includes(marker) || stderr.includes(marker));
}

/** Verify project-owned observations against the owner-pinned issuer and the one persisted QA claim. */
export function checkExternalQaReceipt(value: unknown, policy: ExternalQaPolicy, challenge: ExternalQaChallenge, commands: readonly Command[], admittedAt: string) {
  exact(value, ['format', 'challenge', 'manifest_sha256_before', 'manifest_sha256_after', 'outputs', 'signature'], 'RECEIPT_INVALID');
  const {signature, ...body} = value;
  need(body.format === 'xdev-external-qa-receipt-1', 'RECEIPT_INVALID');
  need(canonical(body.challenge) === canonical(challenge), 'CHALLENGE_MISMATCH');
  need(body.manifest_sha256_before === challenge.manifest_sha256 && isSha(body.manifest_sha256_after), 'CANDIDATE_MISMATCH');
  need(Array.isArray(body.outputs) && body.outputs.length === commands.length, 'OUTPUT_COVERAGE_MISMATCH');
  const signed = base64(signature, 64, 'SIGNATURE_INVALID');
  need(signed.length === 64 && verify(null, Buffer.from(canonical(body), 'utf8'), issuerKey(policy.public_key_spki), signed), 'SIGNATURE_INVALID');
  const at = time(admittedAt);
  need(at >= time(challenge.claimed_at) && at < time(challenge.expires_at), 'WINDOW_MISMATCH');
  // Validate every command, even once an earlier command failed, before accepting any receipt.
  const passed = commands.map((command, index) => verifyOutput((body.outputs as unknown[])[index], command, challenge, at)).every(Boolean)
    && body.manifest_sha256_after === challenge.manifest_sha256;
  return {receipt: value as ExternalQaReceipt, passed};
}
