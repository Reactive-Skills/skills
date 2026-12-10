# SUCCESS State

## Context
Terminal success state indicating that the `resume-manager` workflow has completed.

## Instructions
1. Present a consolidated summary of all completed actions and generated artifacts:
   - Mode executed (`CUSTOMIZE`, `GENERAL`, `MAINTAIN`, `BOOTSTRAP`, `MANAGE_PROFILES`).
   - Profile tracks updated or referenced.
   - Generated materials for the mode that ran:
     - Every resume workflow: `resume.md`, `<Candidate>_Resume.docx`, `<Candidate>_Resume.pdf`.
     - Customized applications only: `cover_letter.md`, `<Candidate>_Cover_Letter.docx`, `<Candidate>_Cover_Letter.pdf`, `company_alignment.md`, `interview_prep.md`.
   - Framing calibration notes (if overqualification/flight-risk flags were disarmed).
2. Advise the candidate on immediate next steps (reviewing PDFs, applying via ATS, preparing for initial screens).

## Signal
Terminal state. No further signals.

## Starting Another Workflow
If the user wants another resume workflow, do not reason about the completed state.
Run `reactive-skills-axi reset resume-manager` to archive this job and rotate to a fresh active job.
Run `reactive-skills-axi invoke resume-manager` to start a fresh isolated job with new context.
