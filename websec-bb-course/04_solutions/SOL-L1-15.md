---
id: SOL-027
title: Isolated Solutions for LSN-027 Exercises and Self-Check
level: 1
module: SOL
prereqs: [LSN-027]
concepts: [solutions, open-redirect]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0037]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-027`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `startswith("/")` تقبل `//example.invalid` (رابط نسبي للبروتوكول يتوجه لنطاق خارجي).
2. `"app.invalid" in next_url` تقبل أي رابط يضم نفس الكلمة في المسار أو اسم مضيف مضلل.
3. إسناد مباشر لـ `location.href` يفتح باب إعادة التوجيه الخارجية وكذلك مخططات غير `http:`/`https:`.

### المستوى 2 (`Limited Hints`)
استخدام خريطة مفاتيح ثابتة:

```python
REDIRECT_MAP = {"dashboard": "/dashboard", "profile": "/profile", "home": "/"}
dest = REDIRECT_MAP.get(request.args.get("dest", "home"), "/")
return redirect(dest)
```

### المستوى 3 (`No Hints`)
منفردةً تخدم غالبًا التصيد فقط (يتطلب خداع الضحية دون تجاوز تقني مباشرةً). عند ربطها بـ `OAuth 2.0` قد تُسهم في تسريب `Authorization Code` أو `Access Token` إلى وجهة خارجية، ما يؤدي لتصعيدها نحو `Account Takeover`.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. `endsWith("app.invalid")` تقبل نطاقًا مثل `evilapp.invalid`؛ غياب التحقق من `protocol === "https:"`؛ وتجاهل `\` قبل التحليل.
2. **الإصلاح:**

```javascript
function safeRedirect(raw) {
  if (typeof raw !== "string" || raw.includes("\\")) return "/";
  try {
    const u = new URL(raw, window.location.origin);
    if (u.protocol === "https:" && u.origin === "https://app.invalid") {
      return u.pathname + u.search;
    }
  } catch {}
  return "/";
}
```

## حلول `self-check.md`

1. `Server-Side`: الخادم يضع المدخل في رأس `Location` مع `30x`. `Client-Side`: كود `JS` يُسند المدخل إلى `location.href`.
2. لأنه يلغي تمامًا تمرير أي رابط أو تحليل نصي معقد، ويقبل فقط معرّفات محددة مسبقًا.
3. لأنها تسمح بـ `//other.invalid` الذي يفسره المتصفح كرابط لنطاق خارجي.
4. خطر قبول مخططات روابط غير آمنة تنفّذ شيفرة في المتصفح (`XSS`) إذا غاب قيد البروتوكول (`http:`/`https:`).
5. `OAuth/OIDC` (تسرب الرموز) و`SSRF` (تجاوز فحص الرابط الأول عبر إعادة التوجيه).
