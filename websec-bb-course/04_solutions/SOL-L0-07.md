---
id: SOL-007
title: Isolated Solutions for LSN-007 Exercises and Self-Check
level: 0
module: SOL
prereqs: [LSN-007]
concepts: [solutions, javascript, dom-xss]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0022, SRC-0031]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-007`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. المسار `/api/v1/users/me/prefs` والطريقة `PUT`.
2. تعني تضمين `Cookies` مع الطلب (حتى عبر `Cross-Origin` إذا سمحت تهيئة `CORS`).
3. مراجعة `Mass Assignment / BOPLA` (قبول خصائص داخلية غير مقصودة في جسم `JSON`)، و`CORS`/`CSRF` مع اعتماد الكوكي، والتحقق من صلاحية الحساب (`AuthZ`).

### المستوى 2 (`Limited Hints`)
1. **ضعف التحقق من `Origin`:** `includes("example.invalid")` يقبل أي نطاق يحتوي تلك السلسلة الفرعية (مثل `not-example.invalid` أو `example.invalid.other.test`). **الإصلاح:** مطابقة تامة `event.origin === "https://example.invalid"`.
2. **مصب `HTML` غير آمن:** استخدام `innerHTML` مع `event.data.text` يعيد فتح خطر `DOM-based XSS`. **الإصلاح:** استخدام `textContent` مع التحقق من بنية ونوع `event.data`.

```javascript
window.addEventListener("message", (event) => {
  if (event.origin !== "https://example.invalid") return;
  if (!event.data || typeof event.data.text !== "string") return;
  document.getElementById("notice").textContent = event.data.text;
});
```

### المستوى 3 (`No Hints`)
الجزء بعد علامة `#` يُسمى `Fragment` ولا يُرسل أبدًا من المتصفح إلى الخادم ضمن طلب `HTTP`، لذا لن يظهر في سجلات `Proxy`. يعالجه المتصفح محليًا عبر `JavaScript` (`location.hash`). يجب الفحص داخل `DevTools -> Sources` وتتبع قراءة `location.hash` حتى الـ `Sink`.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. `Source`: معامل الرابط `location.search` (`returnTo`)؛ `Sink`: تعيين `location.href`.
2. خطر `Open Redirect` (تحويل المستخدم لوجهة خارجية غير موثوقة)، أو خطر تنفيذ شيفرة إذا قبل المخطط `javascript:` بدل حصره بـ `http:`/`https:` أو المسارات النسبية.
3. الاعتماد على قيمة في `localStorage` لتحديد الصلاحية في جهة العميل؛ يمكن للمستخدم تعديل `localStorage` فورًا من `DevTools`، لذا فإن إظهار الواجهة لا يجوز أن يمنح أي صلاحية حقيقية دون تحقق الخادم.
4. **الإصلاحان:**
   - تحليل `returnTo` ومطابقته ضد **مسارات نسبية محلية تبدأ بـ `/` (وليست `//`) أو قائمة بيضاء صريحة من `Origins`** مع اشتراط `https:`.
   - جعل `localStorage` لأغراض العرض فقط، وفرض كل قرارات `Admin` على **جهة الخادم** بالاستناد لجلسة موثقة.

## حلول `self-check.md`

1. `Source` مصدر البيانات غير الموثوقة (مثل `location.search` أو `event.data`)؛ و`Sink` موضع التنفيذ أو الإدراج الحساس (مثل `innerHTML` أو `location.href`).
2. `textContent` و`innerText`.
3. لأن `includes()` تقبل أي نطاق يضم تلك الكلمة جزءًا منه مثل `fake-trusted.invalid` أو `trusted.invalid.attacker.test`؛ يلزم تطابق تام `===`.
4. مخارج الهروب (`Escape Hatches`) مثل `dangerouslySetInnerHTML` في `React` أو `v-html` في `Vue`، إضافةً لإسناد مدخلات غير مفحوصة لسمة `href`.
5. تنسيق الملف (`Pretty-Print {}`) ثم استخدام بحث موجّه (`Ctrl+Shift+F` أو `grep`) عن كلمات دلالية مثل `/api/`, `fetch(`, `postMessage`, `innerHTML`, `location.`.
