---
id: LAB-007
title: PortSwigger NoSQL, Path Traversal, and File Upload Labs
level: 1
module: MOD-02
prereqs: [LSN-021, LSN-022, LSN-023]
concepts: [nosql, path-traversal, file-upload]
labs: [LAB-007]
assessment: ASM-002
sources: [SRC-0042, SRC-0063, SRC-0079, SRC-0080]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-007` — PortSwigger NoSQL, Path Traversal, and File Upload Labs

## المنصة والوصول والتكلفة
- **المنصة:** PortSwigger Web Security Academy (مجاني بحساب).
- **الرابط الرسمي:** [https://portswigger.net/web-security/all-materials](https://portswigger.net/web-security/all-materials).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-021, LSN-022, LSN-023`.

## المهارة المستهدفة
تقييم التحقق من المدخلات وتطبيع المسارات وتأمين رفع الملفات بقوائم السماح.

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
