---
id: SOL-033
title: Isolated Solutions for LSN-033 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-033]
concepts: [solutions, request-smuggling]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-033`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `CL.TE`: الأمامي يعتمد `Content-Length` والخلفي `Transfer-Encoding`. `TE.CL`: العكس تمامًا.
- الشرط الشبكي هو إعادة استخدام نفس اتصال `TCP` (`Keep-Alive`) بين الأمامي والخلفي لعدة مستخدمين، مما يجعل بقايا الطلب الأول تتداخل مع بداية طلب مستخدم لاحق.

### المستوى 2 (`Limited Hints`)
عملية تحويل `HTTP/2` إلى `HTTP/1.1` (`HTTP/2 Downgrading`) تُعيد فتح احتمال التباين النصي وطول الجسم أو الرؤوس المشوهة أثناء الترجمة! **الإصلاح:** تشغيل **`HTTP/2 End-to-End`** حتى الـ `Origin`، أو التحقق الصارم جدًا ورفض الرؤوس الغامضة عند المترجم.

### المستوى 3 (`No Hints`)
لأن أي تداخل ناجح على اتصال مشترك يؤثر مباشرةً على **طلبات وجلسات مستخدمين حقيقيين لا يملكون علاقة باختبارك**، بعكس `IDOR` بين حسابيك التجريبيين المعزولين.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) اعتماد `HTTP/2 End-to-End` بدل `Downgrading`، (2) رفض فوري (`400 Bad Request`) وإغلاق الاتصال لأي طلب يحوي `CL`+`TE` أو قيم `CL` متعددة متناقضة، (3) إيقاف إعادة استخدام الاتصال للطلبات الشاذة، و(4) تحديث برمجيات `Proxy` والـ `Origin` دوريًا لسد أخطاء المحللات المعروفة.

## حلول `self-check.md`

1. `Content-Length` و`Transfer-Encoding: chunked`.
2. رفض الطلب فورًا برمز `400 Bad Request` وإغلاق الاتصال.
3. لأنه يستخدم إطارات ثنائية محددة الطول بدل الاعتماد على نص `CRLF` والرؤوس الغامضة.
4. حالة يدعم فيها الخادمان `Transfer-Encoding` لكن تشويش الرأس يجعل أحدهما يتجاهله ويعود إلى `Content-Length`.
5. ممارسة التجارب النشطة **حصريًا** داخل مختبرات معزولة مثل `PortSwigger Academy` (`LAB-011`)، وتجنب أي اختبار قد يؤثر على مستخدمي الإنتاج دون تصريح صريح.
