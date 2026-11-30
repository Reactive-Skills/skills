const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const { execSync } = require('node:child_process');
const { test } = require('node:test');

const skillDir = path.resolve(__dirname, '..');
let runtimeEntry;
let runtimePromise;
function runtime() {
  if (!runtimePromise) {
    runtimeEntry = process.env.SPECFLOW_RUNTIME || process.env.REACTIVE_RUNTIME_MODULE;
    if (runtimeEntry) runtimeEntry = path.resolve(runtimeEntry);
    else {
      try {
        runtimeEntry = require.resolve('@reactive-skills/runtime');
      } catch {
        // One command string through the shell finds npm.cmd on Windows without the argument
        // array that Node 24 deprecates alongside `shell` (DEP0190).
        const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
        const axiRequire = createRequire(path.join(globalRoot, '@reactive-skills/axi/package.json'));
        runtimeEntry = axiRequire.resolve('@reactive-skills/runtime');
      }
    }
    runtimePromise = import(pathToFileURL(runtimeEntry).href);
  }
  return runtimePromise;
}

async function fixture(t) {
  const { FSMEngine } = await runtime();
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'specflow-test-'));
  const engine = new FSMEngine({ skillDir, workspaceDir, jobId: 'acceptance', initialContext: {} });
  t.after(() => {
    engine.getEventStore().close();
    const target = fs.realpathSync(workspaceDir);
    assert.equal(path.dirname(target), fs.realpathSync(os.tmpdir()));
    assert.match(path.basename(target), /^specflow-test-/);
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 3 });
  });
  return engine;
}

async function signal(engine, name, payload, state) {
  const result = await engine.handleSignal(name, payload);
  assert.equal(engine.getCurrentState(), state, name);
  return result;
}

const request = process => ({ contextUpdates: { request: { process, description: 'Add offline mode', slug: 'offline-mode' } } });
const coverage = (overrides = {}) => [{ area: 'scope', impact: 'high', status: 'clear' }, { area: 'scale', impact: 'medium', status: 'partial' }, { ...overrides }].filter(i => i.area);
const clarified = (clarify = { coverage: coverage(), stop_reason: 'converged', questions_asked: 7 }) => ({ contextUpdates: { sdd_record: { feature_dir: 'specs/001-offline-mode', clarifications: [], clarify } } });
const S = 'ACTIVE.SDD.', B = 'ACTIVE.BUGFIX.', A = 'ACTIVE.ASSESS.';

async function routed(t, process, selected, state) {
  const engine = await fixture(t);
  await signal(engine, 'RUNTIME_READY', { compatible: true }, 'ACTIVE.ROUTING');
  await signal(engine, selected, request(process), state);
  return engine;
}

test('routing refuses a missing or invalid request', async t => {
  const engine = await fixture(t);
  await signal(engine, 'RUNTIME_READY', { compatible: true }, 'ACTIVE.ROUTING');
  for (const req of [undefined, { process: 'sdd', description: 'x', slug: 'Bad Slug' }, { process: 'sdd', description: ' ', slug: 'ok' }]) {
    const result = await signal(engine, 'SDD_SELECTED', req ? { contextUpdates: { request: req } } : {}, 'ACTIVE.ROUTING');
    assert.equal(result.transitioned, false);
  }
});

