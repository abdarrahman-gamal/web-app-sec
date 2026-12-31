#!/usr/bin/env python3
"""
Prepare .docs_build/, site_assets/data/course-graph.json, and mkdocs.yml
from the existing masar repository WITHOUT modifying any file inside websec-bb-course/.
"""
from pathlib import Path
import json
import os
import re
import shutil

ROOT = Path(__file__).resolve().parent.parent
COURSE_SRC = ROOT / "websec-bb-course"
ASSETS_SRC = ROOT / "site_assets"
BUILD_DOCS = ROOT / ".docs_build"
MKDOCS_YML = ROOT / "mkdocs.yml"
GRAPH_ASSET = ASSETS_SRC / "data" / "course-graph.json"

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

LEVEL_SHORT = {
    "L0_foundations": "L0",
    "L1_core-web-vulns": "L1",
    "L2_advanced-web": "L2",
    "L3_api-security": "L3",
    "L4_advanced-research": "L4",
    "L5_bb-operations": "L5",
    "L6_capstones": "L6",
}

LEVEL_GATES = {
    "L0_foundations": ("G-L0", "بوابة L0 (ASM-001)", "websec-bb-course/03_assessments/gates/G-L0_ASM-001.html"),
    "L1_core-web-vulns": ("G-L1", "بوابة L1 (ASM-002)", "websec-bb-course/03_assessments/gates/G-L1_ASM-002.html"),
    "L2_advanced-web": ("G-L2", "بوابة L2 (ASM-003)", "websec-bb-course/03_assessments/gates/G-L2_ASM-003.html"),
    "L3_api-security": ("G-L3", "بوابة L3 (ASM-004)", "websec-bb-course/03_assessments/gates/G-L3_ASM-004.html"),
    "L4_advanced-research": ("G-L4", "بوابة L4 (ASM-005)", "websec-bb-course/03_assessments/gates/G-L4_ASM-005.html"),
    "L5_bb-operations": ("G-L5", "بوابة L5 (ASM-006)", "websec-bb-course/03_assessments/gates/G-L5_ASM-006.html"),
    "L6_capstones": ("ASM-008", "تقييم التخرج النهائي (CAP-03)", "websec-bb-course/03_assessments/practical/ASM-008_cap-03-graduation.html"),
}

EARLY_L5_NAMES = [
    "L5-02_scope-and-roe",
    "L5-04_program-selection-matrix",
    "L5-10_opsec-and-data-protection",
    "L5-08_acceptable-reporting",
]

EARLY_L5_NOTES = {
    "L5-02_scope-and-roe": "حدود التصريح وSafe Harbor (إلزامي قبل أي فحص حي)",
    "L5-04_program-selection-matrix": "اختيار برنامج VDP مناسب بلا ازدحام",
    "L5-10_opsec-and-data-protection": "عزل المتصفح وحماية الأسرار والبيانات",
    "L5-08_acceptable-reporting": "قالب التقرير منذ الشهر الأول",
}


def yaml_str(val: str) -> str:
    escaped = val.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def nav_entry(label: str, path: str, indent: int) -> str:
    pad = "  " * indent
    return f"{pad}- {yaml_str(label)}: {yaml_str(path)}"


def clean_heading(text: str, fallback: str) -> str:
    for line in text.splitlines():
        m = re.match(r"^#\s+(.+?)\s*$", line)
        if m:
            title = m.group(1)
            title = re.sub(r"`([^`]+)`", r"\1", title)
            title = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", title)
            title = title.strip()
            return title if title else fallback
    return fallback


def extract_lsn_id(text: str, fallback: str) -> str:
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            m = re.search(r"^\s*id:\s*(LSN-\d+)\s*$", parts[1], re.MULTILINE)
            if m:
                return m.group(1)
    m2 = re.search(r"(LSN-\d{3})", text)
    return m2.group(1) if m2 else fallback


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


