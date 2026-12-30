---
id: LAB-002
title: Local Browser, DOM, Cookies, and Encoding Lab
level: 0
module: MOD-00
prereqs: [LSN-003, LSN-004, LSN-007, LSN-011]
concepts: [dom, sop, cookies, encoding]
labs: [LAB-002]
assessment: ASM-001
sources: [SRC-0017, SRC-0018]
status: verified
verified: 2026-12-30
---

# دليل تشغيل المختبر المحلي `LAB-002` — Local Browser, DOM, Cookies, and Encoding Lab

> **الحالة الحالية (`verified` — `2026-12-30`):** جرى تثبيت بصمة الصورة الفعلية `nginx@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8` واختبار دورة `up -d` ← `verify.sh` (`HTTP 200`) ← `reset.sh` (`HTTP 200`) ← `down -v` بنجاح (`EV-016` في [qa-log.md](../../../09_qa/qa-log.md)).

## المهارة المستهدفة
فحص شجرة DOM وخصائص Cookies والترميز داخل أدوات مطور المتصفح.

## المتطلبات
- `Docker Desktop` مشغّل محليًا (`docker info` يعمل بنجاح).
- حاسوب معزول أو متصفح بحث مستقل (`LSN-009`).
- إتمام الدروس المتطلبة: `LSN-003, LSN-004, LSN-007, LSN-011`.

## التثبيت والتشغيل والإيقاف وإعادة الضبط
1. **سحب الصورة وتثبيت الـ `digest` الحقيقي:**
   `docker pull nginx:alpine`
   `docker image inspect --format='{{index .RepoDigests 0}}' nginx:alpine`
   أضف `@sha256:...` الفعلي إلى `image:` داخل [docker-compose.yml](docker-compose.yml).
2. **التحقق من التكوين والتشغيل:**
   `docker compose config && docker compose up -d`
3. **التحقق من الجهوزية:**
   `bash verify.sh` (يجب أن يستجيب `http://127.0.0.1:8082`).
4. **الإيقاف وإعادة الضبط:**
   `bash reset.sh` أو `docker compose down -v`.

## المهام
1. افتح `DevTools` على `http://127.0.0.1:8082` وافحص تبويبي `Network` و`Application`.
2. طبّق اختبار `Same-Origin` مفاهيميًا بتفسير مكونات `Scheme + Host + Port`.
3. حوّل نصًا اختباريًا بين `URL Encoding` و`Base64` ووضّح لماذا لا يُعَدّ الترميز تشفيرًا.

## المخرجات المطلوبة
جدول يميز `HttpOnly`, `Secure`, `SameSite` ومخرجات مقارنة للترميز.

## شرط النجاح
تحديد أثر كل خاصية كعكة وتصحيح خطأ شائع حول `Base64`.

## ملاحظات ومنافذ
- الرابط المحلي الحصري: `http://127.0.0.1:8082` (مقيّد بـ `127.0.0.1` فقط).
- مخصص للتجارب الآمنة المحلية داخل المتصفح المعزول (`LSN-009`).
