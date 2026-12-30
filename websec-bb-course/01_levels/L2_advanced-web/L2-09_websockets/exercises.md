---
id: EX-037
title: Tiered Exercises for LSN-037 (WebSockets)
level: 2
module: MOD-04
prereqs: [LSN-037]
concepts: [websockets, cswsh, origin-validation, authz-per-message]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0053]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-037` (أمن `WebSockets`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-09.md](../../../04_solutions/SOL-L2-09.md).

## المستوى 1 — تمرين موجّه (`Guided`)

حدد السبب الجذري لكل خلل:
1. عدم التحقق من رأس `Origin` أثناء مصافحة `101 Switching Protocols` مع كوكي `SameSite=None`.
2. التحقق من هوية المستخدم عند الاتصال فقط ثم قبول `{"subscribe_channel": "admin_alerts"}` لاحقًا.
3. عرض نص رسالة واردة من القناة عبر `chatBox.innerHTML += msg`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر للمقتطف التالي في خادم `WebSocket`:

```javascript
wss.on("connection", (ws, req) => {
  ws.on("message", async (raw) => {
    const data = JSON.parse(raw);
    const msgs = await db.getMessages(data.roomId);
    ws.send(JSON.stringify(msgs));
  });
});
```

- **تلميح محدود:** راجع المصافحة، والتحقق من المخطط والنوع، والتفويض على مستوى الغرفة، وحدود المعدل.
- **المطلوب:** استخرج 4 فجوات مستقلة في المقتطف واكتب الإصلاح المعماري لها.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

وضّح لماذا تظل `WebSocket` مفتوحة قد تمثل خطرًا بعد أن يضغط المستخدم على `Logout`، وكيف يعالج المعمار الآمن هذه الحالة؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

صمّم قائمة تشديد وفحص آمنة لخدمة إشعارات مالية لحظية تعمل عبر `WebSockets` (تشمل بروتوكول النقل، والمصافحة، والتفويض، وإدارة الموارد، والتعامل مع الأخطاء).