def build_course_graph() -> dict:
    """Build single source-of-truth graph covering all 78 lessons, aliases, modules, and gates."""
    levels_dir = COURSE_SRC / "01_levels"
    lessons = []
    levels_info = {}
    counters = {
        "L0_foundations": ("L0-C", 0),
        "L1_core-web-vulns": ("L1-B", 0),
        "L2_advanced-web": ("L2-R", 0),
        "L3_api-security": ("L3-A", 0),
        "L4_advanced-research": ("L4-F", 0),
        "L5_bb-operations": ("L5-O", 0),
        "L6_capstones": ("L6-G", 0),
    }
    early_map = {name: f"L5-E{i+1:02d}" for i, name in enumerate(EARLY_L5_NAMES)}

    seq_num = 1
    for lvl_dir in sorted(p for p in levels_dir.iterdir() if p.is_dir()):
        lvl_name = lvl_dir.name
        gate_id, gate_title, gate_url = LEVEL_GATES[lvl_name]
        mod_url = f"websec-bb-course/01_levels/{lvl_name}/_module.html"
        levels_info[lvl_name] = {
            "slug": lvl_name,
            "short": LEVEL_SHORT.get(lvl_name, lvl_name),
            "label": LEVEL_LABELS.get(lvl_name, lvl_name),
            "moduleOverviewUrl": mod_url,
            "gate": {
                "id": gate_id,
                "title": gate_title,
                "threshold": "14/18 (ولا بُعد < 2)",
                "url": gate_url,
            },
            "lessonCount": 0,
            "lastLessonLsn": None,
        }

        for lesson_dir in sorted(p for p in lvl_dir.iterdir() if p.is_dir()):
            lsn_file = lesson_dir / "lesson.md"
            if not lsn_file.exists():
                continue
            raw = lsn_file.read_text(encoding="utf-8")
            lsn_id = extract_lsn_id(raw, f"LSN-{seq_num:03d}")
            title = clean_heading(raw, lesson_dir.name)
            short_title = re.sub(r"^(?:الدرس\s+)?LSN-\d+:\s*", "", title).strip()

            if lvl_name == "L5_bb-operations" and lesson_dir.name in early_map:
                alias = early_map[lesson_dir.name]
                is_early_l5 = True
            else:
                prefix, cnt = counters[lvl_name]
                cnt += 1
                counters[lvl_name] = (prefix, cnt)
                alias = f"{prefix}{cnt:02d}"
                is_early_l5 = False

            base_rel = f"websec-bb-course/01_levels/{lvl_name}/{lesson_dir.name}"
            entry = {
                "index": seq_num,
                "total": 78,
                "lsn": lsn_id,
                "alias": alias,
                "isEarlyL5": is_early_l5,
                "slug": lesson_dir.name,
                "title": title,
                "shortTitle": short_title,
                "levelSlug": lvl_name,
                "levelShort": LEVEL_SHORT[lvl_name],
                "levelLabel": LEVEL_LABELS[lvl_name],
                "moduleOverviewUrl": mod_url,
                "lessonUrl": f"{base_rel}/lesson.html",
                "exercisesUrl": f"{base_rel}/exercises.html" if (lesson_dir / "exercises.md").exists() else None,
                "selfCheckUrl": f"{base_rel}/self-check.html" if (lesson_dir / "self-check.md").exists() else None,
                "gate": levels_info[lvl_name]["gate"],
                "isLastInLevel": False,
            }
            lessons.append(entry)
            levels_info[lvl_name]["lessonCount"] += 1
            levels_info[lvl_name]["lastLessonLsn"] = lsn_id
            seq_num += 1

    # Wire prevLesson / next actions + mark last lesson per level
    total = len(lessons)
    for i, item in enumerate(lessons):
        item["total"] = total
        next_lesson = lessons[i + 1] if i + 1 < total else None
        prev_lesson = lessons[i - 1] if i > 0 else None
        is_last_in_level = (next_lesson is None) or (next_lesson["levelSlug"] != item["levelSlug"])
        item["isLastInLevel"] = is_last_in_level

        item["prevLesson"] = (
            {
                "label": f"السابقة: درس {prev_lesson['lsn']}",
                "url": prev_lesson["lessonUrl"],
                "lsn": prev_lesson["lsn"],
                "alias": prev_lesson["alias"],
            }
            if prev_lesson
            else {
                "label": "السابقة: نظرة عامة على الوحدة",
                "url": item["moduleOverviewUrl"],
                "lsn": None,
                "alias": None,
            }
        )

        item["nextFromLesson"] = (
            {
                "kind": "exercises",
                "label": f"التالية: تمارين {item['lsn']} · {item['index']}/{total}",
                "url": item["exercisesUrl"],
            }
            if item["exercisesUrl"]
            else (
                {
                    "kind": "self-check",
                    "label": f"التالية: الفحص الذاتي {item['lsn']} · {item['index']}/{total}",
                    "url": item["selfCheckUrl"],
                }
                if item["selfCheckUrl"]
                else None
            )
        )

        item["nextFromExercises"] = (
            {
                "kind": "self-check",
                "label": f"التالية: الفحص الذاتي {item['lsn']} · {item['index']}/{total}",
                "url": item["selfCheckUrl"],
            }
            if item["selfCheckUrl"]
            else None
        )

        if is_last_in_level:
            gate = item["gate"]
            item["nextFromSelfCheck"] = {
                "kind": "gate",
                "label": f"التالية: بوابة {gate['id']} ({LEVEL_SHORT[item['levelSlug']]}) — إلزامية",
                "url": gate["url"],
            }
            item["nextLevelStart"] = (
                {
                    "label": f"بعد اجتياز البوابة: {next_lesson['levelShort']} ({next_lesson['lsn']})",
                    "url": next_lesson["moduleOverviewUrl"],
                }
                if next_lesson
                else None
            )
        else:
            item["nextFromSelfCheck"] = {
                "kind": "lesson",
                "label": f"التالية: درس {next_lesson['lsn']} · {next_lesson['index']}/{total}",
                "url": next_lesson["lessonUrl"],
            }
            item["nextLevelStart"] = None

        if item["nextFromLesson"] is None:
            item["nextFromLesson"] = item["nextFromSelfCheck"]
        if item["nextFromExercises"] is None:
            item["nextFromExercises"] = item["nextFromSelfCheck"]

    # Realistic track order: early L5 first, then L0 -> L1 -> L2 -> L3 -> L4 -> rest L5 -> L6
    by_alias = {l["alias"]: l for l in lessons}
    by_lsn = {l["lsn"]: l for l in lessons}
    realistic_order = []
    for name in EARLY_L5_NAMES:
        realistic_order.append(early_map[name])
    for lvl_name in [
        "L0_foundations",
        "L1_core-web-vulns",
        "L2_advanced-web",
        "L3_api-security",
        "L4_advanced-research",
        "L5_bb-operations",
        "L6_capstones",
    ]:
        for l in lessons:
            if l["levelSlug"] == lvl_name and l["alias"] not in realistic_order:
                realistic_order.append(l["alias"])

    # Also build gate -> next level map
    gate_next = {}
    lvl_keys = list(levels_info.keys())
    for idx, lvl_name in enumerate(lvl_keys):
        g = levels_info[lvl_name]["gate"]
        next_lvl = lvl_keys[idx + 1] if idx + 1 < len(lvl_keys) else None
        gate_next[g["url"]] = {
            "gateId": g["id"],
            "gateTitle": g["title"],
            "levelShort": levels_info[lvl_name]["short"],
            "levelOverviewUrl": levels_info[lvl_name]["moduleOverviewUrl"],
            "lastLessonUrl": by_lsn[levels_info[lvl_name]["lastLessonLsn"]]["selfCheckUrl"]
            or by_lsn[levels_info[lvl_name]["lastLessonLsn"]]["lessonUrl"],
            "nextUrl": levels_info[next_lvl]["moduleOverviewUrl"]
            if next_lvl
            else "websec-bb-course/05_capstones/CAP-03_live-program/README.html",
            "nextLabel": (
                f"التالية: {levels_info[next_lvl]['label']}"
                if next_lvl
                else "التالية: مشروع التخرج CAP-03"
            ),
        }

    return {
        "schemaVersion": 2,
        "totalLessons": total,
        "levels": levels_info,
        "lessons": lessons,
        "byAlias": by_alias,
        "byLsn": by_lsn,
        "realisticOrder": realistic_order,
        "gateMeta": gate_next,
    }


