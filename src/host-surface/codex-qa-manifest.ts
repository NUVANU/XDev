import { probeCodexQaManifest } from './supervised-quality.ts';

try {
  const [controlRoot, requestPath, requestSha, manifest, claim, phase] = process.argv.slice(2);
  if (!controlRoot || !requestPath || !requestSha || !manifest || !claim || !/^[0-9a-f]{64}$/.test(claim)
      || (phase !== 'BEFORE' && phase !== 'AFTER') || process.argv.length !== 8) throw Error('INVALID_ARGUMENTS');
  const actual = probeCodexQaManifest(process.cwd(), controlRoot, { path: requestPath, sha256: requestSha });
  if (actual !== manifest) throw Error('CANDIDATE_DRIFT');
  const boundary = phase === 'AFTER' ? '\n' : '';
  process.stdout.write(`${boundary}XDEV_QA_${phase}=${claim}:${actual}\n`);
} catch {
  process.stderr.write('XDEV_QA_CANDIDATE_CHECK_FAILED\n');
  process.exitCode = 1;
}
