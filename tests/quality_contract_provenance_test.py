"""Exercise the distributed contract references with changed candidate snapshots."""

from hashlib import sha256
import json
from pathlib import Path
import sys
import unittest


PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / "scripts/quality"))
from contract_provenance import validate_contract_provenance


class ContractProvenanceTests(unittest.TestCase):
    def setUp(self):
        self.files = {
            path.relative_to(PROJECT).as_posix(): path.read_bytes()
            for directory in ("contracts", "knowledge")
            for path in (PROJECT / directory).rglob("*") if path.is_file()
        }

    def test_distributed_definitions_and_examples(self):
        self.assertEqual(validate_contract_provenance(self.files), [])

    def test_each_assessment_evidence_reference_resolves_in_the_same_record(self):
        path = "contracts/examples/group-heading.assessment.json"
        record = json.loads(self.files[path])
        binding = record["binding"]
        binding["adoption"] = {"status": "adopted", "by": "editor", "evidence": ["fixture"]}
        record["application_trace"] = [{
            "requirement": "describes-purpose", "target": "group", "decision": "retain heading",
            "reason": "The heading describes the controls.", "evidence": ["fixture"],
        }]
        def diagnostics():
            return validate_contract_provenance(self.files | {path: json.dumps(record).encode()})

        self.assertEqual(diagnostics(), [])
        for owner, field in (
            (binding["coverage"], "basis"), (binding["review_policy"], "basis"), (binding["adoption"], "evidence"),
            (record["observations"]["heading"], "evidence"), (record["reviews"][0], "evidence"),
            (record["application_trace"][0], "evidence"), (record["result"]["requirements"][0], "evidence"),
        ):
            with self.subTest(field=field, owner=owner):
                original = owner[field]
                owner[field] = ["missing-observation"]
                self.assertIn("unknown evidence ID 'missing-observation'", " ".join(diagnostics()))
                owner[field] = original
        record["evidence"].append(record["evidence"][0])
        self.assertIn("distinct nonempty ID", " ".join(diagnostics()))

    def test_changes_to_either_end_of_a_reference(self):
        for path, owner in (
            ("knowledge/grouping/KNOWLEDGE.md", "group-heading-purpose.json"),
            ("knowledge/grouping/references/sources.md", "group-heading-purpose.json"),
            ("contracts/definitions/group-heading-purpose.json", "group-heading.assessment.json"),
            ("contracts/examples/fixture.json", "normal-text.assessment.json"),
            ("contracts/examples/product-design-basis.md", "product-design.record.json"),
        ):
            with self.subTest(path=path):
                changed = self.files | {path: self.files[path] + b"\n"}
                self.assertTrue(any(owner in reason and path in reason for reason in validate_contract_provenance(changed)))

    def test_unavailable_evidence_and_ambiguous_json(self):
        path = "contracts/examples/normal-text.assessment.json"
        record = json.loads(self.files[path])
        record["evidence"][0]["path"] = "../fixture.json"
        for content, expected in (
            (json.dumps(record).encode(), "../fixture.json"),
            (b'{"contract":{},"contract":{}}', "duplicate JSON key"),
            (b'{"contract":', "Expecting value"),
            (json.dumps(record | {"extra": float("nan")}).encode(), "invalid JSON number"),
        ):
            with self.subTest(expected=expected):
                diagnostics = validate_contract_provenance(self.files | {path: content})
                self.assertTrue(any(path in message and expected in message for message in diagnostics))

    def test_contract_identity_is_independent_of_its_filename_and_digest(self):
        path = "contracts/definitions/group-heading-purpose.json"
        other = "contracts/definitions/alias.json"
        renamed = self.files.copy()
        renamed[other] = renamed.pop(path)
        self.assertEqual(validate_contract_provenance(renamed), [])
        self.assertIn("ambiguous contract", " ".join(validate_contract_provenance(self.files | {other: self.files[path]})))
        assessment = "contracts/examples/group-heading.assessment.json"
        record = json.loads(self.files[assessment])
        record["contract"]["version"] = "99"
        changed = self.files | {assessment: json.dumps(record).encode()}
        self.assertIn("missing contract", " ".join(validate_contract_provenance(changed)))

    def test_empty_dependencies_and_no_assessment_result_recalculation(self):
        path = "contracts/definitions/web-normal-text-contrast.json"
        contract = json.loads(self.files[path])
        contract["dependencies"] = []
        self.files[path] = json.dumps(contract).encode()
        example = "contracts/examples/normal-text.assessment.json"
        record = json.loads(self.files[example])
        record["contract"]["sha256"] = sha256(self.files[path]).hexdigest()
        record["result"]["satisfaction"] = "violated"
        self.files[example] = json.dumps(record).encode()
        self.assertEqual(validate_contract_provenance(self.files), [])
