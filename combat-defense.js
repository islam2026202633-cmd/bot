'use strict';
/**
 * Defense Combat — الدرع والتكتيكات الدفاعية
 * بلوك بالدرع، تنقذ، حماية، تحليل الهجمات
 */
const { EventEmitter } = require('events');
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const chance = pct => Math.random() * 100 < pct;

class DefenseCombat extends EventEmitter {
  constructor(bot) {
    super();
    this.bot = bot;
    this._blocking = false;
    this._blocksCount = 0;
    this._parries = 0;
    this._shieldUp = false;
    this._log('INIT', 'مهارات الدفاع جاهزة');
  }

  _log(tag, msg) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    console.log(`[${ts}] [DEFENSE] ${tag}  ${msg}`);
  }

  // ═══ بلوك بالدرع ═══
  async shieldBlock(duration = 1000) {
    if (this._blocking || !this.bot) return;
    this._blocking = true;

    // حط الدرع في اليد الثانية
    await this._equipShield();

    // فعّل الدرع (كليك يمين)
    this.bot.activateItem();
    this._shieldUp = true;
    this._blocksCount++;

    await sleep(duration);

    // أنزل الدرع
    this.bot.deactivateItem();
    this._shieldUp = false;
    this._blocking = false;

    this._log('🛡️', `بلوك بالدرع (${duration}ms)`);
    this.emit('blocked', duration);
  }

  // ═══ بلوك رد فعل سريع ═══
  async reactiveBlock(attacker) {
    if (!this.bot?.entity || !attacker) return;

    // حسب الاتجاه
    const yaw = Math.atan2(
      attacker.position.z - this.bot.entity.position.z,
      attacker.position.x - this.bot.entity.position.x
    );
    this.bot.look(yaw, 0, false);

    // بلوك فوري
    await this.shieldBlock(rand(300, 600));
  }

  // ═══ بلوك + رد ═══
  async blockAndCounter(attacker) {
    if (!this.bot?.entity || !attacker) return;

    // بلوك
    await this.shieldBlock(rand(400, 700));

    // رد فوري بالسيف
    await sleep(rand(50, 150));
    try {
      await this.bot.attack(attacker);
      this._log('⚔️', 'رد بعد بلوك!');
      this.emit('counter', attacker.name);
    } catch(_) {}
  }

  // ═══ تنقذ من الخطر ═══
  async emergencyEscape() {
    if (!this.bot?.entity) return;
    this._log('🏃', 'هروب طوارئ!');

    // بلوك + اهرب
    this.shieldBlock(500);

    // اهرب بسرعة
    this.bot.setControlState('sprint', true);
    this.bot.setControlState('forward', true);
    await sleep(rand(1000, 2000));
    this.bot.setControlState('forward', false);
    this.bot.setControlState('sprint', false);

    // حرك 180 درجة
    const yaw = this.bot.entity.yaw + Math.PI;
    this.bot.look(yaw, 0, false);
  }

  // ═══ تحليل هجمات الهدف ═══
  analyzeAttacks(target, history = []) {
    if (!target) return { pattern: 'unknown' };

    // تحليل نمط الهجوم
    const recentHits = history.filter(h => h.target === target.name && Date.now() - h.time < 5000);

    if (recentHits.length > 3) {
      return { pattern: 'aggressive', suggestion: 'block_more' };
    }

    const dist = this.bot?.entity?.position?.distanceTo(target.position) || 10;
    if (dist > 4) {
      return { pattern: 'ranged', suggestion: 'approach_shield' };
    }

    return { pattern: 'melee', suggestion: 'block_counter' };
  }

  // ═══ وضع الدرع ═══
  async _equipShield() {
    if (!this.bot) return;
    const shield = this.bot.inventory.items().find(i => i.name === 'shield');
    if (shield) {
      try { await this.bot.equip(shield, 'off-hand'); } catch(_) {}
    }
  }

  // ═══ فحص لو الدرع شغال ═══
  isShieldUp() {
    return this._shieldUp;
  }

  // ═══ حماية من الانفجارات (Creeper) ═══
  async defendFromCreeper(creeper) {
    if (!this.bot?.entity || !creeper) return;
    this._log('💣', 'Creeper! يهرب!');

    // اهرب فوراً
    const yaw = Math.atan2(
      this.bot.entity.position.z - creeper.position.z,
      this.bot.entity.position.x - creeper.position.x
    );
    this.bot.look(yaw, 0, false);

    this.bot.setControlState('sprint', true);
    this.bot.setControlState('forward', true);
    await sleep(rand(2000, 3000));
    this.bot.setControlState('forward', false);
    this.bot.setControlState('sprint', false);
  }

  getStats() {
    return {
      blocksCount: this._blocksCount,
      parries: this._parries,
      shieldUp: this._shieldUp,
      active: this._blocking,
    };
  }

  destroy() {
    this._blocking = false;
    this._shieldUp = false;
    this.removeAllListeners();
  }
}

module.exports = { DefenseCombat };
