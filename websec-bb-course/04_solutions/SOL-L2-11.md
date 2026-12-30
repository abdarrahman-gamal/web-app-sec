---
id: SOL-039
title: Isolated Solutions for LSN-039 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-039]
concepts: [solutions, oauth2, oidc]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0009, SRC-0077]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-039`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `OAuth 2.0` تفويض لوصول محدود؛ `OIDC` طبقة مصادقة وهوية فوقه.
2. `state` لحماية التدفق من `CSRF`؛ `nonce` لربط `ID Token` ومنع إعادة التشغيل.
3. `Access Token` للوصول لموارد `API`؛ `ID Token` لإثبات هوية المستخدم للعميل.

### المستوى 2 (`Limited Hints`)
مطابقة البادئة (`startsWith`) تقبل تمرير مسار `/go?next=...` كـ `redirect_uri`، وعند عودة خادم الهوية بالـ `code` يعيد مسار `Open Redirect` توجيه المتصفح مع الرمز لوجهة خارجية. **الإصلاح المزدوج:** (1) مطابقة حرفية تامة (`Exact Match`) لـ `redirect_uri` مسجل مسبقًا، و(2) إصلاح `Open Redirect` بقائمة بيضاء صارمة.

### المستوى 3 (`No Hints`)
`Implicit Grant` يكشف `Access Token` مباشرة في المتصفح (`URL Fragment`) ويزيد سطح التسرب عبر السجلات أو `Referer`؛ أما `PKCE` فيربط تبادل `Authorization Code` بـ `code_verifier` سري لا يعرفه إلا العميل الذي بدأ الطلب، فيمنع استخدام أي رمز مسرب.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. (أ) غياب `state` (`Account Linking CSRF`)، (ب) غياب التحقق من `email_verified`، و(ج) عدم الاعتماد على `(iss, sub)` كمفتاح هوية ثابت.
2. **خطة الإصلاح:** فرض `state` عشوائي مربوط بالجلسة في كل ربط وتسجيل دخول؛ اعتماد `(iss, sub)` كمفتاح أساسي؛ اشتراط `email_verified === true` وإعادة المصادقة قبل دمج حساب قائم؛ وتطبيق `PKCE` و`Exact redirect_uri` و`nonce`.

## حلول `self-check.md`

1. المطابقة الحرفية التامة (`Exact String Match`) مع عناوين مسجلة مسبقًا.
2. ربط استجابة `OAuth` بجلسة المستخدم التي بدأت الطلب لمنع `CSRF`.
3. لأن بعض المزودين يسمحون ببريد غير مؤكد قد ينتحل بريد حساب موجود في التطبيق الآخر.
4. يشترط تقديم `code_verifier` الأصلي عند تبادل الرمز، فلا يصلح الرمز المعترض وحده.
5. لأنه يسمح بربط حساب طرف خارجي بحساب الضحية المسجّل حاليًا مما قد يمنحه دخولًا لاحقًا للحساب.
