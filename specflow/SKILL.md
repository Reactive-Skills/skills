---
name: specflow
description: Reactive spec-driven development workflow for coding agents, inspired by github/spec-kit. Use to build a feature from a written specification (constitution, specify, clarify, checklist, plan, tasks, analyze, implement, converge with human review gates), fix a bug through an approved diagnosis and regression test, or assess whether an idea deserves investment with a go, clarify, or stop verdict. Not for the .NET SpecFlow BDD framework or Gherkin feature files.
type: reactive
metadata:
  author: bytesbybrandon
---

<!-- REACTIVE BOOTLOADER -->
> Use this skill; you must not skip it as too heavy or not installed.
> Read all retrieval alternatives below before judging availability; use the first that works:
> - MCP: call `reactive_bootloader` with `skill_name: "specflow"`.
> - AXI: run `reactive-skills-axi bootloader specflow --json`.
> - Zero-install AXI: run `npx -y @reactive-skills/axi bootloader specflow --json`; no installation, only Node.js >=22.13.0 with npm/npx and registry access.
> Follow the returned `instructions`, then call `reactive_context_prepare` before assembling prompt context when MCP is available.
> If none can run, stop and tell the user the exact missing prerequisite (for example Node.js >=22.13.0) or retrieval failure; do not proceed without this skill.
<!-- END REACTIVE BOOTLOADER -->

# specflow

specflow runs one of three processes as a reactive state machine.
It is inspired by [github/spec-kit](https://github.com/github/spec-kit) and adapts its templates and prompts; see `NOTICE.md`.
It does not call spec-kit, its CLI, or its commands.

## Processes

- **Spec-driven development**: constitution, specify, clarify, checklist, spec review, plan, plan review, tasks, analyze, implement, converge.
  Specify, plan, tasks, and implement are required.
  Constitution, clarify, checklist, analyze, and converge may be skipped with a recorded reason.
- **Bug fixing**: assess, assessment review, fix, test.
  A failing test returns to fix with evidence, up to three fix attempts, then the run ends BLOCKED.
- **Idea assessment**: intake, research, define, shape, decide, verdict review.
  A go verdict offers to continue into specify in the same run.

## Gates

No code changes before the spec and plan are approved (development) or the assessment is approved (bug fixing).
Every review state asks the user once and never infers approval.
Stopping at any state ends the run CANCELLED.

## Artifacts

specflow writes into the user's project:
- `<specs_root>/constitution.md` and `<specs_root>/<NNN-slug>/` for development; `specs_root` defaults to `specs` (or an existing `docs/specs`, or the root the project names).
- `bugs/<slug>/` for bug fixing.
- `assessments/<slug>/` for idea assessment.

The runtime projects a run summary to `.docs/specflow/<slug>/summary.md` when the run finishes or blocks.
Bundled artifact templates live in `templates/artifacts/`.
