#!/usr/bin/env python3
"""Point canonical, social-preview, sitemap, and 404 URLs at your real domain.

Usage:
    python3 scripts/set_domain.py https://www.example.com
    python3 scripts/set_domain.py https://yourname.github.io/your-repo
"""
import pathlib
import sys

PLACEHOLDER = "https://YOUR-DOMAIN.example"
SUFFIXES = {".html", ".xml", ".txt", ".webmanifest", ".md"}


def main() -> int:
    if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
        print(__doc__)
        return 1

    new_url = sys.argv[1].rstrip("/")
    root = pathlib.Path(__file__).resolve().parent.parent
    changed = 0

    for path in root.rglob("*"):
        if not path.is_file() or path.suffix not in SUFFIXES or ".git" in path.parts:
            continue
        text = path.read_text(encoding="utf-8")
        if PLACEHOLDER in text:
            path.write_text(text.replace(PLACEHOLDER, new_url), encoding="utf-8")
            changed += 1
            print(f"updated {path.relative_to(root)}")

    print(f"Done: {changed} file(s) now use {new_url}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
