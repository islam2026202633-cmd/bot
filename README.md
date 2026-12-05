---
title: Sayed Bot Team v23
emoji: ⛏️
colorFrom: purple
colorTo: blue
sdk: docker
pinned: false
app_port: 7860
---

# Sayed Bot Team v23.0 — Ultimate Edition 🤖

نظام بوتات Minecraft ذكي يبقي سيرفر Aternos يعمل 24/7  
مع 250 ميزة سلوك بشري + ذكاء اصطناعي + Socket.IO real-time + دعم سيرفرات متعددة + حماية قوية

---

## 🚀 خطوات التشغيل

**لا تحتاج تعدل أي كود!** كل الإعداد من المتصفح.

### 1. أنشئ Space على HuggingFace
- روح [huggingface.co/spaces](https://huggingface.co/spaces)
- اضغط **Create New Space**
- اختر **SDK: Docker**
- اكتب اسم (مثلاً: `sayed-bot-team`)
- اضغط **Create**

### 2. ارفع الملفات
من تبويبة **Files** داخل الـ Space، اضغط **Upload Files** وارفع:
- `Dockerfile`
- `bot-team.js`
- `human-behavior.js`
- `package.json`
- `README.md`
- `aternos-starter.js`
- `aternos-api.js`
- `server-monitor.js`
- `auto-recovery.js`
- `features-engine.js`
- `connection-manager.js`
- `security.js`
- `features-config.json`

اضغط **Commit changes** وانتظر يبني (دقيقتين تقريباً)

### 3. ابدأ الإعداد
- افتح رابط الـ Space
- ستظهر صفحة **إعداد السيرفر**
- املأ: IP السيرفر، البورت، الإصدار، عدد البوتات، أسماء البوتات
- اضغط **🚀 بدء تشغيل البوتات** — خلاص! ✅

---

## 🎯 مميزات v19.0 "Aternos Master"

### 🛡️ حماية 24/7
- **Server Monitor**: مراقبة مستمرة كل 30 ثانية
- **Auto Recovery**: التعافي الذاتي عند أي مشكلة
- **Aternos API**: تشغيل السيرفر تلقائياً بدون Puppeteer

### ⚡ 100 ميزة
- **8 فئات**: حماية، أداء، اقتصاد، لاعبين، عوالم، ترفيه، إدارة، بوتات
- **5 Presets**: Survival Pro, Creative Build, Minigames Hub, Hardcore, Custom
- **Customization**: تفعيل/تعطيل أي ميزة من الداشبورد

### 🔒 أمان
- **Rate Limiting**: حماية من Spam
- **Auth**: كلمة مرور للوحة التحكم (اختياري)
- **Input Validation**: فلترة الأوامر والرسائل

### 📊 Real-time Dashboard
- **WebSocket**: تحديثات فورية
- **Features Tab**: إدارة 100 ميزة من الداشبورد
- **Modern UI**: تصميم حديث Dark Mode

---

## 🎭 أدوار البوتات (v19)

| الدور | المهمة |
|-------|--------|
| 🎖️ القائد | يوجّه الفريق، يراقب الأداء، يُفعّل أحداث خاصة |
| 🛡️ الحارس | يكشف AFK ويطرد الخاملين (35+ دقيقة) |
| 🌾 المزارع | يُعلن عن الأكل ويدير الموارد |
| 🔨 البنّاء | نشاط بناء وحركة ذكية |
| 💬 الدبلوماسي | يرحّب باللاعبين الجدد ويُرسل رسائل تشجيع |

---

## ⚡ تحسينات السيرفر التلقائية (عند الحصول على OP)

البوت يُطبّق هذه الأوامر تلقائياً فور حصوله على OP:
```
/worldborder set 5000
/gamerule doPatrolSpawning false
/gamerule doTraderSpawning false
/gamerule doInsomnia false
/gamerule announceAdvancements false
/gamerule maxEntityCramming 8
/gamerule spawnRadius 8
```

---

## 📊 لوحة التحكم

| القسم | المحتوى |
|-------|---------|
| 🎭 الأدوار | عرض دور كل بوت وحالته |
| 🤖 البوتات | حالة كل بوت لحظياً، Ping، موقع |
| 🎯 الميزات | إدارة 100 ميزة + Presets |
| 👥 سجل اللاعبين | كل لاعب دخل السيرفر + عدد الزيارات |
| 📋 الأحداث | سجل كل ما يحدث |
| 🔌 البلاجن | البلاجن المكتشفة تلقائياً |
| 📈 الأداء | TPS السيرفر وتاريخ الأداء |

---

## ❓ مشاكل شائعة

| المشكلة | الحل |
|---------|------|
| Space paused | طبّق إحدى طرق الـ keep-alive أعلاه |
| البوت مش يتصل | تحقق من IP السيرفر وإن Aternos شغّال |
| Permission Denied في logs | الـ Dockerfile محدّث (v19) يحل هذا |
| إصدار غير متوافق | غيّر الإصدار لـ `auto` في الإعداد |
| البوت بيتطرد كل شوية | نصّب AntiAFKPlus في السيرفر |
