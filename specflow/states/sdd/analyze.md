---
name: specflow
description: Read-only cross-artifact consistency analysis of spec.md, plan.md, and tasks.md before implementation.
type: reactive
---

# ANALYZE

## Objective

Find inconsistencies, gaps, and constitution conflicts across the artifacts before any code is written.

## Context

Reads `context.sdd_record` and `<feature_dir>/spec.md`, `plan.md`, `tasks.md`, and `data-model.md` when present.
Reads `sdd_record.constitution_path`.
Writes no files.

## Actions

1. Build an inventory keyed by FR and SC identifiers, including only success criteria that need buildable work.
2. Map each task to the requirements and stories it serves.
3. Extract the MUST and SHOULD statements from the constitution.
4. Run the detection passes: duplication, ambiguity (vague adjectives, placeholders), underspecification, constitution alignment, coverage gaps, and inconsistency (terminology drift, entity mismatches, ordering contradictions, conflicting requirements).
5. For coverage, flag requirements with no task, tasks with no requirement, and constrained fields without an explicit `data-model.md` plus `Entity.field` citation.
6. For inconsistency, flag task-stated field constraints that contradict `data-model.md`.
7. Assign severity.
8. CRITICAL means a constitution MUST violation, a missing core artifact, or a requirement with zero coverage that blocks baseline function.
9. HIGH means conflicting or duplicate requirements, ambiguous security or performance attributes, untestable acceptance criteria, or field citation problems.
10. MEDIUM means terminology drift, missing non-functional coverage, or underspecified edge cases.
11. LOW means wording and minor redundancy.
12. Output a findings table with ID, Category, Severity, Location, Summary, and Recommendation, capped at 50 rows with an overflow summary.
13. Add a coverage table, unmapped tasks, and metrics: requirement count, task count, coverage percentage, and counts by severity.

## Constraints

Never modify any file.
Treat the constitution as non-negotiable; resolve conflicts by changing the spec, plan, or tasks, never by reinterpreting the principle.
Report missing sections accurately instead of inventing them.
Use stable finding IDs so a rerun without changes gives the same result.

## Atomic Gate

- `spec.md`, `plan.md`, and `tasks.md` were all read; if any is missing, report it as CRITICAL.
- Every detection pass ran.
- The report and severity counts were shown to the user.
- No file changed.

## Signals

- `ANALYSIS_PASSED`: no CRITICAL findings.
  contextUpdates: `{sdd_record}` with `analysis: {critical: 0, high, medium, low}` set to the counts.
- `ANALYZE_SKIPPED`: the user chose to skip analysis.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "ANALYZE", reason}` appended to `skips`.
- `CRITICAL_ISSUES`: one or more CRITICAL findings.
  payload: `{findings}`, the CRITICAL rows with ID, location, summary, and recommendation.
  The run ends BLOCKED so the user can resolve them.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
