---
id: LAB-010
title: PortSwigger Race Conditions, Deserialization, and XXE Labs
level: 2
module: MOD-04
prereqs: [LSN-030, LSN-031, LSN-032]
concepts: [race-conditions, deserialization, xxe]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0044, SRC-0045, SRC-0063, SRC-0072]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-010` — PortSwigger Race Conditions, Deserialization, and XXE Labs

## المنصة والوصول والتكلفة
- **المنصة:** PortSwigger Web Security Academy (مجاني بحساب).
- **الرابط الرسمي:** [https://portswigger.net/web-security/race-conditions](https://portswigger.net/web-security/race-conditions).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-030, LSN-031, LSN-032`.

## المهارة المستهدفة
دراسة أخطاء التزامن ومعالجة البيانات المعقدة ومحللات XML.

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
