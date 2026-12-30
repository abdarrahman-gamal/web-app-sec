---
id: EX-013
title: Tiered Exercises for LSN-013 (Lab Recon)
level: 1
module: MOD-01
prereqs: [LSN-013]
concepts: [recon, attack-surface, feature-mapping]
labs: [LAB-003]
assessment: ASM-002
sources: [SRC-0026]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-013` (الاستطلاع داخل المختبر)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-01.md](../../../04_solutions/SOL-L1-01.md).

## المستوى 1 — تمرين موجّه (`Guided`)

صنّف النقاط التالية حسب الأولوية (`عالية` / `متوسطة` / `منخفضة`) واذكر فرضية أمنية واحدة محتملة لكل نقطة عالية:
1. `GET /static/logo.png`
2. `POST /api/v2/invoices/export`
3. `GET /api/v1/orders/{id}`
4. `POST /api/avatar/fetch-from-url`
5. `GET /about`

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

أبلغ متعلّم عن ملف `robots.txt` يحتوي السطر `Disallow: /admin-portal` باعتباره ثغرة `High Severity` قبل أن يزور المسار أو يتحقق مما إن كان محميًا.
- **تلميح محدود:** فرّق بين الإشارة الاستطلاعية (`Recon Lead`) والثغرة المؤكدة.
- **المطلوب:** لماذا يُرفَض هذا التقرير عادةً بـ `Informative/N/A`؟ وما الذي يجب التحقق منه فعليًا في مختبرك لإثبات وجود خلل حقيقي أم لا؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

أثناء استطلاع تطبيق `SPA` محلي، لاحظت في `HTTP History` أن الواجهة تستخدم `/api/v2/profile`، لكن داخل ملف `main.js` المصغّر وجدت إشارة إلى `/api/v1/profile/legacy-export`. فسّر لماذا يُعَدّ رصد المسارات القديمة أمرًا مهمًا في المنهجية وما الضابط المعماري الذي يجب على الشركة اتباعه.

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

لنفترض أنك تبدأ استطلاع نظام إدارة مشاريع جديد مصرح به يضم 3 أدوار (`Viewer`, `Member`, `Admin`) وميزات: رفع مرفقات، دعوة أعضاء بالبريد، استيراد `XML`, وتقارير `PDF`.
1. صمّم `Attack Surface Matrix` موجزة تضم 6 صفوف (`Endpoint/Feature | Role | Data Type | Hypothesis | Priority`).
2. اذكر ضابطين يضمنان التزام استطلاعك بـ `Scope` و`ROE` وعدم إزعاج الخدمة.