test('every guarded routing, handoff, and skip signal refuses a bad payload', async t => {
  const engine = await fixture(t);
  await signal(engine, 'RUNTIME_READY', { compatible: true }, 'ACTIVE.ROUTING');
  for (const name of ['BUGFIX_SELECTED', 'ASSESS_SELECTED']) {
    assert.equal((await signal(engine, name, { contextUpdates: { request: { process: 'x', description: 'x', slug: '-bad' } } }, 'ACTIVE.ROUTING')).transitioned, false, name);
  }
  await signal(engine, 'SDD_SELECTED', request('sdd'), S + 'CONSTITUTION');
  await signal(engine, 'CONSTITUTION_READY', {}, S + 'SPECIFY');
  await signal(engine, 'SPEC_DRAFTED', {}, S + 'CLARIFY');
  for (const [name, state, next] of [['CLARIFY_SKIPPED', S + 'CLARIFY', S + 'CHECKLIST'], ['CHECKLIST_SKIPPED', S + 'CHECKLIST', S + 'SPEC_REVIEW']]) {
    assert.equal((await signal(engine, name, { reason: ' ' }, state)).transitioned, false, name);
    await signal(engine, name, { reason: 'Not needed' }, next);
  }
  for (const [name, state] of [['USER_APPROVED', S + 'PLAN'], ['PLAN_DRAFTED', S + 'PLAN_REVIEW'], ['USER_APPROVED', S + 'TASKS'], ['TASKS_READY', S + 'ANALYZE']]) {
    await signal(engine, name, {}, state);
  }
  assert.equal((await signal(engine, 'ANALYZE_SKIPPED', {}, S + 'ANALYZE')).transitioned, false);
  await signal(engine, 'ANALYSIS_PASSED', {}, S + 'IMPLEMENT');
  await signal(engine, 'IMPLEMENTED', {}, S + 'CONVERGE');
  assert.equal((await signal(engine, 'CONVERGE_SKIPPED', {}, S + 'CONVERGE')).transitioned, false);
  await signal(engine, 'CONVERGE_SKIPPED', { reason: 'Verified by hand' }, 'DONE');
});

test('handoff refuses an invalid request', async t => {
  const engine = await routed(t, 'assess', 'ASSESS_SELECTED', A + 'INTAKE');
  for (const [name, state] of [['INTAKE_READY', A + 'RESEARCH'], ['RESEARCHED', A + 'DEFINE'], ['DEFINED', A + 'SHAPE'], ['SHAPED', A + 'DECIDE']]) {
    await signal(engine, name, {}, state);
  }
  await signal(engine, 'VERDICT_READY', { contextUpdates: { assess_record: { verdict: 'go' } } }, A + 'VERDICT_REVIEW');
  await signal(engine, 'GO_ACCEPTED', {}, A + 'HANDOFF_OFFER');
  // A stored valid request exists, so only an explicit invalid update can be refused.
  assert.equal((await signal(engine, 'HANDOFF_ACCEPTED', { contextUpdates: { request: { process: 'sdd', description: '', slug: 'offline-mode' } } }, A + 'HANDOFF_OFFER')).transitioned, false);
  await signal(engine, 'HANDOFF_ACCEPTED', request('sdd'), S + 'SPECIFY');
});

test('CLARIFIED needs a stop reason and every high-impact area settled', async t => {
  const engine = await routed(t, 'sdd', 'SDD_SELECTED', S + 'CONSTITUTION');
  await signal(engine, 'CONSTITUTION_READY', {}, S + 'SPECIFY');
  await signal(engine, 'SPEC_DRAFTED', {}, S + 'CLARIFY');
  const refused = [
    {},
    clarified({ coverage: coverage(), questions_asked: 3 }),
    clarified({ coverage: coverage(), stop_reason: 'question_limit', questions_asked: 5 }),
    clarified({ coverage: [], stop_reason: 'converged', questions_asked: 0 }),
    clarified({ coverage: coverage({ area: 'security', impact: 'high', status: 'partial' }), stop_reason: 'converged', questions_asked: 4 }),
    clarified({ coverage: coverage({ area: 'security', impact: 'high', status: 'deferred', reason: ' ' }), stop_reason: 'user_done', questions_asked: 4 }),
    clarified({ coverage: coverage({ area: 'security', impact: 'urgent', status: 'clear' }), stop_reason: 'converged', questions_asked: 4 }),
  ];
  for (const payload of refused) {
    assert.equal((await signal(engine, 'CLARIFIED', payload, S + 'CLARIFY')).transitioned, false, JSON.stringify(payload));
  }
  await signal(engine, 'CLARIFIED', clarified({ coverage: coverage({ area: 'security', impact: 'high', status: 'deferred', reason: 'user ended clarification' }), stop_reason: 'user_done', questions_asked: 12 }), S + 'CHECKLIST');
});

