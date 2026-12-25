#!/usr/bin/env python3
"""Compares the private roadmap (Markdown on standard input) with the repository.

The roadmap lives only on the server (/admin/roadmap). There, in the clone of this repository:

    docker exec api-api-1 python -c "import sqlite3; print(sqlite3.connect('/data/api.sqlite3').execute(
      \"select content from doc_versions where name='roadmap' order by id desc limit 1\").fetchone()[0])" \
      | python3 scripts/check-roadmap.py

It looks at the files, pages and numbers named in the roadmap, and at the services that are no longer used.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOP = {p.name for p in ROOT.iterdir()} - {"node_modules", "build"}
RETIRED = ("mato" "mo",)
text = sys.stdin.read()
problems = [f"retired: {name}" for name in RETIRED if name in text.lower()]

for name in sorted(set(re.findall(r"`([\w@.-]+/[\w@./-]*)`", text))):
    if name.split("/")[0] in TOP and not (ROOT / name).exists():
        problems.append(f"file that does not exist: {name}")

pages = {re.sub(r"\.(jsx?|md)$", "", p.name) for p in (ROOT / "src/pages").iterdir() if ".module." not in p.name}
api = set(re.findall(r"^  (/[\w/-]+)", (ROOT / "api/openapi.yaml").read_text(encoding="utf-8"), flags=re.M))
for name in sorted(set(re.findall(r"`(/[a-z][a-z-]*)`", text))):
    if name[1:] not in pages | {"concepts", "blog"} and name not in api:
        problems.append(f"page or endpoint that does not exist: {name}")

chapters = [p for p in (ROOT / "concepts").glob("[0-9][0-9]-*") if p.is_dir()]
lessons = [p for c in chapters for p in c.glob("*.mdx")
           if not re.search(r"(^|-)(exercises|summary|references|proofs|index)\.mdx$", p.name)]
python_tests = sum(len(re.findall(r"^\s+def test_", p.read_text(encoding="utf-8"), flags=re.M))
                   for p in (ROOT / "api/tests").glob("test_*.py"))
appendices = sum(c.name.startswith("20-") for c in chapters)
for pattern, real, what in ((r"(\d+) lecciones", len(lessons), "lessons"),
                            (r"(\d+) capítulos y un apéndice", len(chapters) - appendices, "chapters"),
                            (r"(\d+) pruebas unitarias", python_tests, "tests of the API")):
    for found in sorted(set(re.findall(pattern, text))):
        if int(found) > 5 and int(found) != real:
            problems.append(f"{found} {what}, but there are {real}")

print("\n".join(problems) or f"The roadmap matches the repository ({len(lessons)} lessons, {python_tests} tests of the API).")
sys.exit(1 if problems else 0)
