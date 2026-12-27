# دليل النشر التجريبي (خطوات المتصفح فقط)

هذا الدليل مخصص لنشر النسخة التجريبية **`less-work-trial`** من فرع **`ai-trial`** باستخدام المتصفح فقط، مع خادم ذكاء اصطناعي منفصل على Ubuntu ARM.

---

## الترتيب العام للخطوات

1. تجهيز قاعدة البيانات ومخزن الملفات في **Supabase**
2. تجهيز خادم الذكاء الاصطناعي في **Oracle Cloud** عبر `cloud-init`
3. نشر التطبيق في **Render** وإدخال المفاتيح
4. إكمال الإعداد الأولي للتطبيق وتجربة مساعد الأرشيف

---

## الخطوة 1: تجهيز Supabase (في المتصفح)

1. افتح لوحة **Supabase** وأنشئ مشروعاً جديداً (أو افتح مشروعك التجريبي).
2. من القائمة الجانبية افتح **SQL Editor** ← **New query**:
   - انسخ محتوى الملف `supabase/migrations/001_app_state.sql` من المستودع، الصقه، واضغط **Run**.
3. من القائمة الجانبية افتح **Storage** ← **New bucket**:
   - أنشئ Bucket خاصاً (Private) باسم **`less-work-files`** (أو `dar-files` إذا كان لديك ملفات قديمة بهذا الاسم).
4. من **Project Settings** ← **API** احفظ القيم التالية لاستخدامها لاحقاً في Render:
   - **Project URL** ← يوضع في `SUPABASE_URL`
   - **service_role (secret)** ← يوضع في `SUPABASE_SERVICE_ROLE_KEY`

> [!WARNING]
> لا تشارك `SUPABASE_SERVICE_ROLE_KEY` ولا تضعه في أي كود أمامي أو داخل المستودع.

---

## الخطوة 2: تشغيل خادم الذكاء الاصطناعي على Oracle Cloud (في المتصفح)

1. افتح **Oracle Cloud Console** ← **Compute** ← **Instances** ← **Create Instance**.
2. اختر المواصفات التالية:
   - **Image**: Ubuntu (أحدث نسخة 22.04 أو 24.04) — معمارية **ARM64**
   - **Shape**: `VM.Standard.A1.Flex` بـ **2 OCPU** و **12 GB RAM**
3. في أسفل صفحة الإنشاء، افتح **Show advanced options** ← تبويب **Management** ← حقل **Initialization script (Cloud-init)**:
   - اختر **Paste cloud-init script** والصق كامل محتوى الملف `deploy/ai/cloud-init.yaml`.
4. اضغط **Create** وانتظر من 5 إلى 10 دقائق حتى يكتمل تثبيت Docker وتحميل النموذجين (`bge-m3` و`qwen2.5:3b`).
   - *ملاحظة:* إذا كان المستودع الخاص بك على GitHub **خاصاً (Private)**، اجعله عاماً مؤقتاً أو استخدم Cloud Shell لنسخه، لأن `cloud-init` يستنسخ الفرع عبر HTTPS بدون أسرار.
5. لاستخراج رابط النفق والرمز السري من المتصفح:
   - من صفحة الـ Instance في Oracle Cloud افتح **Cloud Shell** (أو **Console Connection**) واعرض السجل والرمز:
     - رابط `OLLAMA_URL`: يظهر في نهاية `/var/log/less-work-ai-init.log` بصيغة `https://xxxx.trycloudflare.com`
     - قيمة `AI_TOKEN`: موجودة داخل `/opt/less-work/deploy/ai/.env` على الخادم نفسه (يُولَّد عشوائياً عند التشغيل ولا يُحفظ في المستودع).

---

## الخطوة 3: نشر التطبيق على Render (في المتصفح)

1. افتح **Render Dashboard** ← **New +** ← **Blueprint**.
2. اربط مستودع GitHub (`mouezmr-pixel/Less-Work-ai`)؛ سيقرأ Render ملف `render.yaml` تلقائياً وينشئ خدمة باسم **`less-work-trial`** تنشر من فرع **`ai-trial`**.
3. أثناء إنشاء الـ Blueprint (أو لاحقاً من **Environment** داخل الخدمة)، أدخل كل مفتاح في مكانه كما يلي:

| المتغير في Render | القيمة / من أين تحصل عليه |
| --- | --- |
| `SUPABASE_URL` | **Project URL** من Supabase (Project Settings → API) |
| `SUPABASE_SERVICE_ROLE_KEY` | **service_role key** من Supabase (Project Settings → API) |
| `SUPABASE_STORAGE_BUCKET` | اسم الـ Bucket الذي أنشأته في Supabase Storage (مثل `less-work-files`) |
| `SETUP_TOKEN` | كلمة مرور طويلة تختارها بنفسك لإنشاء أول مدير عند أول فتح للتطبيق |
| `APP_URL` | رابط الخدمة على Render (مثل `https://less-work-trial.onrender.com`) |
| `OLLAMA_URL` | رابط `https://xxxx.trycloudflare.com` الناتج عن خادم الذكاء الاصطناعي |
| `AI_TOKEN` | الرمز المولّد في `/opt/less-work/deploy/ai/.env` على خادم الذكاء الاصطناعي |
| `AI_CHAT_MODEL` | مضبوط تلقائياً على `qwen2.5:3b` في `render.yaml` (يمكنك تغييره من لوحة Render) |
| `BLOB_URL_SECRET` | يُولَّد تلقائياً بواسطة Render (`generateValue: true`) |
| `CSP_MODE` | مضبوط تلقائياً على `report-only` (حوّله إلى `enforce` بعد تجربة كل الشاشات) |

4. اضغط **Apply** وانتظر اكتمال البناء وظهور حالة **Live**.

---

## الخطوة 4: الإعداد الأولي والتجربة (في المتصفح)

1. افتح رابط `APP_URL` في المتصفح.
2. أدخل قيمة `SETUP_TOKEN` وأنشئ حساب المدير الأول.
3. افتح أي ملف مشروع ← تبويب **الوثائق** ← جرّب **«اسأل وثائق هذا الملف»**.

---

## تنبيهات مهمة للنسخة التجريبية

- رابط `trycloudflare.com` مؤقت ويتغير عند إعادة تشغيل حاوية `tunnel`؛ إذا تغير حدّث `OLLAMA_URL` في لوحة Render.
- هذه النسخة للتجربة فقط؛ استخدم وثائق غير حساسة.
- بعد التأكد من عدم وجود أخطاء في Console المتصفح، بدّل `CSP_MODE` في Render من `report-only` إلى `enforce`.