for (const stop_reason of ['converged', 'diminishing_returns']) {
  test(`CLARIFIED accepts ${stop_reason} with medium and low areas still open`, async t => {
    const engine = await routed(t, 'sdd', 'SDD_SELECTED', S + 'CONSTITUTION');
    await signal(engine, 'CONSTITUTION_READY', {}, S + 'SPECIFY');
    await signal(engine, 'SPEC_DRAFTED', {}, S + 'CLARIFY');
    await signal(engine, 'CLARIFIED', clarified({ coverage: coverage({ area: 'terminology', impact: 'low', status: 'missing' }), stop_reason, questions_asked: 9 }), S + 'CHECKLIST');
  });
}

test('spec-driven development runs through both review gates to DONE', async t => {
  const engine = await routed(t, 'sdd', 'SDD_SELECTED', S + 'CONSTITUTION');
  assert.equal((await signal(engine, 'CONSTITUTION_SKIPPED', {}, S + 'CONSTITUTION')).transitioned, false, 'skip needs a reason');
  await signal(engine, 'CONSTITUTION_SKIPPED', { reason: 'Constitution exists' }, S + 'SPECIFY');
  await signal(engine, 'SPEC_DRAFTED', { contextUpdates: { sdd_record: { feature_dir: 'specs/001-offline-mode' } } }, S + 'CLARIFY');
  await signal(engine, 'CLARIFIED', clarified(), S + 'CHECKLIST');
  await signal(engine, 'CHECKLIST_READY', {}, S + 'SPEC_REVIEW');
  await signal(engine, 'USER_REVISION_REQUESTED', { feedback: 'Narrow scope' }, S + 'SPECIFY');
  await signal(engine, 'SPEC_DRAFTED', {}, S + 'CLARIFY');
  await signal(engine, 'CLARIFY_SKIPPED', { reason: 'No ambiguity left' }, S + 'CHECKLIST');
  await signal(engine, 'CHECKLIST_SKIPPED', { reason: 'Already current' }, S + 'SPEC_REVIEW');
  await signal(engine, 'USER_APPROVED', {}, S + 'PLAN');
  await signal(engine, 'PLAN_DRAFTED', {}, S + 'PLAN_REVIEW');
  await signal(engine, 'USER_APPROVED', {}, S + 'TASKS');
  await signal(engine, 'TASKS_READY', {}, S + 'ANALYZE');
  await signal(engine, 'ANALYSIS_PASSED', {}, S + 'IMPLEMENT');
  await signal(engine, 'IMPLEMENTED', {}, S + 'CONVERGE');
  await signal(engine, 'CONVERGED', {}, 'DONE');
});

test('converge returns to implement at most three rounds', async t => {
  const engine = await routed(t, 'sdd', 'SDD_SELECTED', S + 'CONSTITUTION');
  for (const [name, payload, state] of [['CONSTITUTION_READY', {}, S + 'SPECIFY'], ['SPEC_DRAFTED', {}, S + 'CLARIFY'], ['CLARIFIED', clarified(), S + 'CHECKLIST'], ['CHECKLIST_READY', {}, S + 'SPEC_REVIEW'], ['USER_APPROVED', {}, S + 'PLAN'], ['PLAN_DRAFTED', {}, S + 'PLAN_REVIEW'], ['USER_APPROVED', {}, S + 'TASKS'], ['TASKS_READY', {}, S + 'ANALYZE'], ['ANALYZE_SKIPPED', { reason: 'Small change' }, S + 'IMPLEMENT'], ['IMPLEMENTED', {}, S + 'CONVERGE']]) {
    await signal(engine, name, payload, state);
  }
  assert.equal((await signal(engine, 'GAPS_REMAIN', {}, S + 'CONVERGE')).transitioned, false, 'no rounds used yet');
  assert.equal((await signal(engine, 'GAPS_APPENDED', { contextUpdates: { sdd_record: { converge_round: 2 } } }, S + 'CONVERGE')).transitioned, false, 'rounds count from 1');
  for (const round of [1, 2, 3]) {
    await signal(engine, 'GAPS_APPENDED', { contextUpdates: { sdd_record: { converge_round: round } } }, S + 'IMPLEMENT');
    await signal(engine, 'IMPLEMENTED', {}, S + 'CONVERGE');
  }
  assert.equal((await signal(engine, 'GAPS_APPENDED', { contextUpdates: { sdd_record: { converge_round: 4 } } }, S + 'CONVERGE')).transitioned, false);
  await signal(engine, 'GAPS_REMAIN', { gaps: ['T020'] }, 'BLOCKED');
});

