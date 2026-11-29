---
name: specflow
description: Apply a minimal, scoped fix for the approved root cause and record it in bugs/<slug>/fix.md.
type: reactive
---

# FIX

## Objective
Change only what the approved assessment requires so the bug no longer occurs, and pin it with a regression test.

## Context
Read `context.bug_record` (dir, repro_steps, root_cause, scope, fix_attempt, last_failure_evidence).
Read `<bug_record.dir>/assessment.md` as the contract: Proposed Remediation, files likely to change, tests to add, and risks.
Write source and test changes inside the project, and write `<bug_record.dir>/fix.md`.

## Actions
1. Restate in three to six bullets what you will change and where.
2. On re-entry after a failing test, start from `last_failure_evidence`, explain why the previous attempt failed, and adjust the approach.
3. Write or update the regression test first, run it against the unfixed code, and record that it fails for the reported reason (skip if already recorded on an earlier attempt).
4. Apply the preferred remediation within `bug_record.scope`.
5. Run the regression test and the tests covering the changed paths, capturing commands and key output.
6. Write `fix.md` with: header (slug, date, attempt number, status applied, partial, or not-applied), Summary, Changes table (file, change, note), Tests Added or Updated, Pre-fix Failure Evidence, Local Verification, Deviations from Assessment, Follow-ups.
7. On re-entry, append a new attempt section rather than erasing earlier attempts.

## Constraints
- Fix the approved root cause only: no unrelated refactors, renames, formatting, or new dependencies.
- Stay within `scope`; any necessary expansion must be logged under Deviations from Assessment.
- Never edit `assessment.md`.
- Never delete files unless the assessment requires it.
- Do not run destructive or network-dependent suites without user consent.
- If evidence shows the root cause is elsewhere, stop editing code, record the finding in `fix.md`, and emit FIX_BLOCKED.

## Atomic Gate
- The diff touches only files in scope or logged deviations.
- A regression test exists and its pre-fix failure is recorded.
- The regression test passes locally after the change.
- `fix.md` exists with status applied and the current attempt recorded.

## Signals
- FIXED: the gate holds; send contextUpdates.bug_record as the whole record with fix_attempt set to the previous fix_attempt (0 if unset) plus 1, all other fields carried forward. The runtime refuses an attempt above 3.
- FIX_BLOCKED {reason}: the assessment is wrong, scope must grow beyond what was approved, or the fix cannot be made.
- CANCEL: the user stops the work.
- FAILED {reason}: an unrecoverable failure.
