---
id: EX-036
title: Tiered Exercises for LSN-036 (Host Header Attacks)
level: 2
module: MOD-04
prereqs: [LSN-036]
concepts: [host-header, x-forwarded-host, password-reset-poisoning]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0075]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-036` (هجمات رأس `Host`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-08.md](../../../04_solutions/SOL-L2-08.md).

## المستوى 1 — تمرين موجّه (`Guided`)

اذكر السياقات الأربعة الرئيسية التي يصبح فيها الوثوق برأس `Host` خطرًا حقيقيًا، مع سطر أثر لكل سياق.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى دالة إرسال رابط الاستعادة:

```python
reset_link = f"https://{request.headers.get('X-Forwarded-Host', request.host)}/reset?t={token}"
send_mail(user.email, reset_link)
```

- **تلميح محدود:** قارن بين مصدر النطاق من الطلب ومن إعدادات الخادم.
- **المطلوب:** سمّ الخلل الأمني، والشرط المسبق لوصول الأثر، واكتب النسخة الآمنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا قد يرفض فريق `Triage` تقريرًا يقول فقط: "الخادم يعيد `200 OK` عند وضع `Host: test.invalid`"، بينما يقبل تقريرًا يثبت ظهور النطاق داخل رابط استعادة كلمة المرور في بريد حساب الاختبار؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك تطبيق خلف `Nginx` يحتوي ميزة `forgot-password` وصفحة عامة مخزنة بـ `CDN` تستخدم `url_for(..., _external=True)` لإنشاء رابط `<link rel="canonical">`. ضع خطة إصلاح كاملة تشمل `Nginx`, متغيرات البيئة، و`Trusted Proxies` و`ALLOWED_HOSTS` واختبار `Retest` آمن.
