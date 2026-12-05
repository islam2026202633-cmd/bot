'use strict';
/**
 * Social System — نظام التواصل الاجتماعي
 * يرد على الرسائل، يتكلم مع الصحاب، يرحّب بالجديد
 */
const { EventEmitter } = require('events');
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const chance = pct => Math.random() * 100 < pct;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const GREETINGS = [
  'هلا والله','أهلا','مرحبا','السلام عليكم','يا هلا','صباح الخير','مساء الخير',
  'هاي','هلو','أهلاً وسهلاً','نورتونا','حللت',
];

const CHAT_RESPONSES = [
  'ايه رأيكم في السيرفر؟','السيرفر تحفة والله','نبي نبني حاجة حلوة',
  'مين يبي يحفر معاي؟','يلا نروح نستكشف','الجو حلو اليوم',
  'شسالفة؟','ههههه','تمام','أكيد','لا والله','إن شاء الله',
  'يلا نلعب','نبي سيف حلو','معاي فضة','منورين',
];

const QUESTIONS = [
  'وين أنتم؟','شنو تسوي؟','تبي تحفر معاي؟','عندكم أكل؟',
  'وش أسمك؟','من أنت؟','تبي نبني؟','في كهف قريب؟',
];

const COMPLIMENTS = [
  'محلو','شغلك حلو','ما شاء الله','حلو','تمام','أحسنت',
];

const JOKE_SETUPS = [
  'ليش الـ Creeper يقول مرحبا؟',
  'وش يقول الـ Zombie لما يشوف لاعب جديد؟',
  'ليش الـ Skeleton ما يلعب كرة؟',
];

const JOKE_PUNCHLINES = [
  'لأنه خايف ينفجر! 😂',
  'يقول: "أنت جديد هنا؟ تعال نتمشى" 💀',
  'لأنه ما عنده عضلات! 🏀',
];

class SocialSystem extends EventEmitter {
  constructor(bot, config = {}) {
    super();
    this.bot = bot;
    this.config = {
      chatInterval: 15000,
      greetOnJoin: true,
      respondToChat: true,
      randomChat: true,
      ...config,
    };
    this._active = false;
    this._timers = [];
    this._chatCooldown = 0;
    this._messagesSent = 0;
    this._greetings = [];
    this._knownPlayers = new Set();
    this._chatLog = [];
    this._log('INIT', 'نظام التواصل الاجتماعي جاهز');
  }

