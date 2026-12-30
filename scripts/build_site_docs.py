#!/usr/bin/env python3
"""
Prepare .docs_build/ and mkdocs.yml from the existing masar repository
without modifying any of the 407 course markdown files or README.md.

- Copies websec-bb-course/ into .docs_build/websec-bb-course/
- Copies README.md into .docs_build/youtube-guide.md
- Copies site_assets/index.md and stylesheets into .docs_build/
- Marks copies of 04_solutions/*.md with `search: {exclude: true}` so
  exercise solutions do not spoil learner search results.
- Generates mkdocs.yml dynamically from actual H1 headings.
"""
from pathlib import Path
import os
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
COURSE_SRC = ROOT / "websec-bb-course"
ASSETS_SRC = ROOT / "site_assets"
BUILD_DOCS = ROOT / ".docs_build"
MKDOCS_YML = ROOT / "mkdocs.yml"

ALLOWED_EXTS = {".md", ".yml", ".yaml", ".sh", ".json", ".py", ".html"}
SKIP_DIRS = {"__pycache__", ".git", ".docs_build", "site"}

LEVEL_LABELS = {
    "L0_foundations": "L0 — الأساسيات (12 درسًا)",
    "L1_core-web-vulns": "L1 — ثغرات الويب الأساسية (16 درسًا)",
    "L2_advanced-web": "L2 — ثغرات الويب المتقدمة (20 درسًا)",
    "L3_api-security": "L3 — أمن API (7 دروس)",
    "L4_advanced-research": "L4 — البحث والاستطلاع (8 دروس)",
    "L5_bb-operations": "L5 — عمليات Bug Bounty (12 درسًا)",
    "L6_capstones": "L6 — مشاريع التخرج (3 أدلة)",
}


def yaml_str(val: str) -> str:
    escaped = val.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def clean_heading(text: str, fallback: str) -> str:
    for line in text.splitlines():
        m = re.match(r"^#\s+(.+?)\s*$", line)
        if m:
            title = m.group(1)
            # Strip backticks and markdown links inside headings for clean sidebar labels
            title = re.sub(r"`([^`]+)`", r"\1", title)
            title = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", title)
            title = title.strip()
            return title if title else fallback
    return fallback


def exclude_from_search(md_text: str) -> str:
    if not md_text.startswith("---"):
        return "---\nsearch:\n  exclude: true\n---\n\n" + md_text
    parts = md_text.split("---", 2)
    if len(parts) < 3:
        return md_text
    fm, body = parts[1], parts[2]
    if re.search(r"^\s*search\s*:", fm, re.MULTILINE):
        return md_text
    fm_updated = fm.rstrip() + "\nsearch:\n  exclude: true\n"
    return f"---{fm_updated}---{body}"


def copy_tree() -> None:
    if BUILD_DOCS.exists():
        shutil.rmtree(BUILD_DOCS)
    BUILD_DOCS.mkdir(parents=True, exist_ok=True)

    # Copy landing page & stylesheets
    shutil.copy2(ASSETS_SRC / "index.md", BUILD_DOCS / "index.md")
    shutil.copytree(ASSETS_SRC / "stylesheets", BUILD_DOCS / "stylesheets")

    # Copy root README.md as YouTube guide
    if (ROOT / "README.md").exists():
        shutil.copy2(ROOT / "README.md", BUILD_DOCS / "youtube-guide.md")

    # Copy websec-bb-course preserving exact internal directory layout
    course_dst = BUILD_DOCS / "websec-bb-course"
    for src in COURSE_SRC.rglob("*"):
        if any(part in SKIP_DIRS for part in src.parts):
            continue
        if src.is_dir():
            continue
        if src.suffix.lower() not in ALLOWED_EXTS:
            continue
        rel = src.relative_to(COURSE_SRC)
        dst = course_dst / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix.lower() == ".md" and rel.parts[0] == "04_solutions":
            text = src.read_text(encoding="utf-8")
            dst.write_text(exclude_from_search(text), encoding="utf-8")
        else:
            shutil.copy2(src, dst)


def nav_entry(label: str, path: str, indent: int) -> str:
    pad = "  " * indent
    return f"{pad}- {yaml_str(label)}: {yaml_str(path)}"


