---
id: EX-033
title: Tiered Exercises for LSN-033 (HTTP Request Smuggling)
level: 2
module: MOD-04
prereqs: [LSN-033]
concepts: [request-smuggling, rfc9112, rfc9113, http2-downgrading]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-033` (`HTTP Request Smuggling`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-05.md](../../../04_solutions/SOL-L2-05.md).

## المستوى 1 — تمرين موجّه (`Guided`)

ما الفرق المعماري بين `CL.TE` و`TE.CL`؟ وما الشرط الشبكي (`Connection Reuse`) الذي يجعل أحدهما يؤثر على طلب مستخدم آخر؟

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

قالت مهندسة بنية تحتية: "انتقلنا إلى `HTTP/2` في طبقة الـ `CDN` الأمامية فقط، لكننا أبقينا التواصل مع الـ `Origin` بصيغة `HTTP/1.1`، وبذلك اختفت مخاطر `Request Smuggling` كليًا".
- **تلميح محدود:** تذكّر مفهوم **`HTTP/2 Downgrading`**.
- **المطلوب:** فنّد الادعاء واشرح الإصلاح الأفضل معماريًا.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ تجارب `Request Smuggling` النشطة على خوادم الإنتاج من أخطر الأنشطة على سلامة مستخدمي المنصة مقارنة باختبار `IDOR` بين حسابين تجريبيين مملوكين لك؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

صمّم قائمة تشديد إعدادات (`Hardening Checklist`) من 4 بنود لطبقة `Reverse Proxy` تستقبل حركة عامة وتمررها إلى 3 خوادم خلفية، تتضمن التعامل مع تناقض `CL`/`TE`، وإصدار البروتوكول، وإعادة استخدام الاتصال، والتحديثات.