test('analysis with critical issues blocks the run', async t => {
  const engine = await routed(t, 'sdd', 'SDD_SELECTED', S + 'CONSTITUTION');
  for (const [name, state] of [['CONSTITUTION_READY', S + 'SPECIFY'], ['SPEC_DRAFTED', S + 'CLARIFY'], ['CLARIFIED', S + 'CHECKLIST'], ['CHECKLIST_READY', S + 'SPEC_REVIEW'], ['USER_APPROVED', S + 'PLAN'], ['PLAN_DRAFTED', S + 'PLAN_REVIEW'], ['USER_APPROVED', S + 'TASKS'], ['TASKS_READY', S + 'ANALYZE']]) {
    await signal(engine, name, name === 'CLARIFIED' ? clarified() : {}, state);
  }
  await signal(engine, 'CRITICAL_ISSUES', { findings: ['C1'] }, 'BLOCKED');
});

test('bug fixing allows three fix attempts, then blocks', async t => {
  const engine = await routed(t, 'bugfix', 'BUGFIX_SELECTED', B + 'ASSESS');
  const bug = attempt => ({ contextUpdates: { bug_record: { dir: 'bugs/offline-mode', fix_attempt: attempt } } });
  await signal(engine, 'ASSESSED', bug(0), B + 'ASSESSMENT_REVIEW');
  await signal(engine, 'USER_APPROVED', {}, B + 'FIX');
  assert.equal((await signal(engine, 'FIXED', bug(2), B + 'FIX')).transitioned, false, 'attempts count from 1');
  for (const attempt of [1, 2]) {
    await signal(engine, 'FIXED', bug(attempt), B + 'TEST');
    assert.equal((await signal(engine, 'TEST_FAILED', {}, B + 'TEST')).transitioned, false, 'failure needs evidence');
    assert.equal((await signal(engine, 'FIX_LIMIT_REACHED', { failure_evidence: 'x' }, B + 'TEST')).transitioned, false);
    await signal(engine, 'TEST_FAILED', { failure_evidence: 'expected 200, got 500' }, B + 'FIX');
  }
  await signal(engine, 'FIXED', bug(3), B + 'TEST');
  assert.equal((await signal(engine, 'TEST_FAILED', { failure_evidence: 'still failing' }, B + 'TEST')).transitioned, false);
  await signal(engine, 'FIX_LIMIT_REACHED', { failure_evidence: 'still failing' }, 'BLOCKED');
});

test('bug fixing passes on a green regression test', async t => {
  const engine = await routed(t, 'bugfix', 'BUGFIX_SELECTED', B + 'ASSESS');
  await signal(engine, 'ASSESSED', { contextUpdates: { bug_record: { fix_attempt: 0 } } }, B + 'ASSESSMENT_REVIEW');
  await signal(engine, 'USER_REVISION_REQUESTED', { feedback: 'Check the cache' }, B + 'ASSESS');
  await signal(engine, 'ASSESSED', { contextUpdates: { bug_record: { fix_attempt: 0 } } }, B + 'ASSESSMENT_REVIEW');
  await signal(engine, 'USER_APPROVED', {}, B + 'FIX');
  await signal(engine, 'FIXED', { contextUpdates: { bug_record: { fix_attempt: 1 } } }, B + 'TEST');
  await signal(engine, 'TEST_PASSED', {}, 'DONE');
});

