---
id: SOL-037
title: Isolated Solutions for LSN-037 Exercises and Self-Check
level: 2
module: SOL
prereqs: [LSN-037]
concepts: [solutions, websockets]
labs: [LAB-012]
assessment: ASM-003
sources: [SRC-0053]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-037`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `CSWSH` (`Cross-Site WebSocket Hijacking`).
2. `BOLA` / `BFLA` (غياب `AuthZ` لكل رسالة/قناة).
3. `DOM-based / Stored XSS` عند عرض الرسالة كـ `HTML`.

### المستوى 2 (`Limited Hints`)
1. غياب فحص `Origin` والمصادقة عند `connection`.
2. غياب التحقق من صحة `JSON` والمخطط (قد ينهار `JSON.parse` أو يُرسل نوع خاطئ).
3. غياب فحص عضوية/صلاحية المستخدم في `data.roomId` (`BOLA`).
4. غياب حدود حجم الرسائل و`Rate Limiting`.
- **الإصلاح:** فرض `wss://`، التحقق الصارم من `Origin` و`AuthN` عند المصافحة، استخدام `try/catch` + `Schema Validation`، التحقق من ملكية الغرفة في كل رسالة، وفرض حدود الحجم والمعدل.

### المستوى 3 (`No Hints`)
لأن التحقق من الجلسة تمّ لحظة المصافحة الأولى فقط؛ فإذا لم يتتبع الخادم الاتصالات المرتبطة بكل `session_id` لإغلاقها فور `Logout` أو إلغاء الصلاحية (أو إعادة التحقق دوريًا)، يبقى المستخدم السابق أو الجلسة المسروقة تستقبل وتُرسل بيانات.

### المستوى 4 (`Composite & Unfamiliar Target`)
(1) فرض `wss://` فقط، (2) مطابقة تامة لـ `Origin` + `Ticket` قصير العمر أو `SameSite=Lax/Strict`، (3) فحص `AuthZ` لكل رسالة وإلغاء الاتصال عند `Logout`، (4) حدود حجم إطار و`Rate Limit`، و(5) عرض الرسائل بـ `textContent` ومعالجة أخطاء `JSON` دون كشف `Stack Traces`.

## حلول `self-check.md`

1. خطف اتصال `WebSocket` عبر موقع خارجي يستفيد من إرفاق الكوكي تلقائيًا عند غياب فحص `Origin`.
2. `101 Switching Protocols`.
3. لأن مصافحة `WebSocket` لا تخضع لنموذج `CORS` القياسي في المتصفحات؛ ويجب التحقق صراحةً من رأس `Origin` على الخادم.
4. عبر تمرير معرّف قناة/سجل لا يملكه المستخدم أو نص غير معاملي داخل حمولات `JSON` الواردة على الاتصال المفتوح.
5. لأن `innerHTML` تنفّذ أي وسوم `HTML`/سكربتات تصل عبر القناة كـ `XSS` في متصفح المستقبل.
