'use strict';
/**
 * Daily Routine — الذكاء اليومي
 * يحدد البوت إيه اللي محتاجه دلوقتي ويعمل إيه
 * شجرة قرار: شجرة → خشب → أدوات → حفر → بناء → طعام → نوم
 */
const { EventEmitter } = require('events');
const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const chance = pct => Math.random() * 100 < pct;

// ═══ مراحل الحياة ═══
const PHASES = {
  SURVIVE:    { priority: 10, desc: 'بقاء: أكل + مأوى' },
  TOOLS:      { priority: 9,  desc: 'أدوات: فأس + مجرفة' },
  MINE:       { priority: 8,  desc: 'تعدين: حديد + ماس' },
  BUILD:      { priority: 7,  desc: 'بناء: مزرعة + بيت' },
  EXPLORE:    { priority: 6,  desc: 'استكشاف: أماكن جديدة' },
  FARM:       { priority: 5,  desc: 'زراعة: محاصيل' },
  CRAFT:      { priority: 4,  desc: 'صناعة: أدوات متطورة' },
  SOCIAL:     { priority: 3,  desc: 'تواصل: مع لاعبين' },
  REST:       { priority: 2,  desc: 'راحة: نوم' },
  IDLE:       { priority: 1,  desc: '闲置: يدور على أي حاجة' },
};

class DailyRoutine extends EventEmitter {
  constructor(bot, systems = {}) {
    super();
    this.bot = bot;
    this.systems = systems;
    this._active = false;
    this._timers = [];
    this._currentPhase = 'IDLE';
    this._phaseStart = Date.now();
    this._decisions = [];
    this._completedTasks = new Set();
    this._inventory = {};
    this._dayCount = 0;
    this._log('INIT', 'الذكاء اليومي جاهز');
  }

  _log(tag, msg) {
    const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
    console.log(`[${ts}] [ROUTINE] ${tag}  ${msg}`);
  }

  start() {
    if (this._active) return;
    this._active = true;
    this._log('START', 'بدء الذكاء اليومي');

    // فحص واتخاذ قرار كل 5 ثواني
    this._addTimer(() => this._decide(), 5000);

    // تحديث المخزون كل 10 ثواني
    this._addTimer(() => this._scanInventory(), 10000);

    // عدّ الأيام
    this._addTimer(() => this._checkDayNight(), 30000);
  }

  stop() {
    this._active = false;
    this._timers.forEach(t => { try { clearInterval(t); clearTimeout(t); } catch(_) {} });
    this._timers = [];
    this._log('STOP', 'إيقاف الذكاء اليومي');
  }

  _addTimer(fn, interval) {
    const t = setInterval(() => { if (this._active) fn(); }, interval);
    this._timers.push(t);
  }

  // ═══ شجرة القرار الرئيسية ═══
  _decide() {
    if (!this.bot?.entity) return;

    const needs = this._analyzeNeeds();
    const best = needs.sort((a, b) => b.urgency - a.urgency)[0];

    if (best && best.phase !== this._currentPhase) {
      this._log('🧠', `تغيير: ${this._currentPhase} → ${best.phase} (${best.reason})`);
      this._currentPhase = best.phase;
      this._phaseStart = Date.now();
      this._decisions.push({ phase: best.phase, reason: best.reason, time: Date.now() });
      if (this._decisions.length > 50) this._decisions.shift();

      this.emit('phaseChange', best.phase, best.reason);
    }

    // نفّذ المرحلة الحالية
    this._executePhase();
  }

  // ═══ تحليل الاحتياجات ═══
  _analyzeNeeds() {
    const needs = [];
    const health = this.bot.health || 20;
    const food = this.bot.food || 20;
    const time = this.bot.time?.age || 0;
    const dayTime = time % 24000;
    const isNight = dayTime > 13000 || dayTime < 1000;
    const inv = this._inventory;

    // 1. بقاء: صحة قليلة أو جوع
    if (health < 10) {
      needs.push({ phase: 'SURVIVE', urgency: 100, reason: `صحة قليلة (${health})` });
    }
    if (food < 10) {
      needs.push({ phase: 'SURVIVE', urgency: 95, reason: `جوع شديد (${food})` });
    }

    // 2. أدوات: ما عندوش فأس أو مجرفة
    if (!this._hasTool('axe')) {
      needs.push({ phase: 'TOOLS', urgency: 90, reason: 'ما عندوش فأس' });
    }
    if (!this._hasTool('pickaxe')) {
      needs.push({ phase: 'TOOLS', urgency: 88, reason: 'ما عندوش مجرفة' });
    }

    // 3. تعدين: لو عندو أدوات حجرية أو أعلى
    if (this._hasTool('pickaxe') && !inv.iron_ingot) {
      needs.push({ phase: 'MINE', urgency: 75, reason: 'محتاج حديد' });
    }
    if (inv.iron_ingot && !inv.diamond) {
      needs.push({ phase: 'MINE', urgency: 70, reason: 'محتاج ماس' });
    }

    // 4. بناء: لو عندو خشب كافي
    if ((inv.oak_planks || 0) > 16) {
      needs.push({ phase: 'BUILD', urgency: 60, reason: 'عندو خشب كافي للبناء' });
    }

    // 5. زراعة: لو عندو بذور
    if (inv.wheat_seeds || inv.carrot || inv.potato) {
      needs.push({ phase: 'FARM', urgency: 55, reason: 'عندو بذور للزراعة' });
    }

    // 6. استكشاف: لو النهار ومافيش حاجة مهمة
    if (!isNight && needs.length < 3) {
      needs.push({ phase: 'EXPLORE', urgency: 40, reason: 'النهار — يستكشف' });
    }

    // 7. صناعة: لو عندو مواد خام
    if (inv.raw_iron || inv.cobblestone) {
      needs.push({ phase: 'CRAFT', urgency: 50, reason: 'عندو مواد خام للصناعة' });
    }

    // 8. تواصل: لو فيه لاعبين قريبين
    const nearby = this._getNearbyPlayers();
    if (nearby.length > 0) {
      needs.push({ phase: 'SOCIAL', urgency: 35, reason: `${nearby.length} لاعب قريب` });
    }

    // 9. نوم: لو الليل
    if (isNight) {
      needs.push({ phase: 'REST', urgency: 80, reason: 'الليل — محتاج ينام' });
    }

    // 10.闲置: لو مافيش حاجة
    if (needs.length === 0) {
      needs.push({ phase: 'IDLE', urgency: 5, reason: 'مافيش حاجة مهمة' });
    }

    return needs;
  }

