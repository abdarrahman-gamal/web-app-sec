---
id: ASM-003
title: Level 2 Practical Gate Assessment (G-L2)
level: 2
module: MOD-04
prereqs: [LSN-029, LSN-030, LSN-031, LSN-032, LSN-033, LSN-034, LSN-035, LSN-036, LSN-037, LSN-038, LSN-039, LSN-040, LSN-041, LSN-042, LSN-043, LSN-044, LSN-045, LSN-046, LSN-047, LSN-048]
concepts: [gate-assessment, advanced-web, rubric-0-18, transfer-questions]
labs: [LAB-008, LAB-009, LAB-010, LAB-011, LAB-012, LAB-013, LAB-014, LAB-015]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0007, SRC-0009, SRC-0011, SRC-0021, SRC-0022, SRC-0032, SRC-0044, SRC-0045, SRC-0047, SRC-0051, SRC-0072, SRC-0073, SRC-0074]
status: complete
verified: 2026-12-30
---

# بوابة المستوى الثاني (`G-L2` — `ASM-003`)

تختبر هذه البوابة قدرتك على الربط بين ثغرات `L2` المتقدمة في **هدف جديد غير مألوف (`CloudEvents` / منصة فعاليات مؤسسية)**، والتمييز بين المخاطر المعمارية الجوهرية وملاحظات `Informative` مع التزام تام بضوابط السلامة وعدم الإضرار بالإنتاج.

- **معيار التصحيح:** [RUBRIC-PRACTICAL-01.md](../rubrics/RUBRIC-PRACTICAL-01.md) (`>= 14/18` ولا يوجد أي بُعد `< 2`).
- **الحلول المعزولة:** [SOL-ASM-003.md](../../04_solutions/SOL-ASM-003.md).

## السيناريو الجديد (`CloudEvents`)

تراجع المعمارية والتصميم لمنصة فعاليات تضم:
1. بوابة **`CDN`** أمامية تقبل `HTTP/2` وتحوله إلى `HTTP/1.1` للخادم الخلفي، مع قاعدة تخزين مؤقت قسرية لكل مسار ينتهي بـ `.css` أو `.js`.
2. صفحة حساب `/account` تعيد `200 OK` بمعلومات المستخدم حتى عند طلب `/account/x.css` بدون `Cache-Control: no-store`.
3. نظام **`OAuth 2.0`** يطابق `redirect_uri` ببادئة `startsWith`، ونظام **`SAML SSO`** يثق بالمفتاح الموجود داخل `KeyInfo` بالرسالة.
4. نقطة **`WebSocket`** (`wss://`) لا تتحقق من `Origin` مع كوكي `SameSite=None`، وتقرأ `room_id` من رسائل `JSON` بلا فحص عضوية.
5. نظام قسائم يستخدم `SELECT used FROM coupons WHERE code = ?` ثم `if not used: UPDATE coupons SET used = 1`.
6. واجهة **`Node.js`** تستخدم `merge(target, req.body)` مخصصة دون حظر `constructor`/`prototype`، وقالب `YAML` يعالج عبر `yaml.load()`.
7. مستمع **`postMessage`** بدون فحص `event.origin` يسند `event.data.text` إلى `innerHTML`، وسياسة `CSP` تحوي `script-src 'self' 'unsafe-inline'`.
8. سجل **`CNAME`** يشير إلى خدمة خارجية محذوفة (`events-old.corp.invalid`)، وواجهة `api.corp.invalid` تثق بكل `*.corp.invalid` في `CORS` مع `ACAC: true`.

## المهام المطلوبة

1. **التحليل الشامل (استخرج ≥ 10 عيوب مستقلة من السيناريو):**
   اربط كل عيب بالدرس المقابل (`LSN-029`–`LSN-048`)، واشرح الـ `Root Cause` والأثر الواقعي.
2. **سؤال نقلي — السلاسل (`Chaining`) وتقييم الخطورة:**
   اختر **سلسلتين مترابطتين** من السيناريو (مثل `Subdomain Takeover + CORS` أو `HTTP/2 Downgrading + Cache Deception` أو `postMessage + CSP`) واشرح كيف يضاعف ربطهما الأثر العملي.
3. **سؤال نقلي — ضوابط السلامة في الفحص الحي:**
   ما **ثلاثة** اختبارات في هذا السيناريو يُحظر تنفيذها بنشاط على خادم إنتاج حي مزدحم دون تصريح مخصص وضمان عزل (`Cache Buster`/حسابك التجريبي فقط)؟ ولماذا؟
4. **خطة الإصلاح المعماري وخطة `Retest`:**
   صمّم إصلاحًا جذريًا محددًا ومعيار تحقق `Retest` لثمانية عيوب على الأقل.

**قرار الانتقال إلى `L3`:** لا تنتقل حتى تحقق `>= 14/18` دون أي بُعد `< 2` في [progress-log.md](../../08_templates/progress-log.md).
