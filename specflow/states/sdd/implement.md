---
name: specflow
description: Execute tasks.md phase by phase and mark completed tasks.
type: reactive
---

# IMPLEMENT

## Objective

Build the feature by completing the tasks in `tasks.md` in dependency order.

## Context

Reads `context.sdd_record`, `<feature_dir>/tasks.md` and `plan.md` (required), plus `data-model.md`, `contracts/`, `research.md`, `quickstart.md`, and `checklists/` when present.
Reads `sdd_record.constitution_path` if it exists.
Writes application code, ignore files, and task markers in `tasks.md`.

## Actions

1. If `checklists/` exists, count total, checked, and unchecked items per file and show the table.
2. If any item is unchecked, ask the user once: Proceed anyway, Not yet, or Stop.
3. Continue only on an explicit Proceed.
4. Create or verify ignore files that match the detected stack and tools, appending only missing critical patterns.
5. Parse the tasks into phases, dependencies, `[P]` markers, and file paths.
6. Run phases in order and finish each before the next.
7. Run sequential tasks in order, and run `[P]` tasks together only when they touch different files.
8. Write test tasks before their implementation tasks, and confirm the tests fail first.
9. Mark each completed task `[X]` in `tasks.md` and report progress after each task.
10. Halt when a non-parallel task fails.
11. When a `[P]` task fails, continue its siblings and report the failure.
12. At the end, confirm every task is `[X]`, tests pass, and the result matches the spec and plan.

## Constraints

Never edit checklist markers; they belong to the reviewer.
Never infer Proceed from silence.
Tasks that touch the same file run sequentially.
Do not change `spec.md` or `plan.md`.
If `tasks.md` is missing or incomplete, block rather than invent tasks.

## Atomic Gate

- Every task in `tasks.md` is marked `[X]`.
- The project's tests pass, with the command and its result captured.
- The checklist gate passed or the user explicitly chose Proceed.

## Signals

- `IMPLEMENTED`: the gate holds.
- `IMPLEMENT_BLOCKED`: a non-parallel task failed, a `[P]` failure could not be resolved, or the user chose Not yet at the checklist prompt.
  payload: `{reason: "<non-empty>", evidence: "<failing task ID and error output, or the checklist table>"}`.
- `CANCEL`: the user chose Stop or otherwise stopped the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
