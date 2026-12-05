'use strict';
/**
 * Q&A System — نظام الأسئلة والأجوبة
 * يسمع سؤال من اللاعب ويرد بجواب واقعي
 */
const { EventEmitter } = require('events');
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const chance = pct => Math.random() * 100 < pct;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// ═══ قاعدة معرفة الأسئلة ═══
const KNOWLEDGE_BASE = {
  // ─── أسئلة عامة ──────────────────────────────────────────────────────
  general: [
    { q: ['وين أنت','وين أنت؟','وين نت؟','وين أنتو'], a: ['هناك بالقرب','قريب منك','أنا هنا','لفي شوي وبتلقاني'] },
    { q: ['شنو أسمك','شنو اسمك','وش اسمك','اسمك إيه'], a: ['أنا بوت','سayed bot','اسمي ما يهم','أنا صديقك'] },
    { q: ['شسالفة','شنو السالفة','شنو صاير','وين الناس'], a: ['السيرفر شغال عادي','كل شي تمام','الجو حلو','خلنا نلعب'] },
    { q: [' كيفك','شلونك','شخبارك','عامل إيه'], a: ['الحمد لله تمام','بخير وعافية','كويس أنت عامل إيه','تمام والله'] },
    { q: ['تصبحون على خير','تصبح على خير','باي','مع السلامة'], a: ['وأنت من أهل الخير','باي','الله معك','نورتنا'] },
    { q: ['صباح الخير','صباح النور'], a: ['صباح النور','صباح الفل','يومك حلو',' Allah ysbhak bel kheir'] },
  ],

  // ─── أسئلة عن السيرفر ──────────────────────────────────────────────
  server: [
    { q: ['وين السيرفر','شسمه السيرفر','اسم السيرفر','اي سيرفر'], a: ['هذا سيرفر أصدقاء','سيرفرنا الحلو','السيرفر مفتوح للجميع','انضم وانبسط'] },
    { q: ['شغال السيرفر','السيرفر شغال','شغّال'], a: ['أيوا شغال 24/7','الحمد لله شغال','شغال وما وقف','يوم الليل والنهار'] },
    { q: ['كم لاعب','كم واحد','كم واحد أونلاين'], a: ['الحين بس أنت وأنا','فيه ناس بتيجي','السيرفر جديد','شوية شوية'] },
    { q: ['شنو المودات','شنو البلاجن','ايش المثبت'], a: ['فيه بلجنات كتير','شوف القائمة','بلاجنات حماية وأداء','كل شي مثبت'] },
  ],

  // ─── أسئلة عن البناء ──────────────────────────────────────────────
  building: [
    { q: ['وش أبني','ابني إيه','نبي نبني','ابنيلي'], a: ['ابنِ بيت صغير','خلنا نبني قصر','ابنِ مزرعة','الخيار لك'] },
    { q: ['وين الخشب','عندي خشب','نبي خشب'], a: ['روح قطع شجر','فيه أشجار قريبة','استخدم الفأس'] },
    { q: ['شسوي بالحجر','الحجر يسوى'], a: ['ابنِ جدار','سوي أدوات','حط حجر فوق حجر','الحجر useful'] },
  ],

  // ─── أسئلة عن القتال ──────────────────────────────────────────────
  combat: [
    { q: ['فيه وحوش','وحوش قريبة','خلونا نقاتل','نبي نضرب'], a: ['روح بالليل','تلقى وحوش كتير','انتبه للكريبرز','خذ سيفك'] },
    { q: ['وش أحسن سلاح','أفضل سلاح','سيف أو فأس'], a: ['السيف للقتال','الفأس للحفر والقتال','الماس أحسن شي','خزّن سلاحك'] },
    { q: ['كيف أقتل الكريبرز','الكريبرز ينفجر','خلونا نهرب من الكريبرز'], a: ['اضربه واهرب','ابعده بالقوس','لا تقرب منه كثير','اركض!'] },
    { q: ['شلون أقوى','كيف أتص做强','نبي أقوى'], a: ['خزّن ماس','سوي درع حديد','اكل عشان تقوى','تدرّب'] },
  ],

  // ─── أسئلة عن الطعام ──────────────────────────────────────────────
  food: [
    { q: ['جعان','نبي أكل','فيني جوع','أبي أكل'], a: ['اكل خبز','صيد حيوان','فيه تفاح','اطبخ لحم'] },
    { q: ['وش آكل','أفضل أكل','ايش آكل'], a: ['الخبز سهل','لحم مشوي أحسن','تفاح صحي','اكل أي شي'] },
    { q: ['فيني عطش','شرب','نبي ماء'], a: ['اشرب من النهر','خزّن دلو ماء','فيه ماء قريب'] },
  ],

  // ─── أسئلة عن التعدين ──────────────────────────────────────────────
  mining: [
    { q: ['وين الحديد','فين الحديد','نبي حديد'], a: ['روح الكهف','حفر للأسفل','الحديد تحتك'] },
    { q: ['وين الماس','فين الماس','نبي ماس'], a: ['حفر عميق','المنجم 11','انتبه للمخلوقات'] },
    { q: ['شلون أحفر','كيف أحفر','نبي أحفر'], a: ['خذ مجرفة','روح كهف','حط مشاعل'] },
  ],

  // ─── أسئلة عن الزراعة ──────────────────────────────────────────────
  farming: [
    { q: ['نبي أزرع','شلون أزرع','كيف أزرع'], a: ['خذ حرثة','حفر الأرض','حط بذور','اسقي'] },
    { q: ['وين البذور','فين البذور','نبي بذور'], a: ['كسر العشب','عندك بذور','اشتري من المتجر'] },
  ],

  // ─── أسئلة عن الصناعة ──────────────────────────────────────────────
  crafting: [
    { q: ['شلون أصنع','كيف أصنع','نبي أصنع'], a: ['حط طاولة صناعة','اضغط يمين','شوف الوصفات'] },
    { q: ['وين الفرن','فين الفرن','نبي فرن'], a: ['اصنع واحد','8 حجر','حطه وبستخدمه'] },
  ],
};

