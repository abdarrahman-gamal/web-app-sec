---
id: LAB-017
title: VAmPI Local REST API Lab
level: 3
module: MOD-05
prereqs: [LSN-051, LSN-052, LSN-053]
concepts: [vampi, bola, bfla, rate-limiting, api-auth]
labs: [LAB-017]
assessment: ASM-004
sources: [SRC-0027, SRC-0048, SRC-0067]
status: blocked
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-017` — VAmPI Local REST API Lab

> **الحالة الحالية (`blocked` — `GAP-001`):** تعذّر تشغيل `docker compose up -d` آليًا لأن محرك `Docker Desktop` متوقف في بيئة البناء (`EV-003`). لم تُختلَق أي `image digests`. شغّل `Docker Desktop` واتبع الخطوات أدناه.

## المهارة المستهدفة
اختبار تدفقات BOLA وBFLA وحدود المعدل ومخططات مصادقة API على خادم Flask خفيف.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-051, LSN-052, LSN-053`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull erev0s/vampi`
   `docker image inspect --format='{{index .RepoDigests 0}}' erev0s/vampi`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:5000`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. أنشئ حسابي اختبار محليين داخل `VAmPI` وحلل مواصفة `OpenAPI` المرفقة.
2. نفّذ مقارنة سلوكية بين استجابة المالك واستجابة مستخدم آخر لنفس المعرّف.
3. وثّق السبب الجذري وخطة `Retest` وإصلاح `AuthZ` المركزي.

## المخرجات المطلوبة
ملاحظة `finding-note.md` وتقرير واحد بصيغة `report.md` منقح.

## شرط النجاح
التمييز الدقيق بين `BOLA` و`BFLA` وتقديم إصلاح يطبق الرفض الافتراضي.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:5000` (مقيّد بـ `127.0.0.1` فقط).
- مناسب للأجهزة متوسطة الموارد مقارنة بـ `crAPI`. يُربط بـ `127.0.0.1` فقط.
