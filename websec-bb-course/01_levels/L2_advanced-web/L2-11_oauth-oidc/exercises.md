---
id: EX-039
title: Tiered Exercises for LSN-039 (OAuth 2.0 and OIDC)
level: 2
module: MOD-04
prereqs: [LSN-039]
concepts: [oauth2, oidc, rfc9700, pkce, state, redirect-uri]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0009, SRC-0077]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-039` (`OAuth 2.0` و`OIDC`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-11.md](../../../04_solutions/SOL-L2-11.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر الفرق الدقيق بين كل زوج من المفاهيم التالية:
1. `OAuth 2.0` مقابل `OpenID Connect (OIDC)`.
2. `state` مقابل `nonce`.
3. `Access Token` مقابل `ID Token`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

يتحقق خادم تفويض `OAuth` من `redirect_uri` باستخدام `uri.startswith("https://app.example.invalid/")`، بينما يوجد داخل `app.example.invalid` مسار إعادة توجيه مفتوحة `/go?next=...`.
- **تلميح محدود:** تذكّر متطلبات `RFC 9700` بخصوص مطابقة `redirect_uri`.
- **المطلوب:** اشرح كيف يؤدي اقتران العيبين إلى تسرب `Authorization Code` مفاهيميًا، واكتب الإصلاح المزدوج.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا يوصي معيار **`RFC 9700` (`BCP 240`)** بإلغاء `Implicit Grant` (`response_type=token`) وفرض `PKCE` حتى للعملاء السريين (`Confidential Clients`)؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة تتيح "ربط حساب خارجي" دون إرسال `state`، وعند تسجيل الدخول عبر `OIDC` تطابق المستخدمين بحقل `email` وحده دون التحقق من `email_verified` ولا تخزين `(iss, sub)`.
1. حدد ثلاث فرضيات استغلال (`Account Linking CSRF`, `Pre-Account Takeover`, `redirect_uri` + `Open Redirect`) وصِغ طلب `HTTP` أو `HTML PoC` خام لكل منها.
2. **المهمة العملية (`Hunting-First`):** حلّ مختبر **`Forced OAuth profile linking`** أو **`OAuth account hijacking via redirect_uri`** في [LAB-012](../../../02_labs/remote/LAB-012/brief.md) (`Solved`) واكتب ملخص `Triage` يوضح الأثر (`Account Takeover` لا `Login CSRF` فقط) *(إصلاحات `RFC 9700` إضافة اختيارية +1)*.
