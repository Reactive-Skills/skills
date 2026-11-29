---
name: specflow
description: Reduce spec ambiguity with up to five targeted questions and encode the answers into spec.md.
type: reactive
---

# CLARIFY

## Objective

Resolve the highest-impact gaps in the spec through targeted questions.

## Context

Reads `context.sdd_record` and `<feature_dir>/spec.md`.
Start from `context.sdd_record`, or from `{feature_dir: null, constitution_path: "specs/constitution.md", skips: [], clarifications: [], checklists: [], analysis: {critical: 0, high: 0, medium: 0, low: 0}, converge_round: 0}` if it is absent, and always send the whole updated record.
Reads `sdd_record.constitution_path` if it exists.
Writes `<feature_dir>/spec.md` only.

## Actions

1. Rate each category Clear, Partial, or Missing: scope and out-of-scope, roles, data and lifecycle, scale, user journeys and error states, accessibility, non-functional qualities (performance, reliability, observability, security, compliance), external dependencies, edge cases, tradeoffs, terminology, acceptance testability, and vague adjectives or TODOs.
2. Turn Partial or Missing categories into candidate questions, dropping any whose answer would not change design, tests, or UX.
3. Rank candidates by impact times uncertainty and keep at most 5, covering the highest-impact categories first.
4. Ask exactly one question at a time and never reveal the queue.
5. Start each with a full question ending in `?`, then one sentence on why it matters.
6. For multiple choice, give a recommended option with a short reason, then a table of 2 to 5 mutually exclusive options.
7. For short answers, give a suggested answer and limit replies to 5 words.
8. Accept "yes" as the recommendation, and disambiguate unclear replies without counting a new question.
9. After each accepted answer, ensure `## Clarifications` and `### Session YYYY-MM-DD` exist, append `- Q: <question> → A: <answer>`, and apply the answer to the matching section.
10. Replace contradicted statements, normalize terminology, and save after each answer.
11. Stop when critical gaps are resolved, the user says done, or 5 questions have been asked.
12. Report a coverage summary marking each category Resolved, Deferred, Clear, or Outstanding.

## Constraints

Never ask more than 5 questions.
Skip tech stack and task breakdown questions unless they block functional clarity.
Add no headings other than the Clarifications section and its session heading.

## Atomic Gate

- Each accepted answer appears exactly once under the session heading.
- No contradicting earlier statement remains in the spec.
- The spec markdown is valid and keeps its heading order.

## Signals

- `CLARIFIED`: at least one answer was integrated.
  contextUpdates: `{sdd_record}` with `{question, answer}` appended to `clarifications` for each accepted answer.
- `CLARIFY_SKIPPED`: no high-impact ambiguity exists, or the user chose to skip.
  payload: `{reason: "<non-empty>"}`.
  contextUpdates: `{sdd_record}` with `{state: "CLARIFY", reason}` appended to `skips`.
  Warn the user that skipping raises rework risk when markers remain.
- `CANCEL`: the user stops the work.
- `FAILED`: unrecoverable failure, payload `{reason}`.
