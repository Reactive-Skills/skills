---
name: specflow
description: Verify the reactive runtime before workflow work.
type: reactive
---

# INIT

## Objective

Confirm that the reactive runtime (AXI CLI or MCP tools) is available before any workflow work.

## Context

This skill runs only through the reactive runtime.
Do not run workflow steps from this file or from memory.

## Constraints

Do not inspect the project yet.
Do not create files yet.

## Atomic Gate

- The runtime check is complete.
- No process work has started.

## Signals

Emit `RUNTIME_READY` when the runtime is available.
Emit `SETUP_REQUIRED` when it is not, and tell the user the exact missing prerequisite.
