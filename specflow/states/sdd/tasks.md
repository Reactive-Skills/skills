---
name: specflow
description: Generate a dependency-ordered tasks.md grouped by user story.
type: reactive
---

# TASKS

## Objective

Break the approved plan into small, executable tasks that deliver each user story as an independent increment.

## Context

Reads `context.sdd_record`, `<feature_dir>/plan.md` and `spec.md` (required), plus `data-model.md`, `contracts/`, `research.md`, and `quickstart.md` when present.
Reads `sdd_record.constitution_path` if it exists.
Uses `templates/artifacts/tasks.md` as the structure.
Writes `<feature_dir>/tasks.md`.

## Actions

1. Extract the tech stack and project structure from the plan, and the user stories with priorities from the spec.
2. Map each entity, contract, and research decision to the user story that needs it, putting shared items in the earliest story or in Setup.
3. Phase 1 Setup holds project initialization.
4. Phase 2 Foundational holds blocking prerequisites that every story needs.
5. Phase 3 onward holds one phase per user story in priority order, each with its goal and independent test criteria.
6. The final phase holds polish and cross-cutting concerns.
7. Within a story, order tasks as tests (only when requested), then models, services, endpoints, and integration.
8. Generate test tasks only when the spec asks for tests or TDD.
9. Write every task exactly as `- [ ] T001 [P] [US1] Description with file path`.
10. Number IDs sequentially in execution order.
11. Add `[P]` only when the task touches different files and depends on no incomplete task.
12. Add a story label such as `[US1]` only in user story phases.
13. Cite each constrained field as `data-model.md` plus its exact `Entity.field` in at least one implementing task, without restating unchanged constraints.
14. Add a dependencies section, parallel examples per story, and an MVP-first strategy (usually User Story 1).
15. Report the total task count, tasks per story, parallel opportunities, and suggested MVP scope.

## Constraints

Each task must be specific enough to complete from the feature documents alone.
Remove all sample tasks from the template.
Avoid vague tasks, same-file conflicts between `[P]` tasks, and cross-story dependencies that break independence.

## Atomic Gate

- `tasks.md` exists with Setup, Foundational, one phase per user story, and Polish.
- Every task line matches the checkbox, ID, optional `[P]`, story label, and file path format.
- Every user story has the tasks it needs to be independently testable.
- Every constrained field in `data-model.md` has a resolving citation.

## Signals

- `TASKS_READY`: `tasks.md` passes the gate.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
