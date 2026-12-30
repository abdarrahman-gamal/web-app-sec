---
id: SOL-044
title: Isolated Solutions for LSN-044 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-044]
concepts: [solutions, postmessage]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0022, SRC-0025]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-044`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. **خطر حقيقي (`High`):** تسريب رمز مصادقة حساس إلى أي أصل قد تستقبله النافذة الهدف.
2. **ملاحظة غير مؤثرة (`Informative`/`N/A`):** رقم ارتفاع واجهة ليس بيانات حساسة.
3. **خطر حقيقي:** `indexOf` تقبل أي نطاق يضم تلك السلسلة الفرعية.

### المستوى 2 (`Limited Hints`)
1. غياب التحقق من أن `e.data` كائن وأن `html` نص (قد يسبب أخطاء أو سلوكًا غير متوقع).
2. تمرير القيمة مباشرةً إلى `innerHTML` يجعل أي اختراق مستقبلي لـ `sso.example.invalid` يمتد تلقائيًا للتطبيق الرئيسي! **الإصلاح:** استخدام `textContent` مع فحص `typeof`.

### المستوى 3 (`No Hints`)
حتى من أصل موثوق نسبيًا قد تتسلل رابطة بمخطط غير `https:`/`http:` أو نطاق خارجي غير مقصود (عبر `Open Redirect` أو تسريب في ذلك الأصل)؛ لذلك يجب تحليل `new URL()` والتحقق من `protocol` و`origin` معًا.

### المستوى 4 (`Composite & Unfamiliar Target`)
```javascript
const TRUSTED = new Set(["https://pay.vendor.invalid"]);
window.addEventListener("message", (event) => {
  if (!TRUSTED.has(event.origin)) return;
  if (!event.data || typeof event.data.status !== "string" || typeof event.data.receiptUrl !== "string") return;
  let safeUrl = null;
  try {
    const u = new URL(event.data.receiptUrl);
    if (u.protocol === "https:" && TRUSTED.has(u.origin)) safeUrl = u.href;
  } catch { return; }
  document.getElementById("status").textContent = event.data.status;
  if (safeUrl) document.getElementById("receipt").setAttribute("href", safeUrl);
});
```

## حلول `self-check.md`

1. تجاهل الرسالة إذا كان `origin` غير موثوق أو إذا كانت بنية/صيغة الرسالة غير صالحة.
2. المرسل يسرّب بيانات لأي نافذة؛ المستقبل يقبل أوامر/بيانات من أي نافذة غير موثوقة.
3. لأنها تقبل نطاقًا مثل `eviltrusted.invalid` دون مطابقة النقطة أو الأصل الكامل.
4. التزامًا بالدفاع بالعمق؛ فلا يجوز أن يؤدي خلل في أصل شريك لتنفيذ `XSS` في تطبيقك مباشرة.
5. لا يُبلَّغ عنها كخلل عالي الخطورة لأنها بيانات عرض غير حساسة (`Informative`/`N/A`).
