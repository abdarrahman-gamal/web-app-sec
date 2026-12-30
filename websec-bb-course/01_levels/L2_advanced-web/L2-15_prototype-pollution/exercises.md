---
id: EX-043
title: Tiered Exercises for LSN-043 (Prototype Pollution)
level: 2
module: MOD-04
prereqs: [LSN-043]
concepts: [prototype-pollution, deep-merge, gadgets, map]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0063]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-043` (`Prototype Pollution`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-15.md](../../../04_solutions/SOL-L2-15.md).

## المستوى 1 — تمرين موجّه (`Guided`)

ما المفاتيح الثلاثة التي يجب حظرها عند أي دمج كائنات ديناميكي في `JavaScript`؟ وما الفرق بين كائن عادي `{}` و`Object.create(null)`؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر لدالة الدمج التالية:

```javascript
function merge(target, src) {
  for (const k in src) {
    if (k === "__proto__") continue;
    target[k] = (typeof src[k] === "object" && src[k])
      ? merge(target[k] || {}, src[k])
      : src[k];
  }
  return target;
}
```

- **تلميح محدود:** ابحث عن المفاتيح المحجوزة الأخرى، وعن `Object.hasOwn()` و`Allowlist`.
- **المطلوب:** حدد ثغرتين/نقطتي ضعف في الدالة وأعِد كتابتها بشكل آمن.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ `Server-Side Prototype Pollution` أكثر خطورة على توفر واستقرار خادم الإنتاج من مثيلتها على `Client-Side`؟ وما المبدأ الأخلاقي الذي يفرضه ذلك أثناء الفحص؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك خدمة `Node.js` تستخدم مكتبة دمج قديمة لاستقبال تفضيلات المستخدم عبر `PATCH /api/prefs`، ثم تستعمل دالة أخرى لقراءة `options.redirectUrl` إذا لم تُضبط على الكائن. اشرح مفهوم `Source` و`Gadget` في هذا المثال، ثم ضع خطة تحصين من 4 طبقات (`Schema`, `Safe Merge`, `Object.hasOwn`, تحديث الاعتماديات).