  // ═══ تنفيذ المرحلة ═══
  _executePhase() {
    if (!this.bot?.entity) return;

    switch (this._currentPhase) {
      case 'SURVIVE':
        this._executeSurvive();
        break;
      case 'TOOLS':
        this._executeTools();
        break;
      case 'MINE':
        this._executeMine();
        break;
      case 'BUILD':
        this._executeBuild();
        break;
      case 'EXPLORE':
        this._executeExplore();
        break;
      case 'FARM':
        this._executeFarm();
        break;
      case 'CRAFT':
        this._executeCraft();
        break;
      case 'SOCIAL':
        this._executeSocial();
        break;
      case 'REST':
        this._executeRest();
        break;
      case 'IDLE':
        this._executeIdle();
        break;
    }
  }

  // ═══ حفظ بقاء ═══
  _executeSurvive() {
    const sys = this.systems.survival;
    if (sys) sys._eat();
  }

  // ═══ صناعة أدوات ═══
  _executeTools() {
    const sys = this.systems.crafting;
    if (!sys) return;

    if (!this._hasTool('axe')) {
      sys._craftItem('wooden_axe', 1);
      sys._craftItem('wooden_pickaxe', 1);
    }
  }

  // ═══ تعدين ═══
  _executeMine() {
    const sys = this.systems.mining;
    if (sys) sys._scanForOres();
  }

  // ═══ بناء ═══
  _executeBuild() {
    const sys = this.systems.building;
    if (sys && !this._completedTasks.has('first_shelter')) {
      sys.buildShelter().then(() => this._completedTasks.add('first_shelter'));
    }
  }

  // ═══ استكشاف ═══
  _executeExplore() {
    const sys = this.systems.exploration;
    if (sys) sys._autoExplore();
  }

  // ═══ زراعة ═══
  _executeFarm() {
    const sys = this.systems.farming;
    if (sys) sys._autoFarm();
  }

  // ═══ صناعة ═══
  _executeCraft() {
    const sys = this.systems.crafting;
    if (sys) sys._autoCraft();
  }

  // ═══ تواصل ═══
  _executeSocial() {
    const sys = this.systems.social;
    if (sys) sys._randomChat();
  }

  // ═══ نوم ═══
  _executeRest() {
    const sys = this.systems.sleeping;
    if (sys) sys._trySleep();
  }

  // ═══闲置 ═══
  _executeIdle() {
    if (chance(30)) {
      // يدور على أي حاجة يسويها
      this.bot.setControlState('forward', true);
      setTimeout(() => { try { this.bot.setControlState('forward', false); } catch(_) {} }, rand(1000, 3000));
    }
  }

  // ═══ فحص المخزون ═══
  _scanInventory() {
    if (!this.bot) return;
    const items = this.bot.inventory.items();
    this._inventory = {};
    for (const item of items) {
      this._inventory[item.name] = (this._inventory[item.name] || 0) + item.count;
    }
  }

  _hasTool(type) {
    if (!this.bot) return false;
    return this.bot.inventory.items().some(i => i.name.includes(type));
  }

  // ═══ فحص ليل/نهار ═══
  _checkDayNight() {
    const time = this.bot.time?.age;
    if (time === undefined) return;
    const dayTime = time % 24000;
    const isNight = dayTime > 13000 || dayTime < 1000;
    if (isNight && this._currentPhase !== 'REST') {
      this._log('🌙', 'الليل — يروح ينام');
      this.emit('nightTime');
    }
  }

  _getNearbyPlayers() {
    if (!this.bot?.entity) return [];
    return Object.values(this.bot.players || {})
      .filter(p => p.username !== this.bot.username && p.entity &&
        p.entity.position?.distanceTo(this.bot.entity.position) < 16);
  }

  getStats() {
    return {
      currentPhase: this._currentPhase,
      phaseDesc: PHASES[this._currentPhase]?.desc || '',
      dayCount: this._dayCount,
      decisions: this._decisions.length,
      completedTasks: this._completedTasks.size,
      inventory: { ...this._inventory },
      active: this._active,
    };
  }

  destroy() {
    this.stop();
    this.removeAllListeners();
  }
}

module.exports = { DailyRoutine, PHASES };
