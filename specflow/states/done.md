---
name: specflow
description: Report the completed process and its artifacts.
type: reactive
---

# DONE

## Objective

Report the finished process to the user.

## Context

Reads `context.request` and the record for its process (`sdd_record`, `bug_record`, or `assess_record`).

## Actions

1. State the outcome in one or two sentences.
2. List every artifact written, with its path.
3. List skipped optional steps with their recorded reasons.
4. For an assessment that ended with `clarify` or `stop`, state the verdict and what would change it.
5. Point to the run summary under `.docs/specflow/<slug>/summary.md`.

## Constraints

Do not start new work.
Report only what the records and files show.

## Signals

None. This is a terminal state.
