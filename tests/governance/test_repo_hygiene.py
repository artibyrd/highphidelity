"""Fast (<0.3s) repository governance and privacy checks (stdlib Python only).

Enforces structural invariants, privacy boundaries, safe-DOM discipline, and
AGENTS.md token budget without spending prompt tokens on mechanical checks.
"""

from __future__ import annotations

import ast
import re
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
AGENTS_MD = REPO_ROOT / "AGENTS.md"
AGENTS_TOKEN_CEILING = 800

# Guard against accidentally committing machine-local home directory paths.
LOCAL_PATH_PATTERNS = (
    re.compile(r"/" + r"home/[A-Za-z0-9._-]+/"),
    re.compile(r"/" + r"Users/[A-Za-z0-9._-]+/"),
    re.compile(r"[A-Za-z]:\\" + r"Users\\[A-Za-z0-9._-]+\\"),
)

# Guard against leaking omitted internal project names or private handles.
# Patterns are assembled from fragments so the guard itself never embeds literals.
RESTRICTED_TERM_PATTERNS = (
    re.compile(r"\b" + "Arc" + r"Net\b", re.IGNORECASE),
    re.compile(r"\b" + "Art" + r"orius\b", re.IGNORECASE),
    re.compile(r"\bmagnum" + r"-opus\b", re.IGNORECASE),
    re.compile(r"\bS\.T\.E\.V\.E" + r"(?:\b|\.)", re.IGNORECASE),
    re.compile(r"\bWay" + r"finder\b", re.IGNORECASE),
)

# Guard against unsafe DOM HTML-injection sinks in source code.
UNSAFE_DOM_PATTERNS = (
    re.compile(r"\." + "inner" + r"HTML\b"),
    re.compile(r"\." + "outer" + r"HTML\b"),
    re.compile(r"\." + "insertAdjacent" + r"HTML\b"),
)

CODE_EXTENSIONS = {".astro", ".js", ".mjs", ".ts"}
SCAN_EXTENSIONS = {
    ".astro",
    ".css",
    ".html",
    ".js",
    ".json",
    ".just",
    ".md",
    ".mdx",
    ".mjs",
    ".py",
    ".sh",
    ".svg",
    ".toml",
    ".ts",
    ".xml",
    ".yaml",
    ".yml",
}
SKIP_DIRS = {
    ".astro",
    ".git",
    ".venv",
    "__pycache__",
    "build",
    "coverage",
    "node_modules",
    "playwright-report",
    "target",
    "test-results",
    "venv",
}


def iter_repo_files(extensions: set[str], *, include_dist: bool = True) -> list[Path]:
    files: list[Path] = []
    for path in sorted(REPO_ROOT.rglob("*")):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not include_dist and "dist" in path.parts:
            continue
        if path.is_file() and path.suffix.lower() in extensions:
            files.append(path)
    return files


class RepoGovernanceTests(unittest.TestCase):
    def test_agents_md_stays_under_token_ceiling(self) -> None:
        self.assertTrue(AGENTS_MD.is_file(), "AGENTS.md must exist at repository root")
        words = len(AGENTS_MD.read_text(encoding="utf-8").split())
        estimated_tokens = int(words * 1.33)
        self.assertLessEqual(
            estimated_tokens,
            AGENTS_TOKEN_CEILING,
            f"AGENTS.md is ~{estimated_tokens} tokens ({words} words), exceeding the "
            f"{AGENTS_TOKEN_CEILING}-token ceiling. Demote rules to tests, skills, or docs/.",
        )

    def test_no_machine_local_path_leaks(self) -> None:
        leaks: list[str] = []
        for path in iter_repo_files(SCAN_EXTENSIONS, include_dist=True):
            text = path.read_text(encoding="utf-8", errors="ignore")
            for pat in LOCAL_PATH_PATTERNS:
                match = pat.search(text)
                if match:
                    leaks.append(f"{path.relative_to(REPO_ROOT)}: {match.group(0)}")
        self.assertEqual(leaks, [], f"Found machine-local path leaks: {leaks}")

    def test_no_restricted_terms_in_source_or_dist(self) -> None:
        violations: list[str] = []
        for path in iter_repo_files(SCAN_EXTENSIONS, include_dist=True):
            text = path.read_text(encoding="utf-8", errors="ignore")
            for pat in RESTRICTED_TERM_PATTERNS:
                match = pat.search(text)
                if match:
                    violations.append(f"{path.relative_to(REPO_ROOT)}: {match.group(0)}")
        self.assertEqual(violations, [], f"Found restricted terms: {violations}")

    def test_no_unsafe_dom_sinks_in_source(self) -> None:
        violations: list[str] = []
        for path in iter_repo_files(CODE_EXTENSIONS, include_dist=False):
            text = path.read_text(encoding="utf-8", errors="ignore")
            for pat in UNSAFE_DOM_PATTERNS:
                match = pat.search(text)
                if match:
                    violations.append(f"{path.relative_to(REPO_ROOT)}: {match.group(0)}")
        self.assertEqual(violations, [], f"Found unsafe DOM HTML sinks: {violations}")

    def test_constant_string_sets_alphabetically_sorted(self) -> None:
        violations: list[str] = []
        for path in sorted(REPO_ROOT.rglob("*.py")):
            if any(part in SKIP_DIRS for part in path.parts):
                continue
            source = path.read_text(encoding="utf-8", errors="ignore")
            lines = source.splitlines()
            try:
                tree = ast.parse(source, filename=str(path))
            except SyntaxError:
                continue
            for node in tree.body:
                target_name: str | None = None
                value: ast.expr | None = None
                if (
                    isinstance(node, ast.Assign)
                    and len(node.targets) == 1
                    and isinstance(node.targets[0], ast.Name)
                ):
                    target_name = node.targets[0].id
                    value = node.value
                elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
                    target_name = node.target.id
                    value = node.value
                if not target_name or not target_name.isupper() or value is None:
                    continue

                elts: list[ast.expr] | None = None
                if isinstance(value, ast.Set):
                    elts = value.elts
                elif (
                    isinstance(value, ast.Call)
                    and isinstance(value.func, ast.Name)
                    and value.func.id in {"frozenset", "set"}
                    and len(value.args) == 1
                    and isinstance(value.args[0], (ast.List, ast.Set, ast.Tuple))
                ):
                    elts = value.args[0].elts
                elif (
                    isinstance(value, (ast.List, ast.Tuple))
                    and "# sort: alpha" in lines[node.lineno - 1]
                ):
                    elts = value.elts

                if elts is None or len(elts) < 2:
                    continue
                if all(isinstance(el, ast.Constant) and isinstance(el.value, str) for el in elts):
                    items = [str(el.value) for el in elts]  # type: ignore[union-attr]
                    if items != sorted(items, key=str.casefold):
                        violations.append(f"{path.relative_to(REPO_ROOT)}:L{node.lineno} {target_name}")
        self.assertEqual(violations, [], f"Unsorted constant string collections: {violations}")


if __name__ == "__main__":
    unittest.main()