def build_nav() -> str:
    lines = ["nav:"]
    lines.append(nav_entry("الرئيسية", "index.md", 1))

    # Start & Core docs
    lines.append("  - \"البدء والخريطة\":")
    core_docs = [
        ("ابدأ من هنا", "websec-bb-course/00_START_HERE.md"),
        ("خريطة الكورس", "websec-bb-course/COURSE_MAP.md"),
        ("معيار التخرج", "websec-bb-course/GRADUATION_STANDARD.md"),
        ("قاموس المصطلحات", "websec-bb-course/GLOSSARY.md"),
        ("تقرير التسليم النهائي", "websec-bb-course/DELIVERY_REPORT.md"),
    ]
    for lbl, p in core_docs:
        lines.append(nav_entry(lbl, p, 2))

    # Levels L0-L6
    lines.append("  - \"المنهج الدراسي (L0–L6)\":")
    levels_dir = COURSE_SRC / "01_levels"
    for lvl_dir in sorted(p for p in levels_dir.iterdir() if p.is_dir()):
        lvl_label = LEVEL_LABELS.get(lvl_dir.name, lvl_dir.name)
        lines.append(f"    - {yaml_str(lvl_label)}:")
        mod_file = lvl_dir / "_module.md"
        if mod_file.exists():
            lines.append(nav_entry("نظرة عامة على الوحدة", f"websec-bb-course/01_levels/{lvl_dir.name}/_module.md", 3))
        for lesson_dir in sorted(p for p in lvl_dir.iterdir() if p.is_dir()):
            lsn = lesson_dir / "lesson.md"
            if not lsn.exists():
                continue
            lsn_title = clean_heading(lsn.read_text(encoding="utf-8"), lesson_dir.name)
            # Shorten leading "الدرس LSN-xxx: " cleanly for sidebar readability
            short_title = re.sub(r"^الدرس\s+(LSN-\d+):\s*", r"\1 — ", lsn_title)
            base_rel = f"websec-bb-course/01_levels/{lvl_dir.name}/{lesson_dir.name}"
            lines.append(f"      - {yaml_str(short_title)}:")
            lines.append(nav_entry("الشرح", f"{base_rel}/lesson.md", 4))
            if (lesson_dir / "exercises.md").exists():
                lines.append(nav_entry("التمارين", f"{base_rel}/exercises.md", 4))
            if (lesson_dir / "self-check.md").exists():
                lines.append(nav_entry("الفحص الذاتي", f"{base_rel}/self-check.md", 4))

    # Labs
    lines.append("  - \"المختبرات\":")
    lines.append(nav_entry("سجل المختبرات", "websec-bb-course/02_labs/registry.md", 2))
    local_dir = COURSE_SRC / "02_labs" / "local"
    if local_dir.exists():
        lines.append("    - \"المختبرات المحلية (Docker)\":")
        for lab in sorted(p for p in local_dir.iterdir() if p.is_dir()):
            rb = lab / "runbook.md"
            if rb.exists():
                lbl = clean_heading(rb.read_text(encoding="utf-8"), lab.name)
                lbl = re.sub(r"^دليل تشغيل المختبر المحلي\s+", "", lbl)
                lines.append(nav_entry(lbl, f"websec-bb-course/02_labs/local/{lab.name}/runbook.md", 3))
    remote_dir = COURSE_SRC / "02_labs" / "remote"
    if remote_dir.exists():
        lines.append("    - \"المختبرات البعيدة والمكتبية\":")
        for lab in sorted(p for p in remote_dir.iterdir() if p.is_dir()):
            br = lab / "brief.md"
            if br.exists():
                lbl = clean_heading(br.read_text(encoding="utf-8"), lab.name)
                lbl = re.sub(r"^موجز المختبر البعيد\s+", "", lbl)
                lines.append(nav_entry(lbl, f"websec-bb-course/02_labs/remote/{lab.name}/brief.md", 3))

    # Assessments
    lines.append("  - \"التقييمات والبوابات\":")
    asm_groups = [
        ("التقييم التشخيصي", COURSE_SRC / "03_assessments" / "diagnostic", "03_assessments/diagnostic"),
        ("معايير التصحيح (Rubrics)", COURSE_SRC / "03_assessments" / "rubrics", "03_assessments/rubrics"),
        ("اختبارات الوحدات (MOD-00..08)", COURSE_SRC / "03_assessments" / "module-tests", "03_assessments/module-tests"),
        ("بوابات المستويات (G-L0..G-L5)", COURSE_SRC / "03_assessments" / "gates", "03_assessments/gates"),
        ("تقييمات مشاريع التخرج", COURSE_SRC / "03_assessments" / "practical", "03_assessments/practical"),
    ]
    for grp_title, grp_path, rel_prefix in asm_groups:
        if grp_path.exists():
            lines.append(f"    - {yaml_str(grp_title)}:")
            for f in sorted(grp_path.glob("*.md")):
                lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
                lines.append(nav_entry(lbl, f"websec-bb-course/{rel_prefix}/{f.name}", 3))

    # Capstones
    lines.append("  - \"مشاريع التخرج\":")
    cap_dir = COURSE_SRC / "05_capstones"
    for cap in sorted(p for p in cap_dir.iterdir() if p.is_dir()):
        readme = cap / "README.md"
        if readme.exists():
            lbl = clean_heading(readme.read_text(encoding="utf-8"), cap.name)
            lines.append(nav_entry(lbl, f"websec-bb-course/05_capstones/{cap.name}/README.md", 2))
        spec = cap / "spec-and-architecture.md"
        if spec.exists():
            lines.append(nav_entry("مواصفة RelayDesk المعمارية (CAP-02)", f"websec-bb-course/05_capstones/{cap.name}/spec-and-architecture.md", 2))

    # Recon & BB Operations + Templates + Reference + QA
    lines.append("  - \"العمل الواقعي والقوالب\":")
    lines.append("    - \"أدلة Bug Bounty\":")
    for f in sorted((COURSE_SRC / "06_recon-and-bb").glob("*.md")):
        lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
        lines.append(nav_entry(lbl, f"websec-bb-course/06_recon-and-bb/{f.name}", 3))
    lines.append("    - \"القوالب الجاهزة\":")
    for f in sorted((COURSE_SRC / "08_templates").glob("*.md")):
        lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
        lines.append(nav_entry(lbl, f"websec-bb-course/08_templates/{f.name}", 3))

    lines.append("  - \"المراجع والجودة\":")
    lines.append("    - \"المراجع والخرائط\":")
    for f in sorted((COURSE_SRC / "07_reference").glob("*.md")):
        lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
        lines.append(nav_entry(lbl, f"websec-bb-course/07_reference/{f.name}", 3))
    if (COURSE_SRC / "07_reference" / "cheatsheets").exists():
        lines.append("    - \"أوراق الغش (Cheatsheets)\":")
        for f in sorted((COURSE_SRC / "07_reference" / "cheatsheets").glob("*.md")):
            lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
            lines.append(nav_entry(lbl, f"websec-bb-course/07_reference/cheatsheets/{f.name}", 3))
    lines.append("    - \"ضمان الجودة والأدلة\":")
    for f in sorted((COURSE_SRC / "09_qa").glob("*.md")):
        lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
        lines.append(nav_entry(lbl, f"websec-bb-course/09_qa/{f.name}", 3))

    # YouTube guide from root README.md
    if (ROOT / "README.md").exists():
        lines.append(nav_entry("دليل قنوات يوتيوب", "youtube-guide.md", 1))

    # Isolated solutions section at the end (excluded from search!)
    lines.append("  - \"الحلول المعزولة (بعد المحاولة فقط)\":")
    for f in sorted((COURSE_SRC / "04_solutions").glob("*.md")):
        lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
        lines.append(nav_entry(lbl, f"websec-bb-course/04_solutions/{f.name}", 2))

    return "\n".join(lines) + "\n"


