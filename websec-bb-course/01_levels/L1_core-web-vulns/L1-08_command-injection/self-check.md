---
id: CHK-020
title: Self-Check for LSN-020 (OS Command Injection)
level: 1
module: MOD-02
prereqs: [LSN-020]
concepts: [command-injection, self-check]
labs: [LAB-006]
assessment: ASM-002
sources: [SRC-0043]
status: complete
verified: 2026-12-30
---

# الفحص الذاتي للدرس `LSN-020`

أجب دون مراجعة الدرس (الأسئلة 3–5 نقلية — 60%). الحلول في [SOL-L1-08.md](../../../04_solutions/SOL-L1-08.md).

1. ما السبب الجذري التقني لثغرة `OS Command Injection`؟
2. ما الفرق بين `exec()` في `Node.js` و`execFile(..., { shell: false })`؟
3. **(نقلي)** ما هو `Argument Injection` ولماذا قد يبقى قائمًا رغم استخدام `shell=False`؟
4. **(نقلي)** لماذا يعدّ استبدال الأمر بمكتبة برمجية أصلية أفضل من أي تعقيم أو تصفية لأوامر الـ `Shell`؟
5. **(نقلي)** لماذا يجب أن يعمل تطبيق الويب بحساب نظام `non-root` حتى لو أُصلحت جميع استدعاءات `subprocess`؟

**معيار الاجتياز:** `>= 4/5`.
