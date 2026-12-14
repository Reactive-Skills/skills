# 📄 resume-manager

> Consolidated reactive career management engine. Orchestrates master profile bootstrapping, continuous achievement maintenance, multi-track profile specialization, general-purpose resume generation, and job application tailoring with automated overqualification and anti-flight risk calibration.

[![Schema Version](https://img.shields.io/badge/schema-v2.1.0-blue.svg)](skill.yaml)
[![Skill Version](https://img.shields.io/badge/version-v3.2.0-green.svg)](skill.yaml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](../LICENSE)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Multi-Profile Specialization](#-multi-profile-specialization)
- [Profile Storage](#profile-storage)
- [The Overqualification & Flight-Risk Problem](#-the-overqualification--flight-risk-problem)
- [Core Modes](#-core-modes)
  - [1. Customization Mode (`CUSTOMIZE`)](#1-customization-mode-customize)
  - [2. General Mode (`GENERAL`)](#2-general-mode-general)
  - [3. Maintenance Mode (`MAINTAIN`)](#3-maintenance-mode-maintain)
  - [4. Bootstrap Mode (`BOOTSTRAP`)](#4-bootstrap-mode-bootstrap)
  - [5. Multi-Profile Management (`MANAGE_PROFILES`)](#5-multi-profile-management-manage_profiles)
- [Standard Output Hierarchy](#-standard-output-hierarchy)
- [State Machine Workflow](#-state-machine-workflow)
- [Installation](#-installation)
- [Execution & Usage](#-execution--usage)
  - [CLI Mode (Shell)](#cli-mode-shell)
  - [MCP Mode](#mcp-mode)
- [References & Bundled Assets](#-references--bundled-assets)
- [Directory Layout](#-directory-layout)
- [License](#-license)

---

## 🔍 Overview

`resume-manager` is a comprehensive **Reactive Skill** that eliminates the fragmentation of career documents. Rather than maintaining one static resume or ad-hoc copies, it manages a master career repository and specializes targeted application packages on demand.

It features automated overqualification calibration, ATS-compliant single-column formatting, 25–35 role keyword weaving, automated DOCX/PDF export, and company alignment research.

---

## 🎯 Multi-Profile Specialization

Senior practitioners applying across diverse roles or industries need different positioning. `resume-manager` decouples your career history into six distinct profile archetypes:

| Profile Archetype | Target Roles | Core Positioning Strategy |
| :--- | :--- | :--- |
| `senior_technical` | Staff / Principal / Lead SWE, Platform Architect | Distributed systems, architecture ownership, high throughput, scaling, trade-off mastery. |
| `practical_mid_technical` | Mid / Senior Full-Stack, Backend, Web SWE | Hands-on execution, reliable delivery, standard stacks, team collaboration, low ego. |
| `product_management` | Product Manager, Technical Product Manager, Product Owner | Discovery, prioritization and trade-offs, customer outcomes, adoption or revenue evidence, cross-functional delivery. |
| `operations_management` | Operations Manager / Director, Program Manager | Process optimization, workflow automation, cost reduction, cycle time compression, cross-functional leadership. |
| `solutions_client_facing` | Solutions Architect, Technical Account Manager | Client enablement, commercial value translation, empathy, stakeholder alignment, high-trust advisory. |
| `adjacent_industry` | Healthcare, Supply Chain, Manufacturing, Retail, Public Sector | Grounded problem solving, dependable stability, practical automation, authentic long-term commitment. |

---

## Profile Storage

The default profile home is `~/.resume-manager/`, an agent-neutral directory under the current user's home.
Set `context.profile_home` to use another home, or pass `context.master_profile_path` and `context.profiles_dir` as exact overrides.
Fresh installs write the master profile to `<profile_home>/master_profile.md` and tracks to `<profile_home>/profiles/`.
Exact path precedence and legacy migration rules are defined in [`CONTEXT.md`](CONTEXT.md).
The skill asks before reading from or copying legacy data and preserves legacy files after an approved copy.

---

## 🛡️ The Overqualification & Flight-Risk Problem

When senior candidates apply to mid-level or non-tech-hyperscale roles, hiring managers often reject them due to:
1. **Perceived Intimidation / Overqualification**: Concerns that the candidate is overly theoretical, will demand exorbitant salaries, or will destabilize team hierarchy.
2. **Flight-Risk Hesitation**: Fear that the candidate will jump ship as soon as high-paying tech roles rebound.

`resume-manager` automatically detects when candidate seniority exceeds the job level and engages **Framing Calibration** (`CALIBRATE_FRAMING`):
- Translates high-abstraction tech jargon into grounded operational outcomes.
- Builds an authentic, grounded intent narrative in the cover letter explaining genuine interest in the company's mission.
- Calibrates experience thresholds to avoid alarming hiring managers while preserving credibility.

---

## ⚙️ Core Modes

### 1. Customization Mode (`CUSTOMIZE`)
Triggered when providing a Job Description (JD) to tailor a full application package:
1. **JD Ingestion**: Extracts role title, company, requirements, and detected leveling.
2. **Profile Selection & Role Fit Judgment**: Selects the optimal archetype, evaluates fit from JD and verified profile evidence, and checks for overqualification triggers.
   Weak or low-confidence fits pause at `FIT_REVIEW` for a human decision before tailoring continues.
3. **Framing & Anti-Flight Risk Calibration**: Neutralizes jargon and grounds intent.
4. **25–35 Keyword Calibration**: Weaves ATS keywords into bullet points with truthful candidate verification and selects 3 to 5 Project Records with verified metrics.
5. **Company Alignment**: Researches employer mission, engineering values, and conversational angles.
6. **ATS Drafting**: Generates clean, single-column `resume.md` and tailored `cover_letter.md`. The summary is one paragraph on a single line, and its sentence 3 is a benefit line with a `without` clause.
7. **Career Timeline Reconciliation**: Compares dated roles in the master profile with the tailored resume and resolves unexplained gaps before export.
8. **Document Export**: Compiles pixel-perfect `.docx` and `.pdf` files.
9. **Interview Prep**: Produces a 20-word introduction, one lead story in CAR order, pre-emptive answers for "Why this role? Aren't you overqualified?", success and obstacle questions to ask, and a closing line built from verified facts.
10. **Continuous Flywheel**: Prompts to compound newly verified skills and sharpened phrasing back into the master profile.

### 2. General Mode (`GENERAL`)
Triggered when you want a reusable resume without a job posting:
1. **Track and Title Selection**: Confirms the profile track, a broad headline title (`Software Engineer`, `Product Manager`, and so on), and the output directory.
   Body titles stay accurate.
2. **Evidence Selection**: Chooses 3 to 5 verified Project Records that show range across the role family.
3. **General Drafting**: Produces a single-column `resume.md` from the master profile and chosen track.
   No cover letter, company research, posting keywords, or role-fit judgment runs.
4. **Quality Review and Export**: Runs the same blocking rule and metric checks, skips the cover letter check, and exports resume `.docx` and `.pdf` only.
5. **Phone Optional**: The default contact line is city, email, LinkedIn, and GitHub.
6. **Baseline Resume**: Name your preferred resume in the master profile with `Baseline Resume: <path>`, and drafted resumes mirror its layout, bullet style, and approved claims.
   A phone number is added only when you ask for one.

### 3. Maintenance Mode (`MAINTAIN`)
Triggered when adding a new achievement, promotion, or skill:
- Captures a Project Record per project: raw facts (ownership, stack, decisions, sourced metrics, non-claims, visibility, track relevance, story seed) plus verb-first Google XYZ bullets (*[Verb] [result with evidence] by [method]*).
- Tags prefilled facts `verified: no` until you confirm them; only verified metrics reach drafted materials.
- Numbers are optional: a bullet's evidence can be a sourced number, a before/after, or who it helped.
- Synchronizes updates across active profile tracks.

### 4. Bootstrap Mode (`BOOTSTRAP`)
Triggered when starting from scratch:
- Interactive, chronological career interview.
- Synthesizes the master profile and scaffolds default archetype tracks.

### 5. Multi-Profile Management (`MANAGE_PROFILES`)
Triggered to inspect, clone, adjust, or generate new specialized profile tracks.

---

## 📦 Standard Output Hierarchy

General mode writes a resume-only directory:

```
<output_dir>/General/<Role_Family>/
├── resume.md
├── <Candidate_Name>_Resume.docx
└── <Candidate_Name>_Resume.pdf
```

Each customized application is materialized into its own directory:

```
<output_dir>/<Company>/<Role>/
├── <Candidate_Name>_Resume.docx          # ATS-ready Word document
├── <Candidate_Name>_Resume.pdf           # Polished PDF for human review
├── <Candidate_Name>_Cover_Letter.docx    # Formatted cover letter
├── <Candidate_Name>_Cover_Letter.pdf
├── resume.md                             # Source ATS markdown
├── cover_letter.md                       # Source cover letter markdown
├── company_alignment.md                  # Research & culture notes
└── interview_prep.md                     # Strategic talking points & defenses
```

---

## 🔄 State Machine Workflow

Defined in [`skill.yaml`](skill.yaml). For the full interactive diagram, see [`STATECHART.md`](STATECHART.md).

The customization path can route from `PROFILE_SELECTION` to `FIT_REVIEW` when fit evidence is weak or uncertain.
The workflow does not auto-reject the role.
The `DRAFTING` to `QUALITY_REVIEW` transition requires a completed timeline reconciliation with zero unresolved employment gaps.
The drafting state restores verified roles that resolve omissions and asks the candidate about uncertain dates or intentional omissions instead of inventing explanations.
The `QUALITY_REVIEW` to `EXPORTING` transition requires zero rule violations and zero unverified metrics.
Quality warnings (missing specifics and stock phrases per bullet, ungrounded flattery in the cover letter) are shown to the candidate and never block export; no check judges authorship (`references/resume-quality-checks.md`).
Otherwise the resume returns to `DRAFTING`, which rewrites only the flagged lines from verified profile facts and asks the candidate when a line has no verified metric or method.
General mode joins at `QUALITY_REVIEW`, skips the cover letter check, and exports the resume only.

```
   ┌──────┐
   │ INIT │
   └──┬───┘
      │ RUNTIME_READY
      ▼
   ┌─────────────┐
   │ SELECT_MODE │
   └──┬───────┬──┘
      │       │
      │       ├───────► [BOOTSTRAP / MAINTAIN / MANAGE_PROFILES]
      │       └───────► GENERAL_TARGETING ──► GENERAL_DRAFTING ──┐
      │ MODE_CUSTOMIZE                                           │
      ▼                                                         │

   ┌───────────┐
   │ INGEST_JD │
   └─────┬─────┘
         │ JD_INGESTED
         ▼
   ┌───────────────────┐     CALIBRATION_REQUIRED     ┌───────────────────┐
   │ PROFILE_SELECTION ├────────────────────────────► │ CALIBRATE_FRAMING │
   └─────┬─────────────┘                              └─────────┬─────────┘
         │ STANDARD_MATCH                                       │
         ▼                                                      │
   ┌──────────────┐ ◄───────────────────────────────────────────┘
   │ GAP_ANALYSIS │
   └─────┬────────┘
         │ ANALYSIS_COMPLETE
         ▼
   ┌───────────────────┐
   │ COMPANY_ALIGNMENT │
   └─────┬─────────────┘
         │ ALIGNMENT_DRAFTED
         ▼
   ┌──────────┐
   │ DRAFTING │
   └─────┬────┘
         │ MATERIALS_DRAFTED
         ▼
   ┌────────────────┐ ◄── general resume joins here
   │ QUALITY_REVIEW ├──────────────────► back to DRAFTING
   └─────┬──────────┘   RESUME_FLAGGED
         │ RESUME_PASSED
         ▼
   ┌───────────┐
   │ EXPORTING │ ◄── Compiles DOCX & PDF
   └─────┬─────┘
         │ EXPORT_COMPLETE
         ▼
   ┌────────────────┐
   │ INTERVIEW_PREP │
   └─────┬──────────┘
         │ PREP_GENERATED
         ▼
   ┌────────────────┐
   │ EVOLVE_PROFILE │ ◄── Compounding feedback loop
   └─────┬──────────┘
         │ EVOLUTION_COMPLETE
         ▼
   ┌─────────┐
   │ SUCCESS │
   └─────────┘
```

---

## 📥 Installation

Tell your agent:

```text
Install the reactive skill resume-manager from Reactive-Skills/skills into my agent environment.
```

The command your agent runs (via `skills.sh`):

```bash
npx skills add Reactive-Skills/skills --skill resume-manager
```

---

## 🚀 Execution & Usage

Tell your agent:

```text
Tailor my resume for a role using my career profile with the resume-manager reactive skill.
```

### CLI Mode (Shell)

The command your agent runs:

```bash
# Inspect current state instructions
npx -y @reactive-skills/axi state resume-manager

# Invoke customization mode for a specific role
npx -y @reactive-skills/axi invoke resume-manager --payload '{
  "mode": "CUSTOMIZE",
  "company_name": "Acme Corp",
  "target_title": "Staff Platform Engineer"
}'

# Emit signals to advance
npx -y @reactive-skills/axi emit resume-manager RUNTIME_READY
```

### MCP Mode

When the Reactive Skills MCP server is connected, use `reactive_state` to view current state instructions and `reactive_emit_signal` to transition states.

---

## 📚 References & Bundled Assets

- [`references/ats-optimization.md`](references/ats-optimization.md): Strict ATS formatting rules (single column, semantic headers, keyword calibration).
- [`references/professional-voice-standards.md`](references/professional-voice-standards.md): Anti-AI peer-to-peer tone guidelines, zero cliché phrasing, zero em dashes.
- [`references/overqualification-and-framing.md`](references/overqualification-and-framing.md): Strategies for down-leveling, non-intimidating framing, and anti-flight risk posture.
- [`references/multi-profile-guide.md`](references/multi-profile-guide.md): Guide to managing and calibrating multi-track archetypes.
- [`assets/convert_resume.py`](assets/convert_resume.py): Python document compilation pipeline (Word COM $\rightarrow$ Headless Edge $\rightarrow$ Pandoc).
- [`assets/resume_style.css`](assets/resume_style.css): Professional typography stylesheet for printable PDF outputs.

---

## 📂 Directory Layout

```
resume-manager/
├── README.md               # Human-facing documentation (this file)
├── SKILL.md                # Agent entrypoint with universal reactive bootloader
├── skill.yaml              # HSM statechart manifest (schema_version: 2.1.0)
├── STATECHART.md           # Visual statechart diagram
├── CONTEXT.md              # Domain glossary & architectural terminology
├── skill-release.json      # Release metadata
├── assets/                 # Export scripts and print stylesheets
│   ├── convert_resume.py
│   ├── msedge-print.ps1
│   └── resume_style.css
├── references/             # In-depth guides & tone standards
│   ├── ats-optimization.md
│   ├── multi-profile-guide.md
│   ├── overqualification-and-framing.md
│   ├── professional-voice-standards.md
│   └── resume-quality-checks.md
├── guards/                 # Deterministic transition guards
├── states/                 # 22 isolated state prompts (*.md)
├── tests/                  # DOCX layout, quality gate, and project record contract tests
└── templates/              # Resume layout, master profile, snapshot & inventory templates
```

---

## 📜 License

Distributed under the **MIT License**. See [LICENSE](../LICENSE) for details.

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

### Measured path

`resume-manager/guards/evidence_references.test.cjs` runs the real CLI for `MATERIALS_DRAFTED` with a 2,400-byte saved cover letter: file written, then imported, then checked, then projected.
Every shape writes the draft file once (not shown in the table). Counts after that write cover: CLI calls, request argument bytes (excluding the skill path), response bytes, reads of the draft, saved blobs and receipts, and projection writes.
Every shape also has one host read of the projection to verify it. Starting the run is not counted.

| Shape | Calls | Request B | Response B | Draft reads | Blob reads | Receipt reads | Projection writes / B |
|---|---:|---:|---:|---:|---:|---:|---|
| Inline `cover_letter_text` | 1 | 2,738 | 8,418 | 1 | 0 | 0 | 2 / 558 |
| `--evidence` path | 1 | 341 | 6,556 | 1 | 8 | 8 | 2 / 558 |
| Import, then receipt | 2 | 668 | 6,844 | 1 | 8 | 8 | 2 / 558 |
| Extra `evidence read` | +1 | +326 | +2,756 | 0 | +2 | +2 | 0 |

A test adapter refuses a missing letter, so each transition shows the voice check got the text. The resume snapshot does not contain the letter.
References cut request and response bytes. They do not cut total work: the runtime reads the saved blob and receipt 8 times each across import, checks and projection, and a separate receipt adds a call.
If you need the text again after a reference, `evidence read` costs one more call and returns the text (the extra row above). Inline hosts already have it.
This is one sample. Latency was not measured and no speedup is claimed. Rerun with `node --test resume-manager/guards/evidence_references.test.cjs` on runtime 0.20.0.

## Role-fit judgment inputs

Role-fit checks require runtime 0.20.0 with `judgment.context_paths` and `judgment.payload_selection`.
They send only `target_title`, parsed `jd_requirements`, and `candidate_experience_summary`; the signal payload is excluded.
The profile-selection state prepares relevant verified evidence without candidate contact details or unrelated profile history.
Runtime 0.20.0 refuses the signal before a model call only when requirements or experience are absent; a present `null` or empty value still reaches the model.
Gather the evidence or request fit review.
The 0.8 probability threshold, factual guards, and human-review fallback are unchanged.
