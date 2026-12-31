---
id: BLD-000
title: Builder Deficit Labs (Build, Wait 7 Days, Attack Blind, Fix, Compare)
level: 2
module: LAB
prereqs: [LSN-008, LSN-016, LSN-028, LSN-029, LSN-030]
concepts: [builder-mindset, flask, sqlite, rbac, race-conditions, webhooks, oauth, pytest]
labs: [LAB-003, LAB-017]
assessment: ASM-003
sources: [SRC-0009, SRC-0025, SRC-0033, SRC-0038, SRC-0072]
status: complete
verified: 2026-12-31
---

# مختبرات «عقلية الباني» (`Builder Labs` — `4` مشاريع مصغّرة)

أسرع صائدي الثغرات اكتشافًا للخلل هم من **بنَوا الميزة بأنفسهم يومًا**، فيعرفون بالحدس أين يختصر المطور الطريق. الهدف هنا ليس بناء منصة `Kubernetes` في أسابيع، بل **4 ميزات صغيرة (`2–4 ساعات` لكل ميزة بـ `Python/Flask/SQLite` محليًا على `127.0.0.1`)**.

## الحلقة الإلزامية لكل مختبر
```mermaid
flowchart LR
    B["1. ابنِ الميزة (2–4 ساعات)"] --> W["2. انتظر 7 أيام (لكسر انحياز الباني!)"]
    W --> A["3. هاجم نسختك عمياء في Burp"]
    A --> F["4. أصلح السبب الجذري"]
    F --> T["5. شغّل اختبارات القبول (pytest)"]
```

---

## المختبر 1 — `Multi-Tenant Invoices + RBAC + Invite Flow`
- **ما تبنيه:**
  - 3 جداول SQLite: `orgs(id, name)`, `users(id, email, org_id, role)`, `invoices(id, org_id, amount_cents, internal_note)`.
  - 4 مسارات: `POST /login`, `GET /invoices/<id>`, `POST /invites`, `POST /invites/accept`, و`POST /invoices/bulk-export`.
- **تحديات الهجوم الأعمى بعد 7 أيام:**
  1. هل يستطيع `Member` في `Org A` قراءة فاتورة `Org B` عبر `/invoices/<id>` أو `/invoices/bulk-export`؟
  2. هل يستطيع `Member` تمرير `role=admin` في `POST /invites/accept`؟
  3. هل يبقى الرمز صالحًا بعد إزالة المستخدم من `Org A`؟
- **اختبار القبول (`pytest`):** تمرير `tenant_b_token` لمسار `Org A` الفردي والجماعي يعيد `403/404`، ورفض `role` القادم من العميل، وظهور `internal_note` فقط لـ `Admin`.

## المختبر 2 — `Coupons + Wallet + Idempotent Checkout`
- **ما تبنيه:**
  - جداول `wallets(user_id, balance_cents)`, `coupons(code, discount_cents, used)`, `redemptions(id, user_id, coupon_code)`, `orders(id, user_id, total_cents, status)`.
  - مسار `POST /checkout` ومسار `POST /coupons/apply` (اجعل نسخة أولى فيها `SELECT → time.sleep(0.05) → UPDATE` لترى التسابق بعينك محليًا!).
- **تحديات الهجوم الأعمى بعد 7 أيام:**
  1. أرسل **10 طلبات متوازية** عبر `Burp Repeater -> Send group in parallel` (أو `Turbo Intruder`) لاستخدام قسيمة مرة واحدة — كم مرة طُبّقت؟
  2. جرّب `quantity = -1` و`quantity = 0` وتطبيق القسيمة ثم حذف عنصر لكسر الحد الأدنى!
- **اختبار القبول (`pytest`):** تطبيق القسيمة **مرة واحدة فقط** عند التوازي (`UNIQUE(user_id, coupon_code)` + `Atomic UPDATE`)، ورفض أي `quantity < 1` وإعادة حساب الإجمالي خادميًا بـ `int` (سنتات).

## المختبر 3 — `File Upload + Presigned Export + Webhook Receiver`
- **ما تبنيه:**
  - `POST /upload` (حفظ ملف مرفق) + `GET /download?file=...` + `POST /webhooks/test` (جلب `target_url`).
- **تحديات الهجوم الأعمى بعد 7 أيام:**
  1. جرّب رفع ملف `.html` و`.svg` ثم افتحه في المتصفح — هل ينفّذ `JS` على نفس الأصل؟
  2. جرّب `../` و`%2e%2e%2f` في `file=` على `127.0.0.1`.
  3. جرّب `http://127.0.0.1:<port>/secret` و`http://[::1]:<port>` ورابطًا يعيد `302` إلى `127.0.0.1` ضد `webhooks/test`.
- **اختبار القبول (`pytest`):** حفظ الملف باسم `UUID` خارج مجلد الويب + `Content-Disposition: attachment` + `X-Content-Type-Options: nosniff` + فحص `realpath` داخل جذر التخزين + حظر `ip_address.is_private/is_loopback/is_link_local` بعد حل `DNS` مع تعطيل `allow_redirects`.

## المختبر 4 — `Minimal OAuth / Session Flow`
- **ما تبنيه:**
  - محاكاة محلية من تطبيقين (`client:8091`, `idp:8092`): `/authorize`, `/callback`, `/token`, `/link-account`, `/logout`.
- **تحديات الهجوم الأعمى بعد 7 أيام:**
  1. جرّب حذف أو تبديل `state` في `/callback` و`/link-account`.
  2. جرّب `redirect_uri=http://127.0.0.1:8091.evil.invalid` أو مسار `..;/`.
  3. جرّب استبدال `code` دون `code_verifier` أو إعادة استخدام `code` مرتين (`Race`!).
  4. تحقّق من بقاء `session` قديمة فعالة بعد `logout` أو تغيير كلمة المرور.
- **اختبار القبول (`pytest`):** مطابقة `redirect_uri` حرفيًا (`===`)، رفض غياب/عدم تطابق `state`، فرض `PKCE S256`، استهلاك `code` ذريًا مرة واحدة فقط، وكوكيز تحمل `HttpOnly; SameSite=Lax; Path=/`.

## ملف الهيكل السريع (`starter_skeleton.py`) للبدء خلال 5 دقائق
انسخ الملف التالي وابدأ بالمختبر 1 (بلا أي تبعيات ثقيلة: `pip install flask pytest`):

```python
import sqlite3
from flask import Flask, g, jsonify, request

app = Flask(__name__)
DB_PATH = "builder_lab.sqlite3"

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db

@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()

@app.get("/health")
def health():
    return jsonify({"ok": True})

# أضف هنا جداول ومسارات المختبر الذي تبنيه...
if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5055, debug=False)
```
