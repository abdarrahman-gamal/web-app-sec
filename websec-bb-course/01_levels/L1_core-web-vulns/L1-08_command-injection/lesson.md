---
id: LSN-020
title: OS Command Injection (Root Cause, Detection Concepts, and Shell-Free Defense)
level: 1
module: MOD-02
prereqs: [LSN-005, LSN-012]
concepts: [command-injection, cwe-78, shell-free, subprocess, argument-array, allowlist]
labs: [LAB-006]
assessment: ASM-002
sources: [SRC-0023, SRC-0025, SRC-0043, SRC-0063]
status: complete
verified: 2026-12-30
---

# `LSN-020`: حقن أوامر نظام التشغيل (`OS Command Injection` — `CWE-78`)

بعد هذا الدرس ستستطيع تفسير السبب الجذري لحقن أوامر النظام (`Shell Interpretation` للبيانات غير الموثوقة)، وتحديد الأنماط الخطرة عند مراجعة الكود (`os.system`, `shell=True`, `exec`), والتمييز بين **الدفاع الصحيح (`Shell-Free Execution`)** والدفاع الهش (قوائم الحظر)، وإدراك قيود السلامة الصارمة عند التحقق.

## الهدف التعليمي

تستدعي بعض تطبيقات الويب أدوات نظام خارجية (مثل تحويل الصور، أو إنشاء `PDF`، أو فحص الشبكات، أو ضغط الملفات). خطورة `OS Command Injection` بالغة لأنها تكسر حدود التطبيق نفسه وتنتقل إلى طبقة نظام التشغيل أو الحاوية. هدف هذا الدرس هو بناء فهم معماري دقيق يمنع هذا الخطأ نهائيًا في التصميم ويمكّنك من كشفه بأمان.

## المتطلبات

- إتمام [LSN-005](../../L0_foundations/L0-05_linux-cli-minimum/lesson.md) و[LSN-012](../../L0_foundations/L0-12_reading-source-code/lesson.md).

## الشرح النظري

### 1. كيف يحدث الخلل؟ (`OWASP`, `SRC-0043`)

