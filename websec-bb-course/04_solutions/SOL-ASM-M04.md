---
id: SOL-ASM-M04
title: Isolated Solutions for Module Test MOD-04
level: 2
module: SOL
prereqs: [ASM-M04]
concepts: [solutions, module-test, advanced-web]
labs: [LAB-009, LAB-010, LAB-011, LAB-012, LAB-014]
assessment: ASM-M04
sources: [SRC-0009, SRC-0021, SRC-0022, SRC-0073, SRC-0074]
status: complete
verified: 2026-12-30
---

# حلول اختبار الوحدة `MOD-04` (`SOL-ASM-M04`)

1. `Cache Poisoning`: يُدخِل المهاجم مدخلًا غير مُدرَج في مفتاح الكاش لتخزين استجابة ملوثة وتقديمها للآخرين. `Cache Deception`: يُخدَع الكاش لتخزين استجابة خاصة لضحية وتصبح متاحة للقراءة.
2. استخدام `PKCE` والتحقق من `state`، والمطابقة الدقيقة لـ `redirect_uri` ومنع التدفق الضمني (`Implicit`) غير الآمن.
3. لأن الطلبات المتزامنة قد تصل معًا مهما طالت المهلة؛ الإصلاح الذري هو معاملات قاعدة البيانات (`ACID Transactions`) مع أقفال صفية أو قيود فريدة.
4. لأن السماح بنطاق `CDN` واسع قد يسمح باستضافة ملفات نصية يتحكم بها مهاجم ضمن نفس النطاق الموثوق فتُقبَل كسكربتات مصرح بها.
5. لأنه يقبل نطاقًا مزيفًا يحتوي `"example.com"` كنص فرعي (مثل `example.com.attacker.invalid`)؛ يجب المقارنة التامة `event.origin === "https://example.com"`.
