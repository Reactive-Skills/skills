---
name: specflow
description: Human gate where the user approves or revises the bug assessment before any code changes.
type: reactive
---

# ASSESSMENT REVIEW

## Objective
Get an explicit user decision on `bugs/<slug>/assessment.md` before any code is touched.

## Context
Read `context.bug_record` (dir, report, repro_steps, root_cause, scope).
Read `<bug_record.dir>/assessment.md`.
Write nothing.

## Actions
1. Read the assessment in full.
2. Present a short summary to the user: symptom, reproduction result, root cause with confidence, verdict, severity, preferred remediation, files in scope, planned regression test, risks, and open questions.
3. Point the user to the full file path.
4. Ask once, offering exactly these options: approve the assessment and proceed to the fix, request revisions (with feedback), or cancel the work.
5. Wait for the answer.
6. Map the answer to a signal; if it is ambiguous, ask one clarifying question instead of guessing.

## Constraints
- This is a human gate: never infer approval from silence, elapsed time, or a reply that does not choose an option.
- Do not modify the assessment, source, or tests in this state.
- Ask the decision question once; do not repeat it unprompted.
- Capture revision feedback verbatim so ASSESS can act on every point.

## Atomic Gate
- The summary and the options were shown to the user.
- The user gave an explicit choice.
- For a revision request, the feedback text is non-empty.
- No files changed.

## Signals
- USER_APPROVED: the user explicitly approved; the run proceeds to FIX.
- USER_REVISION_REQUESTED {feedback}: the user asked for changes; feedback holds their verbatim request; the run returns to ASSESS.
- CANCEL: the user chose to stop the work.
- FAILED {reason}: an unrecoverable failure, such as an unreadable assessment.
