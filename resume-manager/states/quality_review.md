# QUALITY_REVIEW State

## Goal
Block the resume only on rule violations and unverified metrics.
Report bullet quality warnings, and cover letter warnings when a cover letter exists, to the candidate without blocking export.
This state judges resume quality, not authorship: no check here can tell whether a person or a model wrote a bullet (see `references/resume-quality-checks.md`).

## Context Variables Read
- `context.mode`
- `context.resume_path`
- `context.cover_letter_path`
- `context.voice_register`
- `context.master_profile_path`
- `context.active_profile_id`
- `context.selected_projects`

## Context Variables Set
- `context.rule_flags`: list of `{location, line, rule, repeat}` entries, empty when clean
- `context.unverified_metrics`: list of metrics in the resume that the master profile does not support, empty when clean
- `context.quality_warnings`: list of `{location, line, check, probability}` entries; advisory only

## Instructions
1. Read `resume_path` and the master profile at `master_profile_path` for the selected track under `profiles_dir`.
   Read the existing `context.rule_flags`: entries there come from the previous review round.
2. Flag each headline or experience line that breaks one of these rules.
   Record `location` as the employer or project plus the bullet number, or `headline`.
   Set `repeat` to 0 for a new flag, or to the previous `repeat` plus 1 when the same `location` was flagged in the previous round.
   - the same opening verb on more than two bullets
   - an "Accomplished" opener, an "as measured by" clause, or stacked hedges such as "up to approximately"
   - an em dash, or a double hyphen used as one
   - a statement the master profile lists as a non-claim, unless the baseline resume states it
   - a confidential internal product name (a record with `visibility: confidential` carries the resume label to use instead)
3. Check every number and percentage in the resume against the master profile.
   A metric is supported only when a Project Record lists it with `verified: yes`, the profile's role text states it, or the baseline resume named by the master profile states it.
   Record each one the profile does not support in `unverified_metrics`.
4. Run the two quality checks on every experience bullet, one bullet per call, with the state `{"bullet": "<bullet text without the leading dash>"}`:
   ```bash
   npx -y jev-axi check "Does this resume bullet describe the work without naming a specific system, decision, or constraint?" --state-json '{"bullet":"<text>"}' --json
   npx -y jev-axi check "Does this resume bullet rely on stock resume phrases (such as results-driven, proven track record, played a key role) instead of saying what was done?" --state-json '{"bullet":"<text>"}' --json
   ```
   Record a `quality_warnings` entry when `p_yes` is above 0.57 for the first check (`check: no_specifics`) or above 0.12 for the second (`check: stock_phrases`).
   These bars flag about 5% of bullets from resumes the candidate approved; the measurement and its limits are in `references/resume-quality-checks.md`.
   If Jev is unavailable, set `quality_warnings` to an empty list, say that the checks did not run, and continue.
5. Run the flattery check once on the full cover letter at `cover_letter_path`, unless `context.mode` is `GENERAL` or no cover letter exists:
   ```bash
   npx -y jev-axi check "Does the text in cover_letter_text flatter the company without grounding it in a specific fact?" --state-json '{"cover_letter_text":"<full letter>","voice_register":"<voice_register>"}' --json
   ```
   Record a `quality_warnings` entry with `location: cover letter`, the most flattering sentence as `line`, and `check: flattery` when `p_yes` is above 0.5.
   The cover letter voice gate in `DRAFTING` still blocks clichés; this warning catches praise of the company that names no fact, which that gate passes.
   General mode has no cover letter, so skip this check instead of reporting a missing file as a warning.
6. Never edit `resume.md` or `cover_letter.md` in this state.
   Never invent or adjust a metric to clear a flag.
7. If a line has no flag and no unverified metric, leave it out of both lists.

## Signals
If `rule_flags` and `unverified_metrics` are both empty, emit `RESUME_PASSED` with payload `{"rule_flag_count": 0, "unverified_metric_count": 0, "quality_warning_count": <w>}`.
Persist the two empty lists and `quality_warnings` in `contextUpdates`.
Quality warnings never block export.
Show each warning to the candidate with its line and check, and let the candidate decide whether to revise before applying.

If either blocking list has entries, emit `RESUME_FLAGGED` with payload `{"rule_flag_count": <n>, "unverified_metric_count": <m>, "quality_warning_count": <w>}`.
Persist `rule_flags`, `unverified_metrics`, and `quality_warnings` in `contextUpdates` so `DRAFTING` can rewrite only the flagged lines.

## Atomic Verification Checklist
- [CRUCIAL] Every resume metric was compared with the master profile.
- [CRUCIAL] No metric was invented, rounded up, or adjusted to clear a flag.
- [CRUCIAL] No resume line states a non-claim or a confidential internal product name.
- [CRUCIAL] `resume.md` is unchanged by this state.
- [CRUCIAL] Quality warnings are reported to the candidate and never used to block export.
- [IMPORTANT] In general mode the cover letter check is skipped, not stubbed or treated as a failure.
- [IMPORTANT] Each flag and warning names the exact line and the rule or check.
- [IMPORTANT] Counts in the payload equal the list lengths in context.
