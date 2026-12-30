---
id: SOL-021
title: Isolated Solutions for LSN-021 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-021]
concepts: [solutions, nosql-injection]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-021`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. صيغة الاستعلام: `SQL` نصي مقابل كائنات `JSON/BSON`.
2. المدخل الخطر: دمج نص يغيّر جملة `SQL` مقابل تمرير كائن عوامل (`$`) يغيّر منطق المقارنة.
3. الدفاع الأول: `Parameterized Queries` لـ `SQL`، والتحقق الصارم من الأنواع والمخطط (`Schema Validation`) لـ `NoSQL`.

### المستوى 2 (`Limited Hints`)
1. تمرير `req.body.email`/`password` بلا تحقق نوع يسمح بـ `Operator Injection`.
2. مطابقة كلمة المرور نصيًا داخل `findOne` (يكشف غياب `Hashing` البطيء ويمزج الهوية بالمصادقة).
- **الإصلاح:**

```javascript
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ ok: false });
  }
  const user = await db.users.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await verifyPasswordHash(password, user.passwordHash))) {
    return res.status(401).json({ ok: false });
  }
  return res.json({ ok: true, uid: user._id });
});
```

### المستوى 3 (`No Hints`)
لأن المشكلة ليست في علامة اقتباس تكسر نصًا، بل في **قبول بنية كائن (`Object`) أو عوامل مقارنة** داخل استعلام `JSON`. وفي `Query String`، محللات مثل `qs` في `Express` تحوّل صيغة الأقواس المربعة إلى كائنات متداخلة إن لم تُعطّل أو لم يُتحقق من النوع (`typeof === "string"`).

### المستوى 4 (`Composite & Unfamiliar Target`)
1. قبول `filter` حر يسمح للمستخدم بفرض شروط وعوامل مقارنة غير مقصودة، والاستعلام على حقول خاصة/مخفية، وربما إثقال القاعدة (`DoS`) أو تسريب بيانات.
2. **التصميم الآمن:** إلغاء `filter` الحر؛ بناء كائن استعلام داخليًا من معاملات محددة فقط: `category` نص من قائمة بيضاء (`Allowlist`) و`maxPrice` رقم موجب محدود (`Number.isFinite`)، مع تعطيل `Server-Side JS` (`$where`).

## حلول `self-check.md`

1. تمرير مدخلات غير متحقَّق من نوعها أو مخططها ككائنات استعلام مباشرة إلى المحرك.
2. لأن الكلمة يجب تخزينها كتجزئة بطيئة (`Argon2id`/`bcrypt`) ومقارنتها داخل التطبيق بعد استرجاع المستخدم باسمه فقط.
3. لأن الكائنات في `JSON` تمرّ كعوامل هيكلية ولا تعتمد على كسر علامات اقتباس نصية.
4. تفرض صرامة النوع والطول وبنية الكائن وقائمة الحقول المسموحة قبل وصول أي بيانات إلى قاعدة البيانات.
5. تعطيلها كليًا متى لم تكن مطلوبة، وتجنب تمرير أي مدخلات غير موثوقة لتعبيراتها.
