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

    # Copy landing page, realistic track, stylesheets, and javascripts
    shutil.copy2(ASSETS_SRC / "index.md", BUILD_DOCS / "index.md")
    shutil.copytree(ASSETS_SRC / "stylesheets", BUILD_DOCS / "stylesheets")
    if (ASSETS_SRC / "javascripts").exists():
        shutil.copytree(ASSETS_SRC / "javascripts", BUILD_DOCS / "javascripts")
    if (ASSETS_SRC / "realistic").exists():
        shutil.copytree(ASSETS_SRC / "realistic", BUILD_DOCS / "realistic")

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


def generate_blind_matrix() -> None:
    """Generate spoiler-free reverse-learning matrix covering all 78 lessons."""
    out_dir = BUILD_DOCS / "realistic"
    out_dir.mkdir(parents=True, exist_ok=True)

    target_hints = {
        "L0_foundations": (
            "L0-C",
            "ابدأ بـ `self-check` أولًا (أيام 4–10)؛ إن نجحت ≥ 4/5 تجاوز الدرس فورًا.",
            lambda num, base: f"`self-check` ← `LAB-001/002` (<a href=\"../websec-bb-course/{base}/self-check.html\">افتح الفحص الذاتي</a>)",
        ),
        "L1_core-web-vulns": (
            "L1-B",
            "افتح [Mystery Labs](https://portswigger.net/web-security/) أو `Juice Shop` (`LAB-003`) **صندوقًا أسود** بلا عنوان. لا تضغط إلا عند الاصطدام.",
            lambda num, base: "`Mystery Lab` أو `LAB-003` بلاك-بوكس (سجّل فرضيتك أولًا)",
        ),
        "L2_advanced-web": (
            "L2-R",
            "**لا تقرأ هذه الدروس مقدمًا.** افتح الصف المطابق فقط عند اصطدام حقيقي، وإذا بدا الدرس (`900` كلمة) مختصرًا فارجع إلى [PortSwigger Research](https://portswigger.net/research).",
            lambda num, base: "`Mystery Lab` / `VDP` عند الاصطدام فقط",
        ),
        "L3_api-security": (
            "L3-A",
            "طبّق على `crAPI` (`LAB-016`) و`VAmPI` (`LAB-017`) و`DVGA` (`LAB-013`) **بلاك-بوكس** دون فتح `OpenAPI` أو قائمة التحديات مسبقًا.",
            lambda num, base: "`crAPI` / `VAmPI` / `DVGA` بلاك-بوكس",
        ),
        "L4_advanced-research": (
            "L4-F",
            "نفّذ على برنامج `VDP` مصرح به بعد اجتياز [بوابة الهدف الحي](live-gate-and-rules.md) — لا تكتفِ بالقراءة النظرية.",
            lambda num, base: "`VDP` مصرح به (تطبيق مباشر)",
        ),
        "L6_capstones": (
            "L6-G",
            "مشاريع التخرج النهائية؛ في `CAP-02` اعتمد `Juice Shop`/`crAPI`/`VAmPI` بلاك-بوكس + بناء ميزة واحدة اختيارية من `RelayDesk`.",
            lambda num, base: "تقييم مستقل (`ASM-007` / `ASM-008`)",
        ),
    }

    early_l5 = {"L5-02_scope-and-roe", "L5-04_program-selection-matrix", "L5-08_acceptable-reporting", "L5-10_opsec-and-data-protection"}

    lines = [
        "---",
        "title: مصفوفة البدء العكسي (دون حرق العناوين)",
        "---",
        "",
        "# :material-eye-off-outline: مصفوفة البدء العكسي (`78` درسًا بلا حرق عناوين)",
        "",
        "> **قاعدة الاستخدام:** لا تفتح أي سطر `??? اصطدمت — افتح الدرس` قبل **المحاولة الأولى والفشل الصادق** وتدوين فرضيتك في [failure-log.md](failure-log.md).",
        "",
        "## نواة `L5` المبكرة الإلزامية (أسبوع `1–2` قبل أي هدف حي)",
        "",
        "هذه الدروس الأربعة هي **الاستثناء الوحيد** الذي يُقرأ مقدمًا لحمايتك القانونية والعملية قبل لمس أي برنامج `VDP`:",
        "",
        "| الكود | الدور | رابط الدرس |",
        "|---|---|---|",
        "| `L5-E01` | حدود التصريح و`Safe Harbor` (إلزامي قبل أي فحص حي) | [LSN-065 — قراءة Scope وROE](../websec-bb-course/01_levels/L5_bb-operations/L5-02_scope-and-roe/lesson.md) |",
        "| `L5-E02` | اختيار برنامج `VDP` مناسب بلا ازدحام | [LSN-067 — مصفوفة اختيار البرامج](../websec-bb-course/01_levels/L5_bb-operations/L5-04_program-selection-matrix/lesson.md) |",
        "| `L5-E03` | عزل المتصفح وحماية الأسرار والبيانات | [LSN-073 — OPSEC وحماية البيانات](../websec-bb-course/01_levels/L5_bb-operations/L5-10_opsec-and-data-protection/lesson.md) |",
        "| `L5-E04` | قالب التقرير منذ الشهر الأول | [LSN-071 — كتابة تقارير قابلة للقبول](../websec-bb-course/01_levels/L5_bb-operations/L5-08_acceptable-reporting/lesson.md) |",
        "",
    ]

    levels_dir = COURSE_SRC / "01_levels"
    for lvl_dir in sorted(p for p in levels_dir.iterdir() if p.is_dir()):
        if lvl_dir.name == "L5_bb-operations":
            lines.append("## `L5` المتبقية — التشغيل والتوسع (أيام `81–90`)")
            lines.append("")
            lines.append("تُفتح هذه الدروس الثمانية بعد خوض تجربة فعلية مع `VDP` والفرضيات والتقارير الأولى:")
            lines.append("")
            lines.append("| الكود | التحدي | الدرس (يُفتح عند الحاجة) |")
            lines.append("|---|---|---|")
            idx = 1
            for lesson_dir in sorted(p for p in lvl_dir.iterdir() if p.is_dir()):
                if lesson_dir.name in early_l5:
                    continue
                lsn = lesson_dir / "lesson.md"
                if not lsn.exists():
                    continue
                title = clean_heading(lsn.read_text(encoding="utf-8"), lesson_dir.name).replace('"', "&quot;")
                rel_html = f"../websec-bb-course/01_levels/{lvl_dir.name}/{lesson_dir.name}/lesson.html"
                lines.append(
                    f"| `L5-O{idx:02d}` | مراجعة بعد أول تقارير `VDP` | "
                    f"<details class=\"blind-spoiler\"><summary>??? افتح الدرس</summary>"
                    f"<a href=\"{rel_html}\">{title}</a></details> |"
                )
                idx += 1
            lines.append("")
            continue

        prefix, intro, action_fn = target_hints[lvl_dir.name]
        lines.append(f"## {LEVEL_LABELS.get(lvl_dir.name, lvl_dir.name)}")
        lines.append("")
        lines.append(intro)
        lines.append("")
        lines.append("| الكود | ابدأ من هنا (بلا عنوان) | عند الاصطدام فقط |")
        lines.append("|---|---|---|")
        idx = 1
        for lesson_dir in sorted(p for p in lvl_dir.iterdir() if p.is_dir()):
            lsn = lesson_dir / "lesson.md"
            if not lsn.exists():
                continue
            title = clean_heading(lsn.read_text(encoding="utf-8"), lesson_dir.name).replace('"', "&quot;")
            base = f"01_levels/{lvl_dir.name}/{lesson_dir.name}"
            rel_html = f"../websec-bb-course/{base}/lesson.html"
            ex_html = f"../websec-bb-course/{base}/exercises.html"
            extra = f" · <a href=\"{ex_html}\">التمارين</a>" if (lesson_dir / "exercises.md").exists() else ""
            lines.append(
                f"| `{prefix}{idx:02d}` | {action_fn(idx, base)} | "
                f"<details class=\"blind-spoiler\"><summary>??? اصطدمت — افتح الدرس</summary>"
                f"<a href=\"{rel_html}\">{title}</a>{extra}</details> |"
            )
            idx += 1
        lines.append("")

    lines.extend([
        "---",
        "",
        "## مصادر تعمّق أصلية عند الاصطدام (خصوصًا في `L2`)",
        "- [PortSwigger Research](https://portswigger.net/research) — أبحاث أصلية متعمّقة (مثل HTTP Request Smuggling وCache Poisoning وPrototype Pollution).",
        "- [PortSwigger Web Security Academy](https://portswigger.net/web-security/) — وميزة **`Mystery Labs`** العشوائية لإخفاء العنوان والتصنيف.",
        "- [OWASP WSTG](https://owasp.org/projects/web-security-testing-guide) و[OWASP ASVS 5.0.0](https://asvs.owasp.org/).",
        "",
        "[:octicons-arrow-left-24: العودة للمسار الواقعي](index.md){ .md-button }",
        "",
    ])

    (out_dir / "blind-matrix.md").write_text("\n".join(lines), encoding="utf-8")


