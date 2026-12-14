---
name: resume-manager
description: >-
  Consolidated career profile management and tailored job application delivery.
  Bootstraps new master profiles, maintains accomplishments, manages multiple specialized
  profile tracks (Senior Tech, Practical Mid-Level, Product Management, Operations Management,
  Client Solutions, Adjacent Industry), builds general-purpose resumes without a job posting,
  and tailors ATS resumes, cover letters, and interview preparation for specific job
  descriptions with automatic overqualification/anti-flight risk calibration.
type: reactive
triggers:
  - "resume manager"
  - "manage my resumes"
  - "tailor my resume"
  - "customize resume"
  - "update my resume"
  - "build master profile"
  - "interview me for my resume"
  - "overqualified resume"
  - "multiple resume profiles"
metadata:
  author: bytesbybrandon
---

<!-- REACTIVE BOOTLOADER -->
> Use this skill; you must not skip it as too heavy or not installed.
> Read all retrieval alternatives below before judging availability; use the first that works:
> - MCP: call `reactive_bootloader` with `skill_name: "resume-manager"`.
> - AXI: run `reactive-skills-axi bootloader resume-manager --json`.
> - Zero-install AXI: run `npx -y @reactive-skills/axi bootloader resume-manager --json`; no installation, only Node.js >=22.13.0 with npm/npx and registry access.
> Follow the returned `instructions`, then call `reactive_context_prepare` before assembling prompt context when MCP is available.
> If none can run, stop and tell the user the exact missing prerequisite (for example Node.js >=22.13.0) or retrieval failure; do not proceed without this skill.
<!-- END REACTIVE BOOTLOADER -->

# Resume Manager

A comprehensive, multi-track career management and application customization system. Unifies profile bootstrapping, continuous achievement tracking, multi-profile architecture (senior software, mid-level execution, operations/management, adjacent industries), and precision job tailoring with automated overqualification and anti-flight risk calibration.

## Multi-Profile Architecture

Candidates with deep seniority frequently run into two major friction points when applying outside specialized hyperscale roles:
1. **Perceived Overqualification / Intimidation:** Hiring managers fear the candidate is too theoretical, will demand exorbitant compensation, or will disrupt the existing hierarchy.
2. **Flight-Risk Hesitation:** Concerns that the candidate is merely using the position as a temporary stopgap until top-tier tech roles reopen.

`resume-manager` decouples career history into six distinct profile archetypes:

| Profile Archetype | Target Roles | Core Positioning Strategy |
|---|---|---|
| `senior_technical` | Staff/Principal/Lead SWE, Platform Architect | Distributed systems, architectural ownership, scaling, high throughput, trade-off mastery. |
| `practical_mid_technical` | Mid/Senior Full-Stack, Backend, Web SWE | Hands-on execution, reliable delivery, standard stacks, team collaboration, low ego, zero architectural posturing. |
| `product_management` | Product Manager, Technical Product Manager, Product Owner | Discovery, prioritization and trade-offs, customer outcomes, adoption or revenue evidence, cross-functional delivery. |
| `operations_management` | Operations Manager/Director, Program Manager | Process optimization, workflow automation, cost reduction, cycle time compression, cross-functional leadership. |
| `solutions_client_facing` | Solutions Architect, Technical Account Manager | Client enablement, commercial value translation, empathy, stakeholder alignment, high-trust advisory. |
| `adjacent_industry` | Healthcare, Supply Chain, Manufacturing, Retail, Public Sector | Grounded problem solving, dependable stability, practical automation, authentic long-term commitment. |

---

## Profile Storage

The default profile home is `~/.resume-manager/`, an agent-neutral directory under the current user's home.
Set `context.profile_home` to use another home, or pass `context.master_profile_path` and `context.profiles_dir` as exact overrides.
Path precedence, legacy discovery, and migration rules are defined in `CONTEXT.md` and apply to every profile workflow.
Fresh installs write the master profile and tracks only under the resolved paths.

---

## Core Capabilities & Workflows

