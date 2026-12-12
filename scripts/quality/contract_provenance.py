"""Resolve file fingerprints and assessment evidence in distributed contracts and examples."""

from __future__ import annotations

from hashlib import sha256
import json
from pathlib import PurePosixPath


def _unique_fields(pairs: list[tuple]) -> dict:
    fields = {}
    for key, value in pairs:
        if key in fields:
            raise ValueError(f"duplicate JSON key {key!r}")
        fields[key] = value
    return fields


def _reject_constant(token: str) -> None:
    raise ValueError(f"invalid JSON number {token}")


def _objects(document: dict, key: str, *, allow_empty: bool = False) -> list[dict]:
    entries = document[key]
    if not isinstance(entries, list) or (not entries and not allow_empty) or not all(isinstance(entry, dict) for entry in entries):
        raise ValueError(f"expected {key} to contain file references")
    return entries


def _check_fingerprint(snapshot: dict[str, bytes], path: str, expected: str) -> None:
    if path not in snapshot:
        raise ValueError(f"missing referenced file {path!r}")
    if sha256(snapshot[path]).hexdigest() != expected:
        raise ValueError(f"SHA-256 mismatch for {path!r}")


def _identity(contract: dict) -> tuple[str, str]:
    identifier, version = contract["id"], contract["version"]
    if not all(isinstance(field, str) and field for field in (identifier, version)):
        raise ValueError("expected a contract ID and version")
    return identifier, version


def _assessment_evidence(document: dict) -> list[dict]:
    entries = _objects(document, "evidence")
    identifiers = set()
    for entry in entries:
        identifier = entry["id"]
        if not isinstance(identifier, str) or not identifier or identifier in identifiers:
            raise ValueError(f"give each evidence entry a distinct nonempty ID; found {identifier!r}")
        identifiers.add(identifier)

    def resolve(location: str, references: list) -> None:
        if not isinstance(references, list):
            raise ValueError(f"{location}: expected a list of evidence IDs")
        for reference in references:
            if not isinstance(reference, str) or reference not in identifiers:
                raise ValueError(f"{location}: unknown evidence ID {reference!r}; reference an entry in this assessment's evidence list")

    binding = document["binding"]
    resolve("binding.coverage.basis", binding["coverage"]["basis"])
    resolve("binding.review_policy.basis", binding["review_policy"]["basis"])
    if binding["adoption"]["status"] == "adopted":
        resolve("binding.adoption.evidence", binding["adoption"]["evidence"])
    observations = document["observations"]
    if not isinstance(observations, dict):
        raise ValueError("observations must map input IDs to observations")
    for name, observation in observations.items():
        resolve(f"observations.{name}.evidence", observation["evidence"])
    for owner, field in ((document, "reviews"), (document, "application_trace"), (document["result"], "requirements")):
        for index, item in enumerate(_objects(owner, field, allow_empty=True)):
            resolve(f"{field}[{index}].evidence", item["evidence"])
    return entries


def validate_contract_provenance(snapshot: dict[str, bytes]) -> list[str]:
    definitions = {}
    diagnostics = []
    for directory in ("definitions", "examples"):
        for source_path in sorted(snapshot):
            path = PurePosixPath(source_path)
            if path.parent != PurePosixPath("contracts", directory) or path.suffix != ".json":
                continue
            if directory == "examples" and not path.name.endswith((".assessment.json", ".record.json")):
                continue
            try:
                document = json.loads(snapshot[source_path].decode("utf-8"), object_pairs_hook=_unique_fields, parse_constant=_reject_constant)
                if directory == "definitions":
                    identity = _identity(document)
                    if identity in definitions:
                        raise ValueError(f"ambiguous contract {identity!r}, also in {definitions[identity]}")
                    definitions[identity] = source_path
                    references = _objects(document, "sources") + _objects(document, "dependencies", allow_empty=True)
                elif path.name.endswith(".assessment.json"):
                    contract = document["contract"]
                    identity = _identity(contract)
                    if identity not in definitions:
                        raise ValueError(f"missing contract {identity!r}")
                    _check_fingerprint(snapshot, definitions[identity], contract["sha256"])
                    references = [document["binding"]["artifact"], *_assessment_evidence(document)]
                else:
                    references = _objects(document, "sources")
                for reference in references:
                    _check_fingerprint(snapshot, reference["path"], reference["sha256"])
            except (KeyError, TypeError, ValueError) as error:
                diagnostics.append(f"{source_path}: contract provenance: {error}")
    return diagnostics
