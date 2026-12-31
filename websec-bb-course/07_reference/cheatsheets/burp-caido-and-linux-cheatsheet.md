---
id: CS-003
title: Burp Suite, Caido, and CLI Hunting Cheatsheet
level: 0
module: REF
prereqs: [LSN-005, LSN-010]
concepts: [linux, curl, jq, burp-suite, caido, intruder, extensions, autorize, ffuf]
labs: [LAB-001, LAB-003]
assessment: ASM-001
sources: [SRC-0026, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-31
---

# ورقة مرجعية سريعة: `Burp Suite` / `Caido` وأدوات الصيد الطرفية

> **للدليل التشغيلي الكامل** (خطوات `Autorize` و`Turbo Intruder` و`Param Miner` و`HTTP Request Smuggler` و`Collaborator` وسلسلة `subfinder → httpx → nuclei`): افتح [hunting-toolkit-playbook.md](hunting-toolkit-playbook.md).

## مقارنة وظائف الصيد في `Burp Suite` و`Caido` (`SRC-0061`, `SRC-0062`)

| الوظيفة | `Burp Suite` | `Caido` | متى تُستخدم في الصيد؟ |
|---|---|---|---|
| تحديد النطاق | `Target -> Scope` | `Scopes` | قفل `In-Scope` قبل التقاط أي طلب |
| خريطة الموقع | `Target -> Site map` | `Sitemap` | جرد المسارات وطرق `HTTP` وملفات `JS` |
| سجل الحركة | `Proxy -> HTTP history` | `HTTP History` | استخراج `Baseline` والطلبات المثيرة |
| إعادة الإرسال وتعديل متغير واحد | `Repeater` (ويدعم **`Send group in parallel`**) | `Replay` | مقارنة `User A` مقابل `User B` / `Race Conditions` |
| الفحص بالتكرار / القوائم | **`Intruder`** (`Sniper`, `Pitchfork`, `Cluster bomb`) | **`Automate`** | اختبار `IDs` تجريبية، تعدين معاملات، وتجريب ترميزات ضمن `ROE` |
| المقارنة والتحليل | **`Comparer`** / **`Decoder`** / **`Sequencer`** | Diff / Encode | كشف فروق `JSON`، فك `Base64/JWT/URL`، وقياس عشوائية الرموز |
| الإضافات (`Extensions`) | **`BApp Store`** (`Autorize`, `Turbo Intruder`, `Param Miner`, `HTTP Request Smuggler`, `Logger++`) | `Plugins` | أتمتة كشف `BOLA`/`Unkeyed Headers`/السباقات |
| القنوات خارج النطاق (`OOB`) | **`Burp Collaborator`** (`Pro`) أو **`Interactsh`** (مجاني مفتوح المصدر) | `Interactsh` | إثبات `Blind SSRF` و`Blind XXE` و`OOB SQLi` |

## أوامر طرفية عملية (`localhost` أو نطاق مصرح به فقط)

```bash
# عرض الطلب والاستجابة الكاملين مع تفاصيل الرؤوس
curl -sv http://127.0.0.1:3000/api/health

# تنسيق واستخراج نقاط النهاية من OpenAPI محلي
curl -s http://127.0.0.1:5000/openapi.json | jq '.paths | keys'

# البحث عن Sinks ومسارات API داخل ملفات JS محلية
grep -rnE "(/api/|/v1/|/v2/|innerHTML|dangerouslySetInnerHTML|postMessage|__proto__)" ./js_bundle/

# مقارنة استجابتين لحساب A وحساب B
diff -u <(jq -S . resp_user_a.json) <(jq -S . resp_user_b.json)

# مثال ffuf هادئ لاكتشاف مسارات على مختبر محلي (rate limit = 5 rps)
ffuf -u http://127.0.0.1:3000/FUZZ -w wordlist.txt -rate 5 -mc 200,204,301,302,401,403,405
```

> **ضابط `OPSEC` و`ROE`:** التزم دائمًا بـ `-rate` منخفض وأضف ترويسة التعريف المطلوبة في سياسة البرنامج (مثل `-H "X-Bug-Bounty: <handle>"`) عند الفحص خارج `localhost`.
