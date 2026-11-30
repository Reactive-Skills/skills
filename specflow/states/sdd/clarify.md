---
name: specflow
description: Reduce spec ambiguity with convergent, one-at-a-time questions and encode the answers into spec.md.
type: reactive
---

# CLARIFY

## Objective

Ask as many questions as a correct spec needs, one at a time, always the most valuable next question, and stop once remaining ambiguity stops paying off.

## Context

Reads `context.sdd_record` and `<feature_dir>/spec.md`.
Start from `context.sdd_record`, or from `{feature_dir: null, specs_root: "specs", constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Reads `sdd_record.constitution_path` if it exists.
Writes `<feature_dir>/spec.md` only.

## Actions

1. Build a coverage table: rate each area's impact (high, medium, low) and status (clear, partial, missing) for scope and out-of-scope, roles, data and lifecycle, scale, user journeys and error states, accessibility, non-functional qualities (performance, reliability, observability, security, compliance), external dependencies, edge cases, tradeoffs, terminology, acceptance testability, and vague adjectives or TODOs.
2. Turn partial or missing areas into candidate questions, dropping any whose answer would not change design, tests, or UX.
3. Each step, ask the single candidate with the highest impact times uncertainty; never reveal the queue.
4. Ask exactly one question at a time; early questions are broad, later ones narrow as the table fills.
5. Start each with a full question ending in `?`, then one sentence on why it matters.
6. For multiple choice, give a recommended option with a short reason, then a table of 2 to 5 mutually exclusive options.
7. For short answers, give a suggested answer and limit replies to 5 words.
8. Accept "yes" as the recommendation, and disambiguate unclear replies without counting a new question.
9. After each accepted answer, ensure `## Clarifications` and `### Session YYYY-MM-DD` exist, append `- Q: <question> → A: <answer>`, and apply the answer to the matching section.
10. Replace contradicted statements, normalize terminology, and save after each answer.
11. Re-rate every area after each answer, since one answer often settles several, and note whether it changed any requirement or acceptance criterion.
12. After every 5 questions, show the remaining high-impact gaps and ask whether to continue or stop.
13. Stop with `converged` when every high-impact area is clear or deferred with a reason.
14. Stop with `diminishing_returns` when two consecutive answers changed no requirement or acceptance criterion.
15. Stop with `user_done` when the user ends clarification, recording each open high-impact area as deferred with the reason "user ended clarification".
16. Report the final coverage table.

## Constraints

There is no fixed question limit; the stop rules above end the loop.
Skip tech stack and task breakdown questions unless they block functional clarity.
Add no headings other than the Clarifications section and its session heading.

## Atomic Gate

- Each accepted answer appears exactly once under the session heading.
- No contradicting earlier statement remains in the spec.
- The spec markdown is valid and keeps its heading order.
- Every high-impact area is clear, or deferred with a non-empty reason.
- A stop reason is recorded.

## Signals

- `CLARIFIED`: at least one answer was integrated and a stop rule fired.
  contextUpdates: `{sdd_record}` with `{question, answer}` appended to `clarifications` for each accepted answer, and `clarify: {coverage: [{area, impact, status, reason}], stop_reason, questions_asked}`.
  `stop_reason` is `converged`, `diminishing_returns`, or `user_done`; `status` is `clear`, `partial`, `missing`, or `deferred`.
  The runtime refuses it unless every high-impact area is `clear`, or `deferred` with a non-empty `reason`.
- `CLARIFY_SKIPPED`: no high-impact ambiguity exists, or the user chose to skip.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "CLARIFY", reason}` appended to `skips`.
  Warn the user that skipping raises rework risk when markers remain.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
