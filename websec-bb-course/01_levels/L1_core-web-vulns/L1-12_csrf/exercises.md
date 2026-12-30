---
id: EX-024
title: Tiered Exercises for LSN-024 (CSRF)
level: 1
module: MOD-03
prereqs: [LSN-024]
concepts: [csrf, samesite, synchronizer-token, origin-check]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0034]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-024` (`CSRF`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-12.md](../../../04_solutions/SOL-L1-12.md).

## المستوى 1 — تمرين موجّه (`Guided`)

لكل حالة، حدد هل تنطبق شروط `CSRF` أم لا، مع تعليل موجز:
1. واجهة `API` تستخدم `Authorization: Bearer <token>` مخزنًا في الذاكرة ولا تعتمد على `Cookies`.
2. نموذج تغيير بريد عبر `POST` يعتمد على كوكي `SameSite=None; Secure` ولا يحتوي رمز `CSRF`.
3. عملية حذف عنصر تعتمد على كوكي `SameSite=Lax` لكنها منفذة عبر `GET /items/delete?id=10`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى كود التحقق التالي:

```python
def update_email():
    token = request.form.get("csrf")
    if token and not is_valid_token_in_pool(token):
        return "invalid", 403
    if "bank.invalid" not in request.headers.get("Referer", ""):
        return "bad referer", 403
    perform_email_update()
```

- **تلميح محدود:** ابحث عن **ثلاثة** أخطاء (`if token`, `pool` vs session, و`in referer`).
- **المطلوب:** سمّ الأخطاء الثلاثة، واكتب النسخة الصحيحة (`Fail-Closed`).

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ شكاوى `Login/Logout CSRF` غالبًا ذات أولوية منخفضة أو مستبعدة في برامج `Bug Bounty`، وما الفرق الجوهري بينها وبين `CSRF` على عملية تغيير البريد أو الصلاحيات؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق `SPA` يضم كوكي جلسة `HttpOnly; Secure; SameSite=Lax` ويستخدم `POST /api/v1/invite` بصيغة `JSON` دون رمز `CSRF` لكنه يشترط رأسًا مخصصًا `X-Requested-With: fetch`؛ وفي المقابل يسمح `CORS` بعكس أي `Origin` مع `Access-Control-Allow-Credentials: true`.
1. اشرح كيف يؤدي خطأ `CORS` إلى إضعاف حماية الرأس المخصص في هذا التطبيق.
2. صمّم الإصلاح المعماري المتكامل الذي يحمي `POST /api/v1/invite` ضد `CSRF` و`CORS`.
