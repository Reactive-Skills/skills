---
name: specflow
description: Human gate that presents the assessment verdict and asks the user to accept it or request a revision.
type: reactive
---

# VERDICT REVIEW

## Objective
Let the user accept the recorded verdict or send it back to DECIDE with feedback.
This is a human gate: approval comes only from an explicit user answer.

## Context
Reads context.assess_record (dir, verdict, rationale) and context.request.slug.
Reads assessments/<slug>/decision.md to show the scorecard; writes nothing.

## Actions
1. Show the verdict, the rationale, and the scorecard from decision.md in a short summary.
2. For clarify, also show the blocking questions and the stage to revisit.
3. For stop, also show the decisive reason.
4. For go, also show the handoff summary.
5. Ask the user once with these options:
   - Accept the verdict.
   - Request a revision, with feedback.
   - Cancel the run.
6. Wait for the answer and map it to exactly one signal.

## Constraints
- Ask once; never infer approval from silence, a timeout, or an unrelated reply.
- If the answer is ambiguous, restate the options instead of guessing.
- Never change the verdict or edit decision.md here; revisions go through DECIDE.
- Never offer acceptance as go for a verdict that is not go.

## Atomic Gate
- The verdict and rationale were shown to the user.
- The user gave an explicit answer that maps to one option.
- For GO_ACCEPTED, context.assess_record.verdict is "go".
- For VERDICT_ACCEPTED, context.assess_record.verdict is "clarify" or "stop".
- For USER_REVISION_REQUESTED, the feedback is non-empty.

## Signals
- GO_ACCEPTED: the user accepts a go verdict; no contextUpdates.
- VERDICT_ACCEPTED: the user accepts a clarify or stop verdict; the run ends DONE with no contextUpdates.
- USER_REVISION_REQUESTED {feedback}: the user wants the verdict reconsidered; returns to DECIDE.
- CANCEL: the user stops the work.
