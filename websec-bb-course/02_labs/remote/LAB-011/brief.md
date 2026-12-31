---
id: LAB-011
title: PortSwigger Smuggling, Cache Poisoning, Cache Deception, and Host Header Labs
level: 2
module: MOD-04
prereqs: [LSN-033, LSN-034, LSN-035, LSN-036]
concepts: [smuggling, desync, cache-poisoning, cache-deception, host-header, param-miner, http-request-smuggler]
labs: [LAB-011]
assessment: ASM-003
sources: [SRC-0002, SRC-0003, SRC-0063, SRC-0073, SRC-0074, SRC-0075]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-011` — `Request Smuggling` و`Cache Poisoning/Deception` و`Host Header`

## الأدوات المطلوبة
`Burp Repeater` (`Update Content-Length = Off` + إظهار `\r\n`) · **`HTTP Request Smuggler`** · **`Param Miner`** · **`Turbo Intruder`**.

## المختبرات الإلزامية المحددة
1. **[HTTP Request Smuggling](https://portswigger.net/web-security/request-smuggling)** — حلّ أولًا: *basic CL.TE*، *basic TE.CL*، و*exploiting HTTP request smuggling to capture other users' requests* (مع `HTTP/2 request smuggling via CRLF injection` لاحقًا).
2. **[Web Cache Poisoning](https://portswigger.net/web-security/web-cache-poisoning)** — استخدم `Param Miner` + `Cache Buster` (`?cb=<rand>`) لحل: *unkeyed header*، *multiple headers*، و*unkeyed query string*.
3. **[Web Cache Deception](https://portswigger.net/web-security/web-cache-deception)** — حل: *path mapping* و*cache server normalization* و*exact-match cache rules*.
4. **[HTTP Host Header Attacks](https://portswigger.net/web-security/host-header)** — حل: *Host header authentication bypass* و*Routing-based SSRF*.

## شرط النجاح (`Hunting-First`)
- **حلّ مختبرين على الأقل من كل محور** (`Solved`) + حفظ طلب `HTTP/1.1` خام کامل يُظهر `\r\n` وحدود الجسم لـ `CL.TE` أو `TE.CL` + لقطة `X-Cache: MISS → HIT` + `Age`.
