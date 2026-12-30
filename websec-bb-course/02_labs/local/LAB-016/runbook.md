---
id: LAB-016
title: OWASP crAPI Local Microservices Lab
level: 3
module: MOD-05
prereqs: [LSN-049, LSN-050]
concepts: [crapi, rest, openapi, bopla, mass-assignment]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0013, SRC-0027, SRC-0049, SRC-0066]
status: blocked
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-016` — OWASP crAPI Local Microservices Lab

> **الحالة الحالية (`blocked` — `GAP-001`):** تعذّر تشغيل `docker compose up -d` آليًا لأن محرك `Docker Desktop` متوقف في بيئة البناء (`EV-003`). لم تُختلَق أي `image digests`. شغّل `Docker Desktop` واتبع الخطوات أدناه.

## المهارة المستهدفة
مراجعة بنية خدمات API مصغرة ووثائق OpenAPI وعيوب BOPLA وMass Assignment.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-049, LSN-050`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull crapi/crapi-web`
   `docker image inspect --format='{{index .RepoDigests 0}}' crapi/crapi-web`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:8888`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. راجع المستودع الرسمي `SRC-0066` لتشغيل حزمة `docker-compose` الكاملة لـ `crAPI` (يتطلب `RAM >= 8GB`).
2. استخرج خريطة نقاط النهاية وميّز الحقول الحساسة في الاستجابات مقارنة بطلبات التحديث.
3. اقترح عقود `DTO` صارمة تمنع تعديل الحقول غير المسموحة أو كشف بيانات زائدة.

## المخرجات المطلوبة
مصفوفة مقارنة بين حقول القراءة والكتابة مع إصلاح معماري محدد.

## شرط النجاح
توثيق عيب `BOPLA` وربطه بالفئة العليا في `OWASP API Top 10 (2023)`.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:8888` (مقيّد بـ `127.0.0.1` فقط).
- حزمة `crAPI` متعددة الحاويات؛ راجع ملف `deploy/docker/docker-compose.yml` الرسمي عند توفر Docker.
