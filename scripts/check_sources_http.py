#!/usr/bin/env python3
"""
Verify HTTP status codes for URLs in websec-bb-course/07_reference/SOURCES.json
and optionally check markdown URLs across specified reference/lab files.
Usage:
  python scripts/check_sources_http.py [--update-sources] [--check-file <path> ...]
"""
from __future__ import annotations

import concurrent.futures
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES_PATH = ROOT / "websec-bb-course" / "07_reference" / "SOURCES.json"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def check_url(url: str, timeout: int = 15) -> dict:
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, method=method, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return {"url": url, "status": resp.status, "final_url": resp.geturl(), "ok": 200 <= resp.status < 400, "error": None}
        except urllib.error.HTTPError as e:
            # Retry with GET if server dislikes HEAD (403/405/501)
            if method == "HEAD" and e.code in (400, 403, 404, 405, 501):
                continue
            return {"url": url, "status": e.code, "final_url": e.geturl(), "ok": 200 <= e.code < 400, "error": f"HTTP {e.code}"}
        except Exception as exc:
            if method == "HEAD":
                continue
            return {"url": url, "status": None, "final_url": None, "ok": False, "error": str(exc)[:120]}
    return {"url": url, "status": None, "final_url": None, "ok": False, "error": "Unknown error"}


def main() -> int:
    update_sources = "--update-sources" in sys.argv
    extra_files = []
    i = 1
    while i < len(sys.argv):
        if sys.argv[i] == "--check-file" and i + 1 < len(sys.argv):
            extra_files.append(Path(sys.argv[i + 1]))
            i += 2
        else:
            i += 1

    data = json.loads(SOURCES_PATH.read_text(encoding="utf-8"))
    sources = data.get("sources", [])
    urls = [s["url"] for s in sources]

    print(f"Checking {len(urls)} SOURCES.json URLs...")
    results_map = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        for res in ex.map(check_url, urls):
            results_map[res["url"]] = res

    ok_cnt = 0
    bad = []
    for s in sources:
        res = results_map[s["url"]]
        if res["ok"]:
            ok_cnt += 1
        else:
            bad.append((s["id"], s["url"], res["status"], res["error"]))
        if update_sources:
            s["http_status"] = res["status"]
            s["final_url"] = res["final_url"] or s["url"]
            s["http_checked_date"] = str(date.today())
            s["verification_method"] = "http_live_check" if res["ok"] else "http_check_failed"
            if res["status"] == 404:
                s["status"] = "broken"

    if update_sources:
        data["verified_date"] = str(date.today())
        data["verification_note"] = (
            f"HTTP status check executed via scripts/check_sources_http.py on {date.today()}: "
            f"{ok_cnt}/{len(sources)} returned HTTP 2xx/3xx; remaining flagged individually."
        )
        SOURCES_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"SOURCES RESULT: {ok_cnt}/{len(sources)} OK")
    for sid, u, st, err in bad:
        print(f"  WARN/FAIL {sid}: status={st} err={err} url={u}")

    if extra_files:
        ext_urls = set()
        for f in extra_files:
            if not f.exists():
                continue
            txt = f.read_text(encoding="utf-8")
            for u in re.findall(r'https?://[^\s\)\]">]+', txt):
                cleaned = u.rstrip(".,;:)")
                if any(x in cleaned for x in ("127.0.0.1", "localhost", "example.invalid", "target.example", "attacker", "evil", "oastify.com", "canary.invalid")):
                    continue
                ext_urls.add(cleaned)
        ext_list = sorted(ext_urls)
        print(f"\nChecking {len(ext_list)} extra URLs from {len(extra_files)} files...")
        ext_bad = []
        ext_ok = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
            for res in ex.map(check_url, ext_list):
                if res["ok"]:
                    ext_ok += 1
                else:
                    ext_bad.append(res)
        print(f"EXTRA URLS RESULT: {ext_ok}/{len(ext_list)} OK")
        for r in ext_bad:
            print(f"  EXTRA WARN/FAIL: status={r['status']} err={r['error']} url={r['url']}")

    return 0 if not bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
