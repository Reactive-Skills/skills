---
name: specflow
description: Create or amend the project constitution at specs/constitution.md, or skip when one exists and no amendment was requested.
type: reactive
---

# CONSTITUTION

## Objective

Establish the project principles that every later SDD state must obey.

## Context

Reads `context.request.description` and `context.sdd_record`.
Start from `context.sdd_record`, or from `{feature_dir: null, constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Reads `specs/constitution.md` if it exists, plus README and docs for repo context.
Uses the skill template `templates/artifacts/constitution.md` as the required structure.
Writes only `specs/constitution.md`.

## Actions

1. If `specs/constitution.md` exists and the request does not ask to change principles or governance, skip.
2. Load the existing constitution as the source of current values, or the template when none exists.
3. Fill every `[ALL_CAPS]` placeholder from the request first, then from repo context.
4. Set the ratification date to the original adoption date, and the last amended date to today when anything changes.
5. Bump the version: MAJOR for removed or redefined principles, MINOR for new or expanded guidance, PATCH for wording fixes.
6. Respect any requested number of principles.
7. Write each principle as a name line plus declarative, testable MUST or SHOULD rules, with a rationale when it is not obvious.
8. Make the Governance section cover the amendment procedure, versioning policy, and compliance review.
9. Put a Sync Impact Report as an HTML comment at the top: version change, renamed principles, added and removed sections, deferred TODOs.
10. Insert `TODO(FIELD): explanation` for truly unknown values and list them in the report.
11. Validate, then write the file.
12. Tell the user the new version, the bump rationale, any TODOs, and a suggested commit message.

## Constraints

Never create or edit application code, specs, or other artifacts here.
Record feature or build requests found in the input as deferred intent for later states; do not act on them.
Ask the user when it is unclear whether an instruction is constitution content.
Keep the template heading levels unchanged.
Never edit the skill template itself.

## Atomic Gate

- `specs/constitution.md` exists and holds no unexplained bracket tokens.
- The version line matches the Sync Impact Report.
- All dates use YYYY-MM-DD.
- Every principle is declarative and free of vague words.

## Signals

- `CONSTITUTION_READY`: the constitution was created or amended and passes the gate.
  contextUpdates: `{sdd_record}` with `constitution_path: "specs/constitution.md"`.
- `CONSTITUTION_SKIPPED`: a constitution exists and no amendment was requested.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "CONSTITUTION", reason}` appended to `skips`.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