def copy_tree() -> None:
    if BUILD_DOCS.exists():
        shutil.rmtree(BUILD_DOCS)
    BUILD_DOCS.mkdir(parents=True, exist_ok=True)

    shutil.copy2(ASSETS_SRC / "index.md", BUILD_DOCS / "index.md")
    shutil.copytree(ASSETS_SRC / "stylesheets", BUILD_DOCS / "stylesheets")
    if (ASSETS_SRC / "javascripts").exists():
        shutil.copytree(ASSETS_SRC / "javascripts", BUILD_DOCS / "javascripts")
    if (ASSETS_SRC / "realistic").exists():
        shutil.copytree(ASSETS_SRC / "realistic", BUILD_DOCS / "realistic")
    if (ASSETS_SRC / "data").exists():
        shutil.copytree(ASSETS_SRC / "data", BUILD_DOCS / "data")

    if (ROOT / "README.md").exists():
        shutil.copy2(ROOT / "README.md", BUILD_DOCS / "youtube-guide.md")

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


def generate_levels_index(graph: dict) -> None:
    """Create a real index page for 'المنهج الدراسي (L0–L6)' so breadcrumbs resolve accurately."""
    out = BUILD_DOCS / "websec-bb-course" / "01_levels" / "index.md"
    out.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "---",
        "title: المنهج الدراسي (L0–L6)",
        "---",
        "",
        "# المنهج الدراسي (`L0`–`L6` — `78` درسًا)",
        "",
        "اختر مستواك أدناه. كل مستوى ينتهي **ببوابة تقييم عملية إلزامية (`14/18`)** قبل الانتقال إلى المستوى التالي.",
        "",
        "| المستوى | عدد الدروس | البوابة الختامية |",
        "|---|---:|---|",
    ]
    for info in graph["levels"].values():
        mod_rel = info["moduleOverviewUrl"].replace("websec-bb-course/01_levels/", "").replace(".html", ".md")
        gate_rel = "../" + info["gate"]["url"].replace("websec-bb-course/", "").replace(".html", ".md")
        lines.append(
            f"| [{info['label']}]({mod_rel}) | {info['lessonCount']} | "
            f"[{info['gate']['title']}]({gate_rel}) |"
        )
    lines.extend(["", "[:material-compass-outline: أو جرّب المسار الواقعي (طبّق ← افشل ← اقرأ)](../../realistic/index.md){ .md-button }", ""])
    out.write_text("\n".join(lines), encoding="utf-8")


