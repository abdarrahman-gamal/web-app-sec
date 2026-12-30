---
id: EX-047
title: Tiered Exercises for LSN-047 (Subdomain Takeover)
level: 2
module: MOD-04
prereqs: [LSN-047]
concepts: [subdomain-takeover, dangling-dns, cname, dns-hygiene]
labs: [LAB-015]
assessment: ASM-003
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-047` (`Subdomain Takeover`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-19.md](../../../04_solutions/SOL-L2-19.md).

## المستوى 1 — تمرين موجّه (`Guided`)

رتّب الخطوات التالية لتفادي `Dangling DNS` عند إيقاف خدمة خارجية مرتبطة بنطاق `promo.corp.invalid`:
- حذف المورد من المزود السحابي.
- حذف سجل `CNAME` من مزود `DNS`.
- انتظار انقضاء `TTL`.
- التحقق عبر `dig`/`nslookup` من اختفاء السجل.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

رأى مبتدئ أن `old.corp.invalid` يشير إلى خدمة سحابية ترجع `404 Not Found`، فأرسل تقريرًا `High` دون فحص إن كان المزود يشترط تحقق `TXT` للربط.
- **تلميح محدود:** فرّق بين وجود `404` وإمكانية المطالبة بالاسم فعليًا.
- **المطلوب:** لماذا يُرفض هذا التقرير غالبًا؟ وما المعلومة التي يجب التحقق منها (وفق `ROE`) قبل التبليغ؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح كيف تضاعف سياسة `Cookie Domain=.corp.invalid` أو `CORS *.corp.invalid` من خطورة `Subdomain Takeover` لو حدثت على نطاق فرعي تسويقي غير مهم.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

لنفترض أنك أُكلّفت بوضع إجراء مؤسسي (`Decommissioning Policy`) لفريق التطوير والتسويق بحيث لا يتكرر `Dangling DNS` أبدًا. اكتب الإجراء من 5 نقاط يشمل `IaC`، ترتيب الحذف، تحقق `TXT`، والمراجعة الدورية، بالإضافة لسياسة سلامة للباحثين عند الإبلاغ.
