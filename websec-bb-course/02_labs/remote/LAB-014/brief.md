---
id: LAB-014
title: "PortSwigger Client-Side: DOM Clobbering, Prototype Pollution, postMessage, CSP"
level: 2
module: MOD-04
prereqs: [LSN-042, LSN-043, LSN-044, LSN-045, LSN-048]
concepts: [dom-clobbering, prototype-pollution, postmessage, csp]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021, SRC-0022, SRC-0032, SRC-0063]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-014` — PortSwigger Client-Side: DOM Clobbering, Prototype Pollution, postMessage, CSP

## المنصة والوصول والتكلفة
- **المنصة:** PortSwigger Web Security Academy (مجاني بحساب).
- **الرابط الرسمي:** [https://portswigger.net/web-security/all-materials](https://portswigger.net/web-security/all-materials).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-042, LSN-043, LSN-044, LSN-045, LSN-048`.

## المهارة المستهدفة
تقييم أمان المتصفح والـ DOM وفعالية سياسات CSP الدفاعية.

## المتطلبات
- حساب مجاني على المنصة عند اللزوم (لا يتطلب بطاقة بنكية للمحتوى المجاني).
- متصفح بحث معزول (`LSN-009`) وأداة `Proxy` محلية (`Burp Suite` أو `Caido`).
- **ضابط السلامة:** اختبر فقط داخل بيئة المختبر المولّدة لك في المنصة؛ يُمنع توجيه أي تجربة نحو أنظمة خارجية.

## المهام
1. راجع الدرس المرتبط وأكمل الشرح النظري والمخططات قبل فتح المختبر.
2. أنشئ جلسة مختبر معزولة وسجّل `Baseline` لكل طلب رئيسي قبل التعديل.
3. طبّق التحقق الآمن وحدّد السبب الجذري (`Root Cause`) والشروط المسبقة والإصلاح المعماري.
4. وثّق ملاحظة موجزة داخل [finding-note.md](../../../08_templates/finding-note.md) أو حل التقييم المرتبط `ASM-003`.

## المخرجات المطلوبة وشرط النجاح
- **المخرجات:** ملاحظة `Root Cause` + خطوات إعادة إنتاج آمنة ومنقحة + توصية `Remediation`.
- **شرط النجاح:** شرح **لماذا** ظهر الخلل و**كيف** يمنعه الإصلاح الجذري، وليس الاكتفاء باجتياز شارة المختبر.
