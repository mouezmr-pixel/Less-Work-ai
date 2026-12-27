# مساعد الأرشيف: التشغيل

## 1. على خادم الذكاء الاصطناعي (Oracle أو جهاز في المكتب، مع Docker)
    cd deploy/ai
    echo "AI_TOKEN=$(openssl rand -hex 24)" > .env
    docker compose up -d
    docker compose exec ollama ollama pull bge-m3
    docker compose exec ollama ollama pull qwen3.5:9b   # على خادم ضعيف اختر نموذجاً أصغر
    docker compose logs tunnel | grep trycloudflare
    cat .env

## 2. متغيرات البيئة في Render
- `OLLAMA_URL` = رابط trycloudflare
- `AI_TOKEN` = القيمة من `.env`
- `AI_CHAT_MODEL` (اختياري)

## 3. التجربة
افتح ملف مشروع ← تبويب الوثائق ← «اسأل وثائق هذا الملف».

## حدود هذه النسخة
- تقرأ PDF الرقمي وDOCX والنصوص. **ملفات PDF الممسوحة لا تُقرأ.**
- الصور تحتاج `OCR_URL` (خادم HunyuanOCR، غير مضمن في compose).
- الفهرسة تتم عند أول سؤال، فقد تطول أو تنقطع مع ملف كبير: أعد المحاولة.
- نصوص الفهرس تُحفظ في مخزن الملفات ولا تُمحى عند حذف الوثيقة.
- الرابط المؤقت للتجربة فقط، واستعمل وثائق غير حساسة.
