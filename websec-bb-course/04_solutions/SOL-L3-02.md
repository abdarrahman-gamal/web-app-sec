---
id: SOL-050
title: Isolated Solutions for LSN-050 Exercises and Self-Check
level: 3
module: SOL
prereqs: [LSN-050]
concepts: [solutions, mass-assignment, bopla]
labs: [LAB-016]
assessment: ASM-004
sources: [SRC-0027, SRC-0050]
status: complete
verified: 2026-12-30
---

# حلول تمارين والفحص الذاتي للدرس `LSN-050`

## حلول `exercises.md`

### المستوى 1 (`Guided`)
1. `Excessive Data Exposure` (وجه القراءة من `BOPLA`).
2. `Mass Assignment` (`CWE-915` — وجه الكتابة من `BOPLA`).

### المستوى 2 (`Limited Hints`)
القائمة السوداء تُنسى عند إضافة كل حقل جديد مثل `subscription_tier`، فيصبح قابلًا للتعديل تلقائيًا! **الإصلاح:** قائمة بيضاء (`DTO`) تحصر الحقول القابلة للتعديل فقط مع `extra="forbid"` (رفض الحقول غير المعروفة).

### المستوى 3 (`No Hints`)
فحص `owner_id == current_user.id` يحمي من الوصول لكائن مستخدم آخر (`BOLA`)، لكنه **لا يمنع المستخدم من تعديل خصائص إدارية أو حساسة داخل كائنه الخاص** (مثل `role`, `verified`, `plan`) إذا رُبط جسم `JSON` مباشرة بالنموذج (`BOPLA`).

### المستوى 4 (`Composite & Unfamiliar Target`)
- `BFLA`: اشتراط دور `admin` داخل المنظمة لتعديل بيانات عضو.
- `BOLA`: اشتراط أن العضو `{id}` ينتمي إلى `current_user.org_id`.
- `Request DTO`: يسمح بحقل `job_title: str` فقط مع `extra="forbid"`.
- `Response DTO`: يعيد `id`, `display_name`, `job_title` فقط دون أعمدة `password_hash` أو `internal_notes`.

## حلول `self-check.md`

1. `Excessive Data Exposure` (القراءة) و`Mass Assignment` (الكتابة).
2. الاسم المكافئ لـ `Mass Assignment` في أطر `Spring MVC`/`ASP.NET MVC` عند ربط معاملات الطلب تلقائيًا بخصائص الكائن.
3. لأن استجابة `GET` كثيرًا ما تكشف أسماء الحقول الداخلية الموجودة في النموذج نفسه (`role`, `status`, `tier`).
4. لأن كل حقل في استجابة `HTTP` مرئي كليًا للعميل حتى لو لم تعرضه واجهة المستخدم.
5. يرفض أي طلب يحتوي مفاتيح إضافية غير مدرجة صراحةً في المخطط (`Allowlist`).
