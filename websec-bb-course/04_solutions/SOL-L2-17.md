---
id: SOL-045
title: Isolated Solutions for LSN-045 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-045]
concepts: [solutions, csp]
labs: [LAB-014]
assessment: ASM-003
sources: [SRC-0021]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-045`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `'unsafe-inline'` بلا `nonce`/`hash` يلغي الحماية ضد السكربتات المضمّنة.
2. `nonce` ثابت يعرّفه للجميع ويسقط الغرض الأمني؛ يجب توليده عبر `CSPRNG` لكل طلب.
3. غياب `object-src 'none'` و`base-uri 'none'` و`frame-ancestors 'none'` (تُورَث أحيانًا أو تغيب تمامًا).

### المستوى 2 (`Limited Hints`)
1. السماح بنطاق `CDN` واسع (`*.public-cdn.invalid`) قد يستضيف مكتبات أو `JSONP` غير مقيد.
2. السماح بـ `data:` يفتح باب تحميل موارد/سكربتات مضمنة.
3. غياب `object-src`, `base-uri`, `frame-ancestors`.
- **سياسة محسّنة:** `default-src 'none'; script-src 'nonce-<RANDOM>' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none';`

### المستوى 3 (`No Hints`)
يسمح وضع `Report-Only` برصد أي سكربت شرعي قد ينكسر دون تعطيل المستخدمين فعليًا. ويُشار لضعف `CSP` أمام `Triage` عادةً ضمن تقرير **`XSS` فعلي** لتوضيح الأثر والإصلاح لا كملاحظة منفردة.

### المستوى 4 (`Composite & Unfamiliar Target`)
إذا خُزنت صفحة ديناميكية تحوي `nonce` في `CDN`، يُعاد تقديم نفس `nonce` لكل الزوار فتنهار عشوائيته! **الحل:** للصفحات **الثابتة المخزنة في `CDN`** استخدم **`hash` (`sha256-...`)** للسكربتات الثابتة أو ملفات خارجية موثوقة؛ وللصفحات **الديناميكية غير المخزنة** استخدم **`nonce`** عشوائيًا لكل طلب.

## حلول `self-check.md`

1. `object-src 'none'` يمنع عناصر `<object>`/`<embed>`؛ `base-uri 'none'` يمنع تغيير وسم `<base>` وتوجيه الروابط النسبية.
2. تتجاهل المتصفحات الحديثة `'unsafe-inline'` تلقائيًا عند وجود `nonce` أو `hash` صالحين.
3. لأنه يُثبت ويتكرر بين الطلبات والمستخدمين، فلا يعود سريًا وغير قابل للتنبؤ.
4. لأنها طبقة دفاع عمق إضافية؛ وليست الخلل الجذري الذي يسبّب `XSS`.
5. في الصفحات الثابتة (`Static HTML`) المخزنة في `CDN` حيث لا تتغير السكربتات مع كل طلب.
