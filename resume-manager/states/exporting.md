# EXPORTING State

## Goal
Compile drafted markdown materials into polished, ATS-compliant `.docx` and `.pdf` files.
General mode exports the resume only; customized applications export the resume and cover letter.

## Instructions
1. Run the bundled conversion script `assets/convert_resume.py` on the directory that holds the drafted markdown files:
   - General mode: `context.output_dir`.
   - Customized applications: `<context.output_dir>/<Company>/<Role>`.
   ```bash
   python "<skill_dir>/assets/convert_resume.py" "<markdown-directory>"
   ```
2. The script uses a multi-tier PDF generation backend:
   - Primary: Word COM automation.
   - Secondary: Headless Microsoft Edge via `msedge-print.ps1`.
   - Tertiary: Pandoc + pdflatex.
3. Verify generated output files exist:
   - `<Candidate>_Resume.docx`
   - `<Candidate>_Resume.pdf`
   - When `context.mode` is not `GENERAL`:
     - `<Candidate>_Cover_Letter.docx`
     - `<Candidate>_Cover_Letter.pdf`
4. Open the resume PDF and confirm: page count fits the content, no employer heading is stranded at a page bottom, dates and locations sit right-aligned, and extracted text reads top to bottom in order.
5. If export succeeds with exit code 0 and `context.mode` is `GENERAL`, emit `GENERAL_EXPORT_COMPLETE` with payload `{ exit_code: 0 }`.
6. If export succeeds with exit code 0 in any other mode, emit `EXPORT_COMPLETE` with payload `{ exit_code: 0 }`.
7. If export fails with non-zero exit code, emit `EXPORT_FAILED` with payload `{ exit_code: 1 }`.

## Atomic Checklist
- [ ] Conversion script executed.
- [ ] Resume `.docx` and `.pdf` generated.
- [ ] Cover letter `.docx` and `.pdf` generated for customized applications, and correctly skipped in general mode.
- [ ] Resume PDF visually checked for page fit, alignment, and reading order.
- [ ] Exit code checked.

## Signal
Emit: `GENERAL_EXPORT_COMPLETE` (general mode and exit_code == 0), `EXPORT_COMPLETE` (other modes and exit_code == 0), or `EXPORT_FAILED` (exit_code != 0)
