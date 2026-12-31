---
id: LAB-015
title: Asset Discovery, JS Analysis, Parameter Mining, and Content Discovery Lab
level: 4
module: MOD-06
prereqs: [LSN-047, LSN-056, LSN-057, LSN-058, LSN-059]
concepts: [recon, subfinder, httpx, nuclei, ffuf, param-miner, js-diffing]
labs: [LAB-015]
assessment: ASM-005
sources: [SRC-0026, SRC-0061, SRC-0064]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-015` — الاستطلاع الهادئ، تحليل `JS`، تعدين المعاملات، واكتشاف المحتوى

## الأدوات المطلوبة
**`subfinder` → `httpx` → `nuclei` (بقوالب مخصصة)** · **`ffuf`** · **`Param Miner`** · `grep` / `jq` · سكربتات [quiet-automation-and-delta-recon.md](../../../06_recon-and-bb/quiet-automation-and-delta-recon.md).

## المهام العملية (`localhost` / `PortSwigger` / `VDP` مصرح به فقط)
1. **سلسلة `CLI` الهادئة:** طبّق `subfinder → httpx -rl 5` على نطاق برنامج `VDP` يسمح بالاستطلاع السلبي/الهادئ، مع ترويسة `X-Bug-Bounty`.
2. **تحليل `JS Bundle` محلي:** نزّل ملف `main.js` من `Juice Shop` (`LAB-003`) واستخرج كل `/api/` و`/rest/` ومواضع `innerHTML`/`localStorage`/`postMessage`.
3. **تعدين المعاملات (`Param Miner` + `ffuf`):** اكتشف معاملًا مخفيًا واحدًا على `localhost` أو مختبر `PortSwigger` ولاحظ تغيّر `Content-Length`/`Status`.
4. **مقارنة `Delta Diff`:** استخدم القالب `ج` في `quiet-automation-and-delta-recon.md` لاستخراج الفرق بين نسختين من ملف `JS`.
5. *(اختياري مدفوع/مجاني جزئيًا):* غرف `Web Recon` في [TryHackMe](https://tryhackme.com/paths) لمن يريد تدريبًا إضافيًا.

## شرط النجاح (`Hunting-First`)
- تسليم مخرجات `JS` + معامل/مسار حقيقي مكتشف بـ `ffuf`/`Param Miner` + قالب `nuclei` مخصّص واحد لنمط تحققت منه يدويًا على `localhost`.
