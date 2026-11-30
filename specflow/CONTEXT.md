# specflow Context

## Source

specflow is inspired by [github/spec-kit](https://github.com/github/spec-kit) (MIT, Copyright GitHub, Inc.).
Its state prompts condense spec-kit's core command prompts and its bug and assess extension prompts.
Its artifact templates in `templates/artifacts/` adapt spec-kit's constitution, spec, plan, tasks, and checklist templates.
The license text is in `NOTICE.md`.

## What was left out

spec-kit's documentation, CLI, shell scripts, extension hooks, presets, bundles, catalogs, integrations, and its git, github, and agent-context extensions are not part of specflow.
specflow never calls spec-kit or its commands.

## Domain terms

- **Constitution**: project principles that plans must pass.
- **Spec**: what and why, without implementation detail.
- **Plan**: technical approach plus research, data model, contracts, and quickstart.
- **Tasks**: ordered, traceable work items grouped by user story.
- **Converge**: compare code to the artifacts and append unbuilt work as new tasks.
- **Verdict**: an assessment outcome of go, clarify, or stop.

## Context records

| Key | Set by | Contents |
| --- | --- | --- |
| `request` | ROUTING, HANDOFF_OFFER | `process`, `description`, `slug` |
| `sdd_record` | SDD states | `feature_dir`, `specs_root`, `constitution_path`, `skips`, `clarifications`, `checklists`, `analysis`, `converge_round`, `clarify` (`coverage`, `stop_reason`, `questions_asked`) |
| `bug_record` | BUGFIX states | `dir`, `report`, `repro_steps`, `root_cause`, `scope`, `fix_attempt`, `last_failure_evidence` |
| `assess_record` | ASSESS states | `dir`, `verdict`, `rationale` |

Signals send whole records in `contextUpdates`; a record replaces the stored one.

## Guards

- Routing and handoff need a kebab-case `slug` and a non-empty `description`.
- Skip signals need a non-empty `payload.reason`.
- `CLARIFIED` needs `sdd_record.clarify` with a stop reason of `converged`, `diminishing_returns`, or `user_done`, a non-empty coverage table, and every high-impact area `clear` or `deferred` with a reason.
  CLARIFY has no fixed question limit; it checks in with the user every 5 questions.
- `FIXED` needs `fix_attempt` one higher than the stored value and at most 3.
- `TEST_FAILED` needs a stored `fix_attempt` below 3 and non-empty `payload.failure_evidence`; `FIX_LIMIT_REACHED` needs it at 3.
- `GAPS_APPENDED` needs `converge_round` one higher than the stored value and at most 3; `GAPS_REMAIN` needs it at 3.
- `VERDICT_READY` needs a verdict of go, clarify, or stop; `GO_ACCEPTED` needs go and `VERDICT_ACCEPTED` needs anything else.

Guards check the records the agent reports, so they catch honest mistakes rather than enforce against a dishonest agent.
