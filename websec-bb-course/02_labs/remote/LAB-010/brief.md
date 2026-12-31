---
id: LAB-010
title: PortSwigger Race Conditions, Deserialization, and XXE Labs
level: 2
module: MOD-04
prereqs: [LSN-030, LSN-031, LSN-032]
concepts: [race-conditions, turbo-intruder, single-packet, deserialization, xxe, collaborator]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0044, SRC-0045, SRC-0063, SRC-0072]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-010` — حالات التسابق `Race Conditions` و`Deserialization` و`XXE`

## الأدوات المطلوبة
**`Turbo Intruder`** أو **`Burp Repeater -> Send group in parallel (single-packet attack)`** · **`Burp Collaborator`**.

## المختبرات الإلزامية المحددة
1. **[Limit overrun race conditions](https://portswigger.net/web-security/race-conditions/lab-race-conditions-limit-overrun)** — إرسال 20 طلب تطبيق قسيمة في حزمة واحدة (`HTTP/2 Single-Packet`).
2. **[Bypassing rate limits via race conditions](https://portswigger.net/web-security/race-conditions)** (افتح مختبر `Rate limits` و`Multi-endpoint` من الفهرس الرسمي).
3. **[Exploiting XXE using external entities to retrieve files](https://portswigger.net/web-security/xxe)** — فهرس `XXE` (طبّق أول مختبرين + مختبر `Blind XXE` بـ `Collaborator`).
4. **[Modifying serialized objects](https://portswigger.net/web-security/deserialization)** — فهرس `Insecure Deserialization` (طبّق أول مختبرين).

## شرط النجاح (`Hunting-First`)
- **حل المختبرين الأول والثاني باستخدام `Single-Packet Attack` فعليًا** (`Solved`) + لقطة `HTTP` خام للطلبات المتزامنة وتوقيتها بـ `ms`.