def generate_blind_matrix(graph: dict) -> None:
    """Generate stateful, anchored, spoiler-free reverse-learning matrix covering all 78 lessons."""
    out_dir = BUILD_DOCS / "realistic"
    out_dir.mkdir(parents=True, exist_ok=True)

    target_hints = {
        "L0_foundations": (
            "ابدأ بـ `self-check` أولًا (أيام 4–10)؛ إن نجحت ≥ 4/5 علّم الصف `أُنجز` وتجاوز الدرس (النقر هنا يحدث بطاقة الاستئناف دون زيادة عدّاد دروس الاصطدام).",
            lambda item: f'<a class="bm-start-link" data-bm-open-check="{item["alias"]}" href="../{item["selfCheckUrl"]}">افتح الفحص الذاتي</a>',
        ),
        "L1_core-web-vulns": (
            "افتح [Mystery Labs](https://portswigger.net/web-security/) أو `Juice Shop` (`LAB-003`) **صندوقًا أسود** بلا عنوان. استعن بـ [Playbook الأدوات](../websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md) واضغط `سجّل` بعد كل محاولة، وعند إنهاء `L1` اجتز تحدي [TeamDesk-Noisy](../websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.md) ضد الإنذارات الكاذبة.",
            lambda item: "Mystery Lab / LAB-003",
        ),
        "L2_advanced-web": (
            "**لا تقرأ هذه الدروس مقدمًا.** افتح الصف المطابق فقط عند اصطدام حقيقي (أصبحت دروس `L2` معمّقة بـ `HTTP` خام ومختبرات محددة)، وارجع عند الحاجة إلى [مكتبة التقارير المفصح عنها](../websec-bb-course/07_reference/disclosed-reports-library.md) و[مختبرات الباني](../websec-bb-course/02_labs/builder-labs/README.md) و[PortSwigger Research](https://portswigger.net/research).",
            lambda item: "Mystery Lab / VDP عند الاصطدام",
        ),
        "L3_api-security": (
            "طبّق على `crAPI` (`LAB-016`) و`VAmPI` (`LAB-017`) و`DVGA` (`LAB-013`) **بلاك-بوكس** دون فتح `OpenAPI` مسبقًا — ثم اختر شريحة واحدة من [التخصصات الـ 12](../websec-bb-course/07_reference/specializations-and-edge-cases.md) وراجع [وحدة Stack 2026](../websec-bb-course/06_modern-stack-2026/README.md).",
            lambda item: "crAPI / VAmPI / DVGA",
        ),
        "L4_advanced-research": (
            "نفّذ على برنامج `VDP` مصرح به بعد اجتياز [بوابة الهدف الحي](live-gate-and-rules.md) (`6/6`)، ووظّف [الأتمتة الهادئة وDelta Recon](../websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.md) (`RPS=1`).",
            lambda item: "VDP مصرح به (حي)",
        ),
        "L5_bb-operations": (
            "تُفتح هذه الدروس الثمانية بعد خوض تجربة فعلية مع `VDP` والفرضيات والتقارير الأولى (أيام `81–90`) — مع [حسابات السوق والـ AI](../websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.md) و[المجتمعات البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md).",
            lambda item: "مراجعة بعد أول تقارير VDP",
        ),
        "L6_capstones": (
            "مشاريع التخرج النهائية؛ في `CAP-02` اعتمد `Juice Shop`/`crAPI`/`VAmPI` بلاك-بوكس + بناء ميزة واحدة اختيارية من `RelayDesk`.",
            lambda item: "تقييم مستقل (ASM-007/008)",
        ),
    }

    lines = [
        "---",
        "title: مصفوفة البدء العكسي (دون حرق العناوين)",
        "hide:",
        "  - toc",
        "---",
        "",
        "# :material-eye-off-outline: المصفوفة العمياء (`78` درسًا — مركز الحالة `R2`)",
        "",
        "> **قاعدة الاستخدام:** اضغط **`سجّل`** لتوثيق كل محاولة داخل درج **`R4`** دون مغادرة الصفحة. عند بلوغ **`3/3`** تتحول الحالة تلقائيًا إلى **`عالق`** ويقترح عليك الموقع **الدرس المطابق**. الروابط الدائمة تأخذ الصيغة `#b-L1-B04`.",
        "",
        '<div id="ux-resume-slot"></div>',
        "",
        '<div class="rt-card bm-toolbar" id="bm-toolbar">',
        '  <div class="bm-summary" id="bm-summary">الإنجاز: 0 / 78 · قيد المحاولة: 0 · عالق: 0</div>',
        '  <div class="bm-controls">',
        '    <input type="search" id="bm-search" class="bm-search" placeholder="ابحث بكود أو alias (مثل L1-B04 أو LSN-065)...">',
        '    <div class="bm-filters" role="group" aria-label="تصفية الحالة">',
        '      <button type="button" class="bm-filter is-active" data-bm-filter="all">الكل</button>',
        '      <button type="button" class="bm-filter" data-bm-filter="not_started">لم يبدأ</button>',
        '      <button type="button" class="bm-filter" data-bm-filter="attempting">محاولة</button>',
        '      <button type="button" class="bm-filter" data-bm-filter="stuck">عالق</button>',
        '      <button type="button" class="bm-filter" data-bm-filter="done">أُنجز</button>',
        "    </div>",
        "  </div>",
        '  <div class="bm-tools-row">',
        '    <button type="button" class="md-button" data-open-r4="true">فتح درج السجل (R4)</button>',
        '    <button type="button" class="md-button" data-ux-export>تصدير JSON</button>',
        '    <label class="md-button" for="ux-import-bm">استيراد JSON</label>',
        '    <input type="file" id="ux-import-bm" data-ux-import accept="application/json" hidden>',
        '    <span class="rt-muted" data-ux-backup-status></span>',
        "  </div>",
        "</div>",
        "",
        "## نواة `L5` المبكرة الإلزامية (أسبوع `1–2` قبل أي هدف حي)",
        "",
        "هذه الدروس الأربعة هي **الاستثناء الوحيد** الذي يُقرأ مقدمًا لحمايتك القانونية والعملية قبل لمس أي برنامج `VDP`:",
        "",
        '<div class="bm-table-wrap"><table class="bm-table">',
        "<thead><tr><th>الكود</th><th>الدور</th><th>الرابط والدرس</th><th>الحالة</th><th>المحاولات</th><th>إجراء</th></tr></thead>",
        "<tbody>",
    ]

    for name in EARLY_L5_NAMES:
        item = next(l for l in graph["lessons"] if l["slug"] == name)
        alias = item["alias"]
        note = EARLY_L5_NOTES[name]
        lines.append(
            f'<tr id="b-{alias}" class="bm-row" data-alias="{alias}" data-lsn="{item["lsn"]}" '
            f'data-level="{item["levelSlug"]}" data-lesson-url="../{item["lessonUrl"]}">'
            f'<td><a class="bm-anchor" href="#b-{alias}" title="رابط دائم"><code>{alias}</code></a><div class="bm-lsn-sub">{item["lsn"]}</div></td>'
            f"<td>{note}</td>"
            f'<td><a class="bm-lesson-link" data-bm-open-lesson="{alias}" href="../{item["lessonUrl"]}">{item["shortTitle"]}</a></td>'
            f'<td><span class="bm-status" data-bm-status>لم يبدأ</span></td>'
            f'<td><span class="bm-attempts" data-bm-attempts>0/3</span><div class="bm-date" data-bm-date>—</div></td>'
            f'<td class="bm-actions">'
            f'<button type="button" class="bm-btn bm-btn-log" data-bm-log="{alias}">سجّل</button>'
            f'<button type="button" class="bm-btn bm-btn-next" data-bm-next="{alias}">ابدأ 1/3</button>'
            f"</td></tr>"
        )

    lines.extend(["</tbody></table></div>", ""])

    for lvl_name in [
        "L0_foundations",
        "L1_core-web-vulns",
        "L2_advanced-web",
        "L3_api-security",
        "L4_advanced-research",
        "L5_bb-operations",
        "L6_capstones",
    ]:
        intro, target_fn = target_hints[lvl_name]
        heading = (
            "## `L5` المتبقية — التشغيل والتوسع (أيام `81–90`)"
            if lvl_name == "L5_bb-operations"
            else f"## {LEVEL_LABELS[lvl_name]}"
        )
        lines.extend([
            heading,
            "",
            intro,
            "",
            '<div class="bm-table-wrap"><table class="bm-table">',
            "<thead><tr><th>الكود</th><th>نقطة البداية</th><th>عند الاصطدام فقط</th><th>الحالة</th><th>المحاولات</th><th>إجراء وتالي</th></tr></thead>",
            "<tbody>",
        ])

        for item in graph["lessons"]:
            if item["levelSlug"] != lvl_name or item["isEarlyL5"]:
                continue
            alias = item["alias"]
            safe_title = item["title"].replace('"', "&quot;").replace("<", "&lt;").replace(">", "&gt;")
            ex_link = (
                f' · <a data-bm-open-lesson="{alias}" href="../{item["exercisesUrl"]}">التمارين</a>'
                if item["exercisesUrl"]
                else ""
            )
            lines.append(
                f'<tr id="b-{alias}" class="bm-row" data-alias="{alias}" data-lsn="{item["lsn"]}" '
                f'data-level="{lvl_name}" data-lesson-url="../{item["lessonUrl"]}">'
                f'<td><a class="bm-anchor" href="#b-{alias}" title="رابط دائم لهذا الصف"><code>{alias}</code></a></td>'
                f"<td>{target_fn(item)}</td>"
                f'<td><details class="blind-spoiler"><summary>??? اصطدمت — افتح الدرس</summary>'
                f'<a class="bm-lesson-link" data-bm-open-lesson="{alias}" href="../{item["lessonUrl"]}">{safe_title}</a>{ex_link}</details></td>'
                f'<td><span class="bm-status" data-bm-status>لم يبدأ</span></td>'
                f'<td><span class="bm-attempts" data-bm-attempts>0/3</span><div class="bm-date" data-bm-date>—</div></td>'
                f'<td class="bm-actions">'
                f'<button type="button" class="bm-btn bm-btn-log" data-bm-log="{alias}">سجّل</button>'
                f'<button type="button" class="bm-btn bm-btn-next" data-bm-next="{alias}">ابدأ 1/3</button>'
                f"</td></tr>"
            )

        lines.extend(["</tbody></table></div>", ""])

    lines.extend([
        "---",
        "",
        "## مصادر تعمّق وأنماط حقيقية عند الاصطدام (مرتّبة حسب الحاجة)",
        "- [دليل أدوات الصيد (Playbook)](../websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md) — `Autorize`, `Turbo Intruder`, `Param Miner`, `Collaborator`, `subfinder → httpx → nuclei`.",
        "- [مكتبة 54 تقريرًا مفصحًا عنه](../websec-bb-course/07_reference/disclosed-reports-library.md) — للمقارنة بعد كل محاولة عالقة (`3/3`).",
        "- [التخصصات الـ 12 وحالات الحافة](../websec-bb-course/07_reference/specializations-and-edge-cases.md) · [وحدة Stack 2026](../websec-bb-course/06_modern-stack-2026/README.md) · [مختبرات عقلية الباني](../websec-bb-course/02_labs/builder-labs/README.md).",
        "- [الأتمتة الهادئة وDelta Recon](../websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.md) · [حسابات السوق والـ AI](../websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.md) · [المجتمعات البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md).",
        "- [PortSwigger Research](https://portswigger.net/research) · [Mystery Labs](https://portswigger.net/web-security/) · [OWASP WSTG](https://owasp.org/projects/web-security-testing-guide) · [OWASP ASVS 5.0.0](https://asvs.owasp.org/).",
        "",
        "[:octicons-arrow-left-24: لوحة المسار الواقعي](index.md){ .md-button } [:material-shield-check-outline: بوابة الهدف الحي](live-gate-and-rules.md){ .md-button }",
        "",
    ])

    (out_dir / "blind-matrix.md").write_text("\n".join(lines), encoding="utf-8")


