---
id: LAB-003
title: OWASP Juice Shop Local Lab
level: 1
module: MOD-01
prereqs: [LSN-008, LSN-010, LSN-012, LSN-013, LSN-016]
concepts: [juice-shop, proxy, access-control, source-review]
labs: [LAB-003]
assessment: ASM-002
sources: [SRC-0026, SRC-0065]
status: blocked
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-003` — OWASP Juice Shop Local Lab

> **الحالة الحالية (`blocked` — `GAP-001`):** تعذّر تشغيل `docker compose up -d` آليًا لأن محرك `Docker Desktop` متوقف في بيئة البناء (`EV-003`). لم تُختلَق أي `image digests`. شغّل `Docker Desktop` واتبع الخطوات أدناه.

## المهارة المستهدفة
استطلاع تطبيق ويب حديث محليًا عبر Burp/Caido ومراجعة التدفقات والأدوار.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-008, LSN-010, LSN-012, LSN-013, LSN-016`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull bkimminich/juice-shop`
   `docker image inspect --format='{{index .RepoDigests 0}}' bkimminich/juice-shop`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:3000`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. اضبط نطاق `Proxy Scope` على `http://127.0.0.1:3000` فقط.
2. أنشئ حسابي اختبار محليين وارسم خريطة ميزات تضم 8 مسارات `API`.
3. اختبر فرضيات التحكم بالوصول وسجّل ملاحظاتك في `finding-note.md` دون أتمتة صاخبة.

## المخرجات المطلوبة
خريطة ميزات + تقرير واحد بصيغة `report.md` منقح بالكامل.

## شرط النجاح
تحديد خلل حقيقي وتفسير سببه الجذري واقتراح إصلاح معماري محدد.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:3000` (مقيّد بـ `127.0.0.1` فقط).
- التطبيق معرّض عمدًا للتدريب؛ يُحظر ربطه بـ `0.0.0.0` أو شبكة عامة.
