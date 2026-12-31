---
id: BB-008
title: Quiet Custom Automation, JS Diffing, and Delta Recon
level: 4
module: MOD-06
prereqs: [LSN-056, LSN-057, LSN-058, LSN-059, LSN-065]
concepts: [quiet-automation, js-diffing, delta-recon, custom-probes, nuclei-custom, rate-limit]
labs: [LAB-015, LAB-019]
assessment: ASM-005
sources: [SRC-0026, SRC-0058, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-31
---

# الأتمتة الهادئة المخصّصة والسبق الزمني (`Delta Recon` و`JS Diffing`)

في سوق `Bug Bounty` الحديث، الخطر الأكبر على المبتدئ هو أحد طرفَين متناقضَين:
- **الطرف الأول:** تشغيل ماسحات صاخبة وقوالب `nuclei` عامة ← حظر `WAF` و`Duplicate` بنسبة 95%+.
- **الطرف الثاني:** الاكتفاء بالتصفّح اليدوي البطيء دون **أي** أتمتة خفيفة ترصد التغيّرات الجديدة أو تقارن الاستجابات بدقة.

الوسط المربح هو **«الأتمتة الهادئة المخصّصة»**: سكربتات `Python` صغيرة (`RPS <= 1–2` + ترويسة `ROE` + تنقيح الأسرار) **تختبر فرضيتك أنت** وتسبق الآخرين إلى الميزات الجديدة.

## 1) سير عمل السبق الزمني (`Delta Recon` — أسبوعيًا)

```mermaid
flowchart LR
    T1["1. التقاط بصمات JS / OpenAPI / Sitemap (أسبوع 0)"] --> T2["2. حفظ محلي منقّح (خارج GitHub العام!)"]
    T2 --> T3["3. إعادة الجلب الهادئة (أسبوع 1) وحساب Diff"]
    T3 --> T4["4. استخراج المسارات / GraphQL Ops / feature flags الجديدة فقط"]
    T4 --> T5["5. فحص يدوي فوري في Repeater قبل وصول بقية الباحثين"]
```

- **أين تُكتشف الميزات الجديدة مبكرًا؟**
  - مقارنة ملفات `JS Bundles` الجديدة بالقديمة (`Webpack/Vite/Next.js` chunk manifests).
  - صفحات `Changelog` / `Release Notes` / توثيق `API` وملف `openapi.json`.
  - سجلات `CT Logs` والنطاقات الفرعية الجديدة عبر `subfinder` سلبيًا ← `httpx -rl 3`.
- **تنبيه `OPSEC`:** احفظ نسخ التحليل محليًا فقط؛ يُحظر رفع ملفات برامج خاصة إلى مستودع عام أو لصقها في أدوات `AI` خارجية.

## 2) ثلاثة قوالب `Python` قصيرة مخصّصة لفرضياتك (`RPS` هادئ + ترويسة `ROE`)

*(لاستخدامها فقط على `localhost` أو برنامج `VDP`/`BBP` يسمح `ROE` بطلبات آلية بمعدل منخفض.)*

### القالب أ — مقارنة مصفوفة تفويض `Role × Endpoint` (`User A` مقابل `User B` مقابل `Unauth`)

```python
import time
import requests

BASE = "http://127.0.0.1:5000"  # غيّره لنطاق In-Scope فقط
ENDPOINTS = ["/users/v1/user_a/email", "/users/v1/_debug"]
TOKENS = {
    "unauth": None,
    "user_a": "<TOKEN_A_FROM_ENV>",
    "user_b": "<TOKEN_B_FROM_ENV>",
}
EXTRA_HEADERS = {"X-Bug-Bounty": "<your_handle>"}

for ep in ENDPOINTS:
    row = {}
    for role, tok in TOKENS.items():
        hdrs = dict(EXTRA_HEADERS)
        if tok:
            hdrs["Authorization"] = f"Bearer {tok}"
        r = requests.get(BASE + ep, headers=hdrs, timeout=10, allow_redirects=False)
        row[role] = (r.status_code, len(r.content), r.headers.get("Content-Type", ""))
        time.sleep(1.0)  # RPS = 1
    print(ep, "=>", row)
```

### القالب ب — رصد انحرافات رؤوس الكاش (`Cache Buster` إلزامي!)

```python
import time, uuid, requests

URL = "http://127.0.0.1:8080/home"
PROBE_HEADERS = [
    {"X-Forwarded-Host": "canary.invalid"},
    {"X-Original-URL": "/nonexistent-check"},
    {"X-Forwarded-Scheme": "http"},
]
for h in PROBE_HEADERS:
    cb = uuid.uuid4().hex[:10]
    target = f"{URL}?cb={cb}"
    headers = {"X-Bug-Bounty": "<your_handle>", **h}
    r1 = requests.get(target, headers=headers, timeout=10, allow_redirects=False)
    time.sleep(1.0)
    r2 = requests.get(target, headers={"X-Bug-Bounty": "<your_handle>"}, timeout=10, allow_redirects=False)
    reflected = any(v in r2.text for v in h.values())
    print(h, "status:", r1.status_code, r2.status_code,
          "cache:", r2.headers.get("X-Cache") or r2.headers.get("CF-Cache-Status"),
          "reflected_in_clean_req:", reflected)
    time.sleep(1.0)
```

### القالب ج — `JS / OpenAPI Delta Diff` (استخراج المسارات الجديدة فور نشرها)

```python
import re, sys
from pathlib import Path

PATTERN = re.compile(r"""["'`](/api/[a-zA-Z0-9_/\-{}:.?=&]+|/v[1-9]/[a-zA-Z0-9_/\-{}:]+)""")

def extract(path: str) -> set[str]:
    text = Path(path).read_text(encoding="utf-8", errors="ignore")
    return set(PATTERN.findall(text))

old_set, new_set = extract(sys.argv[1]), extract(sys.argv[2])
added = sorted(new_set - old_set)
print(f"New endpoints ({len(added)}):")
for ep in added:
    print("  +", ep)
```

## 3) متى تكتب قالب `nuclei` مخصّصًا؟
لا ترسل 4000 قالب عام؛ عندما تكتشف **خللًا يدويًا** على أصل واحد (مثل مسار `/api/v1/export` ينقصه فحص مصادقة أو يعكس `X-Forwarded-Host` مع `Cache-Control: public`)، حوّل **النمط نفسه** إلى قالب `nuclei` صغير من 15 سطرًا وشغّله عبر `httpx -rl 3` على بقية الأصول المسموحة **ضمن نفس البرنامج**.
