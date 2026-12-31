---
id: EX-033
title: Hunting-First Exercises for LSN-033 (HTTP Request Smuggling)
level: 2
module: MOD-04
prereqs: [LSN-033]
concepts: [request-smuggling, cl-te, te-cl, timeout-differential, http-request-smuggler]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0063]
status: complete
verified: 2026-12-31
---

# تمارين الصيد للدرس `LSN-033` (`HTTP Request Smuggling`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-05.md](../../../04_solutions/SOL-L2-05.md).

## المهمة 1 — استغلال فعلي (`CL.TE` و`TE.CL` في `LAB-011`)
افتح مختبرَي **`basic CL.TE`** و**`basic TE.CL`** في [PortSwigger Request Smuggling](https://portswigger.net/web-security/request-smuggling). عطّل `Update Content-Length` وأظهر `\r\n`، ثم حلّهما فعليًا (`Solved`) والتقط طلبَي الـ `HTTP` الخامين مع نتيجة `Unrecognized method GPOST`.

## المهمة 2 — تشخيص أعمى (`Symptom → Hypothesis`)
أرسلتَ الطلب التالي (من دون معرفة إعدادات الخادم الأمامي أو الخلفي) وانتهت مهلة الانتظار (`Read timeout` بعد 10 ثوانٍ) بينما يعود الطلب الطبيعي خلال `120ms`:

```http
POST / HTTP/1.1\r\n
Host: lab.invalid\r\n
Content-Length: 6\r\n
Transfer-Encoding: chunked\r\n
\r\n
0\r\n
\r\n
X
```
1. أي نمط (`CL.TE` أم `TE.CL`) يُحتمل وجوده هنا؟ ولماذا علّق الخادم الخلفي تحديدًا؟
2. اكتب الطلب **المؤكِّد** التالي (موجّه لمسار `/404check`)، وماذا تتوقع أن ترى في الطلب الطبيعي الذي يليه؟

## المهمة 3 — `HTTP/2 Downgrading`
في `Burp Repeater`، لماذا يمكن لحقن `\r\n` داخل قيمة ترويسة `HTTP/2` أن يكسر حدود الرسالة في الخادم الخلفي رغم أن `HTTP/2` ثنائي ولا يستخدم `\r\n`؟

## المهمة 4 — صياغة بلاغ جاهز لـ `Triage` (والإصلاح بونص اختياري)
افترض أنك أثبتَّ `CL.TE` في برنامج `VDP` يسمح بالاختبار، وربطتَ به توجيه طلبك الثاني إلى `/admin` (على حسابك التجريبي فقط دون المساس بأي مستخدم آخر). اكتب: **(أ)** عنوان التقرير، **(ب)** ملخص 3 أسطر، **(ج)** الدليل الخام المنقّح الذي يقنع الـ `Triager`، و*(بونص اختياري)* توصية إصلاح من سطرين وفق `RFC 9112`.
