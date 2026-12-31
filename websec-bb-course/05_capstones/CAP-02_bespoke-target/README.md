---
id: CAP-02
title: Capstone 02 - Bespoke Unfamiliar Target (RelayDesk)
level: 6
module: MOD-08
prereqs: [LSN-060, LSN-061, LSN-062, LSN-077]
concepts: [cap-02, bespoke-target, unfamiliar-target, multi-family-audit, remediation]
labs: [LAB-003, LAB-016, LAB-019]
assessment: ASM-007
sources: [SRC-0025, SRC-0026, SRC-0027, SRC-0065, SRC-0066]
status: verified
verified: 2026-12-30
---

# مشروع التخرج `CAP-02`: الهدف المحلي المبني خصيصًا (`RelayDesk`)

> **حالة البيئة والتنفيذ (`verified` للعارض المحلي — `2026-12-30`):**
> - **الجانب المعماري والوثائقي (مكتمل):** مواصفة `RelayDesk` الكاملة وتدقيق العائلات العشر ومقتطفات التصميم جاهزة في [spec-and-architecture.md](spec-and-architecture.md).
> - **الجانب التشغيلي (`Docker`):** ثُبِّتت بصمة `nginx@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8` في [docker-compose.yml](docker-compose.yml) وجرى اختبار `up -d` (`HTTP 200` على `http://127.0.0.1:8088`) ثم `down -v` بنجاح (`EV-016`).
> - **ضابط السلامة (`GAP-003`):** التزامًا بالسلامة، صُمِّم `RelayDesk` كهدف مراجعة معماري وكود دفاعي غير مُدمّر دون حمولات هجومية مسلحة أو خدمات قابلة للاستغلال عن بُعد؛ وتُمارَس الاختبارات التفاعلية الكاملة على `OWASP Juice Shop` (`LAB-003`) و`crAPI` (`LAB-016`) و`VAmPI` (`LAB-017`) و`PortSwigger Academy`.

## الهدف
تطبيق مهارات `L0`–`L5` على **هدف غير مألوف (`RelayDesk`)** يضم **`12` مكوّنًا** تغطّي **`≥ 10` عائلات ثغرات معمارية مختلفة**، بصياغة كود وإعدادات محايدة دون تلميحات مسبقة لمواضع الخلل، مع استخراج **سلسلة واقعية تربط عيبَين**.

## الملفات المتاحة في هذا المشروع
- [spec-and-architecture.md](spec-and-architecture.md): مواصفة البوابة، الأدوار، ونقاط النهاية (اقرأها أولًا قبل المراجعة).
- [docker-compose.yml](docker-compose.yml): تعريف حاوية استعراض محلية آمنة مرتبطة حصرًا بـ `127.0.0.1:8088` (قيد التفعيل اليدوي بعد تشغيل `Docker Desktop`).
- [app/index.html](app/index.html): لوحة محلية ثابتة لعرض معمارية `RelayDesk` وأدواره ونقاط النهاية داخل المتصفح.

## خطوات التشغيل اليدوية بعد تشغيل `Docker Desktop`
1. شغّل `Docker Desktop` وانتظر جاهزية المحرك (`docker info`).
2. اسحب صورة الخادم الثابتة وثبّت بصمتها (`digest`) الفعلية داخل `docker-compose.yml`:
   `docker pull nginx:alpine` ثم `docker image inspect --format='{{index .RepoDigests 0}}' nginx:alpine`.
3. تحقّق من الإعداد وشغّل محليًا:
   `docker compose config && docker compose up -d`.
4. افتح `http://127.0.0.1:8088` وابدأ التقييم.

## المهام والتسليم
1. رسم خريطة ميزات وأدوار وحدود ثقة لمنصة `RelayDesk`.
2. اكتشاف وتوثيق **`12` مكوّنًا / `≥ 10` عائلات عيوب معمارية مختلفة + سلسلة عيبَين** (دون فتح `SOL-ASM-007.md` قبل إتمام مسودتك).
3. كتابة تقارير منظمة باستخدام [report.md](../../08_templates/report.md) تشمل السبب الجذري والأثر الواقعي والإصلاح المعماري وخطة `Retest`.
4. تقييم المخرجات عبر [ASM-007](../../03_assessments/practical/ASM-007_capstones-1-and-2.md) (النجاح: `>= 14/18` دون أي بُعد `< 2`).
