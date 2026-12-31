---
id: LAB-019
title: Local Response Diffing and Chaining Analysis Lab
level: 4
module: MOD-06
prereqs: [LSN-060, LSN-061, LSN-062, LSN-063]
concepts: [diffing, chaining, safe-poc, code-assisted]
labs: [LAB-019]
assessment: ASM-005
sources: [SRC-0026, SRC-0061, SRC-0062, SRC-0065]
status: manual_pull_required
verified: 2026-12-31
---

# دليل تشغيل المختبر المحلي `LAB-019` — Local Response Diffing and Chaining Analysis Lab

> **الحالة الحالية (`manual_pull_required` — `GAP-001`):** يعمل `Docker Desktop` (`Server 28.4.0`) واجتاز `docker-compose.yml` فحص الصياغة (`EV-014`). لم تُسحب الصورة تلقائيًا — اسحبها يدويًا وفق الخطوات أدناه.
> **تنبيه `verify.sh`:** يفحص المنفذ `3001` فقط — تحقّق عبر طلب `API` فعلي مثل `curl -s http://127.0.0.1:3001/rest/products/search?q=juice`.

## المهارة المستهدفة
تطبيق المقارنة السلوكية (Single-Variable Testing) وبناء سلاسل واقعية وتصميم PoC آمن.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-060, LSN-061, LSN-062, LSN-063`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull bkimminich/juice-shop`
   `docker image inspect --format='{{index .RepoDigests 0}}' bkimminich/juice-shop`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:3001`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. سجّل `Baseline` لحسابين وطبّع الحقول الديناميكية قبل مقارنة الاستجابات.
2. حلّل فرضية ربط ملاحظتين منخفضتين وحدد هل تتقاطعان عند حد ثقة حقيقي أم تضخيم نظري.
3. أعد صياغة الدليل وفق مبدأ `Minimum Viable Evidence` مع تنقيح الأسرار بالكامل.

## المخرجات المطلوبة
جدول `Diff` لثلاث حالات + مخطط سلسلة موثق وخطة `PoC` منقحة.

## شرط النجاح
فصل الضوضاء عن الفرق الأمني وتحديد الإصلاح الجذري لا ترقيع الرابط فقط.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:3001` (مقيّد بـ `127.0.0.1` فقط).
- يعتمد على نسخة معزولة من `OWASP Juice Shop` على منفذ `3001` لتجنب التعارض مع `LAB-003`.