  _log(tag, msg) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    console.log(`[${ts}] [SOCIAL] ${tag}  ${msg}`);
  }

  start() {
    if (this._active) return;
    this._active = true;
    this._log('START', 'بدء نظام التواصل');

    // استمع للرسائل
    this.bot.on('messagestr', (msg) => this._onChat(msg));

    // شات عشوائي
    if (this.config.randomChat) {
      this._addTimer(() => this._randomChat(), this.config.chatInterval);
    }

    // ترحيب باللاعبين الجدد
    if (this.config.greetOnJoin) {
      this.bot.on('playerJoined', (player) => this._onPlayerJoin(player));
    }

    // مراقبة اللاعبين القريبين
    this._addTimer(() => this._scanPlayers(), 10000);
  }

  stop() {
    this._active = false;
    this._timers.forEach(t => { try { clearInterval(t); clearTimeout(t); } catch(_) {} });
    this._timers = [];
    this._log('STOP', 'إيقاف نظام التواصل');
  }

  _addTimer(fn, interval) {
    const t = setInterval(() => { if (this._active) fn(); }, interval);
    this._timers.push(t);
  }

  // ═══ استقبال رسالة ═══
  _onChat(msg) {
    if (!this._active) return;
    const cleaned = msg.toString().replace(/<[^>]+>/g, '').trim();
    if (!cleaned || cleaned.length < 2) return;

    // سجّل الرسالة
    this._chatLog.push({ text: cleaned, time: Date.now() });
    if (this._chatLog.length > 100) this._chatLog.shift();

    // لو الرسالة موجهة للبوت (اسمه فيها)
    const username = this.bot.username?.toLowerCase() || '';
    if (cleaned.toLowerCase().includes(username)) {
      this._respondToDirect(cleaned);
    }
  }

  // ═══ رد على رسالة مباشرة ═══
  async _respondToDirect(msg) {
    if (Date.now() < this._chatCooldown) return;
    this._chatCooldown = Date.now() + rand(2000, 5000);

    const responses = [
      pick(GREETINGS),
      pick(CHAT_RESPONSES),
      pick(COMPLIMENTS),
      'هلا! 😊',
      'أهلاً فيك',
      pick(QUESTIONS),
    ];

    const reply = pick(responses);
    await this._sendChat(reply);
  }

  // ═══ ترحيب بلاعب جديد ═══
  async _onPlayerJoin(player) {
    if (!this._active || !player?.username) return;
    if (player.username === this.bot.username) return;

    if (!this._knownPlayers.has(player.username)) {
      this._knownPlayers.add(player.username);
      await sleep(rand(2000, 6000));
      const safeName = player.username.replace(/[^\x20-\x7E\u0600-\u06FF]/g, '').slice(0, 16);
      await this._sendChat(`${pick(GREETINGS)} يا ${safeName}! 👋`);
      this._log('👋', `رحّب بـ ${player.username}`);
      this.emit('greeted', player.username);
    }
  }

  // ═══ شات عشوائي ═══
  async _randomChat() {
    if (!this._active) return;
    if (Date.now() < this._chatCooldown) return;

    // فحص لو فيه لاعبين قريبين
    const nearbyPlayers = this._getNearbyPlayers();
    if (nearbyPlayers.length === 0) return;

    if (chance(25)) {
      await this._sendChat(pick(QUESTIONS));
    } else if (chance(15)) {
      await this._sendChat(pick(JOKE_SETUPS));
      await sleep(rand(3000, 6000));
      await this._sendChat(pick(JOKE_PUNCHLINES));
    } else if (chance(40)) {
      await this._sendChat(pick(CHAT_RESPONSES));
    }
  }

  // ═══ فحص اللاعبين القريبين ═══
  _scanPlayers() {
    if (!this.bot?.entity) return;
    const players = this._getNearbyPlayers();
    for (const p of players) {
      this._knownPlayers.add(p.username);
    }
  }

  _getNearbyPlayers() {
    if (!this.bot?.entity) return [];
    return Object.values(this.bot.players || {})
      .filter(p => p.username !== this.bot.username && p.entity &&
        p.entity.position?.distanceTo(this.bot.entity.position) < 16);
  }

  // ═══ إرسال رسالة ═══
  async _sendChat(msg) {
    if (!this.bot) return;
    try {
      const safe = msg.replace(/[^\x20-\x7E\u0600-\u06FF ]/g, '').slice(0, 100);
      this.bot.chat(safe);
      this._messagesSent++;
      this._chatCooldown = Date.now() + rand(3000, 8000);
      this._log('💬', `قال: ${safe}`);
      this.emit('chat', safe);
    } catch(_) {}
  }

  // ═══ رد على أمر من لاعب ═══
  async respondToCommand(sender, command) {
    if (!this._active) return;
    const cmd = command.toLowerCase().trim();

    if (cmd === 'hi' || cmd === 'hello' || cmd === 'هلا') {
      await this._sendChat(`${pick(GREETINGS)} ${sender}!`);
    } else if (cmd.includes('follow') || cmd.includes('اتبعني')) {
      await this._sendChat('يلا! 👣');
      this.emit('follow', sender);
    } else if (cmd.includes('come') || cmd.includes('تعال')) {
      await this._sendChat('جاي! 🏃');
      this.emit('come', sender);
    } else if (cmd.includes('stop') || cmd.includes('وقف')) {
      await this._sendChat('تمام ✋');
      this.emit('stop', sender);
    } else {
      await this._sendChat(pick(CHAT_RESPONSES));
    }
  }

  getStats() {
    return {
      messagesSent: this._messagesSent,
      knownPlayers: this._knownPlayers.size,
      chatLog: this._chatLog.length,
      active: this._active,
    };
  }

  destroy() {
    this.stop();
    this.removeAllListeners();
  }
}

module.exports = { SocialSystem, GREETINGS, CHAT_RESPONSES };
