import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { submissionFiles, hashFile } from './lib/submission.mjs';

// Packages only approved local materials and runs offline audits. Never starts Codex.
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.chdir(root);
const name = 'Week09_LargeRepository_submission.zip';
function manifest() {
  const files = submissionFiles(root).map(p => ({ path: p, bytes: fs.statSync(p).size, sha256: hashFile(p) }));
  const m = { schema_version: '1.0', hash_algorithm: 'SHA-256', scope: 'Exact submission file allowlist; excludes this manifest itself to avoid a self-hash cycle.', excluded: ['sandbox technical directories', 'authentication stores', 'unrelated host files', 'caches', 'previous archives', 'external archive sidecars'], files };
  fs.writeFileSync('solution/submission-manifest.json', JSON.stringify(m, null, 2) + '\n');
  return files.map(f => f.path).concat('solution/submission-manifest.json').sort();
}
function run(command, args, options = {}) {
  const r = spawnSync(command, args, { cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...options });
  assert.ifError(r.error);
  assert.equal(r.status, 0, `${command} failed: ${r.stderr}\n${r.stdout}`);
  return r.stdout;
}
// Preliminary manifest gives navigation a real target. Only the derived report and
// manifest are refreshed; experimental evidence and source remain untouched.
manifest();
const content = JSON.parse(run(process.execPath, ['solution/audit-submission.mjs', '--write-report', '--prepackage']));
assert.equal(content.status, 'passed');
const entries = manifest();
const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'week09-package-'));
const temporaryZip = path.join(temporaryDirectory, name);
run('zip', ['-X', '-q', temporaryZip, '-@'], { input: entries.join('\n') + '\n' });
// Verify the new archive before publishing it at the requested destination.
const unzipOutput = run('unzip', ['-t', temporaryZip]);
const archiveAudit = JSON.parse(run(process.execPath, ['solution/audit-submission.mjs', '--archive', temporaryZip]));
assert.equal(archiveAudit.status, 'passed');
fs.copyFileSync(temporaryZip, name);
assert.equal(hashFile(name), archiveAudit.archive.sha256);
archiveAudit.archive.path = name;
archiveAudit.archive.independent_unzip_integrity_test = { status: 'passed', output: unzipOutput.trim().split('\n').at(-1) };
fs.writeFileSync(name + '.audit.json', JSON.stringify(archiveAudit, null, 2) + '\n');
fs.writeFileSync(name + '.sha256', archiveAudit.archive.sha256 + '  ' + name + '\n');
// Remove only the two temporary paths this process created.
fs.unlinkSync(temporaryZip); fs.rmdirSync(temporaryDirectory);
console.log(JSON.stringify({ archive: path.join(root, name), status: archiveAudit.status, passed_checks: archiveAudit.passed_checks, bytes: archiveAudit.archive.bytes, files: archiveAudit.archive.file_count, sha256: archiveAudit.archive.sha256, integrity: 'ZIP CRCs, decompressed SHA-256, exact inclusion, and independent unzip -t passed', audit: name + '.audit.json' }, null, 2));