عندما يطلب تطبيق تشغيل أمر عبر مفسّر الأوامر (`sh -c` أو `cmd.exe /c`)، يقوم المفسّر بتحليل كامل النص وتفسير الرموز الخاصة (`;`, `|`, `&&`, `` ` ``, `$()`, `\n`) كفواصل أو أوامر إضافية. إذا دُمج مدخل مستخدم غير موثوق داخل ذلك النص، يصبح قادرًا على تغيير الأمر المنفذ:

```mermaid
flowchart LR
    U["مدخل غير موثوق"] --> E{"كيف يستدعي التطبيق الأداة؟"}
    E -->|"عبر Shell: os.system / shell=True"| BAD["يفسّر Shell الرموز الخاصة (Command Injection)"]
    E -->|"مباشرةً بمصفوفة معاملات (shell=False)"| GOOD["يُمرَّر المدخل كعنصر argv خام لا أمرًا"]
```

### 2. مقارنة الدوال الخطرة مقابل الآمنة

| اللغة | استدعاء خطر يجب التوقف عنده | البديل الآمن (`Shell-Free` + قائمة بيضاء) |
|---|---|---|
| `Python` | `os.system(...)`, `os.popen(...)`, `subprocess.run(cmd, shell=True)` | `subprocess.run(["/usr/bin/tool", "--", arg], shell=False)` أو مكتبة أصلية باللغة |
| `Node.js` | `child_process.exec(cmd)` | `child_process.execFile(bin, [arg], { shell: false })` مع التحقق الصارم |
| `PHP` | `system()`, `exec()`, `shell_exec()`, `passthru()` | استخدام دوال اللغة الأصلية، وإن اضطررت فالتحقق بقائمة بيضاء صارمة |

### 3. فخ **`Argument Injection`** (حتى مع `shell=False`!)

يظن كثير من المطورين أن ضبط `shell=False` يزيل كل خطر. في الواقع، رغم أنه يمنع تفسير `;` و`|` بواسطة الـ `Shell`، فقد تظل الأداة المستدعاة تفسّر معاملًا يبدأ بشرطة (`-` أو `--`) كخيار تحكم (`Flag`) مثل `--output=`! **الدفاع الإضافي:** استخدام فاصل نهاية الخيارات **`--`** قبل قيمة المستخدم (متى دعمته الأداة)، وفرض **قائمة بيضاء صارمة (`Allowlist`)** للصيغة والطول.

### 4. هرم الدفاعات (`SRC-0043`)

1. **الأفضل دائمًا:** تجنب استدعاء أوامر النظام أصلًا واستخدم مكتبات داخلية (مثل `Pillow` بدل `convert`، أو مكتبة `DNS`/`IP` بدل `ping`).
2. **ثانيًا:** الاستدعاء المباشر بدون `Shell` (`shell=False`) عبر مصفوفة معاملات صريحة مع `--`.
3. **ثالثًا:** تحقق صارم بالـ **`Allowlist`** (مثال: إذا كان المطلوب رقمًا أو اسم ملف فاقبل فقط الأنماط المحددة بدقة).
4. **رابعًا:** تشغيل التطبيق بحساب نظام غير مميّز (`non-root`) وعزل الحاوية لتقليل الأثر (`Least Privilege`).

```python
# مثال دفاعي آمن لميزة فحص تنسيق أو تحويل ملف داخل مجلد محدد
import re, subprocess

ALLOWED_FORMATS = {"png", "webp"}

def convert_safe(file_id: str, fmt: str):
    if not re.fullmatch(r"[0-9a-f-]{36}", file_id) or fmt not in ALLOWED_FORMATS:
        raise ValueError("Invalid input")
    subprocess.run(
        ["/usr/bin/imgtool", "--", f"/srv/work/{file_id}.in", f"/srv/work/{file_id}.{fmt}"],
        shell=False,
        check=True,
        timeout=10,
    )
```

## كيف تعمل الميزة طبيعيًا؟

أداة تحويل صور أو توليد تقارير تتلقى معرّف ملف (`UUID`) وصيغة من قائمة ثابتة (`png`/`pdf`)، وتستعمل مكتبة متخصصة أو `execFile`/`subprocess.run(..., shell=False)` داخل بيئة معزولة بلا صلاحيات مرتفعة.

## موضع الخلل وسببه

- بناء سطر أمر كنص واحد (`f"tool {user_input}"`) وتمريره إلى `Shell`.
- الاعتماد على قوائم حظر هشة (حذف `;` فقط وترك غيره).
- إعطاء التطبيق صلاحيات `root` داخل الخادم أو الحاوية.

## سيناريو واقعي (مفاهيمي)

أتاح نظام مراقبة داخلي ميزة "فحص جاهزية نطاق عميل" تستدعي أداة `ping` عبر `os.system("ping -c 1 " + host)`. رغم أن الواجهة تتحقق بـ `JavaScript` أن `host` يشبه اسم نطاق، فإن الخادم لم يتحقق من القيمة ولم يستخدم `shell=False` أو مكتبة شبكة داخلية. **الإصلاح:** إما استخدام مكتبة فحص شبكة مباشرة داخل اللغة، أو فرض تعبير نمطي صارم لنطاق/عنوان صالح مع `subprocess.run(..., shell=False)` وعزل الشبكة.

## طرق الاكتشاف (المصرح بها وغير المُدمّرة)

- **في مراجعة الكود (`CAP-01`):** ابحث عن `os.system`, `shell=True`, `child_process.exec`, `shell_exec`, ثم تتبع هل يصلها أي `Source` خارجي.
- **في المختبرات (`LAB-006`):** أتمِم تمارين `PortSwigger OS Command Injection` ضمن البيئة المعزولة المخصصة.
- **ضابط سلامة صارم:** لا تُجرّب أي حمولات أوامر نظام أو قراءة ملفات أو اتصالات خارجية على خادم إنتاج دون تصريح صريح؛ راجع سياسة البرنامج (`ROE`) لأن كثيرًا من البرامج تحدد طريقة التحقق المقبولة أو تطلب التوقف عند أدنى مؤشر.

## خطوات التطبيق العملية

1. راجع أمثلة `PortSwigger Academy` لقسم `OS Command Injection` (`LAB-006`).
2. ابحث في مشروع تعليمي محلي باستخدام `grep -rnE "os\.system|shell=True|child_process\.exec"` وصنّف كل نتيجة إلى (خطرة فعلًا) أو (`False Positive`).
3. أعد كتابة دالة غير آمنة في [exercises.md](exercises.md) لتعمل بمكتبة أصلية أو `shell=False` + `Allowlist`.

## المختبر ورابطه وطريقة تشغيله

- **المختبر المرتبط:** `LAB-006` (`PortSwigger Academy — OS Command Injection`, `SRC-0063`). مجاني عن بُعد ولا يحتاج `Docker`.

## التمارين

نفّذ التمارين المتدرجة الأربعة في [exercises.md](exercises.md). الحلول المعزولة في [SOL-L1-08.md](../../../04_solutions/SOL-L1-08.md).

## معايير الأداء

يتحقق الأداء الجيد عندما تشرح بوضوح فرق `shell=True` عن `shell=False`، وتنبّه لخطر `Argument Injection`، وتختار المكتبة الداخلية أو القائمة البيضاء كإصلاح أول.

## الأخطاء الشائعة والتشابهات

| الخطأ الشائع | التصحيح الدقيق |
|---|---|
| الإبلاغ عن كل ظهور لـ `subprocess.run` كثغرة | تحقق أولًا من `shell=False` ومصدر المعاملات (قد يكون `False Positive`) |
| الظن أن حذف `;` فقط يمنع حقن الأوامر | تتعدد فواصل ومشغلات الـ `Shell`؛ الحل هو إزالة الـ `Shell` كليًا (`shell=False`) و`Allowlist` |
| نسيان خطر `Argument Injection` مع `shell=False` | أضف `--` لإنهاء الخيارات وتحقق من المدخل بقائمة بيضاء لا تبدأ بـ `-` |

## مصادر مرجعية محققة

- `SRC-0023`: [OWASP Top 10:2025](https://owasp.org/Top10/2025).
- `SRC-0025`: [OWASP ASVS 5.0.0](https://asvs.owasp.org/).
- `SRC-0043`: [OWASP OS Command Injection Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html).
- `SRC-0063`: [PortSwigger Web Security Academy](https://portswigger.net/web-security/all-materials).

## شرط الإتقان القابل للقياس

تُعد متقنًا لهذا الدرس إذا استطعت: (1) تمييز `shell=True` عن `shell=False` مع ذكر `Argument Injection`، (2) تصنيف نتائج `grep` على دوال `subprocess` إلى خطر فعلي أو `False Positive`، (3) إعادة كتابة دالة غير آمنة بأسلوب `Shell-Free + Allowlist`، و(4) تحقيق `>= 4/5` في [self-check.md](self-check.md).
