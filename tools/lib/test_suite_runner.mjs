import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

// Invocation coverage only. The caller still checks each process's exit status;
// neither this inventory nor a passing mock establishes engine acceptance.
export function createTestSuiteRunner({root = process.cwd(), spawn = spawnSync} = {}) {
  root = path.resolve(root);
  const directory = path.join(root, 'tools/tests');
  const invoked = new Set();
  const relative = file => path.relative(root, file).split(path.sep).join('/');
  function inventory(dir = directory) {
    return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
      const file = path.join(dir, entry.name);
      return entry.isDirectory() ? inventory(file)
        : entry.isFile() && entry.name.endsWith('.test.mjs') ? [relative(file)] : [];
    }).sort();
  }
  return {
    run(files, options = {}) {
      const known = new Set(inventory());
      if (!Array.isArray(files) || !files.length) throw Error('Expected explicit Node test files');
      const selected = files.map(file => relative(path.resolve(root, file)));
      for (const file of selected) {
        if (!known.has(file)) throw Error(`Unknown Node test suite: ${file}`);
      }
      const result = spawn(process.execPath, ['--test', '--test-concurrency=3', ...selected],
        {...options, cwd: root});
      if (result.error || !Number.isInteger(result.status)) {
        throw Error(`Node test process did not complete: ${result.error?.message || result.signal || 'missing exit status'}`);
      }
      for (const file of selected) invoked.add(file);
      return result;
    },
    assertAllInvoked() {
      const files = inventory();
      const missing = files.filter(file => !invoked.has(file));
      if (!files.length || missing.length) {
        throw Error(`Node test files outside completed check processes: ${missing.join(', ') || '(empty inventory)'}`);
      }
      return files.length;
    },
  };
}
