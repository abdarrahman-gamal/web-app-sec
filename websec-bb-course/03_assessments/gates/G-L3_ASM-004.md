---
id: ASM-004
title: Level 3 Practical Gate Assessment (G-L3 - API Security)
level: 3
module: MOD-05
prereqs: [LSN-049, LSN-050, LSN-051, LSN-052, LSN-053, LSN-054, LSN-055]
concepts: [gate-assessment, api-security, rubric-0-18, transfer-questions]
labs: [LAB-013, LAB-016, LAB-017, LAB-018]
assessment: ASM-004
sources: [SRC-0013, SRC-0014, SRC-0015, SRC-0027, SRC-0048, SRC-0050, SRC-0051, SRC-0052]
status: complete
verified: 2026-12-30
---

# بوابة المستوى الثالث (`G-L3` — `ASM-004`: أمن **`API`**)

تُقيس هذه البوابة قدرتك العملية على مراجعة **منظومة `API` جديدة غير مألوفة (`FleetPay API`)** تجمع `REST` و`OpenAPI` و`GraphQL` و`gRPC`، مع التمييز الصارم بين الفجوات الحرجة والملاحظات منخفضة الأثر.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-004.md](../../04_solutions/SOL-ASM-004.md).

## السيناريو الجديد (`FleetPay API`)

تراجع معمارية منصة مدفوعات أساطيل مصرح بها تتكون من:
1. **`REST API`** موثّق بـ `OpenAPI` في `v2` (`POST /api/v2/drivers`, `PATCH /api/v2/me`)، لكن توجد إشارة في `JS` لمسار قديم `/api/v1/drivers/export` غير موثق.
2. **`PATCH /api/v2/me`** يمرّر `req.body` مباشرة إلى `Driver.update()`، و`GET /api/v2/me` يعيد كامل أعمدة الجدول بما فيها `credit_limit` و`internal_flags`.
3. **`POST /api/v2/receipts/bulk-delete`** يقبل مصفوفة `{"ids": [...]}` دون شرط `owner_id` ودون حد طول.
4. **`POST /api/v2/otp/verify`** يطبق حد معدل محفوظًا في متغير ذاكرة داخل الحاوية ويعتمد على `X-Forwarded-For`.
5. **مفاتيح `API`:** تُخزَّن نصيًا واضحًا وتُمرَّر في `?api_key=...` عبر `GET`، مع التحقق من `active=1` دون فحص عمود `scopes`.
6. **خدمة `GraphQL`:** `Introspection` معطّلة لكن `Field Suggestions` مفعّلة، `Depth Limit=5` فقط دون `Query Cost` أو حد `Aliases`، ومسار `Subscriptions` عبر `wss://` بلا فحص `Origin`.
7. **خدمة `gRPC` داخلية:** `add_insecure_port`, `Server Reflection` مفعّلة، و`Unary Interceptor` بلا `Stream Interceptor` وبلا `Deadline`.

## المهام المطلوبة

1. **التصنيف والسبب الجذري (استخرج ≥ 9 عيوب مستقلة):**
   اربط كل عيب بالرمز الصحيح في **`OWASP API Top 10 (2023)`** وبدرس `L3` (`LSN-049`–`LSN-055`).
2. **سؤال نقلي — الفرز (`Triage`) والصدق:**
   لماذا تُقيّم `Field Suggestions` أو `Introspection` منفردةً كملاحظة منخفضة الأثر عادةً، بينما يُقيَّم غياب فحص `scopes` أو `BOLA` الجماعي كـ `High`/`Critical`؟
3. **سؤال نقلي — السلامة أثناء اختبار `API4` و`GraphQL`:**
   ما الحدود الإلزامية التي تلتزم بها عند التحقق من `bulk-delete` و`otp/verify` و`GraphQL Aliases` على بيئة برنامج حي؟
4. **الإصلاح المعماري وخطة `Retest`:**
   اكتب إصلاحًا معماريًا واضحًا (مع `DTO`, `AuthZ`, `Redis`, `Query Cost`, `TLS/mTLS`) واختبار `Retest` لكل عيب.

**قرار الانتقال إلى `L4`:** لا تنتقل حتى تحقق `>= 14/18` دون أي بُعد `< 2` في [progress-log.md](../../08_templates/progress-log.md).
