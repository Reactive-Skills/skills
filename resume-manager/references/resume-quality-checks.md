# Resume and Cover Letter Quality Checks

The `QUALITY_REVIEW` state blocks export only on rule violations and unverified metrics.
Its three Jev checks are warnings: two point at weak resume bullets, one at ungrounded flattery in the cover letter, and none blocks export.

## Why the checks do not judge authorship

An earlier version gated export on a Jev judgment of whether the resume "reads as written by the candidate", at `P >= 0.75`.
A measurement on 2026-12-02 showed that no question tried could tell a person's writing from a model's.

Samples:

- 109 bullets from six resumes the candidate approved, produced with this skill.
- 31 bullets from two resumes the candidate wrote by hand: one from 2013 and one from 2023.
- 50 bullets of obvious AI slop (buzzwords, no named systems, invented percentages).
- 22 bullets of subtle AI slop: polished rewrites of the candidate's real facts with vague amounts in place of figures.

Findings:

- The whole-resume authorship judgment failed all six approved resumes at the 0.75 bar, and subtle slop scored inside their range.
- "Does this read as AI-generated?" rated the approved resumes as AI-like (0.66 to 0.76), close to obvious slop (0.79 and up).
- "Does this bullet read like AI slop?" scored hand-written bullets (0.46 to 0.53) the same as subtle slop (0.50).
- Hand-written bullets scored 0.73 to 0.84 on missing specifics, close to obvious slop at 0.90.

The resume bullet format itself reads as AI-like, and generic human bullets read like slop.
What the checks measure is specificity and stock phrasing, which is resume quality.

## The two warning checks

Each check is asked once per experience bullet, with the state `{"bullet": "<text>"}`.

| Check | Question | Warn when | AUC vs obvious slop | AUC vs subtle slop |
|---|---|---|---|---|
| `no_specifics` | Does this resume bullet describe the work without naming a specific system, decision, or constraint? | `p_yes > 0.57` | 0.99 | 0.73 |
| `stock_phrases` | Does this resume bullet rely on stock resume phrases (such as results-driven, proven track record, played a key role) instead of saying what was done? | `p_yes > 0.12` | 0.96 | 0.83 |

Each bar flags about 5% of bullets from the approved resumes.
At those bars `no_specifics` flagged 50 of 50 obvious slop bullets and 7 of 22 subtle ones; `stock_phrases` flagged 43 of 50 and 2 of 22.
`no_specifics` also flagged 26 of 31 hand-written bullets, which is a fair critique of duty-style writing but not evidence of AI use.

Checks measured and not adopted: vague amounts (AUC 0.57), unsourced percentages (0.49), overused AI vocabulary (0.90 and 0.73), inflated wording (0.84 and 0.63), unexplained improvements (0.81 and 0.74), and an overall slop question (0.90 and 0.57).
The metric check against the master profile already covers vague and unsourced numbers.

## Cover letter flattery warning

The `DRAFTING` voice gate (`guards/voice_standards_audit.yaml`, `P >= 0.75`) was measured the same way on 2026-12-02.
It does what its question says: it blocks clichés and buzzwords, not AI authorship.

| Sample | Voice gate | Flattery without a fact |
|---|---|---|
| 5 cover letters the candidate approved | 0.91 to 0.93 | 0.08 to 0.36 |
| 2 polished letters built from the candidate's real facts | 0.82 to 0.89 | 0.63 to 0.67 |
| 3 stock AI letters | 0.07 to 0.34 | 0.81 to 0.86 |

The candidate's own prose (a LinkedIn summary and chat replies, not cover letters) scored 0.12 to 0.78 on the gate; the LinkedIn summary failed on real clichés.
"Does this read as AI-generated?" rated that summary 0.81, the same as stock AI letters, so it is not used.
The polished letters pass the voice gate but praise the company without a fact behind it.
The flattery question is asked once per letter, with the state `{"cover_letter_text": ..., "voice_register": ...}`, and warns when `p_yes > 0.5`, between the highest approved letter and the lowest polished one.
That bar rests on two polished samples; treat it as a warning only.

## Limits

- The samples are small: one candidate, 140 human-reviewed bullets, and slop written for the test.
- Scores came from the `jev-axi check` CLI with `jev-1.14.0`; another model version or input shape can move them.
- Re-measure before turning either warning into a blocking gate.
