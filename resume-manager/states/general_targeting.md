# GENERAL_TARGETING State

## Context
You are preparing a general-purpose resume with no job posting. The resume must stay reusable and truthful across a role family, so it uses a broad headline title and the candidate's strongest verified evidence instead of posting-specific keywords.

Do not run role-fit, overqualification, company alignment, or keyword-calibration steps here.
General mode assumes the candidate has already chosen the role family.

## Realistic Constraints
- Resolve `master_profile_path` and `profiles_dir` using `CONTEXT.md` before selecting a track.
- Read only the resolved master profile and track files.
- Never invent a target title, employer, skill, or metric.
- The headline title is broad and accurate, never a posting-specific title and never a down-level that hides real work.
- Default contact line: city, email, LinkedIn, and GitHub.
  Phone is omitted unless the candidate asks for it.
- Default output directory: `<working-directory>/General/<Role_Family>/`, with a readable folder name such as `Software_Engineering` or `Product_Management`.
  Ask before using an existing directory that already holds a resume.

## Instructions
1. Resolve `master_profile_path` and `profiles_dir` using `CONTEXT.md`.
2. Determine the role family and target track:
   - Software engineering, platform, frontend, backend, or full-stack -> `senior_technical` or `practical_mid_technical`, chosen by the seniority the candidate wants to lead with.
   - Product management, technical product management, or product ownership -> `product_management`.
   - Operations, program management, or process improvement -> `operations_management`.
   - Solutions architecture, technical account management, or customer engineering -> `solutions_client_facing`.
   - Healthcare, manufacturing, government, logistics, or another non-software sector -> `adjacent_industry`.
   - If the role family matches no track, ask the candidate how to frame it before writing a custom track.
3. Confirm the broad headline title with the candidate.
   Offer the default for the chosen track:
   - `senior_technical`: `Senior Software Engineer`
   - `practical_mid_technical`: `Software Engineer`
   - `product_management`: `Product Manager`
   - `operations_management`: `Operations Manager`
   - `solutions_client_facing`: `Solutions Engineer`
   - `adjacent_industry`: a title in the candidate's actual discipline
   The candidate may choose any truthful broad title.
4. Confirm the output directory.
   Default to `<working-directory>/General/<Role_Family>/` and show the resolved absolute path.
5. Select 3 to 5 Project Records from the chosen track whose `track relevance` names that track and whose metrics are `verified: yes`.
   Prefer records that show range across the role family.
   When the track or a role has no Project Records, set `selected_projects` to an empty list and use the track's approved role-level bullets and metrics.
6. If the candidate wants a phone number on the resume, confirm the number and note it in `calibration_notes`.
   Otherwise leave it off.
7. Emit `GENERAL_TARGET_READY` with payload `{"mode":"GENERAL","role_track":"<track>","target_title":"<title>","output_dir":"<absolute-directory>","selected_projects":[<record names>]}`.
   Persist `mode`, `role_track`, `target_title`, `output_dir`, and `selected_projects` in `contextUpdates`.

## Atomic Verification Checklist
- [CRUCIAL] `mode` is `GENERAL` and no job posting was invented or used.
- [CRUCIAL] The headline title is broad, truthful, and chosen with the candidate.
- [CRUCIAL] The output directory is resolved and confirmed.
- [CRUCIAL] Only verified Project Records are selected.
- [IMPORTANT] Contact preference is recorded, with phone omitted by default.
- [NEGATIVE] No company-specific alignment, keyword stuffing, or role-fit judgment.

## Signal
Emit: `GENERAL_TARGET_READY` (guard: payload.target_title != null && payload.output_dir != null)
