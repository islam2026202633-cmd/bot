# 📋 HuggingFace Deployment Guide — Sayed Bot Team v23.0

## 🎯 كل الملفات المطلوبة للرفع على HuggingFace Spaces

### الملفات الأساسية (18 ملف — ارفعها في الجذر مباشرة)

```
📁 Root Directory (HF Space)
├ Dockerfile                    # بناء Docker — متعدد المراحل
├ package.json                  # dependencies + scripts v23.0
├ README.md                     # معلومات Space + التوثيق
├ bot-team.js                   # البوت الرئيسي + Dashboard + API
├ human-behavior.js             # محرك السلوك البشري (500 ميزة — 25 فئة)
├ ai-engine.js                  # محرك الذكاء الاصطناعي
├ performance-optimizer.js      # تحسين الأداء والذاكرة
├ multi-server.js               # دعم سيرفرات متعددة
├ aternos-api.js                # Aternos WebSocket API
├ server-monitor.js             # مراقبة مستمرة
├ auto-recovery.js              # Self-healing engine
├ features-engine.js            # محرك 100 ميزة
├ connection-manager.js         # DNS + Version cache
├ security.js                   # Rate limit + Auth
├ features-config.json          # 100 ميزة + 8 فئات + 5 Presets
├ aternos-starter.js            # starter قديم
├ keep-alive.yml                # GitHub Actions workflow
```

---

## 📊 ملخص الملفات

| الملف | الحجم المتوقع | الوظيفة | جديد؟ |
|-------|--------------|---------|-------|
| `Dockerfile` | ~58 سطر | بناء Docker متعدد المراحل | ❌ (محدث) |
| `package.json` | ~25 سطر | dependencies + scripts v23.0 | ❌ (محدث) |
| `README.md` | ~200 سطر | توثيق + تعليمات التشغيل | ❌ (محدث) |
| `bot-team.js` | ~4400 سطر | البوت + Dashboard + API | ❌ (محدث بشكل كبير) |
| `human-behavior.js` | ~1500+ سطر | محرك السلوك البشري 500 ميزة — 25 فئة | ✅ جديد (محدث) |
| `ai-engine.js` | ~450 سطر | محرك الذكاء الاصطناعي | ✅ جديد |
| `performance-optimizer.js` | ~220 سطر | تحسين الأداء والذاكرة | ✅ جديد |
| `multi-server.js` | ~220 سطر | دعم سيرفرات متعددة | ✅ جديد |
| `aternos-api.js` | ~370 سطر | Aternos WebSocket API | ✅ جديد |
| `server-monitor.js` | ~160 سطر | مراقبة مستمرة | ✅ جديد |
| `auto-recovery.js` | ~210 سطر | Self-healing engine | ✅ جديد |
| `features-engine.js` | ~280 سطر | محرك 100 ميزة | ✅ جديد |
| `connection-manager.js` | ~150 سطر | DNS + Version cache | ✅ جديد |
| `security.js` | ~247 سطر | Rate limit + Auth | ✅ جديد |
| `features-config.json` | ~15 KB | 100 ميزة + Presets | ✅ جديد |
| `aternos-starter.js` | ~240 سطر | Puppeteer starter (قديم) | ❌ موجود |
| `keep-alive.yml` | ~30 سطر | GitHub Actions | ❌ موجود |

---

## 🔧 خطوات الرفع على HuggingFace

### الخطوة 1: إنشاء Space
1. روح [huggingface.co/spaces](https://huggingface.co/spaces)
2. اضغط **Create New Space**
3. اختر **SDK: Docker**
4. اكتب اسم: `sayed-bot-team` (أو أي اسم تريده)
5. اضغط **Create**

### الخطوة 2: رفع الملفات
1. من تبويبة **Files** داخل الـ Space
2. اضغط **Upload Files**
3. ارفع **جميع الملفات** في الجذر (بدون مجلدات)
4. اضغط **Commit changes**
5. انتظر البناء (دقيقتين تقريباً)

### الخطوة 3: إعداد Secrets (اختياري لكن موصى به)
من **Settings → Variables and secrets** أضف:
```
ATERNOS_USER      = اسم مستخدم Aternos
ATERNOS_PASS      = كلمة مرور Aternos
ATERNOS_SERVER    = اسم السيرفر (اختياري)
DASH_PASSWORD     = كلمة مرور للوحة التحكم (اختياري)
HF_SPACE_URL      = https://username-spacename.hf.space
BEHAVIOR_INTENSITY = low | normal | high | maximum
```

### الخطوة 4: فعّل Keep-Alive
اختر إحدى الطرق:
- **cron-job.org**: ping كل 20 دقيقة على `https://your-space.hf.space/wake`
- **GitHub Actions**: استخدم ملف `keep-alive.yml`
- **UptimeRobot**: monitor كل 5 دقائق على `https://your-space.hf.space/healthz`

### الخطوة 5: البدء
1. افتح رابط الـ Space
2. ستموجّه لصفحة الإعداد تلقائياً
3. أدخل: IP السيرفر، البورت، الإصدار، عدد البوتات
4. اضغط **🚀 بدء تشغيل البوتات**

---

## ⚠️ ملاحظات مهمة

1. **لا تضع ملفات في مجلدات** — HuggingFace يقبل ملفات في الجذر فقط
2. **لا تحذف `aternos-starter.js`** — حتى لو لم يعد مستخدماً، بعض التكاملات تعتمد عليه
3. **`features-config.json`** — ملف ضخم (~15 KB) لكنه ضروري لمحرك الميزات
4. **البوتات تتصل تلقائياً** بعد الإعداد — لا حاجة لأي أمر إضافي
5. **كل شيء مجاني** — لا توجد خدمات مدفوعة مطلوبة
6. **500 ميزة سلوك بشري** — أكبر نظام سلوك في تاريخ بوتات Minecraft
7. **25 فئة سلوك** — من الحركات البسيطة إلى الهيدروليكا والباركور

---

## 🎯 الميزات الجديدة في v23.0

| الميزة | الوصف |
|--------|-------|
| 🧠 AI Engine | ذكاء اصطناعي + ذاكرة + أهداف + تهديدات + تعلم اجتماعي |
| 🏃 500 ميزة سلوك | 25 فئة: حركات، اجتماعي، بناء، زراعة، تعدين، بقاء، كشف، أحداث... |
| ⚡ Performance Optimizer | إدارة ذاكرة + GC ذكي + Object Pooling + Caching |
| 🖥️ Multi-Server | دعم سيرفرات متعددة + Load Balancing + Cross-Server Chat |
| 📊 Dashboard v2 | Socket.IO real-time + Chart.js + 3D effects + Dark/Light mode |
| 🔒 Security | Rate limit + Auth + Input validation |
| 🔄 Auto Recovery | Self-healing engine مع exponential backoff |
| 📡 Connection Manager | DNS cache + Version cache |

---

## 📞 الدعم

إذا واجهت أي مشكلة:
1. تحقق من **Logs** في HuggingFace Space
2. تأكد من صحة **IP السيرفر والبورت**
3. تأكد إن **Aternos شغّال** قبل تشغيل البوتات
4. تأكد من تفعيل **AntiAFK** في السيرفر

---

*Built with ❤️ by Sayed Bot Team v23.0 — Ultimate Edition*
