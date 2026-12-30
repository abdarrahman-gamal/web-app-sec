---
id: SOL-040
title: Isolated Solutions for LSN-040 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-040]
concepts: [solutions, saml]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0047]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-040`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- `Audience`: يحدد `SP` الوحيد المقصود بهذه `Assertion`.
- `Recipient`: مسار `ACS` الذي يجب استلام الرد عليه.
- `NotOnOrAfter`: وقت انتهاء صلاحية `Assertion`.
- `InResponseTo`: يربط الرد بطلب `AuthnRequest` أصلي منعًا للردود غير المطلوبة.
- `RelayState`: الوجهة التي يعاد توجيه المستخدم إليها بعد إتمام الدخول.

### المستوى 2 (`Limited Hints`)
1. الوثوق بمفتاح `KeyInfo` القادم من الرسالة يسقط التحقق من الهوية تمامًا لأنه يمكن لأي طرف توقيع رسالة بمفتاحه الخاص؛ يجب تثبيت شهادة `IdP` محليًا في إعدادات `SP`.
2. غياب فحص `Audience` يسمح بإعادة استخدام `Assertion` موقّع صادر لـ `SP` آخر يشترك بنفس `IdP`.

### المستوى 3 (`No Hints`)
يحدث `XSW` عندما تُوقَّع عقدة `XML` صالحة داخل المستند بينما يقرأ التطبيق عقدة أخرى غير موقّعة لاستخراج `NameID`/الدور! لذا يجب التأكد أن **`Reference URI` في التوقيع يشير حرفيًا إلى نفس الـ `Assertion`** التي يستهلكها التطبيق.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) تعطيل `DTD`/`External Entities`/`XInclude` (`XXE`)، (2) التحقق من التوقيع بشهادة `IdP` المثبتة محليًا ومطابقة `Reference URI`، (3) فحص `Audience` و`Recipient` و`Destination`، (4) فحص `NotBefore`/`NotOnOrAfter` وتخزين `Assertion ID` لمنع `Replay`، (5) تقييد `RelayState` لمسار محلي/قائمة بيضاء، و(6) تدوير جلسة التطبيق المحلية بعد النجاح.

## حلول `self-check.md`

1. `IdP` يصادق المستخدم ويصدر `Assertion` موقّعة؛ `SP` يتحقق منها وينشئ الجلسة المحلية.
2. `SAML` يعتمد `XML`/`XMLDSig` (أوسع سطح خطأ مع `XXE` و`XSW`)؛ `OIDC` يعتمد `JSON`/`JWT`.
3. لأن أي مرسل يستطيع إنشاء زوج مفاتيح خاص وتوقيع رسالة مزيفة مرفقة بمفتاحه العام.
4. عبر التحقق من `NotOnOrAfter` وتخزين معرّف `Assertion ID` في قائمة رفض مؤقتة حتى انتهاء صلاحيته.
5. `Open Redirect` (تحويل المستخدم إلى موقع خارجي غير موثوق بعد إتمام الدخول).
