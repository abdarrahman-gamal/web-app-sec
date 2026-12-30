---
id: EX-040
title: Tiered Exercises for LSN-040 (SAML 2.0)
level: 2
module: MOD-04
prereqs: [LSN-040]
concepts: [saml, sso, xsw, audience, replay]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0047]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-040` (أمن `SAML 2.0`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-12.md](../../../04_solutions/SOL-L2-12.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد معنى ووظيفة كل حقل في `SAML Assertion`: `Audience` · `Recipient` · `NotOnOrAfter` · `InResponseTo` · `RelayState`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

يتحقق تطبيق `SP` من توقيع `SAMLResponse` باستخدام المفتاح العام المضمن داخل وسم `KeyInfo` في الرسالة الواردة نفسها، ولا يفحص `Audience`.
- **تلميح محدود:** فكّر في مصدر الثقة (`Trust Anchor`) وفي تعدد تطبيقات الـ `IdP`.
- **المطلوب:** حدد الخللين الجوهريين واكتب الإصلاح المعتمد لكل منهما.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح المقصود بـ **`XML Signature Wrapping (XSW)`** مفاهيميًا، ولماذا لا يكفي مجرد التأكد من وجود عنصر واحد موقّع داخل المستند دون ربطه بالعنصر الذي تُستخرج منه الهوية؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك نقطة `ACS` لتطبيق مؤسسي جديد يفعّل `SAML 2.0` مع `IdP` مشترك. صمّم قائمة تحقق (`ACS Security Checklist`) من 6 بنود تغطي: `XXE`, التوقيع، `Audience/Recipient`, الوقت و`Replay`, `RelayState`, وتدوير الجلسة.