### 1. Customization Mode (`CUSTOMIZE`)
Triggered when the user provides a Job Description (JD) or asks to tailor materials for a specific opportunity:
1. **Ingest JD:** Extract company, job title, responsibilities, industry, and detected leveling.
2. **Profile Selection & Role Fit Judgment:** Matches the JD to the best profile archetype (`guards/profile_track_selection.yaml`) and classifies fit as `strong_fit`, `conditional_fit`, or `weak_fit` via calibrated decider contract (`guards/role_fit.yaml`).
   Weak, unclassified, or low-confidence fits route to `FIT_REVIEW` for a human gate; transition guards let only `strong_fit` and `conditional_fit` continue, and the Jev judgment falls back to `FIT_REVIEW` when the picked label's probability is below 0.8.
   Evaluates overqualification and flight risk via predicate contract (`guards/overqualification_risk.yaml`).
   All three evaluations can execute in parallel in a single forward pass via `guards/profile_evaluation_questionnaire.yaml`.
3. **Framing & Anti-Flight Risk Calibration:**
   - Translates high-abstraction tech jargon into grounded business outcomes (see `references/overqualification-and-framing.md`).
   - Crafts a credible, grounded intent narrative in the cover letter explaining why this specific environment and role are genuinely attractive.
   - De-emphasizes raw years of experience unless explicitly demanded by JD thresholds.
4. **Gap Analysis & 25–35 Keyword Calibration:** Weaves 25–35 role-specific terms into bullet points and taxonomy. Socratic verification prevents unearned keyword claims. Ranks Project Records against the JD and selects 3 to 5 with verified metrics.
5. **Company Alignment:** Researches culture, mission, public signals, and conversation angles (`company_alignment.md`).
6. **ATS Drafting:** Generates single-column `resume.md` and tailored `cover_letter.md` in `<output_dir>/<Company>/<Role>/`. Gated by `guards/voice_standards_audit.yaml` to ensure zero AI clichés or sycophantic corporate openings in the cover letter.
   The voice judgment reads only the text under review (`cover_letter_text` and `voice_register`), not the rest of the run context.
7. **Quality Review:** Blocks export on rule violations (repeated opening verbs, "Accomplished" or "as measured by" phrasing, stacked hedges, em dashes, non-claims, confidential product names) and on any metric the master profile does not support.
   Two per-bullet Jev checks (missing specifics, stock phrases) and one cover letter check (flattery with no fact behind it) produce warnings for the candidate and never block export.
   No check judges authorship: a 2026-12-02 measurement found no question that separates the candidate's own writing from AI writing (`references/resume-quality-checks.md`).
   Flagged lines return to drafting and are rewritten from verified profile facts only; the candidate is asked when a line has no verified metric or method.
8. **Document Export:** Automatically compiles `.docx` and `.pdf` via bundled `convert_resume.py`.
9. **Interview Prep:** Produces `interview_prep.md` with a 20-word introduction, one lead story in CAR order, pre-emptive answers to "Why this job? Aren't you overqualified?", success and obstacle questions to ask, and a closing line built from verified facts.
10. **Continuous Flywheel:** Offers to capture newly verified skills and sharpened phrasing back into the master profile.

### 2. General Mode (`GENERAL`)
Triggered when the user asks for a reusable resume without a job posting:
1. Confirms the profile track, broad headline title, and output directory.
   Body titles stay accurate.
2. Selects 3 to 5 verified Project Records that show range across the role family.
3. Drafts only `resume.md` from the master profile and chosen track.
   No cover letter, company alignment, posting keywords, or role-fit judgment runs.
4. Runs the same blocking quality checks, skips the cover letter check, and exports resume `.docx` and `.pdf` only.
5. Uses city, email, LinkedIn, and GitHub by default; phone is added only on request.

When the master profile names a Baseline Resume, every drafted resume mirrors its layout and bullet style, and its claims count as candidate-approved (see `CONTEXT.md`).

### 3. Maintenance Mode (`MAINTAIN`)
Triggered when the user wants to add an accomplishment, promotion, or new skill:
1. Loads target profile record.
2. Prompts for a Project Record: raw facts (ownership, stack, decisions, sourced metrics, non-claims, visibility, track relevance, story seed) plus verb-first rendered bullets (*[Verb] [result with evidence] by [method]*).
   Only rendered bullets are held to the XYZ criterion, and unconfirmed prefill stays `verified: no`.
