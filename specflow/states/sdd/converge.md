---
name: specflow
description: Assess the code against spec, plan, and tasks, and append remaining work to tasks.md as traceable tasks.
type: reactive
---

# CONVERGE

## Objective

Close the gap between the artifacts and the code.

## Context

Reads `context.sdd_record` and `<feature_dir>/spec.md`, `plan.md`, and `tasks.md`, plus `sdd_record.constitution_path` unless it is an unfilled template.
Start from `context.sdd_record`, or from `{feature_dir: null, specs_root: "specs", constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Treat a missing `converge_round` as 0.
Writes only an appended section at the end of `tasks.md`.

## Actions

1. Build the intent inventory: each FR, buildable SC, acceptance scenario (such as `US1/AC2`), plan decision, constitution MUST, and every existing task regardless of its checkbox.
2. Bound the code scope to files named in the plan and tasks, plus a keyword search for each requirement's concepts.
3. Inspect the current code, because completion marks are not evidence.
4. Classify each gap as `missing`, `partial`, `contradicts`, or `unrequested`.
5. Treat an empty codebase as all scope `missing`.
6. Assign severity: CRITICAL for constitution violations or gaps that block a P1 story, HIGH for core requirement gaps, MEDIUM for secondary gaps or unclear additions, LOW for polish.
7. Show a findings table with ID, gap type, severity, source, evidence, and remaining work.
8. If gaps exist and `converge_round` is below 3, append `## Phase N: Convergence`, where N is the highest phase plus one.
9. Under it, add one task per finding, constitution violations first, then by severity, as `- [ ] T042 <imperative description> per <source-ref> (<gap-type>)`.
10. Continue IDs from the highest existing ID.

## Constraints

Never modify `spec.md`, `plan.md`, application code, or any existing task, including earlier Convergence phases.
Never delete `unrequested` code; append a task to justify or remove it.
When there are no gaps, leave `tasks.md` byte-for-byte unchanged.
When `converge_round` is already 3, append nothing.

## Atomic Gate

- Appended tasks, if any, sit in one new section with unique, continuing IDs and a source reference and gap type each.
- No existing line of `tasks.md` changed.

## Signals

- `CONVERGED`: no gaps remain.
- `CONVERGE_SKIPPED`: the user chose to skip convergence.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "CONVERGE", reason}` appended to `skips`.
- `GAPS_APPENDED`: gaps were found and appended.
  contextUpdates: `{sdd_record}` with `converge_round` set to the previous value plus 1.
  The run returns to IMPLEMENT.
- `GAPS_REMAIN`: gaps exist and round 3 was already used.
  payload: `{gaps}`, the findings rows.
  The run ends BLOCKED.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
