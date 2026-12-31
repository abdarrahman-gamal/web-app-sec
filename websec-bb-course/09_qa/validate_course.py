#!/usr/bin/env python3
"""
Course QA validator for websec-bb-course (SYS-SPEC-WEBSEC-BB-1.0).
Checks:
1. YAML Front Matter presence and required keys on every .md file.
2. Valid status values (no 'draft' allowed at final delivery).
3. Unique IDs across markdown files and SOURCES.json.
4. Valid relative internal Markdown links (ignoring code blocks and external URLs).
5. Lesson depth floor: L0 >= 1200 words, L1-L6 >= 900 words, <= 2500 words.
6. >= 2 Mermaid diagrams or Markdown tables per lesson.
7. Presence of 'بعد هذا الدرس ستستطيع' in lesson.md.
8. Zero TODO / lorem ipsum placeholders.
9. Solution isolation check in exercises.md.
10. Source ID cross-check against 07_reference/SOURCES.json.
"""
import json
import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    print("ERROR: pyyaml is required.", file=sys.stderr)
    sys.exit(2)

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_FM_KEYS = {
    "id", "title", "level", "module", "prereqs",
    "concepts", "labs", "assessment", "sources", "status", "verified"
}
VALID_STATUSES = {"draft", "complete", "verified", "blocked", "manual_pull_required"}
LINK_RE = re.compile(r'\[[^\]]+\]\(([^)]+)\)')
FENCE_RE = re.compile(r'```.*?```', re.DOTALL)
FORBIDDEN_WORDS_RE = re.compile(r'\b(TODO|FIXME|TBD|lorem ipsum)\b', re.IGNORECASE)
ANTI_HUNTING_RE = re.compile(r'(دون كتابة حمولات هجومية|وليس الاكتفاء باجتياز شارة المختبر|لا يولّد الكورس حمولات هجومية)')
SOLUTION_MARKER_RE = re.compile(r'(##\s*الحل|##\s*الإجابة النموذجية|###\s*الحل)', re.IGNORECASE)


def strip_front_matter(text: str):
    if not text.startswith("---"):
        return None, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return None, text
    try:
        fm = yaml.safe_load(parts[1])
    except Exception as exc:
        return {"__error__": str(exc)}, parts[2]
    return fm if isinstance(fm, dict) else {"__error__": "non-dict"}, parts[2]


def count_words(body: str) -> int:
    # Remove code fences for pure prose+table counting? Keep reasonable count matching spec.
    cleaned = re.sub(r'[|#`*>\-]+', ' ', body)
    tokens = [t for t in cleaned.split() if re.search(r'[\w\u0600-\u06FF]', t)]
    return len(tokens)


def count_diagrams_and_tables(body: str) -> int:
    mermaids = len(re.findall(r'```mermaid\b', body))
    # Count markdown table separator lines (groups)
    tables = 0
    in_table = False
    for line in body.splitlines():
        if re.match(r'^\s*\|[\s:\-|]+\|\s*$', line):
            if not in_table:
                tables += 1
                in_table = True
        elif not line.strip().startswith("|"):
            in_table = False
    return mermaids + tables


