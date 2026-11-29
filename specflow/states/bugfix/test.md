---
name: specflow
description: Verify the fix with the regression test and relevant suites, then record evidence in bugs/<slug>/test.md.
type: reactive
---

# TEST

## Objective
Prove with recorded evidence that the regression test failed before the fix, passes after it, and that nothing nearby broke.

## Context
Read `context.bug_record` (dir, repro_steps, scope, fix_attempt).
Read `<bug_record.dir>/assessment.md` for the symptom and reproduction, and `<bug_record.dir>/fix.md` for changes, tests, and pre-fix failure evidence.
Write `<bug_record.dir>/test.md` only.

## Actions
1. Plan checks that prove the bug is gone: the original reproduction steps, and the regression test.
2. Plan checks that prove nothing broke: existing suites for the changed modules, plus lint and type-check if the project uses them.
3. Confirm `fix.md` records the regression test failing before the fix; if it does not, demonstrate it against the pre-fix revision in a temporary copy, then remove the copy.
4. Run every check and capture the command, exit status, and a short output excerpt.
5. Record a destructive, network-dependent, or expensive check as skipped with a reason; record a check that cannot run as not-run with a reason.
6. Judge the result: verified (symptom gone and all critical checks pass), partial (symptom gone but regressions or inconclusive checks), or failed (symptom reproduces or the suite breaks).
7. Write `test.md` with: header (slug, date, attempt, result), Summary, Checks Performed table (check, command, result, note), Output Excerpts, Residual Risks, Recommendation.

## Constraints
- Never modify production source; a wrong or missing regression test is a failure for FIX to address.
- Never fabricate results.
- Never report verified when the original reproduction was not exercised; downgrade to partial and say so.
- Keep excerpts short: final summary lines and failing assertions, not full logs.

## Atomic Gate
- `test.md` exists with every check recorded.
- Pre-fix failure and post-fix pass of the regression test are both evidenced.
- For TEST_PASSED, the result is verified.
- For a failure signal, failure_evidence quotes the failing commands and output.

## Signals
- TEST_PASSED: the result is verified.
- TEST_FAILED {failure_evidence}: the result is partial or failed and fix_attempt is below 3; send contextUpdates.bug_record as the whole record with last_failure_evidence set to failure_evidence; the run returns to FIX.
- FIX_LIMIT_REACHED {failure_evidence}: the result is partial or failed and fix_attempt is already 3; the run ends BLOCKED.
- CANCEL: the user stops the work.
- FAILED {reason}: an unrecoverable failure.
