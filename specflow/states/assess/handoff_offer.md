---
name: specflow
description: Human gate that offers to continue an accepted go idea straight into spec-driven development.
type: reactive
---

# HANDOFF OFFER

## Objective
Ask whether to carry the accepted idea into the SPECIFY state in this same run.
This is a human gate: continuing requires an explicit yes.

## Context
Reads context.request.slug, context.assess_record, and assessments/<slug>/definition.md and decision.md.
Writes nothing to disk.

## Actions
1. Summarize the go handoff from decision.md: problem, chosen option, scope, and success metrics.
2. Ask the user once with these options:
   - Continue into spec-driven development now, using assessments/<slug>/ as input.
   - Stop here and keep the assessment for later.
3. On continue, derive the new description from definition.md: the problem statement plus the chosen option from decision.md, in two or three plain sentences.
4. Map the answer to exactly one signal.

## Constraints
- Ask once; never infer acceptance from silence, a timeout, or an unrelated reply.
- If the answer is ambiguous, restate the options instead of guessing.
- Keep the same slug so SPECIFY can find assessments/<slug>/.
- Do not start writing the spec here; SPECIFY owns that.
- Declining is a normal end, not a failure.

## Atomic Gate
- context.assess_record.verdict is "go".
- The user gave an explicit answer that maps to one option.
- For HANDOFF_ACCEPTED, the derived description is non-empty and comes from definition.md.

## Signals
- HANDOFF_ACCEPTED: the user wants to continue.
  contextUpdates.request = { process: "sdd", description: <derived from definition.md>, slug: <same slug> } as the whole record.
- HANDOFF_DECLINED: the user stops here; the run ends DONE with no contextUpdates.
- CANCEL: the user stops the whole run.
