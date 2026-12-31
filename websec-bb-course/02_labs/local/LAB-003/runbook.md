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
status: manual_pull_required
verified: 2026-12-31
---

# دليل تشغيل المختبر المحلي `LAB-003` — OWASP Juice Shop Local Lab

> **الحالة الحالية (`manual_pull_required` — `GAP-001`):** محرك `Docker Desktop` يعمل (`Server 28.4.0`) وإعدادات `docker-compose.yml` والسكربتات اجتازت فحص الصياغة (`EV-014`). لم تُسحب الصورة تلقائيًا لتجنّب تنزيل عدة جيجابايت — **نفّذ أوامر السحب والتشغيل التالية بنفسك**.
> **تنبيه `verify.sh`:** السكربت يفحص جهوزية المنفذ فقط (`HTTP 200..399`) ولا يثبت عمل الثغرات أو `API` — استخدم الفحص الوظيفي في الخطوة 3 أدناه.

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
3. **التحقق من الجهوزية + الفحص الوظيفي (يثبت عمل التطبيق لا المنفذ فقط):**
   - `bash verify.sh` (يتحقق من استجابة المنفذ `127.0.0.1:3000` فقط).
   - فحص وظيفي فعلي لـ `API` المنتجات: `curl -s http://127.0.0.1:3000/rest/products/search?q=apple | head -c 300` (يجب أن يعيد `JSON` يحتوي `"status":"success"` ومصفوفة `"data"`).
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
