---
id: EX-016
title: Tiered Exercises for LSN-016 (Access Control and IDOR)
level: 1
module: MOD-01
prereqs: [LSN-016]
concepts: [access-control, idor, bola, bfla, multi-tenant]
labs: [LAB-003]
assessment: ASM-002
sources: [SRC-0038, SRC-0039]
status: complete
verified: 2026-12-30
---

# تمارين الدرس `LSN-016` (التحكم بالوصول و`IDOR`)

> لا توجد حلول في هذا الملف. الحلول المعزولة في [SOL-L1-04.md](../../../04_solutions/SOL-L1-04.md).

## المستوى 1 — تمرين موجّه (`Guided`)

صنّف الحالات التالية إلى (`Horizontal / IDOR` أو `Vertical / BFLA` أو `Cross-Tenant`):
1. مستخدم عادي يستدعي نقطة `/api/admin/roles/grant`.
2. العميل `A` يقرأ إيصال العميل `B` ضمن نفس التطبيق.
3. عضو في شركة `Org1` يقرأ مستندًا يتبع شركة `Org2` عبر مسار متداخل.

## المستوى 2 — تمرين مستقل بتلميحات محدودة (`Limited Hints`)

اقترح مطور حلًا لثغرة `IDOR` في `/api/invoices/{id}`: "سنحوّل `id` من رقم تسلسلي إلى `UUIDv4` ولن نضيف أي فحص جديد في الكود".
- **تلميح محدود:** فرّق بين صعوبة التخمين وإزالة السبب الجذري (`CWE-639`).
- **المطلوب:** لماذا يُعَدّ هذا الحل جزئيًا وغير كافٍ؟ وكيف تُظهر ذلك في `Retest`؟

## المستوى 3 — تمرين بلا تلميحات (`No Hints`)

راجع الشيفرة التالية وحدد بالضبط لماذا يحدث خلل `Cross-Tenant` رغم وجود دالة `verify_org_member`:

```python
@app.get("/api/orgs/<int:org_id>/docs/<int:doc_id>")
@login_required
def get_doc(org_id, doc_id):
    if not verify_org_member(current_user.id, org_id):
        return {"error": "forbidden"}, 403
    doc = db.query("SELECT id, title, body FROM docs WHERE id = ?", [doc_id])
    return jsonify(doc)
```

## المستوى 4 — تمرين مركّب وتطبيق على هدف غير مألوف (`Composite & Unfamiliar Target`)

أثناء فحص برنامج `VDP` مصرح به، وجدت طلب `POST /api/v2/comments` يرسل `{"post_id": 15, "author_id": 101, "text": "..."}` وطلبًا آخر `DELETE /api/v2/comments/{id}`.
1. صمّم خطة تحقق آمنة كاملة بحسابين تجريبيين مملوكين لك (`user_a` و`user_b`).
2. ما الفرضيتان المختلفتان الواجب اختبارهما بين `POST` و`DELETE`؟
3. اكتب `Remediation` شاملة تمنع انتحال `author_id` وحذف تعليقات الآخرين، ثم اذكر متى تتوقف فورًا أثناء الاختبار.
