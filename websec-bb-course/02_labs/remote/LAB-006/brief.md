---
id: LAB-006
title: PortSwigger SSTI and OS Command Injection Labs
level: 1
module: MOD-02
prereqs: [LSN-019, LSN-020]
concepts: [ssti, os-command-injection, collaborator, blind-oob]
labs: [LAB-006]
assessment: ASM-002
sources: [SRC-0043, SRC-0063]
status: complete
verified: 2026-12-31
---

# مختبر `LAB-006` — `SSTI` وحقن أوامر النظام `OS Command Injection`

## الأدوات المطلوبة
`Burp Repeater` · **`Burp Collaborator`** (أو `Interactsh` مجانًا للثغرات العمياء).

## المختبرات الإلزامية المحددة
1. **[Basic server-side template injection](https://portswigger.net/web-security/server-side-template-injection/exploiting/lab-server-side-template-injection-basic)** — ابدأ بسبر حسابي (`{{7*7}}` / `<%= 7*7 %>`).
2. **[Basic server-side template injection (code context)](https://portswigger.net/web-security/server-side-template-injection/exploiting/lab-server-side-template-injection-basic-code-context)** — الخروج من سياق تعبير القالب.
3. **[OS command injection, simple case](https://portswigger.net/web-security/os-command-injection/lab-simple)** — تنفيذ `whoami` عبر فاصل أوامر.
4. **[Blind OS command injection with out-of-band interaction](https://portswigger.net/web-security/os-command-injection/lab-blind-out-of-band)** — التقاط `DNS/HTTP` عبر `Collaborator`.

*(فهرس إضافي: [SSTI](https://portswigger.net/web-security/server-side-template-injection) · [OS Command Injection](https://portswigger.net/web-security/os-command-injection))*

## شرط النجاح (`Hunting-First`)
- **حل المختبرات الأربعة فعليًا** (`Solved`) + حفظ زوج `HTTP` خام (أو لقطة تفاعل `Collaborator`) + توثيق مختصر في `finding-note.md`.
