---
id: EX-031
title: Tiered Exercises for LSN-031 (Insecure Deserialization)
level: 2
module: MOD-04
prereqs: [LSN-031]
concepts: [deserialization, cwe-502, pickle, yaml-safe-load]
labs: [LAB-010]
assessment: ASM-003
sources: [SRC-0044]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-031` (عدم التسلسل غير الآمن)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L2-03.md](../../../04_solutions/SOL-L2-03.md).

## المستوى 1 — تمرين موجّه (`Guided`)

صنّف كل دالة/صيغة إلى (`آمنة نسبيًا كبيانات` / `خطرة مع مدخل غير موثوق`) مع ذكر البديل:
1. `json.loads()` مع تحقق مخطط.
2. `pickle.loads()`.
3. `yaml.load()` بلا `SafeLoader`.
4. `yaml.safe_load()`.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

انظر للمقتطف التالي:

```python
obj = pickle.loads(base64.b64decode(req.cookies["prefs"]))
if not isinstance(obj, UserPrefs):
    return "invalid", 400
```

- **تلميح محدود:** فكّر **متى** تُنفَّذ خطوات إعادة بناء الكائن.
- **المطلوب:** اشرح لماذا لا يمنع شرط `isinstance` الخطر، وأعد تصميم التخزين كـ `JSON` مع `HMAC`.

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

لماذا تُعَدّ إزالة `Native Serialization` والانتقال إلى `JSON` أكثر متانةً من الاحتفاظ بـ `ObjectInputStream` مع قائمة سوداء لأسماء الأصناف؟

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

خدمة معالجة خلفية تستقبل ملفات إعدادات `YAML` من مستخدمي المؤسسة عبر واجهة `API` وتحوّلها بـ `yaml.load(text)`. كما تخزّن رسالة حالة الجلسة داخل `Redis` بصيغة `pickle` وتثق بكل رسالة تصل إليه.
1. حدد موضعي الخطر في هذا المخطط والسبب الجذري لكل منهما.
2. صمّم خطة إصلاح معمارية تزيل الخطرين مع توضيح التحقق بالـ `HMAC`/المخطط واختبارات `Retest`.
