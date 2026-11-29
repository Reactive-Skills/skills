---
name: specflow
description: Human gate: the user approves the plan, requests changes, or stops.
type: reactive
---

# PLAN_REVIEW

## Objective

Get an explicit user decision on the technical plan before tasks are generated.

## Context

Reads `context.sdd_record` and `<feature_dir>/plan.md`, `research.md`, `data-model.md`, `contracts/`, and `quickstart.md`.
Writes no files.

## Actions

1. Summarize the Technical Context and the Structure Decision.
2. List the key decisions from `research.md` with their rationale.
3. Summarize the entities in `data-model.md` and the contracts that were written.
4. Show the Constitution Check results and every Complexity Tracking justification.
5. Name any assumption the plan made where research could not settle a question.
6. Ask the user once to choose: Approve, Request changes, or Stop.
7. If they request changes, collect the concrete feedback in their words.

## Constraints

Ask once with options and wait for an answer.
Never infer approval from silence, a vague reply, or a missing answer.
If the reply is unclear, restate the three options and wait again.
Do not edit plan artifacts here; changes happen in the PLAN state.

## Atomic Gate

- The plan summary, decisions, and Constitution Check results were shown.
- The user gave an explicit choice.
- A revision request carries non-empty feedback.

## Signals

- `USER_APPROVED`: the user chose Approve.
- `USER_REVISION_REQUESTED`: the user chose Request changes.
  payload: `{feedback: "<non-empty>"}`.
  The run returns to PLAN.
- `CANCEL`: the user chose Stop or otherwise stopped the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
