---
id: EX-025
title: Tiered Exercises for LSN-025 (CORS)
level: 1
module: MOD-03
prereqs: [LSN-025]
concepts: [cors, acao, acac, samesite, vary-origin]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0019, SRC-0035]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-025` (`CORS`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-13.md](../../../04_solutions/SOL-L1-13.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد هل تستدعي كل حالة تبليغًا أمنيًا أم لا، مع ذكر السبب في سطر واحد:
1. `ACAO: *` على نقطة `GET /api/public/countries` (قائمة دول عامة).
2. عكس أي `Origin` مع `ACAC: true` على `GET /api/account/profile` بوجود كوكي `SameSite=None; Secure`.
3. قبول `Origin: null` مع `ACAC: true` على نقطة تعيد بيانات خاصة.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى شرط التحقق التالي في خادم `Python`:

```python
origin = request.headers.get("Origin", "")
if origin.endswith("corp.invalid"):
    resp.headers["Access-Control-Allow-Origin"] = origin
    resp.headers["Access-Control-Allow-Credentials"] = "true"
```

- **تلميح محدود:** ابحث عن عيب `endswith` وغياب رأس التخزين المؤقت (`Cache`).
- **المطلوب:** حدد مشكلتين مستقلتين وأعد كتابة الكود بصورة صحيحة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

يظن مطور أنه يستطيع حماية نقطة `POST /api/delete-all` الخاصة بالإدارة عبر حظر جميع الأصول في `CORS` دون إضافة `AuthZ` أو `AuthN`. اشرح لماذا لا توقف `CORS` شخصًا يتصل مباشرة عبر `curl` أو `Python`.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

وجدت في برنامج مصرح به أن `GET /api/v1/me` تعكس أي `Origin` مع `ACAC: true`؛ لكن عند فحص الكوكي وجدتها `Set-Cookie: __Host-sid=...; Secure; HttpOnly; SameSite=Lax; Path=/`.
1. ما الأثر الفعلي الواقعي لهذا الإعداد في المتصفحات الحديثة؟ ولماذا لا يجوز تسميته تلقائيًا `Critical`؟
2. هل يزال يستحق الإصلاح؟ وما التوصية المتوازنة للبرنامج؟