def write_mkdocs_config(nav_yaml: str) -> None:
    site_url = (
        os.environ.get("SITE_URL")
        or os.environ.get("CF_PAGES_URL")
        or "https://abdarrahman-gamal.github.io/web-app-sec/"
    )
    if not site_url.endswith("/"):
        site_url += "/"
    config = f"""site_name: كورس أمن تطبيقات الويب و Bug Bounty
site_description: كورس عربي متكامل للتعلّم الذاتي في أمن تطبيقات الويب و API وبرامج Bug Bounty المصرح بها
site_url: {site_url}
repo_url: https://github.com/abdarrahman-gamal/web-app-sec
repo_name: abdarrahman-gamal/web-app-sec

docs_dir: .docs_build
site_dir: site
use_directory_urls: false

theme:
  name: material
  language: ar
  direction: rtl
  font:
    text: IBM Plex Sans Arabic
    code: JetBrains Mono
  palette:
    - media: "(prefers-color-scheme: light)"
      scheme: default
      primary: teal
      accent: amber
      toggle:
        icon: material/brightness-7
        name: التبديل للوضع الداكن
    - media: "(prefers-color-scheme: dark)"
      scheme: slate
      primary: teal
      accent: amber
      toggle:
        icon: material/brightness-4
        name: التبديل للوضع الفاتح
  features:
    - navigation.instant
    - navigation.tracking
    - navigation.tabs
    - navigation.tabs.sticky
    - navigation.path
    - navigation.top
    - navigation.footer
    - navigation.indexes
    - search.suggest
    - search.highlight
    - content.code.copy
    - content.code.annotate
    - toc.follow

plugins:
  - search:
      lang:
        - ar
        - en

markdown_extensions:
  - admonition
  - attr_list
  - md_in_html
  - meta
  - tables
  - toc:
      permalink: true
  - pymdownx.details
  - pymdownx.emoji:
      emoji_index: !!python/name:material.extensions.emoji.twemoji
      emoji_generator: !!python/name:material.extensions.emoji.to_svg
  - pymdownx.highlight:
      anchor_linenums: true
  - pymdownx.inlinehilite
  - pymdownx.snippets
  - pymdownx.tabbed:
      alternate_style: true
  - pymdownx.superfences:
      custom_fences:
        - name: mermaid
          class: mermaid
          format: !!python/name:pymdownx.superfences.fence_code_format

extra_css:
  - stylesheets/extra.css

{nav_yaml}"""
    MKDOCS_YML.write_text(config, encoding="utf-8")


def main() -> None:
    copy_tree()
    nav_yaml = build_nav()
    write_mkdocs_config(nav_yaml)
    md_count = sum(1 for _ in BUILD_DOCS.rglob("*.md"))
    print(f"Prepared {BUILD_DOCS.name}/ with {md_count} markdown files and wrote {MKDOCS_YML.name}.")


if __name__ == "__main__":
    main()
