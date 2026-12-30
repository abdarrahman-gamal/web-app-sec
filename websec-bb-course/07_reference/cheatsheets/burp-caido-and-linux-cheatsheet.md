---
id: CS-003
title: Burp, Caido, and Minimal Linux Commands Cheatsheet
level: 0
module: REF
prereqs: [LSN-005, LSN-010]
concepts: [linux, curl, jq, burp-suite, caido]
labs: [LAB-001]
assessment: ASM-001
sources: [SRC-0026, SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# ورقة مرجعية سريعة: أوامر `Linux` الأساسية و`Burp Suite` / `Caido`

## أوامر طرفية `Linux` آمنة للتحليل المحلي (`localhost` فقط)

```bash
# عرض رؤوس الاستجابة فقط لخدمة محلية
curl -sI http://127.0.0.1:3000/

# عرض الطلب والاستجابة الكاملين مع التفاصيل
curl -v http://127.0.0.1:3000/api/health

# تنسيق وقراءة استجابة JSON باستخدام jq
curl -s http://127.0.0.1:5000/openapi.json | jq '.paths | keys'

# البحث عن كلمة داخل ملفات كود مصدري محلي
grep -rn "innerHTML" ./src/

# مقارنة ملفين أو استجابتين
diff -u response_user_a.json response_user_b.json
```

## مقارنة وظائف `Burp Suite` و`Caido` (`SRC-0061`, `SRC-0062`)

| الوظيفة | `Burp Suite` | `Caido` | الاستخدام المهني |
|---|---|---|---|
| تحديد النطاق | `Target -> Scope` | `Scopes` | منع اعتراض أو إرسال طلبات خارج `In-Scope` |
| خريطة الموقع | `Target -> Site map` | `Sitemap` | تنظيم المسارات المكتشفة داخل النطاق |
| إعادة إرسال طلب يدويًا | `Repeater` | `Replay` | مقارنة تغيير معلمة أو حساب واحد في كل مرة |
| سجل الحركة | `Proxy -> HTTP history` | `HTTP History` | تحليل الرؤوس والتدفقات دون فحص صاخب |
| تتبع النتائج | `Dashboard / Issue` | `Findings` | توثيق الملاحظات للمراجعة والفرز |

> **قاعدة أمان:** استخدم `Scope` قبل أي جلسة، واضبط المتصفح المخصص للفحص فقط ليمر عبر `Proxy` المحلي (`127.0.0.1:8080`).
