---
id: SOL-ASM-004
title: Isolated Solutions and Scoring Guide for G-L3 (ASM-004)
level: 3
module: SOL
prereqs: [ASM-004]
concepts: [solutions, gate-assessment, api-security]
labs: [LAB-013, LAB-016, LAB-017, LAB-018]
assessment: ASM-004
sources: [SRC-0013, SRC-0014, SRC-0015, SRC-0027, SRC-0050, SRC-0051, SRC-0052]
status: complete
verified: 2026-12-30
---

# الحل المرجعي ودليل تصحيح بوابة `G-L3` (`ASM-004`)

## 1. العيوب والتصنيف والإصلاح (`OWASP API Top 10:2023`)

| # | العيب | التصنيف | الدرس | الإصلاح + `Retest` |
|---:|---|---|---|---|
| 1 | `/api/v1/drivers/export` غير موثق | `API9:2023` | `LSN-049` | إيقاف `v1` أو إخضاعه لنفس ضوابط `v2` + توليد `OpenAPI` في `CI/CD` |
| 2 | `Mass Assignment` في `PATCH /api/v2/me` | `API3:2023` | `LSN-050` | `Request DTO` مع `extra="forbid"` (`Retest`: رفض `credit_limit`) |
| 3 | `Excessive Data Exposure` في `GET /api/v2/me` | `API3:2023` | `LSN-050` | `Response DTO` يقتصر على حقول العرض فقط |
| 4 | `BOLA` جماعية + غياب حد طول في `bulk-delete` | `API1` + `API4` | `LSN-051`, `LSN-052` | شرط `AND owner_id = ?` + سقف `[:50]` و`int` |
| 5 | `Rate Limit` في الذاكرة وعلى `X-Forwarded-For` | `API4:2023` | `LSN-052` | `Redis` مركزي + `Trusted Proxies` + حد `Per-Account` و`Per-IP` |
| 6 | تخزين `API Keys` نصيًا ونقلها بـ `GET ?api_key=` | `API2:2023` | `LSN-053` | تخزين `SHA-256`، نقل عبر `Authorization` فقط، تدوير وانتهاء |
| 7 | غياب فحص `scopes` عند التحقق من المفتاح | `API2` / `API5` | `LSN-053` | فرض فحص `scope` لكل نقطة نهاية وطريقة (`Deny by Default`) |
| 8 | `GraphQL Field Suggestions` + غياب `Query Cost`/`Aliases` | `API4` / `API8` | `LSN-054` | تعطيل `Suggestions` + `Query Cost` + `Persisted Queries` للعميل الرسمي |
| 9 | `GraphQL Subscriptions` بلا `Origin` (`CSWSH`) | `API2` / `API8` | `LSN-054` | مطابقة `Origin` حرفيًا + `AuthZ` لكل اشتراك وإلغاء عند `Logout` |
| 10 | `gRPC` بلا `TLS`/`mTLS` + `Reflection` + بلا `Stream Interceptor`/`Deadline` | `API2` / `API4` / `API8` | `LSN-055` | `TLS`/`mTLS` + تعطيل `Reflection` + `Unary+Stream Interceptors` + `Deadline` و`max_msg_size` |

## 2. الفرز (`Triage`) والصدق
`Field Suggestions` و`Introspection` منفردتان مجرد كشف معلومات استطلاعي (`Informative`/`Low`) ولا تسمحان بتجاوز صلاحية بذاتهما؛ بينما `BOLA` الجماعي وغياب فحص `scopes` يسمحان مباشرةً بالوصول غير المصرح به لبيانات أو أفعال مستخدمين آخرين (`High`/`Critical`).

## 3. حدود السلامة
اختبار `bulk-delete` يقتصر على سجلات أنشأتها بحساباتك التجريبية فقط؛ و`otp/verify` و`Aliases` لا تُختبر بدفعات ثقيلة (`DoS`) على إنتاج حي بل بعينة ضئيلة مسموح بها أو بالمراجعة المعمارية.
