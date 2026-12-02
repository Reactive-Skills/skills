"""Regression checks for the resume quality gate: facts block, quality warnings never do."""

from pathlib import Path
import re
import unittest


SKILL_DIR = Path(__file__).resolve().parents[1]


def read(relative_path):
    return (SKILL_DIR / relative_path).read_text(encoding="utf-8")


def state_block(name):
    """Extract a named top-level state from this manifest's existing layout."""
    match = re.search(
        rf"(?ms)^  {re.escape(name)}:\n(.*?)(?=^  [A-Z_]+:|\Z)",
        read("skill.yaml"),
    )
    if match is None:
        raise AssertionError(f"Missing state: {name}")
    return match.group(1)


def probabilities(block):
    return [
        float(value)
        for value in re.findall(r"(?m)^\s+min_probability: ([0-9.]+)$", block)
    ]


class QualityGateTests(unittest.TestCase):
    def test_quality_review_has_no_blocking_judgment(self):
        block = state_block("QUALITY_REVIEW")
        self.assertNotIn("judgment:", block)
        self.assertEqual(probabilities(block), [])

    def test_rules_and_metrics_still_block_export(self):
        block = state_block("QUALITY_REVIEW")
        self.assertIn(
            "guard: payload.rule_flag_count == 0 && payload.unverified_metric_count == 0",
            block,
        )
        self.assertIn(
            "guard: payload.rule_flag_count > 0 || payload.unverified_metric_count > 0",
            block,
        )

    def test_warning_count_does_not_affect_routing(self):
        block = state_block("QUALITY_REVIEW")
        flagged = re.search(r"RESUME_FLAGGED:\n.*\n\s+guard: (.*)", block).group(1)
        self.assertNotIn("quality_warning_count", flagged)
        self.assertIn("payload.quality_warning_count >= 0", block)

    def test_authorship_gate_is_gone(self):
        self.assertFalse((SKILL_DIR / "guards/resume_authenticity_audit.yaml").exists())
        for path in ("skill.yaml", "SKILL.md", "README.md", "STATECHART.md", "states/quality_review.md"):
            with self.subTest(path=path):
                self.assertNotIn("AUTHENTICITY_REVIEW", read(path))
                self.assertNotIn("written by the candidate", read(path))

    def test_warning_thresholds_match_the_measurement(self):
        review = read("states/quality_review.md")
        reference = read("references/resume-quality-checks.md")
        for bar in ("0.57", "0.12"):
            with self.subTest(bar=bar):
                self.assertIn(f"above {bar}", review)
                self.assertIn(f"`p_yes > {bar}`", reference)
        self.assertIn("never block export", review)

    def test_flattery_warning_is_advisory_and_measured(self):
        review = read("states/quality_review.md")
        reference = read("references/resume-quality-checks.md")
        self.assertIn("check: flattery", review)
        self.assertIn("above 0.5", review)
        self.assertIn("`p_yes > 0.5`", reference)
        self.assertNotIn("judgment:", state_block("QUALITY_REVIEW"))
        self.assertEqual(probabilities(state_block("DRAFTING")), [0.75])

    def test_other_gates_are_unchanged(self):
        self.assertEqual(probabilities(state_block("DRAFTING")), [0.75])
        self.assertEqual(probabilities(state_block("PROFILE_SELECTION")), [0.80, 0.80])
        self.assertNotIn("judgment:", state_block("RECORD_ACCOMPLISHMENT"))
        self.assertIn(
            "guard: payload.timeline_reconciled == true && payload.unresolved_gap_count == 0",
            state_block("DRAFTING"),
        )

    def test_voice_guard_contract_matches_runtime_policy(self):
        contract = read("guards/voice_standards_audit.yaml")
        self.assertIn('accept: ">= 0.75"', contract)
        self.assertIn('reject: "< 0.75"', contract)
        self.assertEqual(probabilities(contract), [0.75])
        self.assertIn("failure_behavior: fail_closed", contract)

    def test_state_diagram_matches_policy(self):
        diagram = read("STATECHART.md")
        self.assertIn("QUALITY_REVIEW --> EXPORTING: RESUME_PASSED", diagram)
        self.assertIn("QUALITY_REVIEW --> DRAFTING: RESUME_FLAGGED", diagram)
        self.assertIn("voice predicate judgment P(clean) >= 0.75", diagram)


if __name__ == "__main__":
    unittest.main()
