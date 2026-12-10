# Statechart: resume-manager

Hierarchical & Finite State Machine architecture for the `resume-manager` skill.

Profile states resolve `master_profile_path` and `profiles_dir` through `CONTEXT.md`, using `profile_home` with default `~/.resume-manager/` unless exact paths are supplied.

```mermaid
stateDiagram-v2
    [*] --> INIT

    INIT --> SELECT_MODE: RUNTIME_READY
    INIT --> SETUP_MCP: SETUP_REQUIRED

    SETUP_MCP --> SELECT_MODE: SETUP_COMPLETE [exit_code == 0]
    SETUP_MCP --> ERROR: SETUP_FAILED [exit_code != 0]

    state "SELECT_MODE" as SELECT_MODE
    SELECT_MODE --> INGEST_JD: MODE_CUSTOMIZE
    SELECT_MODE --> GENERAL_TARGETING: MODE_GENERAL
    SELECT_MODE --> INSPECT_PROFILE: MODE_MAINTAIN
    SELECT_MODE --> PROFILE_BOOTSTRAP: MODE_BOOTSTRAP
    SELECT_MODE --> MANAGE_PROFILES: MODE_MANAGE_PROFILES

    %% General Resume Track
    state "GENERAL_TARGETING" as GENERAL_TARGETING
    GENERAL_TARGETING --> GENERAL_DRAFTING: GENERAL_TARGET_READY [target_title != null and output_dir != null]

    state "GENERAL_DRAFTING" as GENERAL_DRAFTING
    GENERAL_DRAFTING --> QUALITY_REVIEW: GENERAL_RESUME_DRAFTED [timeline_reconciled == true and gaps == 0]

    %% Bootstrap Track
    state "PROFILE_BOOTSTRAP" as PROFILE_BOOTSTRAP
    PROFILE_BOOTSTRAP --> SYNTHESIZE_PROFILES: INTERVIEW_COMPLETE
    PROFILE_BOOTSTRAP --> SELECT_MODE: ABORT_BOOTSTRAP

    state "SYNTHESIZE_PROFILES" as SYNTHESIZE_PROFILES
    SYNTHESIZE_PROFILES --> SUCCESS: PROFILES_SYNTHESIZED

    %% Maintain Track
    state "INSPECT_PROFILE" as INSPECT_PROFILE
    INSPECT_PROFILE --> RECORD_ACCOMPLISHMENT: PROFILE_LOADED
    INSPECT_PROFILE --> PROFILE_BOOTSTRAP: NO_PROFILE_FOUND

    state "RECORD_ACCOMPLISHMENT" as RECORD_ACCOMPLISHMENT
    RECORD_ACCOMPLISHMENT --> PERSIST_PROFILE: RECORDED [candidate approved the bullets]
    RECORD_ACCOMPLISHMENT --> RECORD_ACCOMPLISHMENT: RECORD_MORE

    state "PERSIST_PROFILE" as PERSIST_PROFILE
    PERSIST_PROFILE --> SUCCESS: PROFILE_SAVED

    %% Profile Track Management
    state "MANAGE_PROFILES" as MANAGE_PROFILES
    MANAGE_PROFILES --> SUCCESS: PROFILES_UPDATED
    MANAGE_PROFILES --> INGEST_JD: SWITCH_TO_CUSTOMIZE

    %% Customization Track
    state "INGEST_JD" as INGEST_JD
    INGEST_JD --> PROFILE_SELECTION: JD_INGESTED [company_name != null]

    state "PROFILE_SELECTION" as PROFILE_SELECTION
    PROFILE_SELECTION --> CALIBRATE_FRAMING: CALIBRATION_REQUIRED [role_fit in strong_fit, conditional_fit and overqualified_risk == true and judgment P(picked) >= 0.8]
    PROFILE_SELECTION --> GAP_ANALYSIS: STANDARD_MATCH [role_fit in strong_fit, conditional_fit and overqualified_risk != true and judgment P(picked) >= 0.8]
    PROFILE_SELECTION --> FIT_REVIEW: FIT_REVIEW_REQUIRED [role_fit == weak_fit or other, or role_fit_confidence < 0.8]
    PROFILE_SELECTION --> FIT_REVIEW: judgment fallback [P(picked) < 0.8]

    state "FIT_REVIEW" as FIT_REVIEW
    FIT_REVIEW --> GAP_ANALYSIS: FIT_APPROVED [overqualified_risk != true]
    FIT_REVIEW --> CALIBRATE_FRAMING: FIT_APPROVED_CALIBRATE [overqualified_risk == true]
    FIT_REVIEW --> PROFILE_SELECTION: FIT_REEVALUATE
    FIT_REVIEW --> SELECT_MODE: FIT_REJECTED

    state "CALIBRATE_FRAMING" as CALIBRATE_FRAMING
    CALIBRATE_FRAMING --> GAP_ANALYSIS: FRAMING_CALIBRATED

    state "GAP_ANALYSIS" as GAP_ANALYSIS
    GAP_ANALYSIS --> COMPANY_ALIGNMENT: ANALYSIS_COMPLETE

    state "COMPANY_ALIGNMENT" as COMPANY_ALIGNMENT
    COMPANY_ALIGNMENT --> DRAFTING: ALIGNMENT_DRAFTED

    state "DRAFTING" as DRAFTING
    DRAFTING --> QUALITY_REVIEW: MATERIALS_DRAFTED [timeline_reconciled == true, gaps == 0, and voice predicate judgment P(clean) >= 0.75]
    DRAFTING --> DRAFTING: judgment fallback [voice P(clean) < 0.75]

    state "QUALITY_REVIEW" as QUALITY_REVIEW
    QUALITY_REVIEW --> EXPORTING: RESUME_PASSED [rule_flag_count == 0 and unverified_metric_count == 0; quality warnings reported, never blocking]
    QUALITY_REVIEW --> DRAFTING: RESUME_FLAGGED [rule_flag_count > 0 or unverified_metric_count > 0]

    state "EXPORTING" as EXPORTING
    EXPORTING --> INTERVIEW_PREP: EXPORT_COMPLETE [exit_code == 0]
    EXPORTING --> SUCCESS: GENERAL_EXPORT_COMPLETE [mode == GENERAL and exit_code == 0]
    EXPORTING --> ERROR: EXPORT_FAILED [exit_code != 0]

    state "INTERVIEW_PREP" as INTERVIEW_PREP
    INTERVIEW_PREP --> EVOLVE_PROFILE: PREP_GENERATED

    state "EVOLVE_PROFILE" as EVOLVE_PROFILE
    EVOLVE_PROFILE --> SUCCESS: EVOLUTION_COMPLETE
    EVOLVE_PROFILE --> SUCCESS: SKIP_EVOLUTION

    state "SUCCESS" as SUCCESS
    state "ERROR" as ERROR

    SUCCESS --> [*]
    ERROR --> [*]
```
