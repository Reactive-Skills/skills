---
name: specflow
description: Generate requirement-quality checklists ("unit tests for requirements") under <feature_dir>/checklists/.
type: reactive
---

# CHECKLIST

## Objective

Write checklists that test the quality of the requirements, not whether code works.

## Context

Reads `context.sdd_record`, `<feature_dir>/spec.md`, and `plan.md` or `tasks.md` if present.
Start from `context.sdd_record`, or from `{feature_dir: null, specs_root: "specs", constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Reads `sdd_record.constitution_path` if it exists.
Uses `templates/artifacts/checklist.md` as the structure.
Writes `<feature_dir>/checklists/<domain>.md`.

## Actions

1. Extract domain signals from the spec and request, such as auth, API, UX, performance, or security, and pick at most 4 focus areas.
2. Ask the user at most 3 questions, only where the answer changes checklist content: scope, risk priority, depth, audience, or exclusions.
3. Default to standard depth and the top 2 focus areas when the user does not answer.
4. Name each file by domain, such as `ux.md`, `api.md`, or `security.md`.
5. For a new file, number items from CHK001; for an existing file, append after the last CHK ID and never delete content.
6. Group items by Completeness, Clarity, Consistency, Acceptance Criteria Quality, Scenario Coverage, Edge Case Coverage, Non-Functional Requirements, Dependencies and Assumptions, and Ambiguities and Conflicts.
7. Phrase each item as a question about what is written, for example "Is 'fast loading' quantified with a threshold? [Clarity, Spec §NFR-2]".
8. Check primary, alternate, exception, recovery, and non-functional scenarios, and add rollback items when state changes.
9. Give at least 80% of items a reference such as `[Spec §FR-001]`, `[Gap]`, `[Ambiguity]`, `[Conflict]`, or `[Assumption]`.
10. Cap candidates near 40 by risk, merge near-duplicates, and fold minor edge cases into one item.
11. Report each file path, item count, and whether it was created or appended.

## Constraints

Never write items that start with Verify, Test, Confirm, or Check followed by system behavior.
Never reference clicks, rendering, code execution, test plans, or frameworks.
Leave every new item unchecked, because the reviewer owns the markers.

## Atomic Gate

- Each written checklist exists under `<feature_dir>/checklists/` with unique sequential CHK IDs.
- Every item asks about requirement quality, not implementation.
- At least 80% of items carry a traceability reference.
- No pre-existing checklist content was removed.

## Signals

- `CHECKLIST_READY`: at least one checklist was written.
  contextUpdates: `{sdd_record}` with each written path (for example `"<feature_dir>/checklists/ux.md"`) added to `checklists` without duplicates.
- `CHECKLIST_SKIPPED`: the user declined checklists or the request said to skip them.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "CHECKLIST", reason}` appended to `skips`.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
