---
title: سجل الفشل والفرضيات (failure-log.md)
---

# :material-notebook-edit-outline: سجل الفشل والفرضيات (`failure-log.md`)

الفارق بين «تضيع ساعة في الحيرة» و«تبني حدسًا هندسيًا حقيقيًا» هو توثيق **ماذا جرّبت ولماذا لم ينجح** خلال الـ `10` دقائق الأخيرة من جلستك اليومية. كل محاولة تحفظها هنا أو في **الدرج المنزلق `R4`** تُحفظ تلقائيًا وتحدّث عدّاد المصفوفة والمقياس الأسبوعي فورًا.

<div class="rt-actions-row">
  <button type="button" class="md-button md-button--primary" data-open-r4="true">أضف محاولة جديدة الآن (درج R4)</button>
  <button type="button" class="md-button" id="rt-download-failure-log">تنزيل السجل كـ Markdown</button>
  <button type="button" class="md-button" id="rt-copy-failure-log">نسخ السجل للحافظة</button>
  <button type="button" class="md-button" data-ux-export>تصدير النسخة الكاملة (JSON)</button>
  <label class="md-button" for="ux-import-log">استيراد JSON</label>
  <input type="file" id="ux-import-log" data-ux-import accept="application/json" hidden>
  <span id="rt-copy-feedback" class="rt-muted"></span>
</div>

---

## محاولاتك المحفوظة حيًا

<div id="rt-retrieval-due" class="ux-retrieval-due" hidden></div>

<div class="bm-toolbar rt-log-toolbar">
  <div class="bm-controls">
    <input type="search" id="rt-log-search" class="bm-search" placeholder="ابحث في المحاولات بالكود أو الفرضية أو رد الفعل...">
    <div class="bm-filters" role="group" aria-label="تصفية السجل">
      <button type="button" class="bm-filter is-active" data-log-filter="active">النشطة</button>
      <button type="button" class="bm-filter" data-log-filter="due">تحتاج إعادة اشتقاق</button>
      <button type="button" class="bm-filter" data-log-filter="archived">المؤرشفة</button>
    </div>
  </div>
</div>

<div id="rt-log-entries-app" class="rt-card">
  <p class="rt-muted">لا توجد محاولات محفوظة بعد. اضغط «أضف محاولة جديدة» أو زر «سجّل» بجانب أي صف في المصفوفة العمياء.</p>
</div>

---

## مثال تطبيقي واقعي (مختبر محلي معزول)

| الحقل | القيمة الموثّقة |
|---|---|
| **الهدف / الكود** | `LAB-019` (`L4-F05` / `LSN-060`) — مسار تصدير تقارير محلي |
| **رقم المحاولة** | `2 / 3` |
| **الفرضية قبل التجربة** | بما أن الواجهة الرسومية تُخفي زر التصدير عن دور `Member`، ربما يفتقر مسار `API` المباشر لفحص الدور |
| **المتغير الوحيد** | إرسال طلب تصدير من جلسة `Member` بنفس المعرّف المستخدم في جلسة `Owner` |
| **رد فعل النظام الفعلي** | عاد `200 OK` بنفس طول الاستجابة تقريبًا؛ وعند فحص `Body` وُجد `{"error":"forbidden"}` (إنذار كاذب بسبب `200 OK` الخادع) |
| **لماذا فشلت الفرضية؟** | لأنني اعتمدتُ مبدئيًا على رمز الحالة `200 OK` قبل فحص جسم الاستجابة؛ الخادم طبّق الفحص بالفعل لكن غلّف الرفض في `JSON` |
| **الفرضية القادمة** | المحاولة `3 / 3`: التحقق من صيغة تصدير بديلة (`csv` مقابل `pdf`) ثم التوقف وتوثيق `Negative Testing` إن بقي الرفض متسقًا |
| **إعادة الاشتقاق (اليوم التالي)** | ✅ كتبتُ من الذاكرة: دائمًا قارن `Body` + `Headers` + `State` ولا تثق بـ `200` أو `403` وحدهما |

---

## قواعد الحفظ والخصوصية (`OPSEC`) — ومقارنة نمط الفشل
- بعد تدوين محاولة عالقة (`3/3`)، افتح **[مكتبة 54 تقريرًا مفصحًا عنه](../websec-bb-course/07_reference/disclosed-reports-library.md)** أو **[المجتمعات البشرية](../websec-bb-course/06_recon-and-bb/communities-and-peer-review.md)** *(لمختبرات محلية فقط!)* لكسر انحيازك الشخصي.
- تحفظ هذه البيانات **داخل متصفحك فقط** (`localStorage`) — صدّر نسخة `JSON` دوريًا لتجنب فقدانها عند مسح الكاش أو تبديل الجهاز.
- لا تضع أي قيم `Cookie` أو `Bearer Token` أو بيانات عملاء حقيقيين داخل `failure-log.md`.

[:octicons-arrow-left-24: التالي: المصفوفة العمياء (`R2`)](blind-matrix.md){ .md-button .md-button--primary } [:octicons-arrow-left-24: لوحة المسار الواقعي](index.md){ .md-button }