def main():
    errors = []
    warnings = []
    seen_ids = {}
    lesson_stats = []

    sources_path = ROOT / "07_reference" / "SOURCES.json"
    source_ids = set()
    if sources_path.exists():
        data = json.loads(sources_path.read_text(encoding="utf-8"))
        for src in data.get("sources", []):
            sid = src.get("id")
            if sid in source_ids:
                errors.append(f"Duplicate source ID in SOURCES.json: {sid}")
            source_ids.add(sid)
            if str(src.get("url", "")).startswith("http://"):
                errors.append(f"Insecure http:// URL in SOURCES.json ({sid}): {src.get('url')}")
    else:
        errors.append("Missing 07_reference/SOURCES.json")

    md_files = sorted(ROOT.rglob("*.md"))
    for md in md_files:
        rel = md.relative_to(ROOT).as_posix()
        text = md.read_text(encoding="utf-8")
        fm, body = strip_front_matter(text)

        if fm is None:
            errors.append(f"[{rel}] Missing YAML front matter")
            continue
        if "__error__" in fm:
            errors.append(f"[{rel}] YAML parse error: {fm['__error__']}")
            continue

        missing = REQUIRED_FM_KEYS - set(fm.keys())
        if missing:
            errors.append(f"[{rel}] Missing front matter keys: {sorted(missing)}")

        fid = fm.get("id")
        if fid:
            if fid in seen_ids:
                errors.append(f"[{rel}] Duplicate ID {fid} (also in {seen_ids[fid]})")
            seen_ids[fid] = rel

        status = fm.get("status")
        if status not in VALID_STATUSES:
            errors.append(f"[{rel}] Invalid status: {status}")
        elif status == "draft":
            errors.append(f"[{rel}] Status is 'draft' (not allowed at delivery)")

        for sid in fm.get("sources", []) or []:
            if sid not in source_ids:
                errors.append(f"[{rel}] Unknown source ID: {sid}")

        # Strip code fences before forbidden/link/solution checks (avoid matching examples of templates/qa-log prose)
        body_no_code = FENCE_RE.sub("", body)
        if rel != "09_qa/gap-register.md" and rel != "09_qa/validate_course.py":
            m_forb = FORBIDDEN_WORDS_RE.search(body_no_code)
            if m_forb:
                errors.append(f"[{rel}] Forbidden placeholder found: '{m_forb.group(0)}'")
            m_ah = ANTI_HUNTING_RE.search(body_no_code)
            if m_ah:
                errors.append(f"[{rel}] Outdated anti-hunting constraint found: '{m_ah.group(0)}'")

        # Check relative links
        for target in LINK_RE.findall(body_no_code):
            t = target.strip()
            if not t or t.startswith(("http://", "https://", "mailto:", "#")):
                continue
            path_part = t.split("#", 1)[0]
            if not path_part:
                continue
            resolved = (md.parent / path_part).resolve()
            if not resolved.exists():
                errors.append(f"[{rel}] Broken relative link: {t}")

        # Lesson checks
        if md.name == "lesson.md":
            wc = count_words(body)
            dt = count_diagrams_and_tables(body)
            lvl = fm.get("level", 1)
            min_wc = 1200 if lvl == 0 else 900
            lesson_stats.append((rel, fid, wc, dt, min_wc))
            if wc < min_wc:
                errors.append(f"[{rel}] Word count {wc} < floor {min_wc}")
            if wc > 2500:
                warnings.append(f"[{rel}] Word count {wc} > recommended ceiling 2500")
            if dt < 2:
                errors.append(f"[{rel}] Diagrams+Tables count {dt} < 2")
            if "بعد هذا الدرس ستستطيع" not in body:
                errors.append(f"[{rel}] Missing required opening 'بعد هذا الدرس ستستطيع'")

        # Exercise solution isolation check
        if md.name == "exercises.md":
            if SOLUTION_MARKER_RE.search(body_no_code):
                errors.append(f"[{rel}] Possible solution heading inside exercises.md!")

    print(f"Scanned {len(md_files)} markdown files, {len(source_ids)} sources, {len(seen_ids)} unique IDs.")
    # Hunting-first coverage telemetry
    hunt_terms = ["Turbo Intruder", "Param Miner", "Collaborator", "Autorize", "subfinder", "Hacktivity", "Discord"]
    hunt_hits = {t: 0 for t in hunt_terms}
    for md in md_files:
        txt = md.read_text(encoding="utf-8")
        for t in hunt_terms:
            if t.lower() in txt.lower():
                hunt_hits[t] += 1
    print("Hunting-first coverage (files mentioning):", hunt_hits)
    l0_wcs = [wc for rel, fid, wc, dt, min_wc in lesson_stats if "L0_foundations" in rel]
    l2_wcs = [wc for rel, fid, wc, dt, min_wc in lesson_stats if "L2_advanced-web" in rel]
    l3_wcs = [wc for rel, fid, wc, dt, min_wc in lesson_stats if "L3_api-security" in rel]
    if l0_wcs and l2_wcs and l3_wcs:
        print(f"Depth ratio: L0 avg={sum(l0_wcs)//len(l0_wcs)}w, L2 avg={sum(l2_wcs)//len(l2_wcs)}w, L3 avg={sum(l3_wcs)//len(l3_wcs)}w")
    for rel, fid, wc, dt, min_wc in lesson_stats:
        print(f"  LESSON {fid} ({rel}): {wc} words (min {min_wc}), {dt} mermaid/tables")

    if warnings:
        print(f"\nWARNINGS ({len(warnings)}):")
        for w in warnings:
            print("  WARN:", w)

    if errors:
        print(f"\nERRORS ({len(errors)}):")
        for e in errors:
            print("  ERR:", e)
        sys.exit(1)

    print("\nALL CHECKS PASSED.")


if __name__ == "__main__":
    main()
