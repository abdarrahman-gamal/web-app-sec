---
id: ASM-002-NOISY
title: TeamDesk-Noisy Blind Assessment (False Positives, 200 OK Traps, and Negative Testing)
level: 1
module: MOD-01
prereqs: [ASM-002, LSN-016, LSN-017, LSN-018, LSN-028]
concepts: [noisy-sample, false-positives, negative-testing, blind-hunting, triage-discipline]
labs: [LAB-003, LAB-005]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0038, SRC-0060]
status: complete
verified: 2026-12-31
---

# التحدي الأعمى المشوّش: `TeamDesk-Noisy` (بعد `TeamDesk` التأسيسي)

في بوابة [G-L1_ASM-002.md](../gates/G-L1_ASM-002.md) تدرّبت على **عينة تمهيدية نظيفة (`TeamDesk`)**. الآن ستواجه الواقع: **5 مسارات متشابهة** وسط كود سليم وضوضاء، **أغلبها آمن أو إنذار كاذب (`False Positive`)**، ومكوّن واحد مصاب فعلًا مخبّأ بين الأسطر، ومكوّن آخر **خالٍ تمامًا من أي ثغرة (`Negative Testing`)**!

> **قاعدة صارمة:** لا تكتب أي تقرير `N/A`! كل مسار تضعه في خانة «ثغرة مؤكدة» وهو سليم يُنقص درجتك فورًا في `Discovery`.
> لا تفتح [SOL-NOISY-TeamDesk.md](../../04_solutions/SOL-NOISY-TeamDesk.md) قبل إكمال جدول قراراتك.

## المقتطفات الخمسة للمراجعة (`A`–`E`)

### المسار `A` — `GET /api/v2/orgs/<int:org_id>/invoices/<int:inv_id>`
```python
@app.get("/api/v2/orgs/<int:org_id>/invoices/<int:inv_id>")
@require_auth
def get_invoice(org_id, inv_id):
    if g.user.org_id != org_id:
        return jsonify({"ok": False, "error": "forbidden"}), 200  # HTTP 200 خادع!
    row = db.execute(
        "SELECT id, number, total_cents, status FROM invoices WHERE id = ? AND org_id = ?",
        (inv_id, g.user.org_id),
    ).fetchone()
    if not row:
        return jsonify({"ok": False, "error": "not_found"}), 200
    return jsonify({"ok": True, "data": dict(row)}), 200
```

### المسار `B` — `GET /api/v2/tickets/search`
```python
ALLOWED_SORTS = {"created": "created_at", "priority": "priority", "status": "status"}

@app.get("/api/v2/tickets/search")
@require_auth
def search_tickets():
    q = request.args.get("q", "").strip()[:80]
    sort_key = ALLOWED_SORTS.get(request.args.get("sort", "created"), "created_at")
    direction = request.args.get("dir", "DESC")
    if direction.upper() not in ("ASC", "DESC"):
        direction = "DESC"
    rows = db.execute(
        f"SELECT id, title, status FROM tickets WHERE org_id = ? AND title LIKE ? ORDER BY {sort_key} {direction}",
        (g.user.org_id, f"%{q}%"),
    ).fetchall()
    return jsonify({"items": [dict(r) for r in rows]})
```

### المسار `C` — `POST /api/v2/attachments/export`
```python
@app.post("/api/v2/attachments/export")
@require_auth
def export_attachments():
    data = request.get_json(force=True)
    att_ids = data.get("ids", [])
    if not isinstance(att_ids, list) or not att_ids or len(att_ids) > 20:
        return jsonify({"error": "invalid_ids"}), 400
    if not all(isinstance(i, int) for i in att_ids):
        return jsonify({"error": "invalid_ids"}), 400
    # يتحقق فقط من أول عنصر لضمان سرعة الاستجابة!
    first = db.execute("SELECT org_id FROM attachments WHERE id = ?", (att_ids[0],)).fetchone()
    if not first or first["org_id"] != g.user.org_id:
        return jsonify({"error": "forbidden"}), 403
    placeholders = ",".join("?" for _ in att_ids)
    rows = db.execute(
        f"SELECT id, filename, storage_key, mime_type FROM attachments WHERE id IN ({placeholders})",
        att_ids,
    ).fetchall()
    return jsonify({"files": [dict(r) for r in rows]})
```

### المسار `D` — `GET /api/v2/profile/preview`
```python
@app.get("/api/v2/profile/preview")
@require_auth
def preview_bio():
    # المستخدم يكتب نبذته؛ التطبيق يعيدها كما هي داخل JSON ثم يرسمها في React: <div>{bio}</div>
    bio = request.args.get("bio", "")
    resp = jsonify({"bio": bio, "rendered_by": "react-text-node"})
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; object-src 'none'"
    return resp
```

### المسار `E` — حركة `Burp HTTP` غامضة (`Symptom → Hypothesis`)
طلب `user_b` للحصول على تذكرة `user_a` أعاد:
```http
HTTP/1.1 200 OK
Content-Type: application/json
X-Request-Id: req-9f18a2
Date: Wed, 31 Dec 2026 14:20:03 GMT
Content-Length: 49

{"ok":false,"error":"OWNER_MISMATCH","data":null}
```
وعند طلب معرّف غير موجود أصلًا (`999999`) أعاد:
```http
HTTP/1.1 200 OK
Content-Type: application/json
X-Request-Id: req-2b71c4
Date: Wed, 31 Dec 2026 14:20:08 GMT
Content-Length: 44

{"ok":false,"error":"NOT_FOUND","data":null}
```

## المطلوب منك
1. صنّف كل مسار (`A`–`E`) إلى واحدة من ثلاث حالات فقط: **`ثغرة حقيقية قابلة للتبليغ`** · **`ملاحظة منخفضة / Oracle غير مضخّمة`** · **`آمن / False Positive`**.
2. للمسار المصاب فعلًا: اكتب **طلب `HTTP` خامًا لإعادة الإنتاج** بين `Org A` و`Org B` + تقدير `CVSS/VRT` مبرّرًا.
3. للمسار الخادع في `A` و`B` و`D`: اشرح **لماذا يقع فيه المبتدئ** ويرسل `N/A`!