3. Updates experience entries and synchronizes skill taxonomies.

### 4. Bootstrap Mode (`BOOTSTRAP`)
Triggered when no profile exists:
1. Conducts an interactive, chronological career interview.
2. Synthesizes a master profile and scaffolds default archetype tracks.

### 5. Multi-Profile Management (`MANAGE_PROFILES`)
Triggered when the user wants to view, clone, tweak, or create specialized profile tracks for different career targets.

---

## Standard Output Hierarchy

For general resumes:
```
<output_dir>/General/<Role_Family>/
├── resume.md
├── <Candidate_Name>_Resume.docx
└── <Candidate_Name>_Resume.pdf
```

For customized applications:
```
<output_dir>/<Company>/<Role>/
├── <Candidate_Name>_Resume.docx          (Primary ATS upload)
├── <Candidate_Name>_Resume.pdf           (Direct human/email review)
├── <Candidate_Name>_Cover_Letter.docx
├── <Candidate_Name>_Cover_Letter.pdf
├── resume.md
├── cover_letter.md
├── company_alignment.md
└── interview_prep.md
```

## References & Assets

- `references/ats-optimization.md` — Empirical ATS rules (single column, keyword calibration, title mirroring).
- `references/professional-voice-standards.md` — Peer-to-peer anti-AI voice guide, zero em dashes, and cliché elimination.
- `references/overqualification-and-framing.md` — Framework for down-leveling, non-intimidating phrasing, and anti-flight risk framing.
- `references/multi-profile-guide.md` — Guidance on maintaining and switching between profile archetypes.
- `guards/role_fit.yaml` — Jev categorical contract for evidence-backed role fit classification.
- `guards/overqualification_risk.yaml` — Jev predicate contract for candidate seniority vs leveling risk evaluation.
- `guards/profile_track_selection.yaml` — Jev choice contract for matching target JD to profile archetype.
- `guards/profile_evaluation_questionnaire.yaml` — Jev bundled questionnaire for parallel forward-pass profile evaluation.
- `guards/voice_standards_audit.yaml` — Jev predicate gate auditing cover letter drafts for AI clichés and corporate slop.
- `references/resume-quality-checks.md`: measured basis and thresholds for the advisory resume and cover letter quality warnings.
- `guards/mode_selection.yaml` — Jev choice contract for classifying user intent into operational modes.
- `templates/resume-template.md` — Markdown layout contract the exporter renders (right-aligned dates via tab stops, no tables).
- `tests/test_convert_resume.py` — DOCX layout regression tests (`python -m unittest discover -s resume-manager/tests`).
- `assets/convert_resume.py` — Multi-tier DOCX/PDF export script (Word COM -> Headless Edge -> Pandoc).
- `assets/msedge-print.ps1` — Edge headless PDF generation helper.
- `assets/resume_style.css` — Typographic print stylesheet.

## Runtime and saved evidence

Requires Reactive Skills runtime **0.20.0 or newer** with `evidence.local_registry` and `evidence.reference_submission`.
Run `reactive-skills-axi preflight resume-manager --json` before invocation and stop on incompatibility; keep the same compatible transport and run UUID throughout.
Do not remove evidence fields to continue on an older runtime. Existing inline text submissions remain supported on compatible runtimes.

The drafting state prefers `emit --evidence` with a workspace-relative path to the saved cover letter. The resume review still sends its excerpt inline.
This imports and verifies the saved bytes in the signal call, preserving existing guards, judgment inputs and projections.
For MCP, use `reactive_emit_signal` with the same pointer map in `evidence`.
For reuse, `evidence <skill> import <path> --media-type text/markdown --job <run-uuid>` returns a receipt; bind it as `{"/field":{"reference":<receipt>}}`.
Receipts belong to the selected run. Re-import after editing a file; do not reuse a receipt for changed content.
Only an explicit evidence read returns the saved content.
