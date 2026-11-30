---
name: specflow
description: Draft or revise the feature specification at <specs_root>/<NNN-slug>/spec.md.
type: reactive
---

# SPECIFY

## Objective

Turn the feature description into a testable specification.

## Context

Reads `context.request` (`description`, `slug`), `context.sdd_record`, and any revision `feedback` from SPEC_REVIEW.
Start from `context.sdd_record`, or from `{feature_dir: null, specs_root: "specs", constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Reads `sdd_record.constitution_path` if it exists.
Uses `templates/artifacts/spec.md` as the structure.
Writes `<specs_root>/<NNN-slug>/spec.md`, where `<specs_root>` is `sdd_record.specs_root` (`specs` when absent).

## Actions

1. If `sdd_record.feature_dir` is set and its `spec.md` exists, this is a re-entry: revise that spec to address the feedback and skip to step 9.
2. Otherwise list directories in `<specs_root>/` matching `^\d{3}-`, take the highest number plus one (or `001` when none exist), and zero-pad it to three digits.
3. Create `<specs_root>/<NNN-slug>/` using `context.request.slug`, and start `spec.md` from the template.
4. Fail with a reason if the description is empty or no user flow can be determined.
5. Extract actors, actions, data, and constraints from the description.
6. Write prioritized user stories (P1, P2, ...) that are each independently testable, with Given/When/Then acceptance scenarios and edge cases.
7. Write functional requirements that are each testable, and key entities when data is involved.
8. Write success criteria that are measurable, technology-agnostic, user-focused, and verifiable without implementation details.
9. Make informed guesses where details are missing and record them under Assumptions.
10. Use `[NEEDS CLARIFICATION: question]` only when the choice changes scope or user experience, has several reasonable readings, and has no sensible default.
11. Keep at most 3 markers, prioritized by scope, then security and privacy, then user experience, then technical detail.
12. Remove optional sections that do not apply.
13. Self-check the spec: no implementation details, every requirement testable and unambiguous, success criteria measurable, scope bounded, dependencies and assumptions listed.
14. Fix failing items and recheck, at most 3 passes, then report any remaining issues.

## Constraints

Describe what and why, never how: no languages, frameworks, APIs, or code structure.
Do not embed checklists in the spec.
Create only one feature directory per run.
Do not ask the clarification questions here; the CLARIFY state does that.

## Atomic Gate

- `spec.md` exists in `sdd_record.feature_dir` with all mandatory sections filled.
- No template placeholder text remains apart from at most 3 clarification markers.
- Every requirement and success criterion is testable.
- On re-entry, every point of the review feedback is addressed.

## Signals

- `SPEC_DRAFTED`: the spec passes the gate.
  contextUpdates: `{sdd_record}` with `feature_dir: "<specs_root>/<NNN-slug>"` and `specs_root` unchanged.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
