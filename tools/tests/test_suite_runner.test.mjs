import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createTestSuiteRunner} from '../lib/test_suite_runner.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'enfos-test-coverage-'));
  t.after(() => {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(root).startsWith('enfos-test-coverage-'));
    fs.rmSync(root, {recursive: true, force: true});
  });
  const write = (name, text = '') => {
    const file = path.join(root, 'tools/tests', name);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, text);
    return `tools/tests/${name}`;
  };
  return {root, write};
}

test('omitted and newly added nested suites fail invocation coverage', t => {
  const {root, write} = fixture(t);
  const first = write('first.test.mjs'), nested = write('nested/second.test.mjs');
  write('notes.mjs', '// not a test suite');
  const runner = createTestSuiteRunner({root, spawn: () => ({status: 0})});
  runner.run([first]);
  assert.throws(() => runner.assertAllInvoked(), /nested\/second\.test\.mjs/);
  runner.run([nested]);
  assert.equal(runner.assertAllInvoked(), 2);
  write('later.test.mjs');
  assert.throws(() => runner.assertAllInvoked(), /later\.test\.mjs/);
});

test('explicit file arguments, process isolation defaults and bounded concurrency are preserved', t => {
  const {root, write} = fixture(t);
  const file = write('space name.test.mjs');
  const runner = createTestSuiteRunner({root, spawn: (command, args, options) => {
    assert.equal(command, process.execPath);
    assert.deepEqual(args, ['--test', '--test-concurrency=3', file]);
    assert.equal(options.cwd, root);
    assert.equal(options.encoding, 'utf8');
    assert.equal(options.stdio, 'pipe');
    return {status: 0, stdout: 'fixture output'};
  }});
  assert.equal(runner.run([file], {cwd: os.tmpdir(), encoding: 'utf8', stdio: 'pipe'}).stdout, 'fixture output');
  assert.equal(runner.assertAllInvoked(), 1);
});

test('a failing test process remains a failure even when every file was invoked', t => {
  const {root, write} = fixture(t);
  const file = write('failed.test.mjs');
  const result = {status: 1, stderr: 'assertion failed'};
  const runner = createTestSuiteRunner({root, spawn: () => result});
  assert.equal(runner.run([file]), result, 'caller must receive and reject the nonzero status');
  assert.equal(runner.assertAllInvoked(), 1, 'coverage is not a pass verdict');
});

test('failed launch and interrupted processes cannot claim invocation coverage', t => {
  const {root, write} = fixture(t);
  const file = write('unstarted.test.mjs');
  for (const result of [{status: null, error: Error('launch failed')}, {status: null, signal: 'SIGTERM'}]) {
    const runner = createTestSuiteRunner({root, spawn: () => result});
    assert.throws(() => runner.run([file]), /did not complete/);
    assert.throws(() => runner.assertAllInvoked(), /unstarted\.test\.mjs/);
  }
});

test('unknown files, non-test tools and flags cannot substitute for registered suites', t => {
  const {root, write} = fixture(t);
  write('valid.test.mjs'); write('notes.mjs');
  const runner = createTestSuiteRunner({root, spawn: () => {throw Error('must not launch');}});
  for (const files of [[], ['tools/tests/missing.test.mjs'], ['tools/tests/notes.mjs'], ['--test-only'], ['../outside.test.mjs']]) {
    assert.throws(() => runner.run(files), /Expected explicit|Unknown Node test/);
  }
  assert.throws(() => runner.assertAllInvoked(), /valid\.test\.mjs/);
});

test('real isolated child executes its assertion and returns nonzero on failure', t => {
  const {root, write} = fixture(t);
  const pass = write('pass.test.mjs', "import test from 'node:test'; import assert from 'node:assert/strict'; test('real fixture', () => assert.equal(2+2,4));");
  const fail = write('fail.test.mjs', "import test from 'node:test'; import assert from 'node:assert/strict'; test('real failure', () => assert.fail('expected fixture failure'));");
  const runner = createTestSuiteRunner({root});
  // This fixture starts a second top-level runner from inside node:test. Do not
  // inherit the outer runner's private child-reporting transport.
  const env = {...process.env};
  delete env.NODE_TEST_CONTEXT;
  const good = runner.run([pass], {encoding: 'utf8', env});
  assert.equal(good.status, 0, good.stdout + good.stderr);
  assert.match(good.stdout, /real fixture/);
  const bad = runner.run([fail], {encoding: 'utf8', env});
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /expected fixture failure/);
  assert.equal(runner.assertAllInvoked(), 2);
});