// ═══ إشارات السؤال ═══
const QUESTION_SIGNALS = ['؟', '?', 'وش', 'شنو', 'كيف', 'وين', 'ليش', 'كم', 'مين', 'أفضل', 'شنو رأيك'];

class QASystem extends EventEmitter {
  constructor(bot, config = {}) {
    super();
    this.bot = bot;
    this.config = {
      respondChance: config.respondChance || 60,
      cooldown: config.cooldown || 5000,
      maxResponseLength: config.maxResponseLength || 100,
      customAnswers: config.customAnswers || {},
      ...config,
    };
    this._active = false;
    this._chatHandler = null;
    this._lastResponse = 0;
    this._questionsAnswered = 0;
    this._customKB = {}; // قاعدة معرفة مخصصة
    this._log('INIT', 'نظام الأسئلة والأجوبة جاهز');
  }

  _log(tag, msg) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    console.log(`[${ts}] [QA] ${tag}  ${msg}`);
  }

  start() {
    if (this._active) return;
    this._active = true;

    // استمع للرسائل
    this._chatHandler = (msg) => this._onMessage(msg);
    this.bot.on('messagestr', this._chatHandler);

    this._log('START', 'بدء نظام الأسئلة');
  }

  stop() {
    this._active = false;
    if (this.bot && this._chatHandler) {
      this.bot.removeListener('messagestr', this._chatHandler);
    }
    this._log('STOP', 'إيقاف نظام الأسئلة');
  }

  // ═══ استقبال رسالة ═══
  _onMessage(msg) {
    if (!this._active || !msg) return;
    const text = msg.toString().replace(/<[^>]+>/g, '').trim();
    if (!text || text.length < 3) return;

    // فحص لو سؤال
    const isQuestion = QUESTION_SIGNALS.some(s => text.includes(s));
    if (!isQuestion) return;

    // فحصCooldown
    if (Date.now() - this._lastResponse < this.config.cooldown) return;

    // فحص احتمال الرد
    if (!chance(this.config.respondChance)) return;

    // دور على جواب
    const answer = this._findAnswer(text);
    if (answer) {
      this._sendAnswer(answer);
    }
  }

  // ═══ البحث عن جواب ═══
  _findAnswer(question) {
    const q = question.toLowerCase();

    // دور في قاعدة المعرفة
    for (const [category, items] of Object.entries(KNOWLEDGE_BASE)) {
      for (const item of items) {
        if (item.q.some(pattern => q.includes(pattern.toLowerCase()))) {
          return {
            text: pick(item.a),
            category,
            confidence: 0.9,
          };
        }
      }
    }

    // دور في القاعدة المخصصة
    for (const [pattern, answers] of Object.entries(this._customKB)) {
      if (q.includes(pattern.toLowerCase())) {
        return {
          text: pick(answers),
          category: 'custom',
          confidence: 1.0,
        };
      }
    }

    // لو ما لقى شي — رد عام
    if (chance(30)) {
      return {
        text: pick(['الله أعلم','مش عارف','جرّب وشوف','ما أدري','سؤال حلو']),
        category: 'fallback',
        confidence: 0.2,
      };
    }

    return null;
  }

  // ═══ إرسال جواب ═══
  async _sendAnswer(answer) {
    if (!this.bot) return;

    try {
      const safe = answer.text.replace(/[^\x20-\x7E\u0600-\u06FF ]/g, '').slice(0, this.config.maxResponseLength);
      this.bot.chat(safe);
      this._lastResponse = Date.now();
      this._questionsAnswered++;
      this._log('💬', `رد: ${safe} (${answer.category})`);
      this.emit('answered', answer);
    } catch(_) {}
  }

  // ═══ إضافة جواب مخصص ═══
  addCustomAnswer(pattern, answers) {
    if (typeof pattern === 'string' && Array.isArray(answers)) {
      this._customKB[pattern] = answers;
      this._log('➕', `إضافة: "${pattern}" → ${answers.length} أجوبة`);
    }
  }

  // ═══ إزالة جواب مخصص ═══
  removeCustomAnswer(pattern) {
    delete this._customKB[pattern];
  }

  // ═══ تعلم سؤال جديد ═══
  learnQuestion(question, answer) {
    if (!question || !answer) return;
    const q = question.toLowerCase();

    // أضف للقاعدة المخصصة
    if (!this._customKB[q]) {
      this._customKB[q] = [];
    }
    this._customKB[q].push(answer);
    this._log('🧠', `تعلم: "${question}" → "${answer}"`);
  }

  // ═══ إحصائيات ═══
  getStats() {
    return {
      questionsAnswered: this._questionsAnswered,
      customAnswers: Object.keys(this._customKB).length,
      active: this._active,
    };
  }

  destroy() {
    this.stop();
    this.removeAllListeners();
  }
}

module.exports = { QASystem, KNOWLEDGE_BASE, QUESTION_SIGNALS };
