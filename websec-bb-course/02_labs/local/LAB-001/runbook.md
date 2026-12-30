---
id: LAB-001
title: Local HTTP, TLS, and curl Lab
level: 0
module: MOD-00
prereqs: [LSN-001, LSN-002, LSN-005, LSN-006, LSN-009]
concepts: [http, headers, curl, reverse-proxy]
labs: [LAB-001]
assessment: ASM-001
sources: [SRC-0001, SRC-0016]
status: verified
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-001` — Local HTTP, TLS, and curl Lab

> **الحالة الحالية (`verified` — `2026-12-30`):** جرى تثبيت بصمة الصورة الفعلية `nginx@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8` واختبار دورة `up -d` ← `verify.sh` (`HTTP 200`) ← `reset.sh` (`HTTP 200`) ← `down -v` بنجاح (`EV-016` في [qa-log.md](../../../09_qa/qa-log.md)).

## المهارة المستهدفة
فحص ترويسات HTTP وطرق الطلب والاستجابة وأكواد الحالة باستخدام curl محليًا.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-001, LSN-002, LSN-005, LSN-006, LSN-009`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull nginx:alpine`
   `docker image inspect --format='{{index .RepoDigests 0}}' nginx:alpine`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:8081`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. أرسل طلب `HEAD` و`GET` إلى `http://127.0.0.1:8081` وسجّل الترويسات الرئيسية.
2. غيّر قيمة `Accept` أو `User-Agent` وقارن الاستجابة عبر `Response Diffing` بسيط.
3. أوقف الحاوية وأعد ضبطها عبر `reset.sh` وتأكد من نجاح `verify.sh`.

## المخرجات المطلوبة
استجابة `200 OK` محلية من `127.0.0.1:8081` وتقرير مختصر لترويسات الخادم.

## شرط النجاح
التقاط 3 ترويسات أمنية/وصفية وتفسير وظيفة كل منها بدقة.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:8081` (مقيّد بـ `127.0.0.1` فقط).
- لا يحتاج اتصالًا بالإنترنت بعد سحب الصورة. مقيد على `127.0.0.1` فقط.
