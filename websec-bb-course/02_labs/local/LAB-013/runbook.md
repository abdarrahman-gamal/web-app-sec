---
id: LAB-013
title: Damn Vulnerable GraphQL Application (DVGA) Local Lab
level: 3
module: MOD-05
prereqs: [LSN-038, LSN-054]
concepts: [graphql, dvga, introspection, query-cost]
labs: [LAB-013]
assessment: ASM-004
sources: [SRC-0014, SRC-0051, SRC-0068]
status: blocked
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-013` — Damn Vulnerable GraphQL Application (DVGA) Local Lab

> **الحالة الحالية (`blocked` — `GAP-001`):** تعذّر تشغيل `docker compose up -d` آليًا لأن محرك `Docker Desktop` متوقف في بيئة البناء (`EV-003`). لم تُختلَق أي `image digests`. شغّل `Docker Desktop` واتبع الخطوات أدناه.

## المهارة المستهدفة
تقييم مخططات GraphQL ومقارنة ضوابط العمق والتكلفة وField Suggestions محليًا.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-038, LSN-054`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull dolevf/dvga`
   `docker image inspect --format='{{index .RepoDigests 0}}' dolevf/dvga`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:5013`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. اقرأ المخطط العام داخل الواجهة المحلية وميّز بين `Query` و`Mutation`.
2. قارن بين تفعيل `Introspection` وتعطيلها مع بقاء `Field Suggestions`.
3. صغ توصية إصلاح معمارية تشمل `Depth Limit` و`Query Cost` و`AuthZ` لكل حقل.

## المخرجات المطلوبة
ملخص تدقيق معماري يغطي ضوابط `GraphQL` الخمسة الرئيسية.

## شرط النجاح
التفريق الصحيح بين ملاحظة معلوماتية منخفضة وخلل تفويض حقيقي.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:5013` (مقيّد بـ `127.0.0.1` فقط).
- يُشغَّل محليًا فقط على `127.0.0.1:5013` لأغراض التدريب المصرح به.
