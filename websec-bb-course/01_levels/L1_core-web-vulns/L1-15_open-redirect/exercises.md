---
id: EX-027
title: Tiered Exercises for LSN-027 (Open Redirect)
level: 1
module: MOD-03
prereqs: [LSN-027]
concepts: [open-redirect, allowlist, chaining]
labs: [LAB-008]
assessment: ASM-002
sources: [SRC-0037]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-027` (`Open Redirect`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-15.md](../../../04_solutions/SOL-L1-15.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد لكل شرط تحقق سبب ضعفه:
1. `if next_url.startswith("/"):`
2. `if "app.invalid" in next_url:`
3. `if next_url:` ثم إسناد مباشر إلى `location.href`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر لدالة خادم: يقبل `/go?dest=dashboard` لكنه يستبدلها بـ `/go?dest=https://...` إذا مرر المستخدم رابطًا كاملًا.
- **تلميح محدود:** ما البديل الذي يمنع تمرير أي رابط أصلًا؟
- **المطلوب:** اكتب تصميم `REDIRECT_MAP` مع قيمة افتراضية آمنة.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا يرفض كثير من برامج `Bug Bounty` تقارير `Open Redirect` المنفردة أو يدفعون عليها مكافآت منخفضة جدًا، بينما يدفعون مبالغ مرتفعة لنفس الخلل عند ربطه بتدفق `OAuth 2.0`؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أمامك رابط تسجيل خروج `GET /logout?return=https://app.invalid/home` يتحقق باستخدام `new URL(target)` من أن `hostname.endsWith("app.invalid")` فقط دون فحص `protocol` ولا النقطة السابقة ولا `\`، ويُمرّر النتيجة لاحقًا لـ `location.href`.
1. استخرج 3 فجوات مختلفة في هذا المنطق.
2. اكتب إصلاحًا كاملاً في `JavaScript` يقبل فقط المسارات المحلية الآمنة أو أصلًا مطابقًا تمامًا (`origin === "https://app.invalid"`).
