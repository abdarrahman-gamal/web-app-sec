---
id: ASM-M02
title: Module Test for MOD-02 (Injection and File Handling)
level: 1
module: MOD-02
prereqs: [LSN-017, LSN-018, LSN-019, LSN-020, LSN-021, LSN-022, LSN-023]
concepts: [module-test, injection, sqli, xss, ssti, path-traversal, file-upload]
labs: [LAB-005, LAB-006, LAB-007]
assessment: ASM-M02
sources: [SRC-0029, SRC-0030, SRC-0042, SRC-0043, SRC-0079]
status: complete
verified: 2026-12-30
---

# اختبار الوحدة `MOD-02`: الحقن والمسارات والملفات (`ASM-M02`)

> **مقاومة الحفظ:** 60% أسئلة نقلية (3–5). الحلول في [SOL-ASM-M02.md](../../04_solutions/SOL-ASM-M02.md).

1. ما السبب الجذري المشترك الذي يجمع `SQLi` و`XSS` و`OS Command Injection` و`SSTI`؟
2. ما الفرق بين الترميز المدرك للسياق (`Output Encoding`) وبين التصفية بالقائمة السوداء (`Blocklist`)؟
3. **(نقلي)** نظام رفع صور يتحقق فقط من ترويسة `Content-Type` في الطلب ثم يحفظ الملف بامتداده الأصلي داخل مجلد عام يُنفَّذ من خادم الويب. حدد فشلين تصميميين واقترح الإصلاح المعماري.
4. **(نقلي)** لماذا تظل دالة `Path.resolve` وحدها غير كافية ما لم يُتحقّق أن الناتج يبدأ بمجلد الجذر المسموح؟
5. **(نقلي)** إذا أراد مطوّر حماية استعلام `ORDER BY` حيث لا تعمل المعلمات المرتبطة (`?`)، ما البديل الآمن الصحيح؟

**معيار الاجتياز:** `>= 4/5`.
