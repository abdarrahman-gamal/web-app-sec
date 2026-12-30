---
id: SOL-032
title: Isolated Solutions for LSN-032 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-032]
concepts: [solutions, xxe]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0045]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-032`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
- **4 صيغ/بروتوكولات:** `SVG`, `DOCX`/`XLSX` (أرشيفات `ZIP` تحوي `XML`), `SAML SSO`, و`SOAP`/`RSS`.
- **3 أخطار:** قراءة ملفات محلية، `SSRF`، واستنزاف الموارد (`Entity Expansion / DoS`).

### المستوى 2 (`Limited Hints`)
1. `if "SYSTEM" in xml_text` قائمة سوداء هشة تتجاهل اختلاف الأحرف والكيانات الأخرى و`XInclude`.
2. إبقاء `XInclude` و`DTD` مفعّلين داخل المحلل يسمح بجلب موارد خارجية مستقلة عن `DTD`.
- **الإعداد الصحيح:** تعطيل `DOCTYPE`/`DTD` والكيانات الخارجية و`XInclude` على مستوى المحلل (`defusedxml` في `Python` أو `disallow-doctype-decl=true` في `Java`).

### المستوى 3 (`No Hints`)
لأن التشديد الجزئي يخلق وهم أمان زائف بينما تظل مسارات بديلة (مثل `External Parameter Entities` أو `XInclude` أو `Schema/XSLT`) مفتوحة؛ فالمعالجة غير الآمنة أشد خطرًا من رفض الملف (`Fail-Closed`).

### المستوى 4 (`Composite & Unfamiliar Target`)
1. (أ) محلّل `XML` داخل معالجة `DOCX`، (ب) قبول `application/xml` غير المقصود في `REST API`، و(ج) محلّل `XML` الخاص بـ `SAML SSO`.
2. **خطة التشديد:** تعطيل `application/xml` نهائيًا في مسارات `JSON`؛ استبدال محللات `DOCX`/`SAML` بمحللات محصّنة ترفض `DOCTYPE` وتوقف `XInclude` والكيانات الخارجية؛ وفرض `Egress Firewall` كدفاع عمق ضد أي `SSRF` غير متوقع.

## حلول `self-check.md`

1. معالجة محلل `XML` غير مقيد لتعريفات `DTD` أو كيانات خارجية قادمة من مدخل غير موثوق.
2. لأن حظر كلمة نصية يفشل أمام تباين الصيغ و`XInclude`؛ التعطيل في المحلل يزيل الميزة نفسها من الجذر.
3. لأن `XInclude` تستطيع جلب موارد خارجية مستقلة تمامًا عن `DTD`.
4. إذا كان إطار العمل يفعّل محلل `XML` تلقائيًا لمجرد تغيير رأس `Content-Type` في الطلب.
5. لأنها هجوم حرمان من الخدمة (`DoS`) قد يسقط الخادم ويخالف `ROE` والسلامة.
