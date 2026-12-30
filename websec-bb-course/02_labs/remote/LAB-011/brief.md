---
id: LAB-011
title: PortSwigger Smuggling, Cache, and Host Header Labs
level: 2
module: MOD-04
prereqs: [LSN-033, LSN-034, LSN-035, LSN-036]
concepts: [smuggling, cache-poisoning, cache-deception, host-header]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0063, SRC-0073, SRC-0074, SRC-0075]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-011` — PortSwigger Smuggling, Cache, and Host Header Labs

## المنصة والوصول والتكلفة
- **المنصة:** PortSwigger Web Security Academy (مجاني بحساب).
- **الرابط الرسمي:** [https://portswigger.net/web-security/web-cache-poisoning](https://portswigger.net/web-security/web-cache-poisoning).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-033, LSN-034, LSN-035, LSN-036`.

## المهارة المستهدفة
فهم تناقض تحليل الطلبات ومفاتيح التخزين المؤقت وترويسة Host.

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
