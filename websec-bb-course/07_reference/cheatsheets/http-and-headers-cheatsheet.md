---
id: CS-001
title: HTTP and Security Headers Cheatsheet
level: 0
module: REF
prereqs: [LSN-001, LSN-004]
concepts: [http, headers, cookies, cors, csp]
labs: [LAB-001]
assessment: ASM-001
sources: [SRC-0001, SRC-0002, SRC-0003, SRC-0006, SRC-0019, SRC-0021, SRC-0025]
status: complete
verified: 2026-12-30
---

# ورقة مرجعية سريعة: `HTTP` والرؤوس الأمنية

## رموز الحالة الأهم أثناء التحليل (`RFC 9110`)

| الفئة | الرمز | المعنى العملي عند المراجعة |
|---|---|---|
| `2xx` | `200`, `201`, `204` | نُفّذ الطلب بنجاح (تحقق إن كان ذلك متوقعًا لصلاحية الحساب الحالي) |
| `3xx` | `301`, `302`, `307`, `308` | إعادة توجيه — راجع رأس `Location` ومدى التحقق من الوجهة |
| `4xx` | `400`, `401`, `403`, `404`, `405`, `429` | `401` غياب/خطأ مصادقة، `403` رفض تفويض، `429` حد معدل، `405` طريقة غير مسموحة |
| `5xx` | `500`, `502`, `503` | خطأ داخلي أو تواصل مع خادم خلفي؛ لا تكرر طلبات تسبب أخطاء خادم في الإنتاج |

## مقارنة سريعة لإصدارات `HTTP`

| الخاصية | `HTTP/1.1` (`RFC 9112`) | `HTTP/2` (`RFC 9113`) | `HTTP/3` (`RFC 9114`) |
|---|---|---|---|
| النقل | `TCP` | `TCP` | `QUIC` (`UDP`) |
| التمثيل | نصي (`CRLF`) | إطارات ثنائية (`Binary Frames`) | إطارات ثنائية فوق `QUIC` |
| ضغط الرؤوس | لا يوجد | `HPACK` | `QPACK` |
| أخطار نموذجية | تباين تفسير `Content-Length` و`Transfer-Encoding` | تحويل `HTTP/2` إلى `HTTP/1.1` خلف `Proxy` | تباين معالجة الطبقات عند البوابة |

## الرؤوس الأمنية وسمات `Cookie` (`ASVS 5.0.0`)

| الرأس / السمة | الدور الدفاعي | ملاحظة مراجعة |
|---|---|---|
| `Set-Cookie: HttpOnly` | يمنع قراءة الكوكي عبر `document.cookie` | لا يمنع `CSRF` |
| `Set-Cookie: Secure` | يقتصر الإرسال على `HTTPS` | يتطلب `HTTPS` فعليًا |
| `Set-Cookie: SameSite=Lax/Strict` | يقلل إرسال الكوكي في طلبات عابرة للمواقع | ليس بديلًا كاملًا دائمًا عن رمز `CSRF` |
| بادئة `__Host-` | يُلزم `Secure` و`Path=/` وغياب `Domain` | يمنع التداخل مع النطاقات الفرعية |
| `Content-Security-Policy` | يقيّد مصادر السكربتات والإطارات (`frame-ancestors`) | تجنب `'unsafe-inline'` دون `nonce`/`hash` |
| `X-Content-Type-Options: nosniff` | يمنع تخمين نوع المحتوى (`MIME Sniffing`) | ضروري مع تنزيلات الملفات |
| `Access-Control-Allow-Origin` | يحدد الأصل المسموح له بقراءة الاستجابة عبر `CORS` | تجنب عكس أي `Origin` مع `Allow-Credentials: true` |
| `Vary: Origin` | يخبر الـ `Cache` بتفريق الاستجابة حسب `Origin` | يمنع تلوث الاستجابات المخزنة مؤقتًا |
