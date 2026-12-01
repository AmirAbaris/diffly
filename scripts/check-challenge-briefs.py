#!/usr/bin/env python3
"""Enforce LeetCode-short job-and-harm caps on curated challenge briefs."""

from __future__ import annotations

import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CHALLENGES_DIR = ROOT / "content" / "challenges"

DESC_MAX_WORDS = 40
DESC_MAX_CHARS = 220
THREAT_MAX_WORDS = 36
MAX_SENTENCE_WORDS = 22
REQUIRED_SENTENCES = 2

HEADING_DESC = re.compile(
    r"(?im)^#{1,3}\s*(?:description|problem\s*statement|context)\b.*$"
)
HEADING_THREAT = re.compile(r"(?im)^#{1,3}\s*threat\s*model\b.*$")
HEADING_ANY = re.compile(r"(?im)^#{1,3}\s+")
FORBIDDEN_MARKERS = ("`", "(", ")")


def words(text: str) -> list[str]:
    return re.findall(r"\S+", text.strip())


def sentences(text: str) -> list[str]:
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return [part for part in parts if part]


def section_after(heading: re.Pattern[str], content: str) -> str | None:
    match = heading.search(content)
    if not match:
        return None
    start = match.end()
    next_heading = HEADING_ANY.search(content, start)
    end = next_heading.start() if next_heading else len(content)
    return content[start:end].strip()


def check_field(
    *,
    slug: str,
    field: str,
    body: str,
    max_words: int,
    max_chars: int | None,
) -> list[str]:
    errors: list[str] = []
    if not body:
        return [f"{slug}: {field} is empty"]

    for marker in FORBIDDEN_MARKERS:
        if marker in body:
            errors.append(f"{slug}: {field} contains forbidden marker {marker!r}")

    token_count = len(words(body))
    if token_count > max_words:
        errors.append(f"{slug}: {field} has {token_count} words (max {max_words})")

    if max_chars is not None and len(body) > max_chars:
        errors.append(f"{slug}: {field} has {len(body)} chars (max {max_chars})")

    parts = sentences(body)
    if len(parts) != REQUIRED_SENTENCES:
        errors.append(
            f"{slug}: {field} has {len(parts)} sentences (need {REQUIRED_SENTENCES})"
        )
    for index, part in enumerate(parts, start=1):
        part_words = len(words(part))
        if part_words > MAX_SENTENCE_WORDS:
            errors.append(
                f"{slug}: {field} sentence {index} has {part_words} words "
                f"(max {MAX_SENTENCE_WORDS})"
            )
        if not re.search(r"[.!?]$", part):
            errors.append(f"{slug}: {field} sentence {index} must end with . ? or !")

    return errors


def check_file(path: Path) -> list[str]:
    slug = path.parent.name
    text = path.read_text(encoding="utf-8")
    description = section_after(HEADING_DESC, text)
    threat = section_after(HEADING_THREAT, text)
    errors: list[str] = []
    if description is None:
        errors.append(f"{slug}: missing ## Description section")
    else:
        errors.extend(
            check_field(
                slug=slug,
                field="description",
                body=description,
                max_words=DESC_MAX_WORDS,
                max_chars=DESC_MAX_CHARS,
            )
        )
    if threat is None:
        errors.append(f"{slug}: missing ## Threat Model section")
    else:
        errors.extend(
            check_field(
                slug=slug,
                field="threat_model",
                body=threat,
                max_words=THREAT_MAX_WORDS,
                max_chars=None,
            )
        )
    return errors


def main() -> int:
    paths = sorted(CHALLENGES_DIR.glob("*/description.md"))
    if not paths:
        print("No challenge description.md files found", file=sys.stderr)
        return 1

    errors: list[str] = []
    for path in paths:
        errors.extend(check_file(path))

    if errors:
        print("Challenge brief check failed:")
        for error in errors:
            print(f"  - {error}")
        return 1

    print(f"OK: {len(paths)} challenge briefs within job-and-harm caps")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
