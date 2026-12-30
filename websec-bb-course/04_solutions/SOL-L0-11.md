---
id: SOL-011
title: Isolated Solutions for LSN-011 Exercises and Self-Check
level: 0
module: SOL
prereqs: [LSN-011]
concepts: [solutions, encoding, hmac, csprng]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0010, SRC-0011]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-011`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `Encoding` (`URL Encoding`).
2. `Password Hashing` (`Argon2id` أو `bcrypt` مع `Salt`).
3. `Encryption` (`AES-GCM` مثلًا).
4. `HMAC / Signing`.
5. `CSPRNG` (`secrets.token_urlsafe(32)` مثلًا).

### المستوى 2 (`Limited Hints`)
1. **عشوائية ضعيفة ومساحة صغيرة جدًا:** `random` غير تشفيري و`randint(100000, 999999)` لا يمنح سوى 900 ألف احتمال؛ وتغليفها بـ `SHA-256` لا يزيد العشوائية!
2. **صيغة توقيع بدائية بدل `HMAC`:** استخدام `SHA256(secret + body)` عرضة تاريخيًا لقضايا معمارية في دوال `Merkle-Damgård`؛ الصحيح `hmac.new(secret, body, hashlib.sha256)`.
3. **مقارنة غير ثابتة الزمن:** استخدام `==` بدل `hmac.compare_digest()`.
- **النسخة الآمنة:**

```python
import hmac, hashlib, secrets

def make_reset_token():
    return secrets.token_urlsafe(32)

def verify_webhook(body: bytes, sig: str, secret: bytes) -> bool:
    expected = hmac.new(secret, body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected)
```

### المستوى 3 (`No Hints`)
التوقيع الرقمي `RS256` في `JWS` يضمن **السلامة والأصالة** (منع التعديل دون المفتاح الخاص)، لكنه **لا يشفّر** نص الحمولة؛ إذ تكون `header` و`payload` مرمّزتين بـ `Base64URL` فقط وقابلتين للقراءة لأي من يحمل الرمز. للحفاظ على السرية يجب إبقاء البيانات الداخلية في قاعدة بيانات الخادم فقط (وإرجاع معرّف مبهم)، أو استخدام `JWE` عند ضرورة نقل بيانات سرية داخل الرمز.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. **الفجوات الثلاث:** (أ) الاعتماد على `Base64` غير الموقع كتمثيل لحالة الخصم، (ب) جعل التحقق من `HMAC` اختياريًا يسقط الضمان الأمني كليًا عند حذفه، (ج) فرض سقف الخصم `pct <= 10` داخل `JavaScript` بالمتصفح بدل الخادم.
2. **إعادة التصميم الآمن:** لا تُرسِل قيمة النسبة أو حالة الحساب إلى الكوكي أصلًا؛ يرسل المتصفح فقط كود القسيمة النصي (`NEW10`)، ثم **يتحقق الخادم من قاعدة البيانات** لصلاحية الكود وانتهائه وحسابه النهائي داخل الخادم عند الدفع (`Server-Side Authoritative State`).

## حلول `self-check.md`

1. لأنها تحويل تمثيل قابل للعكس فورًا لأي شخص بدون مفتاح سري؛ فهي لا توفر سرية ولا سلامة.
2. `PRNG` العادي مصمم للتوزيع الإحصائي وقد يمكن التنبؤ بمخرجاته، بينما `CSPRNG` مصمم ليكون غير قابل للتنبؤ أمنيًا. البديل في `Python`: وحدة **`secrets`**.
3. لأن `SHA-256` سريعة جدًا، ما يسمح بتجربة مليارات التخمينات في الثانية على قواعد بيانات مسرّبة؛ الأصح خوارزمية بطيئة ومقاومة للذاكرة مثل `Argon2id` أو `bcrypt` مع `Salt`.
4. مقارنة التوقيع المتوقع والمستلم **بزمن ثابت (`Constant-Time`)** لمنع تسريبات التوقيت (`Timing Side-Channel`).
5. نعم يستطيع قراءتها فورًا (فك `Base64URL`)؛ ولا يستطيع تعديلها وقبولها إذا كان الخادم يتحقق من التوقيع والمطالبات (`exp`, `aud`, `iss`, `alg`) وفق `RFC 8725`.
