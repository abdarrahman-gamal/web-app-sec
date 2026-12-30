---
id: EX-028
title: Tiered Exercises for LSN-028 (SSRF)
level: 1
module: MOD-03
prereqs: [LSN-028]
concepts: [ssrf, allowlist, egress-firewall, dns-rebinding]
labs: [LAB-009]
assessment: ASM-002
sources: [SRC-0033]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-028` (`SSRF`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-16.md](../../../04_solutions/SOL-L1-16.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد الطبقة الدفاعية المناسبة (`Allowlist` / `DNS+IP Check` / `Egress Firewall` / `IMDSv2`) لكل مخاطرة:
1. خادم يرسل `GET` فقط إلى واجهة مزود طقس وحيد.
2. ميزة `Webhook` يجب أن تسمح للعملاء بإدخال نطاقاتهم العامة المختلفة.
3. خدمة سحابية تحتوي بيانات وصفية على `169.254.169.254`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر إلى الدالة التالية:

```python
def preview(url: str):
    if not url.startswith("http") or "127.0.0.1" in url:
        return "blocked"
    return requests.get(url, allow_redirects=True, timeout=5).text
```

- **تلميح محدود:** افحص `allow_redirects` و`DNS` و`IPv6` ونطاقات `RFC 1918` و`Link-Local`.
- **المطلوب:** حدد 4 فجوات مستقلة، واذكر أهم خطوة معمارية على مستوى الشبكة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

اشرح الفرق بين `Blind SSRF` (مجرد تأكيد أن الخادم تواصل مع نطاق اختبار خارجي تملكه) و`In-Band SSRF`، ووضّح لماذا يُعدّ تصنيف الأولى دائمًا كـ `Critical` خطأً مهنيًا.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

منصة `SaaS` تقدم ميزة "تحويل صفحة ويب لملف `PDF`" (`HTML-to-PDF`) وميزة `Webhook`، وكلاهما يعمل على نفس الخادم الذي يصل لشبكة قاعدة البيانات الداخلية.
1. ما الأخطار الناتجة عن غياب العزل الشبكي هنا؟
2. ما هو `DNS Rebinding` مفاهيميًا، وكيف تمنعه في ميزة `Webhook`؟
3. صمّم معمارية دفاعية من 4 طبقات لعزل الميزتين وحماية البيانات الوصفية والشبكة الداخلية.
