---
id: LAB-020
title: Bug Bounty Operations Tabletop Simulation Brief
level: 5
module: MOD-07
prereqs: [LSN-064, LSN-065, LSN-066, LSN-067, LSN-068, LSN-069, LSN-070, LSN-071, LSN-072, LSN-073, LSN-074, LSN-075]
concepts: [scope, roe, triage, reporting, opsec]
labs: [LAB-020]
assessment: ASM-006
sources: [SRC-0057, SRC-0058, SRC-0059, SRC-0060]
status: complete
verified: 2026-12-30
---

# موجز المختبر البعيد `LAB-020` — Bug Bounty Operations Tabletop Simulation Brief

## المنصة والوصول والتكلفة
- **المنصة:** مكتبي داخلي باستخدام 06_recon-and-bb و08_templates (مجاني).
- **الرابط الرسمي:** [https://docs.hackerone.com/en/articles/8494552-defining-scope](https://docs.hackerone.com/en/articles/8494552-defining-scope).
- **البديل الداخلي عند تعطل المنصة:** الشرح المعماري المستقل والتمارين التطبيقية في الدروس `LSN-064, LSN-065, LSN-066, LSN-067, LSN-068, LSN-069, LSN-070, LSN-071, LSN-072, LSN-073, LSN-074, LSN-075`.

## المهارة المستهدفة
محاكاة قراءة السياسة وفرز التكرار وتقدير الخطورة وكتابة التقارير وOPSEC دون لمس أي نظام حي.

## المتطلبات
- حساب مجاني على المنصة عند اللزوم (لا يتطلب بطاقة بنكية للمحتوى المجاني).
- متصفح بحث معزول (`LSN-009`) وأداة `Proxy` محلية (`Burp Suite` أو `Caido`).
- **ضابط السلامة:** اختبر فقط داخل بيئة المختبر المولّدة لك في المنصة؛ يُمنع توجيه أي تجربة نحو أنظمة خارجية.

## المهام
1. راجع الدرس المرتبط وأكمل الشرح النظري والمخططات قبل فتح المختبر.
2. أنشئ جلسة مختبر معزولة وسجّل `Baseline` لكل طلب رئيسي قبل التعديل.
3. طبّق التحقق الآمن وحدّد السبب الجذري (`Root Cause`) والشروط المسبقة والإصلاح المعماري.
4. وثّق ملاحظة موجزة داخل [finding-note.md](../../../08_templates/finding-note.md) أو حل التقييم المرتبط `ASM-006`.

## المخرجات المطلوبة وشرط النجاح
- **المخرجات:** ملاحظة `Root Cause` + خطوات إعادة إنتاج آمنة ومنقحة + توصية `Remediation`.
- **شرط النجاح:** شرح **لماذا** ظهر الخلل و**كيف** يمنعه الإصلاح الجذري، وليس الاكتفاء باجتياز شارة المختبر.
