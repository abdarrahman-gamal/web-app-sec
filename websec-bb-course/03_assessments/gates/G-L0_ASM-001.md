---
id: ASM-001
title: Level 0 Practical Gate Assessment (G-L0)
level: 0
module: MOD-00
prereqs: [LSN-001, LSN-002, LSN-003, LSN-004, LSN-005, LSN-006, LSN-007, LSN-008, LSN-009, LSN-010, LSN-011, LSN-012]
concepts: [gate-assessment, foundations, rubric-0-18, transfer-questions]
labs: [LAB-001, LAB-002, LAB-003]
assessment: ASM-001
sources: [SRC-0001, SRC-0006, SRC-0010, SRC-0018, SRC-0025, SRC-0029, SRC-0033, SRC-0050]
status: complete
verified: 2026-12-30
---

# بوابة المستوى صفر (`G-L0` — `ASM-001`)

تُقيس هذه البوابة **قدرتك العملية على دمج مفاهيم `L0` الاثني عشر على هدف غير مألوف**. لا يمكن اجتيازها بالحفظ؛ إذ تعتمد 100% على التحليل المعماري وتتبّع السبب الجذري وتصميم الإصلاح.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (النجاح: `>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-001.md](../../04_solutions/SOL-ASM-001.md) — لا تفتحها قبل إتمام إجابتك كاملةً.

## السيناريو الجديد (هدف غير مألوف: تطبيق `NotesCloud` تدريبي)

لنفترض أنك تراجع التصميم والكود المصدري لموقع تدريب محلي جديد (`NotesCloud`) مكوّن من:
- واجهة `SPA` على `https://notes.lab.invalid/app` وواجهة مدونة مجتمعية يكتب فيها المستخدمون على `https://notes.lab.invalid/blog`.
- خادم خلفي `Flask` خلف `CDN` و`Reverse Proxy` يستضيف المقطع التالي:

```python
@app.get("/api/v1/notes/<int:note_id>")
def read_note(note_id):
    token = request.cookies.get("session_b64")
    # مثال لقيمة الكوكي: base64({"uid": 7, "role": "user"}) بلا توقيع
    claims = json.loads(base64.b64decode(token).decode("utf-8"))
    row = db.execute(f"SELECT * FROM notes WHERE id = {note_id}").fetchone()
    return jsonify(dict(row)), 200, {"Cache-Control": "public, max-age=300"}

@app.post("/api/v1/preview")
def fetch_preview():
    url = request.json.get("url", "")
    if "127.0.0.1" in url:
        return {"error": "blocked"}, 400
    return {"content": http_get_text(url)}
```

كما يعرض ملف `docker-compose.yml` للمختبر المنفذ `"5000:5000"`، ويعرض متصفح الواجهة اسم الملاحظة عبر `element.innerHTML = noteTitle`.

## المهام المطلوبة للتقييم (تغطي أبعاد `RUBRIC-PRACTICAL-01` الستة)

1. **الاكتشاف والسبب الجذري (استخرج 6 عيوب مستقلة على الأقل):**
   اربط كل عيب بالدرس الذي تعلّمته في `L0` (`LSN-001`–`LSN-012`)، وحدد `Source` و`Sink` (أو الضابط الغائب) و`Root Cause`.
2. **سؤال نقلي — `SOP` والتخزين:**
   ماذا يحدث لو وقعت ثغرة `XSS` داخل مسار `/blog`؟ وما تأثير ذلك على جلسة `/app` حتى لو كانت الكوكي `HttpOnly`؟
3. **سؤال نقلي — السلامة وإعادة الإنتاج الآمنة:**
   اكتب خطوات تحقق غير مُدمّرة (مقتصرة على حسابين تجريبيين مملوكين لك داخل `127.0.0.1`) لإثبات مشكلة التفويض في `/api/v1/notes/<note_id>`، واذكر 3 عناصر يجب تنقيحها قبل حفظ التقرير.
4. **بناء التقرير والإصلاح (`Remediation & Retest`):**
   اكتب تقريرًا مختصرًا بصيغة [report.md](../../08_templates/report.md) لأخطر عيبين معًا، يضم: تقييمًا منطقيًا دون تضخيم، وإصلاحًا معماريًا كاملًا لكل عيب من العيوب الستة، وخطوات `Retest` قابلة للقياس.
5. **تهيئة بيئة الفحص:**
   اكتب تعديل `docker-compose.yml` المطلوب لحصر المختبر محليًا، وحدد أين تثبّت شهادة `CA` الخاصة بـ `Burp`/`Caido`.

## قرار الانتقال إلى المستوى `L1`

سجّل درجتك الذاتية الصادقة (من 18) وأدنى بُعد في نسختك من [progress-log.md](../../08_templates/progress-log.md). لا تنتقل إلى `L1` إلا إذا حققت `>= 14/18` ولا يوجد بُعد `< 2`.
