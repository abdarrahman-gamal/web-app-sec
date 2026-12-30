---
id: SOL-ASM-M01
title: Isolated Solutions for Module Test MOD-01
level: 1
module: SOL
prereqs: [ASM-M01]
concepts: [solutions, module-test, authn, authz, jwt]
labs: [LAB-003, LAB-004]
assessment: ASM-M01
sources: [SRC-0011, SRC-0038, SRC-0039]
status: complete
verified: 2026-12-30
---

# حلول اختبار الوحدة `MOD-01` (`SOL-ASM-M01`)

1. `Authentication` تتحقق من هوية المستخدم ("من أنت؟")؛ `Authorization` تتحقق من صلاحيته ("ماذا يُسمح لك بفعله؟").
2. التحقق الصارم من التوقيع باستخدام خوارزمية معتمدة في `Allowlist`، وفحص مطالبات الصلاحية مثل `exp` و`iss` و`aud`.
3. لا؛ `UUID` يصعّب التخمين فقط (`Security by Obscurity`) ولا يعالج غياب فحص الملكية. إذا تسرّب المعرّف، يستطيع مستخدم غير مالك الوصول للمورد.
4. لأن المهاجم يتفاعل مباشرةً مع نقاط `API` أو الـ `Proxy` وليس عبر واجهة المتصفح؛ يجب فرض الفحص في الخادم.
5. تبقى الجلسات المسروقة أو القديمة صالحة للاستخدام حتى بعد تغيير كلمة المرور، ما يفقد التغيير أثره الأمني.
