# specflow

Reactive spec-driven development for coding agents: build from a spec, fix a bug, or assess an idea, with human review gates.

## Fastest path

Tell your agent: use `specflow`.

```bash
npx skills add Reactive-Skills/skills --skill specflow
```

## Common tasks

- "Use specflow to build offline mode for the notes app." runs spec-driven development.
- "Use specflow to fix this bug: login times out after 30 seconds." runs bug fixing.
- "Use specflow to assess whether we should add team workspaces." runs idea assessment, then offers to continue into a spec on a go verdict.

## How it works

specflow is a reactive state machine; see [STATECHART.md](STATECHART.md).
ROUTING picks one process and a slug.

**Spec-driven development** writes `<specs_root>/<NNN-slug>/`.
The specs root is `specs` unless the project says otherwise or already has a `docs/specs` folder; CONSTITUTION resolves it once and records it as `sdd_record.specs_root`.
Specify, plan, tasks, and implement are required.
Constitution, clarify, checklist, analyze, and converge can be skipped with a recorded reason.
You approve the spec and the plan before any code is written.
Converge appends unbuilt work as tasks and returns to implement, up to three rounds.

**Bug fixing** writes `bugs/<slug>/`.
You approve the diagnosis before any code change.
A failing regression test returns to fix with the failure evidence, up to three fix attempts.

**Idea assessment** writes `assessments/<slug>/`.
You review the go, clarify, or stop verdict.

Stopping at any point ends the run CANCELLED without deleting anything.

## Manual install and configuration

specflow needs the Reactive Skills runtime (AXI CLI or MCP server, runtime 0.16.0 or later).

```bash
# Check the current state prompt
reactive-skills-axi state specflow

# Advance by emitting a signal
reactive-skills-axi emit specflow <SIGNAL>
```

Over MCP, use `reactive_state` and `reactive_emit_signal`.

## Reference

- [STATECHART.md](STATECHART.md): states, signals, and guards.
- [CONTEXT.md](CONTEXT.md): source, context records, and guard rules.
- `templates/artifacts/`: constitution, spec, plan, tasks, and checklist templates.
- Run summary: `.docs/specflow/<slug>/summary.md`, projected when a run finishes or blocks.

## Attribution

specflow is inspired by [github/spec-kit](https://github.com/github/spec-kit) and adapts its templates and prompts under the MIT license.
It is not affiliated with or endorsed by GitHub.
See [NOTICE.md](NOTICE.md).
