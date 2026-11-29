---
name: specflow
description: Report what stopped the work.
type: reactive
---

# BLOCKED

## Objective

Tell the user why the run stopped and what they need to decide or fix.

## Context

Reads `context.request`, the process record, and the payload of the signal that entered this state (findings, failure evidence, gaps, or reason).

## Actions

1. Name the state that blocked and the signal it emitted.
2. Quote the evidence: critical analysis findings, the last failing test output, remaining convergence gaps, or the blocking reason.
3. List artifacts written so far with paths.
4. Give the smallest next action the user can take, then say a new run can resume from the relevant process.

## Constraints

Do not attempt further fixes.
Do not soften or omit failure evidence.

## Signals

None. This is a terminal state.
