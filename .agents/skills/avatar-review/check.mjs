import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [mode, id, ...extra] = process.argv.slice(2);
if (!['audit', 'review', 'release'].includes(mode) ||
    !/^[a-z][a-z0-9-]*$/.test(id ?? '') || extra.length) {
  console.error('Usage: node check.mjs audit|review|release TRAINER_ID');
  process.exit(2);
}
const root = fileURLToPath(new URL('../../../', import.meta.url));
try {
  execFileSync('sha256sum', ['-c', 'SHA256SUMS'], {
    cwd: root + 'references/approved-11', stdio: 'inherit'
  });
  if (mode === 'audit') console.log('Progress only. Audit permits incomplete stages.');
  execFileSync(process.execPath, ['production/validate.mjs', id, '--' + mode],
    { cwd: root, stdio: 'inherit' });
} catch (error) {
  console.error(error.message);
  process.exitCode = error.status || 1;
}
