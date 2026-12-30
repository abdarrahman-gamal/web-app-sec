---
id: EX-044
title: Tiered Exercises for LSN-044 (window.postMessage)
level: 2
module: MOD-04
prereqs: [LSN-044]
concepts: [postmessage, event-origin, target-origin, dom-xss]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0022, SRC-0025]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-044` (أمن `window.postMessage`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-16.md](../../../04_solutions/SOL-L2-16.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد لكل حالة هل هي خطر حقيقي أم ملاحظة غير مؤثرة ولماذا:
1. إرسال `{ token: accessToken }` باستخدام `postMessage(msg, "*")`.
2. إرسال `{ widgetHeight: 320 }` باستخدام `postMessage(msg, "*")`.
3. مستمع `message` يتحقق عبر `if (e.origin.indexOf("corp.invalid") !== -1)`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى المستمع التالي:

```javascript
window.addEventListener("message", (e) => {
  if (e.origin === "https://sso.example.invalid") {
    document.getElementById("msg").innerHTML = e.data.html;
  }
});
```

- **تلميح محدود:** فكّر في مبدأ الدفاع بالعمق (`Defense in Depth`) وفحص بنية `e.data` والمصب `innerHTML`.
- **المطلوب:** اذكر مشكلتين تبقيان قائمتين رغم صحة فحص `e.origin`، واكتب نسخة محسنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح لماذا ينبغي التحقق من **بروتوكول الرابط** و**الأصل** معًا عندما يستقبل `postMessage` أمرًا بتوجيه `location.href` حتى بعد فحص `event.origin`.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق `SPA` يتواصل مع نافذة دفع خارجية (`https://pay.vendor.invalid`) لاستلام حالة العملية `{ status, receiptUrl }`. صمّم كود `Sender` و`Receiver` متكاملين يتضمنان `targetOrigin` دقيقًا، وقائمة `TRUSTED_ORIGINS`، وتحققًا من نوع كل حقل ومخطط `receiptUrl` (`https:` فقط)، وعرض الحالة عبر `textContent`.