def build_nav() -> str:
    lines = ["nav:"]
    lines.append(nav_entry("الرئيسية", "index.md", 1))
    lines.append("  - \"المسار الواقعي (90 يومًا)\":")
    lines.append(nav_entry("خطة الـ 90 يومًا والمؤقت", "realistic/index.md", 2))
    lines.append(nav_entry("مصفوفة البدء العكسي (بلا حرق)", "realistic/blind-matrix.md", 2))
    lines.append(nav_entry("بوابة الهدف الحي والقواعد الست", "realistic/live-gate-and-rules.md", 2))
    lines.append(nav_entry("سجل الفشل والفرضيات (failure-log)", "realistic/failure-log.md", 2))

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
        or "https://web-app-sec.youren3000.workers.dev/"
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
  - stylesheets/tour.css

extra_javascript:
  - javascripts/realistic.js
  - javascripts/tour.js

{nav_yaml}"""
    MKDOCS_YML.write_text(config, encoding="utf-8")


def main() -> None:
    copy_tree()
    generate_blind_matrix()
    nav_yaml = build_nav()
    write_mkdocs_config(nav_yaml)
    md_count = sum(1 for _ in BUILD_DOCS.rglob("*.md"))
    print(f"Prepared {BUILD_DOCS.name}/ with {md_count} markdown files and wrote {MKDOCS_YML.name}.")


if __name__ == "__main__":
    main()
