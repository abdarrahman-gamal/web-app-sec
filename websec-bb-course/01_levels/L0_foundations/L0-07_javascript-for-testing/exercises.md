---
id: EX-007
title: Tiered Exercises for LSN-007 (JavaScript for Testing)
level: 0
module: MOD-00
prereqs: [LSN-007]
concepts: [javascript, fetch, source-sink, postmessage, dom-xss]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0022, SRC-0031]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-007` (`JavaScript` لأغراض الاختبار)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L0-07.md](../../../04_solutions/SOL-L0-07.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اقرأ المقتطف التالي ثم أجب عن الأسئلة:

```javascript
async function savePrefs(p) {
  return fetch("/api/v1/users/me/prefs", {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p)
  });
}
```

1. ما المسار والطريقة المستخدمة؟
2. ماذا تعني `credentials: "include"` عند إرسال الطلب؟
3. ما نوع ثغرات `API` التي تستحق المراجعة لاحقًا عند رؤية دالة `PUT` تستقبل كائن `JSON`؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى معالج الرسائل التالي في تطبيق تدريبي:

```javascript
window.addEventListener("message", (event) => {
  if (event.origin.includes("example.invalid")) {
    document.getElementById("notice").innerHTML = event.data.text;
  }
});
```

- **تلميح محدود:** افحص شرط التحقق من الأصل وطريقة الإدراج في `DOM`.
- **المطلوب:** حدد خطأين أمنيين مستقلين في الأسطر الأربعة، واكتب نسخة مُصلَحة منهما.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

يفحص مبتدئ سجلات الخادم (`Proxy History`) في `Burp Suite` للبحث عن سبب تغيّر عنوان صفحة `/help#section=intro` داخل المتصفح، ولا يجد كلمة `intro` في أي طلب `HTTP`. فسّر السبب التقني واشرح أين يجب أن يبحث لاكتشاف أي خلل محتمل.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك مقتطف منزوع من حزمة `JS` مصغرة بعد تنسيقها:

```javascript
const q = new URLSearchParams(location.search);
const next = q.get("returnTo");
if (next) {
  btn.addEventListener("click", () => { location.href = next; });
}
const showAdmin = localStorage.getItem("role") === "admin";
```

1. حدد `Source` و`Sink` في السطر الخاص بـ `returnTo`.
2. ما المخاطر المحتملة عند إسناد `next` مباشرة إلى `location.href`؟
3. ما الخطأ المعماري في السطر `showAdmin = localStorage.getItem("role") === "admin"`؟
4. اقترح إصلاحين محددين ومستقلين للمشكلتين.
