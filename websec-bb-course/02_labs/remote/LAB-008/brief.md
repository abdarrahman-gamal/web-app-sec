---
id: LAB-008
title: PortSwigger CSRF, CORS, Clickjacking, and Open Redirect Labs
level: 1
module: MOD-03
prereqs: [LSN-024, LSN-025, LSN-026, LSN-027, LSN-046]
concepts: [csrf, cors, clickjacking, open-redirect]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0034, SRC-0035, SRC-0036, SRC-0037, SRC-0063]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-008` — PortSwigger CSRF, CORS, Clickjacking, and Open Redirect Labs

## المنصة والوصول والتكلفة
- **المنصة:** PortSwigger Web Security Academy (مجاني بحساب).
- **الرابط الرسمي:** [https://portswigger.net/web-security/all-materials](https://portswigger.net/web-security/all-materials).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-024, LSN-025, LSN-026, LSN-027, LSN-046`.

## المهارة المستهدفة
تقييم ضوابط ثقة المتصفح عبر الأصول والتمييز بين الملاحظات الحقيقية والشكلية.

## المتطلبات
- حساب مجاني على المنصة عند اللزوم (لا يتطلب بطاقة بنكية للمحتوى المجاني).
- متصفح بحث معزول (`LSN-009`) وأداة `Proxy` محلية (`Burp Suite` أو `Caido`).
- **ضابط السلامة:** اختبر فقط داخل بيئة المختبر المولّدة لك في المنصة؛ يُمنع توجيه أي تجربة نحو أنظمة خارجية.

## المهام
1. راجع الدرس المرتبط وأكمل الشرح النظري والمخططات قبل فتح المختبر.
2. أنشئ جلسة مختبر معزولة وسجّل `Baseline` لكل طلب رئيسي قبل التعديل.
3. طبّق التحقق الآمن وحدّد السبب الجذري (`Root Cause`) والشروط المسبقة والإصلاح المعماري.
4. وثّق ملاحظة موجزة داخل [finding-note.md](../../../08_templates/finding-note.md) أو حل التقييم المرتبط `ASM-002`.

## المخرجات المطلوبة وشرط النجاح
- **المخرجات:** ملاحظة `Root Cause` + خطوات إعادة إنتاج آمنة ومنقحة + توصية `Remediation`.
- **شرط النجاح:** شرح **لماذا** ظهر الخلل و**كيف** يمنعه الإصلاح الجذري، وليس الاكتفاء باجتياز شارة المختبر.
