# CALIBRATE
Prove the LLM graders agree with human labels before any scoring is trusted.
## Consumed context
context.grading.validation, context.harness, context.run_approval.
## Steps
When no grader is LLM graded, emit CALIBRATION_PASSED with kind "not_required", passed true, and a reason.
Otherwise run every LLM grader on the labeled validation set. Count a malformed reply as a grader error, which is a disagreement.
Compute agreement = agreement_count / labeled_set_size.
Compute failing_agreement = failing_agreement_count / failing_label_count, counting only labels a human marked as failing.
passed is true only when agreement is at least validation.min_agreement and failing_agreement is at least validation.min_failing_agreement.
labeled_set_size must be at least the planned validation.labeled_set_size, and failing_label_count at least validation.min_failing_labels.
If the labeled set lacks enough failing labels, add labeled failing examples before calibrating. Do not report a calibration on the short set.
## Exit
Emit CALIBRATION_PASSED or CALIBRATION_FAILED with contextUpdates.calibration:
```json
{ "kind": "observed", "grading_revision": 1, "labeled_set_size": 20, "agreement_count": 18,
  "agreement": 0.9, "min_agreement": 0.85, "failing_label_count": 4, "failing_agreement_count": 3,
  "failing_agreement": 0.75, "min_failing_agreement": 0.75, "grader_error_count": 0, "passed": true, "evidence_refs": ["text"] }
```
For CALIBRATION_FAILED also give a payload field reason and set contextUpdates.plan_approval, harness, and run_approval to null.
The workflow returns to GRADING so the rubric can be revised. The plan and harness are approved again.
## Atomic Gate
Agreement is computed from counts, not asserted.