async function toVerdict(t, verdict) {
  const engine = await routed(t, 'assess', 'ASSESS_SELECTED', A + 'INTAKE');
  for (const [name, state] of [['INTAKE_READY', A + 'RESEARCH'], ['RESEARCHED', A + 'DEFINE'], ['DEFINED', A + 'SHAPE'], ['SHAPED', A + 'DECIDE']]) {
    await signal(engine, name, {}, state);
  }
  assert.equal((await signal(engine, 'VERDICT_READY', { contextUpdates: { assess_record: { verdict: 'maybe' } } }, A + 'DECIDE')).transitioned, false);
  await signal(engine, 'VERDICT_READY', { contextUpdates: { assess_record: { dir: 'assessments/offline-mode', verdict } } }, A + 'VERDICT_REVIEW');
  return engine;
}

test('a go verdict can hand off into specify in the same run', async t => {
  const engine = await toVerdict(t, 'go');
  assert.equal((await signal(engine, 'VERDICT_ACCEPTED', {}, A + 'VERDICT_REVIEW')).transitioned, false);
  await signal(engine, 'GO_ACCEPTED', {}, A + 'HANDOFF_OFFER');
  await signal(engine, 'HANDOFF_ACCEPTED', request('sdd'), S + 'SPECIFY');
  assert.equal(engine.getContext().request.process, 'sdd');
});

test('a go verdict can finish without handoff', async t => {
  const engine = await toVerdict(t, 'go');
  await signal(engine, 'GO_ACCEPTED', {}, A + 'HANDOFF_OFFER');
  await signal(engine, 'HANDOFF_DECLINED', {}, 'DONE');
});

test('a stop verdict ends the run', async t => {
  const engine = await toVerdict(t, 'stop');
  assert.equal((await signal(engine, 'GO_ACCEPTED', {}, A + 'VERDICT_REVIEW')).transitioned, false);
  await signal(engine, 'USER_REVISION_REQUESTED', { feedback: 'Recheck pricing' }, A + 'DECIDE');
  await signal(engine, 'VERDICT_READY', { contextUpdates: { assess_record: { verdict: 'clarify' } } }, A + 'VERDICT_REVIEW');
  await signal(engine, 'VERDICT_ACCEPTED', {}, 'DONE');
});

for (const [process, selected, state] of [['sdd', 'SDD_SELECTED', S + 'CONSTITUTION'], ['bugfix', 'BUGFIX_SELECTED', B + 'ASSESS'], ['assess', 'ASSESS_SELECTED', A + 'INTAKE']]) {
  test(`CANCEL and FAILED bubble from ${state}`, async t => {
    const engine = await routed(t, process, selected, state);
    await signal(engine, 'CANCEL', {}, 'CANCELLED');
    const other = await routed(t, process, selected, state);
    await signal(other, 'FAILED', { reason: 'disk full' }, 'ERROR');
  });
}

test('state prompts and templates take the specs root from sdd_record instead of hardcoding specs/', () => {
  const files = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (full.endsWith('.md')) files.push(full);
    }
  };
  walk(path.join(skillDir, 'states'));
  walk(path.join(skillDir, 'templates'));
  const allowed = line => line.includes('specs_root: "specs"') || line.includes('usually `specs/`');
  const offenders = files.flatMap(file =>
    fs.readFileSync(file, 'utf8').split(/\r?\n/)
      .map((line, index) => ({ line, at: `${path.relative(skillDir, file)}:${index + 1}` }))
      .filter(({ line }) => /\bspecs\//.test(line) && !allowed(line))
      .map(({ at }) => at));
  assert.deepEqual(offenders, []);
});
