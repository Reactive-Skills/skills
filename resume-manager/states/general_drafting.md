# GENERAL_DRAFTING State

## Context
You are drafting a general-purpose ATS resume (`resume.md`) with no job posting, cover letter, company brief, or interview-prep artifact.
The resume stays reusable across a role family while every line remains traceable to the verified master profile.

## Realistic Constraints
- Read `states/drafting.md` and apply its `Resume Formatting Standards` and `Career Timeline Reconciliation` sections unchanged.
  The resume stays single-column, verb-first, and free of em dashes, stock phrases, non-claims, and confidential internal product names.
- Omit the cover letter rules, company alignment, posting keywords, and interview-prep sections from `states/drafting.md`.
  General mode produces only `resume.md`.
- Headline mirrors the confirmed broad `context.target_title`.
  Body titles stay accurate, including principal, lead, and advisory roles.
- When the master profile names a `Baseline Resume`, follow the `Baseline Resume` section of `states/drafting.md`: mirror its layout and wording, and treat its claims as candidate-approved.
- Use only skills and metrics the master profile lists as verified or the baseline resume states.
  Do not pad the skills section or add a keyword to satisfy an imagined posting.
- Contact line: the baseline resume's contact line when one exists; otherwise city, email, LinkedIn, and GitHub from the master profile.
  Include a phone number only when the candidate asked for one in `GENERAL_TARGETING`.
- Preserve every required annotation in the master profile, including advisory-capacity lines and confidentiality labels.
- Professional Summary stays one paragraph on a single line, built exactly as `states/drafting.md` specifies.
  Without a baseline, sentence 1 uses the broad target title, sentence 2 gives two or three verified headline metrics, and sentence 3 is a benefit line with a `without` clause.
- Select 3 to 5 Project Records from `context.selected_projects`.
  When `selected_projects` is empty, use the chosen track's approved bullets and metrics.
- Save to `<context.output_dir>/resume.md`.
- Revision after `QUALITY_REVIEW`: follow the `Revision After Quality Review` section in `states/drafting.md` and rewrite only flagged lines.

## Instructions
1. Read the master profile at the resolved `master_profile_path` and the chosen track under `profiles_dir`.
2. Read the Project Records named in `context.selected_projects`.
3. Draft `resume.md` for the confirmed `context.target_title` using the verified track evidence and the constraints above.
4. Run the career timeline reconciliation from `states/drafting.md` before signaling.
   Restore any verified role needed to avoid an unexplained gap, and ask about unclear dates or intentional omissions.
5. Save the file at `<context.output_dir>/resume.md`.
6. Emit `GENERAL_RESUME_DRAFTED` with payload `{"resume_path":"<path>","timeline_reconciled":true,"unresolved_gap_count":0,"timeline_audit_notes":"<audit-notes>"}`.
   When revising after a quality review, keep the existing `rule_flags` in context so `QUALITY_REVIEW` can detect repeats.

## Atomic Verification Checklist
- [CRUCIAL] Only `resume.md` is drafted; no cover letter, company alignment, or interview prep.
- [CRUCIAL] Single-column linear layout and body contact info, with no tables or header/footer contact data.
- [CRUCIAL] Every bullet is verb-first; without a baseline resume, each is Google XYZ built from verified evidence.
- [CRUCIAL] Every metric traces to the baseline resume, a verified record, or verified role-level text.
- [CRUCIAL] The Professional Summary is one paragraph on a single line.
- [CRUCIAL] Body titles stay accurate while the headline mirrors the broad target title.
- [CRUCIAL] Every dated role has been compared with the master profile and no unexplained gap remains.
- [IMPORTANT] Contact line follows the baseline resume, or uses city, email, LinkedIn, and GitHub, with phone only when requested.
- [NEGATIVE] No posting-specific keyword padding, invented skill, or unverified claim.

## Signal
Emit: `GENERAL_RESUME_DRAFTED` (guard: timeline_reconciled == true && unresolved_gap_count == 0)
