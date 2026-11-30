# specflow Statechart

```mermaid
stateDiagram-v2
    [*] --> INIT
    INIT --> ACTIVE : RUNTIME_READY
    INIT --> ERROR : SETUP_REQUIRED
    ACTIVE --> CANCELLED : CANCEL (any active state)
    ACTIVE --> ERROR : FAILED (any active state)

    state ACTIVE {
        [*] --> ROUTING
        ROUTING --> SDD : SDD_SELECTED [valid request]
        ROUTING --> BUGFIX : BUGFIX_SELECTED [valid request]
        ROUTING --> ASSESS : ASSESS_SELECTED [valid request]

        state SDD {
            [*] --> CONSTITUTION
            CONSTITUTION --> SPECIFY : CONSTITUTION_READY
            CONSTITUTION --> SPECIFY : CONSTITUTION_SKIPPED [reason]
            SPECIFY --> CLARIFY : SPEC_DRAFTED
            CLARIFY --> CHECKLIST : CLARIFIED [coverage converged]
            CLARIFY --> CHECKLIST : CLARIFY_SKIPPED [reason]
            CHECKLIST --> SPEC_REVIEW : CHECKLIST_READY
            CHECKLIST --> SPEC_REVIEW : CHECKLIST_SKIPPED [reason]
            SPEC_REVIEW --> PLAN : USER_APPROVED
            SPEC_REVIEW --> SPECIFY : USER_REVISION_REQUESTED
            PLAN --> PLAN_REVIEW : PLAN_DRAFTED
            PLAN_REVIEW --> TASKS : USER_APPROVED
            PLAN_REVIEW --> PLAN : USER_REVISION_REQUESTED
            TASKS --> ANALYZE : TASKS_READY
            ANALYZE --> IMPLEMENT : ANALYSIS_PASSED
            ANALYZE --> IMPLEMENT : ANALYZE_SKIPPED [reason]
            IMPLEMENT --> CONVERGE : IMPLEMENTED
            CONVERGE --> IMPLEMENT : GAPS_APPENDED [round <= 3]
        }

        state BUGFIX {
            [*] --> B_ASSESS
            B_ASSESS --> ASSESSMENT_REVIEW : ASSESSED
            ASSESSMENT_REVIEW --> FIX : USER_APPROVED
            ASSESSMENT_REVIEW --> B_ASSESS : USER_REVISION_REQUESTED
            FIX --> TEST : FIXED [attempt <= 3]
            TEST --> FIX : TEST_FAILED [attempt < 3, evidence]
        }

        state ASSESS {
            [*] --> INTAKE
            INTAKE --> RESEARCH : INTAKE_READY
            RESEARCH --> DEFINE : RESEARCHED
            DEFINE --> SHAPE : DEFINED
            SHAPE --> DECIDE : SHAPED
            DECIDE --> VERDICT_REVIEW : VERDICT_READY [go, clarify or stop]
            VERDICT_REVIEW --> DECIDE : USER_REVISION_REQUESTED
            VERDICT_REVIEW --> HANDOFF_OFFER : GO_ACCEPTED [verdict go]
        }

        HANDOFF_OFFER --> SPECIFY : HANDOFF_ACCEPTED [valid request]
    }

    CONVERGE --> DONE : CONVERGED / CONVERGE_SKIPPED
    CONVERGE --> BLOCKED : GAPS_REMAIN [round 3 used]
    ANALYZE --> BLOCKED : CRITICAL_ISSUES
    IMPLEMENT --> BLOCKED : IMPLEMENT_BLOCKED
    TEST --> DONE : TEST_PASSED
    TEST --> BLOCKED : FIX_LIMIT_REACHED [attempt 3]
    FIX --> BLOCKED : FIX_BLOCKED
    B_ASSESS --> BLOCKED : ASSESS_BLOCKED
    VERDICT_REVIEW --> DONE : VERDICT_ACCEPTED [clarify or stop]
    HANDOFF_OFFER --> DONE : HANDOFF_DECLINED
    DONE --> [*]
    BLOCKED --> [*]
    CANCELLED --> [*]
    ERROR --> [*]
```

`B_ASSESS` is the diagram label for `ACTIVE.BUGFIX.ASSESS`, kept distinct from the `ACTIVE.ASSESS` branch.
