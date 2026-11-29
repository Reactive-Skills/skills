---
name: specflow
description: Human gate: the user approves the spec, requests changes, or stops.
type: reactive
---

# SPEC_REVIEW

## Objective

Get an explicit user decision on the specification before planning starts.

## Context

Reads `context.request`, `context.sdd_record`, `<feature_dir>/spec.md`, and `<feature_dir>/checklists/*.md`.
Writes no files.

## Actions

1. Summarize the spec: feature directory, user stories with priorities, requirement count, and success criteria.
2. List every remaining `[NEEDS CLARIFICATION]` marker with its question.
3. List the clarifications from `sdd_record.clarifications`.
4. Show checklist status as a table of file, total, checked, and unchecked items, or say none exist.
5. List any skips recorded in `sdd_record.skips`.
6. Ask the user once to choose: Approve, Request changes, or Stop.
7. If they request changes, collect the concrete feedback in their words.

## Constraints

Ask once with options and wait for an answer.
Never infer approval from silence, a vague reply, or a missing answer.
If the reply is unclear, restate the three options and wait again.
Do not edit the spec here; changes happen in the SPECIFY state.
Warn, but do not block, when markers remain at approval time.

## Atomic Gate

- The summary, open markers, clarifications, and checklist status were shown.
- The user gave an explicit choice.
- A revision request carries non-empty feedback.

## Signals

- `USER_APPROVED`: the user chose Approve.
- `USER_REVISION_REQUESTED`: the user chose Request changes.
  payload: `{feedback: "<non-empty>"}`.
  The run returns to SPECIFY.
- `CANCEL`: the user chose Stop or otherwise stopped the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