def build_nav() -> str:
    lines = ["nav:"]
    lines.append(nav_entry("الرئيسية", "index.md", 1))
    lines.append("  - \"المسار الواقعي (90 يومًا)\":")
    lines.append(nav_entry("لوحة المسار الواقعي والمؤقت", "realistic/index.md", 2))
    lines.append(nav_entry("المصفوفة العمياء (R2)", "realistic/blind-matrix.md", 2))
    lines.append(nav_entry("بوابة الهدف الحي والقواعد الست", "realistic/live-gate-and-rules.md", 2))
    lines.append(nav_entry("سجل الفشل والفرضيات (R4)", "realistic/failure-log.md", 2))

    lines.append("  - \"البدء والخريطة\":")
    for lbl, p in [
        ("ابدأ من هنا", "websec-bb-course/00_START_HERE.md"),
        ("خريطة الكورس", "websec-bb-course/COURSE_MAP.md"),
        ("معيار التخرج", "websec-bb-course/GRADUATION_STANDARD.md"),
        ("قاموس المصطلحات", "websec-bb-course/GLOSSARY.md"),
        ("تقرير التسليم النهائي", "websec-bb-course/DELIVERY_REPORT.md"),
    ]:
        lines.append(nav_entry(lbl, p, 2))

    lines.append("  - \"المنهج الدراسي (L0–L6)\":")
    lines.append("    - \"websec-bb-course/01_levels/index.md\"")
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
            short_title = re.sub(r"^الدرس\s+(LSN-\d+):\s*", r"\1 — ", lsn_title)
            base_rel = f"websec-bb-course/01_levels/{lvl_dir.name}/{lesson_dir.name}"
            lines.append(f"      - {yaml_str(short_title)}:")
            lines.append(nav_entry("الشرح", f"{base_rel}/lesson.md", 4))
            if (lesson_dir / "exercises.md").exists():
                lines.append(nav_entry("التمارين", f"{base_rel}/exercises.md", 4))
            if (lesson_dir / "self-check.md").exists():
                lines.append(nav_entry("الفحص الذاتي", f"{base_rel}/self-check.md", 4))
        # Append level's mandatory gate directly inside the level sidebar
        if lvl_dir.name in LEVEL_GATES:
            _, gate_title, gate_html = LEVEL_GATES[lvl_dir.name]
            gate_md = gate_html.replace(".html", ".md")
            lines.append(nav_entry(f"البوابة: {gate_title}", gate_md, 3))
        if lvl_dir.name == "L1_core-web-vulns":
            lines.append(nav_entry("تحدي ضوضاء: TeamDesk-Noisy", "websec-bb-course/03_assessments/practical/G-L1_NOISY_TeamDesk.md", 3))
        elif lvl_dir.name == "L2_advanced-web":
            lines.append(nav_entry("مختبرات عقلية الباني (4 مشاريع)", "websec-bb-course/02_labs/builder-labs/README.md", 3))
        elif lvl_dir.name == "L3_api-security":
            lines.append(nav_entry("وحدة Stack 2026 الحديثة", "websec-bb-course/06_modern-stack-2026/README.md", 3))
            lines.append(nav_entry("التخصصات الـ 12 وحالات الحافة", "websec-bb-course/07_reference/specializations-and-edge-cases.md", 3))
        elif lvl_dir.name == "L4_advanced-research":
            lines.append(nav_entry("الأتمتة الهادئة وDelta Recon", "websec-bb-course/06_recon-and-bb/quiet-automation-and-delta-recon.md", 3))
        elif lvl_dir.name == "L5_bb-operations":
            lines.append(nav_entry("حسابات السوق والـ AI والدعوات", "websec-bb-course/06_recon-and-bb/market-math-ai-and-private-programs.md", 3))
            lines.append(nav_entry("المجتمعات والتغذية الراجعة البشرية", "websec-bb-course/06_recon-and-bb/communities-and-peer-review.md", 3))

    lines.append("  - \"التخصصات وStack 2026\":")
    lines.append(nav_entry("التخصصات الـ 12 وحالات الحافة", "websec-bb-course/07_reference/specializations-and-edge-cases.md", 2))
    lines.append(nav_entry("وحدة Stack 2026 (RSC/Federation/SCIM/AI)", "websec-bb-course/06_modern-stack-2026/README.md", 2))
    lines.append(nav_entry("دليل أدوات الصيد (Playbook)", "websec-bb-course/07_reference/cheatsheets/hunting-toolkit-playbook.md", 2))
    lines.append(nav_entry("مكتبة 54 تقريرًا مفصحًا عنه", "websec-bb-course/07_reference/disclosed-reports-library.md", 2))
    lines.append(nav_entry("المجتمعات والتغذية الراجعة البشرية", "websec-bb-course/06_recon-and-bb/communities-and-peer-review.md", 2))

    lines.append("  - \"المختبرات\":")
    lines.append(nav_entry("سجل المختبرات", "websec-bb-course/02_labs/registry.md", 2))
    if (COURSE_SRC / "02_labs" / "builder-labs" / "README.md").exists():
        lines.append(nav_entry("مختبرات عقلية الباني (4 مشاريع)", "websec-bb-course/02_labs/builder-labs/README.md", 2))
    local_dir = COURSE_SRC / "02_labs" / "local"
    if local_dir.exists():
        lines.append("    - \"المختبرات المحلية (Docker)\":")
        for lab in sorted(p for p in local_dir.iterdir() if p.is_dir()):
            rb = lab / "runbook.md"
            if rb.exists():
                lbl = re.sub(r"^دليل تشغيل المختبر المحلي\s+", "", clean_heading(rb.read_text(encoding="utf-8"), lab.name))
                lines.append(nav_entry(lbl, f"websec-bb-course/02_labs/local/{lab.name}/runbook.md", 3))
    remote_dir = COURSE_SRC / "02_labs" / "remote"
    if remote_dir.exists():
        lines.append("    - \"المختبرات البعيدة والمكتبية\":")
        for lab in sorted(p for p in remote_dir.iterdir() if p.is_dir()):
            br = lab / "brief.md"
            if br.exists():
                lbl = re.sub(r"^موجز المختبر البعيد\s+", "", clean_heading(br.read_text(encoding="utf-8"), lab.name))
                lines.append(nav_entry(lbl, f"websec-bb-course/02_labs/remote/{lab.name}/brief.md", 3))

    lines.append("  - \"التقييمات والبوابات\":")
    for grp_title, grp_path, rel_prefix in [
        ("التقييم التشخيصي", COURSE_SRC / "03_assessments" / "diagnostic", "03_assessments/diagnostic"),
        ("معايير التصحيح (Rubrics)", COURSE_SRC / "03_assessments" / "rubrics", "03_assessments/rubrics"),
        ("اختبارات الوحدات (MOD-00..08)", COURSE_SRC / "03_assessments" / "module-tests", "03_assessments/module-tests"),
        ("بوابات المستويات (G-L0..G-L5)", COURSE_SRC / "03_assessments" / "gates", "03_assessments/gates"),
        ("تقييمات مشاريع التخرج", COURSE_SRC / "03_assessments" / "practical", "03_assessments/practical"),
    ]:
        if grp_path.exists():
            lines.append(f"    - {yaml_str(grp_title)}:")
            for f in sorted(grp_path.glob("*.md")):
                lbl = clean_heading(f.read_text(encoding="utf-8"), f.stem)
                lines.append(nav_entry(lbl, f"websec-bb-course/{rel_prefix}/{f.name}", 3))

    lines.append("  - \"مشاريع التخرج\":")
    cap_dir = COURSE_SRC / "05_capstones"
    for cap in sorted(p for p in cap_dir.iterdir() if p.is_dir()):
        readme = cap / "README.md"
        if readme.exists():
            lines.append(nav_entry(clean_heading(readme.read_text(encoding="utf-8"), cap.name), f"websec-bb-course/05_capstones/{cap.name}/README.md", 2))
        spec = cap / "spec-and-architecture.md"
        if spec.exists():
            lines.append(nav_entry("مواصفة RelayDesk المعمارية (CAP-02)", f"websec-bb-course/05_capstones/{cap.name}/spec-and-architecture.md", 2))

    lines.append("  - \"العمل الواقعي والقوالب\":")
    lines.append("    - \"أدلة Bug Bounty\":")
    for f in sorted((COURSE_SRC / "06_recon-and-bb").glob("*.md")):
        lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/06_recon-and-bb/{f.name}", 3))
    lines.append("    - \"القوالب الجاهزة\":")
    for f in sorted((COURSE_SRC / "08_templates").glob("*.md")):
        lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/08_templates/{f.name}", 3))

    lines.append("  - \"المراجع والجودة\":")
    lines.append("    - \"المراجع والخرائط\":")
    for f in sorted((COURSE_SRC / "07_reference").glob("*.md")):
        lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/07_reference/{f.name}", 3))
    if (COURSE_SRC / "07_reference" / "cheatsheets").exists():
        lines.append("    - \"أوراق الغش (Cheatsheets)\":")
        for f in sorted((COURSE_SRC / "07_reference" / "cheatsheets").glob("*.md")):
            lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/07_reference/cheatsheets/{f.name}", 3))
    lines.append("    - \"ضمان الجودة والأدلة\":")
    for f in sorted((COURSE_SRC / "09_qa").glob("*.md")):
        lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/09_qa/{f.name}", 3))

    if (ROOT / "README.md").exists():
        lines.append(nav_entry("دليل قنوات يوتيوب", "youtube-guide.md", 1))

    lines.append("  - \"الحلول المعزولة (بعد المحاولة فقط)\":")
    for f in sorted((COURSE_SRC / "04_solutions").glob("*.md")):
        lines.append(nav_entry(clean_heading(f.read_text(encoding="utf-8"), f.stem), f"websec-bb-course/04_solutions/{f.name}", 2))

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
  - javascripts/state.js
  - javascripts/nav-ux.js
  - javascripts/realistic.js
  - javascripts/checklists.js
  - javascripts/tour.js

{nav_yaml}"""
    MKDOCS_YML.write_text(config, encoding="utf-8")


def main() -> None:
    graph = build_course_graph()
    GRAPH_ASSET.parent.mkdir(parents=True, exist_ok=True)
    GRAPH_ASSET.write_text(json.dumps(graph, ensure_ascii=False, indent=2), encoding="utf-8")

    copy_tree()
    generate_levels_index(graph)
    generate_blind_matrix(graph)
    nav_yaml = build_nav()
    write_mkdocs_config(nav_yaml)

    md_count = sum(1 for _ in BUILD_DOCS.rglob("*.md"))
    print(f"Prepared {BUILD_DOCS.name}/ with {md_count} markdown files, {graph['totalLessons']} graph lessons, and wrote {MKDOCS_YML.name}.")


if __name__ == "__main__":
    main()
