---
id: CAP-02-SPEC
title: RelayDesk Bespoke Target Neutral Architecture Specification
level: 6
module: MOD-08
prereqs: [LSN-077]
concepts: [cap-02, architecture-review, multi-family-audit, neutral-spec]
labs: [LAB-019]
assessment: ASM-007
sources: [SRC-0025, SRC-0026, SRC-0027]
status: complete
verified: 2026-12-31
---

# مواصفة الهدف غير المألوف: منصة `RelayDesk` (`CAP-02`)

`RelayDesk` منصة افتراضية لإدارة تذاكر الدعم والفواتير والتكاملات لعدة شركات (`Multi-Tenant SaaS`). أمامك **مقتطفات التصميم ووثيقة المنتج كما يكتبها فريق الهندسة عادةً** (بلا أي إشارة لموضع الخلل!). مهمتك مراجعة **المكوّنات الـ `12`** لاستخراج **`≥ 10` عائلات عيوب أمنية**، وتحديد **سلسلة واقعية واحدة تربط عيبَين**، واستبعاد ملاحظة خلفية لا تضيف أثرًا.

> **تنويه:** لا تفتح [SOL-ASM-007.md](../../04_solutions/SOL-ASM-007.md) حتى تنهي جدول تغطيتك وتقاريرك.

## الأدوار والصلاحيات المعلنة
- `Visitor`: غير مسجل (الوصول لصفحات المساعدة وتسجيل الدخول فقط).
- `Member`: موظف في شركة `Tenant A` (الوصول لتذاكر ومرفقات شركته فقط، دون صلاحية الفوترة أو إدارة الأعضاء).
- `Admin`: مدير `Tenant A` (إدارة أعضاء شركته وفواتيرها فقط — دون صلاحية الوصول لبيانات `Tenant B`).

## المكوّنات والمسارات الـ `12` تحت المراجعة (`Review Surface` — صياغة محايدة)

1. **`GET /api/v2/invoices/{invoice_id}`**
   ```javascript
   app.get("/api/v2/invoices/:invoice_id", requireAuth, async (req, res) => {
     const inv = await Invoice.findById(req.params.invoice_id);
     if (!inv) return res.status(404).json({ error: "not_found" });
     res.json(inv);
   });
   ```
2. **`PATCH /api/v2/users/me`**
   ```javascript
   app.patch("/api/v2/users/me", requireAuth, async (req, res) => {
     const updated = await User.update(req.session.userId, req.body);
     res.json({ ok: true, user: updated });
   });
   ```
3. **`POST /api/auth/login` وخدمة `JWT`**
   ```javascript
   const JWT_SECRET = process.env.APP_SECRET || "relaydesk-dev-2026";
   function verifyToken(tok) {
     const header = JSON.parse(Buffer.from(tok.split(".")[0], "base64url"));
     return jwt.verify(tok, JWT_SECRET, { algorithms: [header.alg] });
   }
   ```
4. **`POST /api/v2/credits/apply`**
   ```javascript
   app.post("/api/v2/credits/apply", requireAuth, async (req, res) => {
     const c = await Coupon.findOne({ code: req.body.code });
     if (!c || c.used) return res.status(400).json({ error: "invalid_coupon" });
     await billingService.addCredit(req.session.userId, c.amount);
     c.used = true;
     await c.save();
     res.json({ ok: true });
   });
   ```
5. **`GET /api/v2/search?q=...`**
   ```javascript
   app.get("/api/v2/search", requireAuth, async (req, res) => {
     const q = req.query.q || "";
     const rows = await db.raw("SELECT id, subject FROM tickets WHERE subject LIKE '%" + q + "%'");
     res.json({ items: rows });
   });
   ```
6. **`GET /api/v2/attachments/download?file=...`**
   ```javascript
   app.get("/api/v2/attachments/download", requireAuth, (req, res) => {
     const target = "/srv/uploads/" + req.query.file;
     res.sendFile(target);
   });
   ```
7. **`POST /api/v2/webhooks/test`**
   ```javascript
   app.post("/api/v2/webhooks/test", requireAuth, async (req, res) => {
     const r = await fetch(req.body.target_url, { redirect: "follow" });
     const snippet = (await r.text()).slice(0, 400);
     res.json({ status: r.status, preview: snippet });
   });
   ```
8. **تهيئة `CORS` و`Session Cookie`**
   ```javascript
   app.use((req, res, next) => {
     if (req.headers.origin) {
       res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
       res.setHeader("Access-Control-Allow-Credentials", "true");
     }
     next();
   });
   app.use(session({ name: "rd_sid", cookie: { secure: true } }));
   ```
9. **قاعدة `CDN / Reverse Proxy` لمسار `/api/v2/profile`**
   ```nginx
   location ~* \.(css|js|png|ico)$ {
     proxy_pass http://app_upstream;
     proxy_ignore_headers Cache-Control Set-Cookie;
     proxy_cache shared_edge;
     proxy_cache_valid 200 10m;
   }
   ```
   *(يطابق موجّه `Express` المسار `/api/v2/profile*` ويعيد بيانات الملف الشخصي للمستخدم الحالي مع `Cache-Control: private`.)*
10. **تصدير التقارير (`POST /api/v2/exports/csv`) والتحقق من `OTP`**
    ```javascript
    const hits = new Map();
    function rateLimit(req, res, next) {
      const key = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
      const count = (hits.get(key) || 0) + 1;
      hits.set(key, count);
      if (count > 20) return res.status(429).end();
      next();
    }
    ```
11. **مسار تكامل داخلي مكتشف في حزمة الواجهة: `POST /api/v1/invites/accept`**
    ```javascript
    app.post("/api/v1/invites/accept", requireAuth, async (req, res) => {
      const { org_id, role, invite_code } = req.body;
      const invite = await Invite.findOne({ code: invite_code });
      if (!invite) return res.status(404).end();
      await Membership.create({ userId: req.session.userId, orgId: org_id, role });
      res.json({ ok: true });
    });
    ```
12. **مراقب الرسائل في صفحة تكامل الدفع (`/integrations/embed`)**
    ```javascript
    window.addEventListener("message", (event) => {
      const box = document.getElementById("integration-status");
      box.innerHTML = event.data.message || "";
    });
    ```

## المخرجات المطلوبة (معيار موحّد: `12` مكوّنًا / `≥ 10` عائلات / `سلسلة عيبَين`)
1. جدول تغطية يربط كل مكوّن من المكوّنات الـ `12` بالعائلة الأمنية العليا (`OWASP Web/API`) + **تحديد أي حالة قد تكون ملاحظة خلفية منخفضة أو تحتاج شرطًا إضافيًا**.
2. صياغة **6 تقارير** بصيغة [report.md](../../08_templates/report.md) تشمل خطوات التحقق وطلبات `HTTP` الخام الافتراضية التي ستختبرها لو شُغّل التطبيق.
3. تحديد **سلسلة واقعية واحدة** تربط عيبَين من الـ `12` مع توضيح كيف يغذّي مخرج الأول مدخل الثاني.
