from __future__ import annotations

import re
from difflib import SequenceMatcher


_COUNT_PATHS = frozenset({"scripts/pages-design.ts"})
_CATALOG_TOTAL = re.compile(r"\d+件の一覧|全\d+件の知識|収録している\d+件から、名前で探せます|明示した\d+概念|全\d+概念")
_KNOWLEDGE_LINK = re.compile(r"\[[^\]]+\]\([^\s)]*KNOWLEDGE\.md(?:#[^\s)]*)?\)")
_SEMVER = re.compile(
    r"(?P<ticks>`*)\s*(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"
    r"(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?\s*(?P=ticks)"
)
_INLINE_CODE = re.compile(r"(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)")
_FENCE_OPEN = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
_ARTICLE_HEADER = re.compile(r"\A---\n(.*?)\n---(?:\n|\Z)", re.DOTALL)
_ARTICLE_VERSION = re.compile(r'^version:[ \t]*(?:"([^"\n]+)"|([^"\s]+))[ \t]*$', re.MULTILINE)
_ARTICLE_PATH = re.compile(r"knowledge/[^/]+/KNOWLEDGE\.md")


def _prose_lines(text: str, markdown: bool):
    frontmatter = False
    fence = None
    for number, line in enumerate(text.splitlines(), 1):
        if markdown:
            if number == 1 and line == "---":
                frontmatter = True
                continue
            if frontmatter:
                if line in ("---", "..."):
                    frontmatter = False
                continue
            if fence is not None:
                if re.fullmatch(r" {0,3}" + re.escape(fence[0]) + "{" + str(len(fence)) + r",}\s*", line):
                    fence = None
                continue
            opening = _FENCE_OPEN.fullmatch(line)
            if opening and (opening[1][0] == "~" or "`" not in opening[2]):
                fence = opening[1]
                continue
        yield number, line


def _article_parts(content: bytes) -> tuple[str, list[str]] | None:
    text = content.decode("utf-8").replace("\r\n", "\n")
    header = _ARTICLE_HEADER.match(text)
    if header is None or (version := _ARTICLE_VERSION.search(header[1])) is None:
        return None
    text = re.sub(r"<!--.*?(?:-->|\Z)", "", text, flags=re.DOTALL)
    visible = [""] * len(text.splitlines())
    for number, line in _prose_lines(text, True):
        visible[number - 1] = line
    blocks = re.split(r"\n[ \t]*\n", "\n".join(visible))
    return version[1] or version[2], [block for block in blocks if block.strip()]


def _added_plain_paragraph(before: list[str], after: list[str]) -> bool:
    def letters(text: str) -> str:
        return "".join(character for character in text if character.isalnum())

    prior = letters("\n".join(before))
    for change, _, _, start, end in SequenceMatcher(None, before, after, autojunk=False).get_opcodes():
        if change != "insert":
            continue
        for block in after[start:end]:
            if block[0].isalnum() and not re.search(r"[`\[\]<>|*_]", block) and letters(block) not in prior:
                return True
    return False


def validate_article_revisions(candidate: dict[str, bytes], comparison: dict[str, bytes], renames: dict[str, str]) -> list[str]:
    diagnostics = []
    for path, content in candidate.items():
        previous_path = renames.get(path, path)
        if not (_ARTICLE_PATH.fullmatch(path) and _ARTICLE_PATH.fullmatch(previous_path)):
            continue
        previous = comparison.get(previous_path)
        if previous is None or previous == content:
            continue
        before, after = _article_parts(previous), _article_parts(content)
        if before and after and before[0] == after[0] and _added_plain_paragraph(before[1], after[1]):
            diagnostics.append(f"{path}: added explanatory text at version {after[0]}; update the article version and run bun run relations:sync")
    return diagnostics


def validate_document_references(candidate: dict[str, bytes]) -> list[str]:
    diagnostics = []
    for source_path, content in sorted(candidate.items()):
        check_total = source_path in _COUNT_PATHS or (source_path.startswith("guideline/") and source_path.endswith(".md"))
        check_version = source_path.startswith("topics/") and source_path.endswith(".md")
        if not (check_total or check_version):
            continue
        try:
            text = content.decode("utf-8")
        except UnicodeDecodeError:
            diagnostics.append(f"{source_path}:1: document-reference: cannot read UTF-8; restore readable source")
            continue
        for number, line in _prose_lines(text, source_path.endswith(".md")):
            total_text = _INLINE_CODE.sub("", line) if source_path.endswith(".md") else line
            if check_total and _CATALOG_TOTAL.search(total_text):
                diagnostics.append(
                    f"{source_path}:{number}: document-reference: copied catalog total; "
                    "use 知識の一覧 or link to scripts/pages-catalog.ts instead"
                )
            cells = line.strip().strip("|").split("|")
            if check_version and len(cells) > 1 and _KNOWLEDGE_LINK.search(line) and any(
                _SEMVER.fullmatch(cell.strip()) for cell in cells
            ):
                diagnostics.append(
                    f"{source_path}:{number}: document-reference: copied knowledge version; "
                    "remove the version cell and refer readers to the linked 本文の先頭"
                )
    return diagnostics
