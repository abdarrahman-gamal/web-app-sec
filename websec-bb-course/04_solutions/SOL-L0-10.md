---
id: SOL-010
title: Isolated Solutions for LSN-010 Exercises and Self-Check
level: 0
module: SOL
prereqs: [LSN-010]
concepts: [solutions, burp-suite, caido]
labs: [LAB-003]
assessment: ASM-001
sources: [SRC-0061, SRC-0062]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-010`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `Target -> Scope` ← `Scopes`.
2. `Target -> Site map` ← `Sitemap`.
3. `Proxy -> HTTP history` ← `HTTP History`.
4. `Repeater` ← `Replay`.
5. `Dashboard / Issue` ← `Findings`.
- عند مقارنة `GET` مع `HEAD` على `127.0.0.1:8000`، يعيد `HEAD` نفس الرؤوس تقريبًا و`Content-Length` لكن **بدون جسم الاستجابة**.

### المستوى 2 (`Limited Hints`)
- **سبب الفشل:** غيّر ثلاثة متغيرات معًا؛ رمز `406 Not Acceptable` نتج على الأرجح من رفض `Accept: text/html` على نقطة `JSON API`، فلم يختبر التفويض (`AuthZ`) أصلًا!
- **الخطوات الصحيحة:** (1) حفظ طلب `user_a` السليم كـ `Baseline`، (2) تغيير `Authorization` فقط إلى رمز `user_b` مع بقاء `id=10` و`Accept: application/json`، (3) فحص رمز الحالة والجسم الفعلي بدقة.

### المستوى 3 (`No Hints`)
1. كثير من برامج `Bug Bounty` تحظر الماسحات الآلية أو تحدّ معدل الطلبات (`ROE`) لأنها قد تسبب ضغطًا أو ضجيجًا أو بيانات زائفة في أنظمة الإنتاج.
2. الماسحات الآلية لا تفهم منطق الأعمال أو ملكية الكائنات (`BOLA`/`BFLA`) وتنتج إنذارات كاذبة أو تقارير مكررة منخفضة القيمة إن رُفعت دون تحقق يدوي.

### المستوى 4 (`Composite & Unfamiliar Target`)
1. ضبط `Scope` ليقتصر على نطاق البرنامج المصرح به، واستبعاد `analytics.thirdparty.invalid` تمامًا لأنه أصل طرف ثالث خارج النطاق.
2. **مصفوفة الاختبار (`GET /api/v1/orgs/42/members` بافتراض أن المنظمة `42` مملوكة لـ `user_a` فقط):**
   - `No Auth`: المتوقع الآمن `401 Unauthorized`.
   - `user_a` (`Baseline`): المتوقع `200 OK` مع أعضاء المنظمة `42`.
   - `user_b` (ليس عضوًا في `42`): المتوقع الآمن `403 Forbidden` أو `404 Not Found` دون تسريب أسماء أو بريد أعضاء `42`.
3. يجب تنقيح رؤوس المصادقة (`Authorization: Bearer <REDACTED>`, `Cookie: <REDACTED>`) وأي بيانات شخصية (`PII`) أو بريد حقيقي، واستبدالها بعناصر نائبة واضحة.

## حلول `self-check.md`

1. `Intercept` يوقف الطلبات حيًّا لتعديلها قبل وصولها للخادم؛ بينما `HTTP History` يسجّل الحركة بصمت دون إيقاف التصفح للتحليل اللاحق.
2. رمز الحالة (`Status Code`)، طول الاستجابة (`Content-Length`)، ومحتوى الجسم والرؤوس الفعلية.
3. لأن ملفات `JavaScript` تكشف مسارات `API` المخفية، وطريقة المصادقة، ومصادر ومصبات `DOM-based XSS`.
4. انتهاء صلاحية رمز الجلسة (`Session/JWT Expired`) أو رمز `CSRF` قديم مأخوذ من طلب الأمس.
5. نعم، كلاهما كافٍ تمامًا لتعلم الفحص اليدوي والـ `API` ضمن الكورس؛ وتظهر ميزة `Burp Pro` غالبًا في حفظ المشاريع الضخمة وتكاملات المسح المصرح به والإضافات.
