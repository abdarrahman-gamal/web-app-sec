---
id: CS-002
title: OWASP Web and API Risk Mapping Cheatsheet
level: 3
module: REF
prereqs: [LSN-016, LSN-049]
concepts: [owasp, api-security, cwe, remediation]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0023, SRC-0024, SRC-0027, SRC-0050, SRC-0055]
status: complete
verified: 2026-12-30
---

# ورقة مرجعية سريعة: ربط مخاطر `OWASP` للويب و`API` بالإصلاح الجذري

| العائلة | التصنيف الشائع (`API 2023` / `Web`) | السبب الجذري الأساسي | الإصلاح المعماري الصحيح |
|---|---|---|---|
| `BOLA` / `IDOR` | `API1:2023` / `A01:2025` | غياب التحقق من ملكية الكائن على جهة الخادم | فرض `AuthZ` في كل نقطة نهاية ومطابقة الهوية الموثقة مع مالك السجل |
| `Broken Authentication` | `API2:2023` / `A07:2021` | رموز ضعيفة أو غياب تحقق توقيع `JWT` أو `MFA` | `RFC 8725`/`9700`، قوائم خوارزميات صريحة، وانتهاء صلاحية قصير |
| `BOPLA / Mass Assignment` | `API3:2023` / `CWE-915` | ربط جسم `JSON` مباشرة بكائن قاعدة البيانات | استخدام `DTO` / قائمة بيضاء صريحة للحقول القابلة للتعديل |
| `Resource Consumption` | `API4:2023` | غياب `Rate Limiting` وحدود حجم/عمق الاستعلام | حدود معدل لكل هوية و`IP` وحدود `Pagination` وعمق `GraphQL` |
| `BFLA` | `API5:2023` / `A01:2025` | إخفاء الأزرار الإدارية بالواجهة دون حظرها بالخادم | سياسة رفض افتراضي (`Deny by Default`) وفحص الدور في الخادم |
| `SSRF` | `API7:2023` / `A10:2021` | جلب `URL` من مدخل غير موثوق دون عزل أو قائمة بيضاء | قائمة بيضاء للمضيفين، منع شبكات `Private/Metadata`، وعزل الشبكة |
| `SQLi` | `CWE-89` | دمج المدخلات في نص استعلام `SQL` | `Parameterized Queries` / `Prepared Statements` |
| `XSS` | `CWE-79` | إخراج بيانات غير مرمزة سياقيًا أو `innerHTML` | `Context-aware Output Encoding` واستخدام `textContent` و`CSP` |
| `XXE` | `CWE-611` | تفعيل `DTD` والكيانات الخارجية في محلل `XML` | تعطيل `DTD` و`External Entities` و`XInclude` كليًا |
| `CSRF` | `CWE-352` | الاعتماد التلقائي على الكوكي لتنفيذ إجراءات حساسة | رمز `CSRF` مرتبط بالجلسة + `SameSite` + تحقق `Origin` |
