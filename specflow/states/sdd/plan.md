---
name: specflow
description: Produce the implementation plan and design artifacts (plan.md, research.md, data-model.md, contracts/, quickstart.md).
type: reactive
---

# PLAN

## Objective

Decide how to build the approved spec and record the design artifacts the TASKS state needs.

## Context

Reads `context.sdd_record`, `<feature_dir>/spec.md`, `sdd_record.constitution_path`, and any revision `feedback` from PLAN_REVIEW.
Uses `templates/artifacts/plan.md` as the structure.
Writes `<feature_dir>/plan.md`, `research.md`, `data-model.md`, `contracts/`, and `quickstart.md`.

## Actions

1. If `plan.md` already exists, this is a re-entry: revise the existing artifacts in place to address the feedback.
2. Fill Technical Context (language, dependencies, storage, testing, platform, project type, performance goals, constraints, scale), marking unknowns `NEEDS CLARIFICATION`.
3. Fill the Constitution Check with one gate per relevant principle and evaluate it before research.
4. Phase 0: turn each unknown into a research question, each dependency into a best-practice check, and each integration into a pattern check.
5. Record each outcome in `research.md` as Decision, Rationale, and Alternatives considered, until no `NEEDS CLARIFICATION` remains.
6. Phase 1: write `data-model.md` with entities, fields, relationships, validation rules from the requirements, and state transitions.
7. Write interface contracts in `contracts/` for what the project exposes (APIs, CLI schemas, endpoints, UI contracts), or skip them for purely internal projects.
8. Write `quickstart.md` with runnable validation scenarios: prerequisites, setup, run commands, and expected outcomes.
9. Fill Project Structure with real paths and a Structure Decision, removing unused options.
10. Re-run the Constitution Check after design.
11. Justify any accepted violation in Complexity Tracking with the simpler alternative and why it was rejected.

## Constraints

Do not create `tasks.md` here.
Keep implementation code out of `quickstart.md`; link to contracts and the data model instead of copying them.
Use project-relative paths inside documents.
An unjustifiable constitution violation with no compliant design is a failure.

## Atomic Gate

- `plan.md`, `research.md`, `data-model.md`, and `quickstart.md` exist, plus `contracts/` when the project has external interfaces.
- No `NEEDS CLARIFICATION` remains in any plan artifact.
- Both Constitution Check passes are recorded, and every violation is justified.
- On re-entry, every point of the review feedback is addressed.

## Signals

- `PLAN_DRAFTED`: the plan and design artifacts pass the gate.
- `CANCEL`: the user stops the work.
- `FAILED`: an unjustifiable constitution violation or other unrecoverable failure, payload `{reason}`.
