---
id: SOL-ASM-003
title: Isolated Solutions and Scoring Guide for G-L2 (ASM-003)
level: 2
module: SOL
prereqs: [ASM-003]
concepts: [solutions, gate-assessment, advanced-web]
labs: [LAB-008, LAB-009, LAB-010, LAB-011, LAB-012, LAB-013, LAB-014, LAB-015]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0009, SRC-0021, SRC-0022, SRC-0035, SRC-0044, SRC-0047, SRC-0053, SRC-0072, SRC-0074]
status: complete
verified: 2026-12-30
---

# الحل المرجعي ودليل تصحيح بوابة `G-L2` (`ASM-003`)

## 1. العيوب المستخرجة والإصلاحات المعمارية

| # | العيب | الدرس | الإصلاح الجذري + `Retest` |
|---:|---|---|---|
| 1 | `HTTP/2 Downgrading` إلى `HTTP/1.1` | `LSN-033` | `HTTP/2 End-to-End` + رفض الرؤوس الغامضة بـ `400` |
| 2 | `Web Cache Deception` (`/account/x.css`) | `LSN-035` | `Cache-Control: no-store, private` + احترام `CDN` + `404` لللاحقات غير الصالحة |
| 3 | `OAuth redirect_uri` بمطابقة `startsWith` | `LSN-039` | مطابقة حرفية تامة (`Exact Match`) + `PKCE` + `state` |
| 4 | `SAML` يثق بمفتاح `KeyInfo` المرفق | `LSN-040` | تثبيت شهادة `IdP` محليًا + فحص `Audience`/`Recipient`/`Replay`/`XXE` |
| 5 | `CSWSH` (`WebSocket` بلا `Origin` مع `SameSite=None`) | `LSN-037` | فحص `Origin` مطابق تمامًا + `Ticket` + `SameSite=Lax` |
| 6 | `BOLA` داخل رسائل `WebSocket` (`room_id`) | `LSN-037` | فحص عضوية/صلاحية المستخدم في كل رسالة واردة |
| 7 | `Race Condition / TOCTOU` في القسائم | `LSN-030` | `UPDATE ... WHERE used = 0` (`rowcount == 1`) أو قيد `UNIQUE` |
| 8 | `Prototype Pollution` في `merge` | `LSN-043` | `Allowlist` / `Zod` + حظر `__proto__`/`constructor`/`prototype` + `Object.hasOwn` |
| 9 | `yaml.load()` غير آمن (`Deserialization`) | `LSN-031` | الاستبدال بـ `yaml.safe_load()` مع تحقق مخطط |
| 10 | `postMessage` بلا فحص `origin` + `innerHTML` | `LSN-044` | مطابقة `event.origin` حرفيًا + `typeof` + `textContent` |
| 11 | `CSP` تحتوي `'unsafe-inline'` (تُضعف دفاع العمق) | `LSN-045` | `nonce` متجدد + `strict-dynamic` + `object-src`/`base-uri`/`frame-ancestors 'none'` |
| 12 | `Dangling CNAME` + `CORS *.corp.invalid` | `LSN-046`, `LSN-047` | حذف `DNS` قبل المورد السحابي + قصر `CORS` على الأصل الصريح مع `Vary: Origin` |

## 2. السلاسل المترابطة (`Chaining`)
- **`Subdomain Takeover` + `CORS *.corp.invalid`:** لو أُمكنت المطالبة بـ `events-old.corp.invalid` يصبح أصلًا موثوقًا داخل `CORS` و`Same-Site` لقراءة بيانات `api.corp.invalid`!
- **`postMessage` + `innerHTML` + `CSP unsafe-inline`:** عدم التحقق من `origin` يفتح `DOM XSS` ثم يفشل دفاع العمق `CSP` في احتوائها بسبب `'unsafe-inline'`.

## 3. اختبارات محظورة نشطًا على إنتاج حي
1. **`HTTP Request Smuggling`:** قد تتداخل الطلبات مع جلسات مستخدمين حقيقيين على اتصال `TCP` مشترك.
2. **`Server-Side Prototype Pollution` في `Node.js`:** قد تلوث `Object.prototype` المشترك وتسبب `DoS` لجميع المستخدمين.
3. **`Race Conditions` بدفعات ضخمة / `Cache Poisoning` بلا `Cache Buster`:** قد تثقل الخوادم أو تلوّث الردود العامة لكل الزوار.
