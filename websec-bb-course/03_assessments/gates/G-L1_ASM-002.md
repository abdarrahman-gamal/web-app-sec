---
id: ASM-002
title: Level 1 Practical Gate Assessment (G-L1)
level: 1
module: MOD-01
prereqs: [LSN-013, LSN-014, LSN-015, LSN-016, LSN-017, LSN-018, LSN-019, LSN-020, LSN-021, LSN-022, LSN-023, LSN-024, LSN-025, LSN-026, LSN-027, LSN-028]
concepts: [gate-assessment, core-web-vulns, rubric-0-18, transfer-questions]
labs: [LAB-003, LAB-004, LAB-005, LAB-006, LAB-007, LAB-008, LAB-009]
assessment: ASM-002
sources: [SRC-0011, SRC-0023, SRC-0025, SRC-0029, SRC-0030, SRC-0033, SRC-0034, SRC-0035, SRC-0042, SRC-0043]
status: complete
verified: 2026-12-30
---

# بوابة المستوى الأول (`G-L1` — `ASM-002`)

تُقيس هذه البوابة قدرتك العملية على تحليل **هدف غير مألوف (`TeamDesk`)** يجمع بين ثغرات `MOD-01` و`MOD-02` و`MOD-03` معًا، واقتراح خطوات تحقق آمنة وتقارير دقيقة وإصلاحات معمارية قابلة للقياس.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-002.md](../../04_solutions/SOL-ASM-002.md).

## السيناريو الجديد (هدف تدريبي غير مألوف: `TeamDesk`)

تراجع الكود وتهيئة الـ `HTTP` لمنصة تذاكر داخلية مصرح لك بدراستها:

```python
@app.get("/api/orgs/<int:org_id>/tickets/<int:ticket_id>")
def view_ticket(org_id, ticket_id):
    hdr = jwt.get_unverified_header(request.cookies.get("jwt"))
    claims = jwt.decode(request.cookies.get("jwt"), PUB_KEY, algorithms=[hdr["alg"]])
    if not is_member(claims["sub"], org_id):
        return {"error": "forbidden"}, 403
    row = db.execute(f"SELECT id, subject, body FROM tickets WHERE id = {ticket_id}").fetchone()
    return jsonify(dict(row))

@app.post("/api/tickets/upload")
def upload_avatar():
    f = request.files["file"]
    # Allowed: png, jpg, svg; saved to /var/www/uploads/{f.filename}
    f.save(os.path.join("/var/www/uploads", f.filename))
    return {"url": f"/uploads/{f.filename}"}

@app.post("/api/tickets/export")
def export_note():
    tpl = request.json.get("header_tpl", "<h1>Ticket</h1>")
    return render_template_string(tpl)
```

كما تتضمن المنصة:
- استجابة `CORS` تعكس أي `Origin` مع `Access-Control-Allow-Credentials: true` وكوكي تحمل `SameSite=None; Secure; HttpOnly`.
- مسار `GET /redirect?next=...` يقبل أي رابط يبدأ بـ `/`.
- مسار `POST /api/webhooks/test` يجلب `url` عبر `requests.get(url, allow_redirects=True)` بعد منع كلمة `"localhost"` فقط.

## المهام المطلوبة

1. **استخراج الأسباب الجذرية (≥ 7 عيوب مستقلة):**
   حدّد كل عيب في `TeamDesk`، واربطه بالدرس المقابل (`LSN-013`–`LSN-028`) وبمعرّف `CWE`/تصنيف `OWASP` المناسب إن وجد، واشرح الـ `Root Cause`.
2. **سؤال نقلي — الأولويات والأثر الواقعي:**
   أي عيب من هذه العيوب يُصنَّف عادةً `Low/Informative` وحده، وأيها يصعد لـ `High/Critical` عند توفر الشروط المسبقة أو ربطه بغيره؟ علّل إجابتك.
3. **سؤال نقلي — التحقق الآمن والتنقيح:**
   اكتب خطة تحقق غير مُدمّرة تقتصر على حسابين تجريبيين مملوكين لك وبيئة `127.0.0.1` فقط، وحدد ما يجب تنقيحه قبل تسليم التقرير.
4. **الإصلاح المعماري وخطة `Retest`:**
   قدّم إصلاحًا جذريًا محددًا لكل من العيوب السبعة، مع اختبار `Retest` واحد قابل للقياس لكل إصلاح.

**قرار الانتقال إلى `L2`:** لا تنتقل حتى تسجل `>= 14/18` في `TeamDesk`، ثم **تُنهي تحدّي الضوضاء التالي مباشرةً:** **[`TeamDesk-Noisy`](../practical/G-L1_NOISY_TeamDesk.md)** لفرز الإنذارات الكاذبة واستجابات `200 OK` الخادعة و`Negative Testing` قبل لمس أي برنامج `VDP` حي.
