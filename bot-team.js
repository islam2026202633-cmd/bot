'use strict';
try { require('dotenv').config(); } catch (_) {}

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 *  Sayed Bot Team — v23.0 | Ultimate Edition — النسخة الذكية الكاملة       ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 *  v23.0 — Ultimate Edition:
 *
 *  SETUP-01: معالج إعداد ويب — يطلب IP, Port, الإصدار, عدد البوتات
 *  PLUG-01:  كشف البلاجن الكاملة عند منح OP + تحليل كل بلاجن
 *  PERF-01:  مراقبة أداء السيرفر + تحسين تلقائي عند الـ lag
 *  DASH-01:  لوحة تحكم كاملة RTL عربي — live update بدون reload
 *  VER-01:   دعم كل الإصدارات + fallback تلقائي عند version mismatch
 *  ANTI-01:  حماية ضد قطع Aternos — 9 طبقات حماية
 *  ANTI-02:  تشغيل Aternos تلقائياً عند DeepSleep + healthz check
 *  MEM-01:   إدارة ذاكرة محسّنة + حفظ البيانات تلقائياً
 *  POS-01:   إحداثيات البوتات في الداشبورد
 *  CHAT-01:  إرسال رسائل في السيرفر من الداشبورد
 *  ATRN-01:  Aternos API — WebSocket Protocol (بدون Puppeteer)
 *  MONIT-01: Server Monitor — مراقبة مستمرة كل 30 ث
 *  RECVR-01: Auto Recovery — Self-healing engine
 *  FEAT-01:  Features Engine — 100 ميزة + 8 فئات + 5 Presets
 *  CONN-01:  Connection Manager — DNS cache + Version cache
 *  SEC-01:   Security — Rate limit + Auth + Input validation
 *  SOCK-01:  WebSocket — Real-time dashboard updates
 *  HUM-01:   Human Behavior — 500 ميزة سلوك بشري في 25 فئة
 *  AI-01:    AI Engine — ذكاء اصطناعي + ذاكرة + أهداف + تهديدات
 *  PERF-02:  Performance Optimizer — تحسين الأداء والذاكرة
 *  MULTI-01: Multi-Server — دعم سيرفرات متعددة
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

process.setMaxListeners(0);
process.on('uncaughtException', err => {
  const c = err.code || err.message || '';
  if (/EPIPE|ETIMEDOUT|ECONNRESET|ECONNREFUSED|EHOSTUNREACH/.test(c)) return;
  console.error('[SYS] ❌ uncaughtException:', err.message);
});
process.on('unhandledRejection', reason => {
  const m = String(reason?.message || reason || '');
  if (/EPIPE|ETIMEDOUT|ECONNRESET|ECONNREFUSED|EHOSTUNREACH/.test(m)) return;
  console.error('[SYS] ❌ unhandledRejection:', m);
});

const fs         = require('fs');
const path       = require('path');
const http       = require('http');
const net        = require('net');
const dns        = require('dns');
const { spawn }  = require('child_process');
const express    = require('express');
const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const { Vec3 } = require('vec3');

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 NEW MODULES — Aternos Master Edition
// ════════════════════════════════════════════════════════════════════════════
const { ServerMonitor }   = require('./server-monitor');
const { AutoRecovery }    = require('./auto-recovery');
const { FeaturesEngine }  = require('./features-engine');
const { ConnectionManager } = require('./connection-manager');
const { SecurityManager } = require('./security');
const { HumanBehavior } = require('./human-behavior');
const { AIEngine } = require('./ai-engine');

let CombatSystem, SurvivalSystem, SocialSystem, MiningSystem, BuildingSystem, ExplorationSystem;
let FarmingSystem, CraftingSystem, TradingSystem, SleepingSystem;
let DailyRoutine, SwordCombat, BowCombat, DefenseCombat, DodgeCombat, TeamCombat;
let AuthMeHandler, QASystem;

try { ({ CombatSystem } = require('./combat')); } catch(_) { console.log('[SYS] ⚠️ combat.js not found'); }
try { ({ SurvivalSystem } = require('./survival')); } catch(_) { console.log('[SYS] ⚠️ survival.js not found'); }
try { ({ SocialSystem } = require('./social')); } catch(_) { console.log('[SYS] ⚠️ social.js not found'); }
try { ({ MiningSystem } = require('./mining')); } catch(_) { console.log('[SYS] ⚠️ mining.js not found'); }
try { ({ BuildingSystem } = require('./building')); } catch(_) { console.log('[SYS] ⚠️ building.js not found'); }
try { ({ ExplorationSystem } = require('./exploration')); } catch(_) { console.log('[SYS] ⚠️ exploration.js not found'); }
try { ({ FarmingSystem } = require('./farming')); } catch(_) { console.log('[SYS] ⚠️ farming.js not found'); }
try { ({ CraftingSystem } = require('./crafting')); } catch(_) { console.log('[SYS] ⚠️ crafting.js not found'); }
try { ({ TradingSystem } = require('./trading')); } catch(_) { console.log('[SYS] ⚠️ trading.js not found'); }
try { ({ SleepingSystem } = require('./sleeping')); } catch(_) { console.log('[SYS] ⚠️ sleeping.js not found'); }
try { ({ DailyRoutine } = require('./daily-routine')); } catch(_) { console.log('[SYS] ⚠️ daily-routine.js not found'); }
try { ({ SwordCombat } = require('./combat-sword')); } catch(_) { console.log('[SYS] ⚠️ combat-sword.js not found'); }
try { ({ BowCombat } = require('./combat-bow')); } catch(_) { console.log('[SYS] ⚠️ combat-bow.js not found'); }
try { ({ DefenseCombat } = require('./combat-defense')); } catch(_) { console.log('[SYS] ⚠️ combat-defense.js not found'); }
try { ({ DodgeCombat } = require('./combat-dodge')); } catch(_) { console.log('[SYS] ⚠️ combat-dodge.js not found'); }
try { ({ TeamCombat } = require('./combat-team')); } catch(_) { console.log('[SYS] ⚠️ combat-team.js not found'); }
try { ({ AuthMeHandler } = require('./authme')); } catch(_) { console.log('[SYS] ⚠️ authme.js not found'); }
try { ({ QASystem } = require('./qa-system')); } catch(_) { console.log('[SYS] ⚠️ qa-system.js not found'); }

let ServerOptimizer;
try { ({ ServerOptimizer } = require('./server-optimizer')); } catch(_) { console.log('[SYS] ⚠️ server-optimizer.js not found'); }

let SmartJobSystem, TASK_DEFINITIONS, BOT_ROLES;
try {
  ({ SmartJobSystem, TASK_DEFINITIONS, BOT_ROLES } = require('./job-system'));
} catch (_) {
  console.log('[SYS] ⚠️ job-system.js not found — job system disabled');
  SmartJobSystem = class { constructor(){} start(){} stop(){} destroy(){} getStatus(){return {}}; };
  TASK_DEFINITIONS = {};
  BOT_ROLES = {};
}
const { PerformanceOptimizer } = require('./performance-optimizer');
const { MultiServerManager } = require('./multi-server');

// ═══════════════════════════════════════════════════════���════════════════════
//  CONFIG: يُحمَّل من ملف config.json أو متغيرات البيئة
// ════════════════════════════════════════════════════════════════════════════
const CONFIG_PATH = path.join(__dirname, 'config.json');
let CFG = loadConfig();

function loadConfig() {
  let file = {};
  try {
    if (fs.existsSync(CONFIG_PATH)) file = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (_) {}
  return {
    host:       file.host       || process.env.MC_HOST    || '',
    port:       parseInt(file.port || process.env.MC_PORT  || '25565', 10),
    version:    file.version    || process.env.MC_VERSION || 'auto',
    botCount:   parseInt(file.botCount || process.env.BOT_COUNT || '4', 10),
    bot1Name:   file.bot1Name   || process.env.BOT1_NAME  || 'Alex_miner26',
    bot2Name:   file.bot2Name   || process.env.BOT2_NAME  || 'Steve_builder',
    bot3Name:   file.bot3Name   || process.env.BOT3_NAME  || 'NightExplorer',
    bot4Name:   file.bot4Name   || process.env.BOT4_NAME  || 'RedstoneKing',
    staggerMin: parseInt(file.staggerMin || process.env.BOT_STAGGER_MIN || '120', 10) * 1000,
    staggerMax: parseInt(file.staggerMax || process.env.BOT_STAGGER_MAX || '240', 10) * 1000,
    dashPort:   parseInt(file.dashPort || process.env.PORT || '7860', 10),
    // DUAL-SERVER: سيرفر ثاني اختياري — البوتات تتصل بالسيرفرين في نفس الوقت
    host2:      file.host2      || process.env.MC_HOST2    || '',
    port2:      parseInt(file.port2 || process.env.MC_PORT2 || '25565', 10),
    version2:   file.version2   || process.env.MC_VERSION2 || 'auto',
    botCount2:  parseInt(file.botCount2 || process.env.BOT_COUNT2 || '2', 10),
    isConfigured: !!(file.host || process.env.MC_HOST),
  };
}

function saveConfig(data) {
  const updated = { ...CFG, ...data, isConfigured: true };
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(updated, null, 2));
  CFG = updated;
  return CFG;
}

// ════════════════════════════════════════════════════════════════════════════
//  DATA PERSISTENCE — MEM-01 + حفظ البيانات بين عمليات التشغيل
// ════════════════════════════════════════════════════════════════════════════
const DATA_PATH = path.join(__dirname, 'data.json');

function saveData() {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify({
      plugins:     detectedPlugins,
      perfHistory: performanceData.history.slice(-20),
      players:     [...playerRegistry.entries()],
      savedAt:     tsNow(),
    }, null, 2));
  } catch (_) {}
}

function loadData() {
  try {
    if (!fs.existsSync(DATA_PATH)) return;
    const d = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
    if (Array.isArray(d.plugins) && d.plugins.length) {
      detectedPlugins.push(...d.plugins);
      sysLog('💾', `محُمِّل ${d.plugins.length} بلاجن من الحفظ السابق`);
    }
    if (Array.isArray(d.perfHistory) && d.perfHistory.length) {
      performanceData.history.push(...d.perfHistory);
    }
    if (Array.isArray(d.players) && d.players.length) {
      d.players.forEach(([name, data]) => {
        playerRegistry.set(name, { ...data, joinedAt: null, lastChat: null });
      });
      sysLog('💾', `محُمِّل ${d.players.length} لاعب من السجل السابق`);
    }
  } catch (_) {}
}

// ════════════════════════════════════════════════════════════════════════════
//  ATERNOS AUTO-TRIGGER — ANTI-02
// ════════════════════════════════════════════════════════════════════════════
let aternosRunning = false;

function triggerAternos() {
  if (aternosRunning) return;
  aternosRunning = true;
  sysLog('🔔', 'ANTI-02: السيرفر لا يرد — تنبيه بتشغيل Aternos...');
  addEvent('info', '🔔 السيرفر متوقف — افتح aternos.org وشغّل السيرفر يدوياً');
  addEvent('info', '🔗 aternos.org → My Servers → Start');
  // لا نستخدم Puppeteer (لا يعمل على HuggingFace — لا Chrome)
  // بدلاً منه: نبث رابط مباشر في الداشبورد ونعيد المحاولة تلقائياً
  setTimeout(() => {
    aternosRunning = false;
    sysLog('🔄', 'ANTI-02: إعادة محاولة الاتصال...');
  }, 3 * 60000); // بعد 3 دقائق نعيد المحاولة تلقائياً
}

// ════════════════════════════════════════════════════════════════════════════
//  VERSIONS — الإصدارات المدعومة بالكامل
// ════════════════════════════════════════════════════════════════════════════
const SUPPORTED_VERSIONS = [
  '1.21.6','1.21.5','1.21.4','1.21.3','1.21.2','1.21.0',
  '1.20.0','1.19.0','1.18.0','1.17.0','1.16.0',
  '1.15.0','1.14.0','1.13.0','1.12.0','1.11.0','1.10.0',
  '1.9.0','1.8.0','1.7.2','1.6.1','1.5.0','1.4.2','1.3.1',
  '1.2.1','1.1.0','1.0.0',
  '26.2.0','26.1.0',
];

const PROTOCOL_MAP = {
  770:'1.21.5', 769:'1.21.4', 768:'1.21.3', 767:'1.21.2', 766:'1.21.0',
  765:'1.20.4', 764:'1.20.2', 763:'1.20.1', 762:'1.20.0',
  761:'1.19.4', 760:'1.19.3', 759:'1.19.2', 758:'1.19.1', 757:'1.19.0',
  756:'1.18.2', 755:'1.18.1', 748:'1.18.0',
  753:'1.17.0',
  754:'1.16.5', 736:'1.16.0',
  578:'1.15.0', 498:'1.14.0', 393:'1.13.0', 340:'1.12.0',
  316:'1.11.0', 210:'1.10.0', 110:'1.9.0',
  47:'1.8.0', 4:'1.7.2', 39:'1.6.1', 61:'1.5.0',
};

const VERSION_VERSION_MAP = {
  '26.1.0': '1.21.4',
  '26.2.0': '1.21.5',
  '1.21.6': '1.21.5',
  '1.21.0': '1.21',
  '1.20.0': '1.20',
  '1.19.0': '1.19',
  '1.18.0': '1.18',
  '1.17.0': '1.17',
  '1.16.0': '1.16.5',
  '1.15.0': '1.15.2',
  '1.14.0': '1.14.4',
  '1.13.0': '1.13.2',
  '1.12.0': '1.12.2',
  '1.11.0': '1.11.2',
  '1.10.0': '1.10.2',
  '1.9.0':  '1.9.4',
  '1.8.0':  '1.8.9',
};

function resolveVersion(v) {
  if (!v || v === 'auto') return null;
  if (VERSION_VERSION_MAP[v]) return VERSION_VERSION_MAP[v];
  return v;
}

let autoVersion = null;
let fallbackVersionList = buildVersionFallbacks();

function buildVersionFallbacks() {
  try {
    const mcProto = require('minecraft-protocol');
    const raw = mcProto.supportedVersions ||
      (mcProto.versions && (mcProto.versions.pc || mcProto.versions)) || [];
    const list = Array.isArray(raw) ? raw : Object.values(raw);
    const versions = list
      .map(v => typeof v === 'string' ? v : v.minecraftVersion || v.version || '')
      .filter(v => { const p = v.split('.'); return parseInt(p[0]) === 1 && parseInt(p[1]) >= 7; });
    if (versions.length > 0) {
      versions.sort((a, b) => {
        const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
        for (let i = 0; i < 3; i++) { const d = (pb[i]||0)-(pa[i]||0); if (d) return d; }
        return 0;
      });
      return [...new Set(versions)];
    }
  } catch (_) {}
  return ['1.21.4','1.21.3','1.21.2','1.21.1','1.21','1.20.6','1.20.4','1.20.2',
          '1.20.1','1.20','1.19.4','1.19.2','1.19','1.18.2','1.18','1.17.1',
          '1.16.5','1.15.2','1.14.4','1.12.2','1.9.4','1.8.9'];
}

async function detectServerVersion(host, port) {
  return new Promise(resolve => {
    try {
      const mcProto = require('minecraft-protocol');
      const timer = setTimeout(() => resolve(null), 8000);
      mcProto.ping({ host, port, closeTimeout: 6000 }, (err, data) => {
        clearTimeout(timer);
        if (err || !data) { resolve(null); return; }
        try {
          const raw = String(data.version?.name || data.version || '');
          const protocol = data.version?.protocol || null;
          const m = raw.match(/(\d+\.\d+(?:\.\d+)?)/);
          let ver = m ? m[1] : null;
          if (!ver && protocol) {
            ver = PROTOCOL_MAP[protocol] || null;
          }
          if (ver && !fallbackVersionList.includes(ver)) {
            ver = fallbackVersionList[0];
          }
          resolve(ver);
        } catch (_) { resolve(null); }
      });
    } catch (_) { resolve(null); }
  });
}

// ════════════════════════════════════════════════════════════════════════════
//  PLUGIN DATABASE — قاعدة بيانات البلاجن المعروفة
// ════════════════════════════════════════════════════════════════════════════
const PLUGIN_DB = {
  // أداء
  'clearlag':        { cat:'performance', desc:'يحذف الـ entities الزائدة لتقليل الـ lag', good:true },
  'spark':           { cat:'performance', desc:'أداة مراقبة أداء متقدمة — تحليل TPS وRAM', good:true },
  'laggremover':     { cat:'performance', desc:'يزيل entities ونواتج البناء لتحسين الأداء', good:true },
  'farmcontrol':     { cat:'performance', desc:'يتحكم في حجم المزارع لمنع الـ lag', good:true },
  'entitytracker':   { cat:'performance', desc:'يتتبع ويحذف الـ entities الزائدة', good:true },
  'tpsbenchmark':    { cat:'performance', desc:'يقيس وعرض معدل TPS الحالي', good:true },
  'chunky':          { cat:'performance', desc:'يولّد الـ chunks مسبقاً لمنع الـ lag', good:true },
  'fastchunkpregenerator': { cat:'performance', desc:'توليد chunks سريع', good:true },
  'entityclearer':   { cat:'performance', desc:'ينظف الـ entities تلقائياً', good:true },
  'performanceplus': { cat:'performance', desc:'تحسين عام للأداء', good:true },

  // حماية
  'worldguard':      { cat:'protection', desc:'حماية المناطق من التخريب والتعديل', good:true },
  'essentialsx':     { cat:'utility', desc:'أوامر أساسية: /tpa, /spawn, /home, AFK', good:true },
  'essentials':      { cat:'utility', desc:'أوامر أساسية للسيرفر', good:true },
  'anticheat':       { cat:'security', desc:'كشف الغش والـ hacks', good:true },
  'coreprotect':     { cat:'protection', desc:'تسجيل التعديلات وإمكانية التراجع', good:true },
  'griefprevention': { cat:'protection', desc:'منع الـ grief وحماية الأراضي', good:true },

  // إدارة
  'luckperms':       { cat:'admin', desc:'إدارة الصلاحيات المتقدمة', good:true },
  'vaultapi':        { cat:'admin', desc:'API للاقتصاد والصلاحيات', good:true },
  'vault':           { cat:'admin', desc:'API للاقتصاد والصلاحيات', good:true },
  'multiverse-core': { cat:'worlds', desc:'إدارة عوالم متعددة', good:true },
  'multiverse':      { cat:'worlds', desc:'إدارة عوالم متعددة', good:true },
  'dynmap':          { cat:'map', desc:'خريطة ديناميكية للسيرفر على المتصفح', good:true },
  'bluemap':         { cat:'map', desc:'خريطة ثلاثية الأبعاد على المتصفح', good:true },

  // لاعبين
  'skinsrestorer':   { cat:'cosmetic', desc:'استعادة الـ skins في السيرفرات offline', good:true },
  'tab':             { cat:'ui', desc:'تخصيص قائمة اللاعبين (TAB)', good:true },
  'placeholderapi':  { cat:'utility', desc:'API للـ placeholders للبلاجن الأخرى', good:true },
  'papi':            { cat:'utility', desc:'PlaceholderAPI', good:true },
  'chatmanager':     { cat:'chat', desc:'إدارة وتنسيق الشات', good:true },
  'discordsrv':      { cat:'integration', desc:'ربط السيرفر بـ Discord', good:true },

  // AFK
  'antialfkplus':    { cat:'afk', desc:'منع طرد AFK في Aternos', good:true },
  'antialfk':        { cat:'afk', desc:'منع طرد AFK', good:true },
  'noafkkick':       { cat:'afk', desc:'منع طرد AFK', good:true },
  'afkplus':         { cat:'afk', desc:'نظام AFK محسّن', good:true },
  'antiafc':         { cat:'afk', desc:'منع kick AFK', good:true },

  // اقتصاد
  'essentialsxeco':  { cat:'economy', desc:'نظام اقتصاد مدمج مع EssentialsX', good:true },
  'shopguiplus':     { cat:'economy', desc:'متجر GUI سهل الاستخدام', good:true },
  'aureliumskills':  { cat:'skills', desc:'نظام مهارات للاعبين', good:true },
  'mmocore':         { cat:'rpg', desc:'نظام RPG متقدم', good:true },
};

function analyzePlugin(name) {
  const key = name.toLowerCase().replace(/[\s\-_]/g, '');
  for (const [k, v] of Object.entries(PLUGIN_DB)) {
    if (key.includes(k.replace(/[\s\-_]/g, ''))) return { name, ...v };
  }
  const lk = key;
  if (/anticheat|nocheat|aac|matrix|spartan|grim/.test(lk))
    return { name, cat:'security', desc:'مكافحة الغش', good:true };
  if (/economy|econ|money|coin|token/.test(lk))
    return { name, cat:'economy', desc:'نظام اقتصاد', good:true };
  if (/chat|message|msg|talk/.test(lk))
    return { name, cat:'chat', desc:'إدارة الشات', good:true };
  if (/protect|guard|safe|region/.test(lk))
    return { name, cat:'protection', desc:'حماية وأمان', good:true };
  if (/shop|market|sell|buy|trade/.test(lk))
    return { name, cat:'economy', desc:'نظام تجاري', good:true };
  if (/skill|level|xp|exp|rpg/.test(lk))
    return { name, cat:'rpg', desc:'نظام مهارات/مستويات', good:true };
  if (/clear|clean|remov|delet/.test(lk))
    return { name, cat:'performance', desc:'تنظيف الـ entities/drops', good:true };
  if (/world|dimension|teleport|warp/.test(lk))
    return { name, cat:'worlds', desc:'إدارة عوالم أو نقاط teleport', good:true };
  return { name, cat:'misc', desc:'بلاجن متنوعة', good:false };
}

// ════════════════════════════════════════════════════════════════════════════
//  GLOBAL STATE
// ════════════════════════════════════════════════════════════════════════════
const STATE = Object.freeze({
  IDLE:'IDLE', WALKING:'WALKING', DIGGING:'DIGGING', SLEEPING:'SLEEPING',
  EATING:'EATING', FOLLOWING:'FOLLOWING', FARMING:'FARMING',
  COMMAND:'COMMAND', SCANNING:'SCANNING',
});

const sleep     = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const randInt   = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const randFloat = (a, b) => Math.random() * (b - a) + a;
const pick      = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp     = (v, mn, mx) => Math.max(mn, Math.min(mx, v));
const tsNow     = () => new Date().toISOString().replace('T',' ').slice(0,19);
const sysLog    = (e, m) => console.log(`[${tsNow()}] [SYS] ${e}  ${m}`);
const botLog    = (id, e, m) => console.log(`[${tsNow()}] [B${id+1}] ${e}  ${m}`);

// سجل الأحداث للـ dashboard
const EVENT_LOG = [];
function addEvent(type, msg) {
  EVENT_LOG.unshift({ time: tsNow(), type, msg });
  if (EVENT_LOG.length > 100) EVENT_LOG.length = 100;
}

// بيانات البلاجن
let detectedPlugins = [];
let performanceData = { tps: null, lag: false, lastCheck: null, history: [], ecoMode: false, ecoCount: 0 };
let serverInfo      = { motd: '', players: 0, maxPlayers: 0, version: '' };

// تحميل البيانات المحفوظة من التشغيل السابق (بعد تهيئة المتغيرات)
setTimeout(loadData, 0);

// ════════════════════════════════════════════════════════════════════════════
//  TEAM ROLES — نظام أدوار الفريق المتكامل
// ════════════════════════════════════════════════════════════════════════════
const TEAM_ROLES = [
  { id:'commander', label:'🎖️ القائد',    color:'#f59e0b', desc:'يوجّه الفريق ويدير السيرفر تلقائياً' },
  { id:'guardian',  label:'🛡️ الحارس',    color:'#3b82f6', desc:'يراقب اللاعبين ويكشف AFK والغش' },
  { id:'farmer',    label:'🌾 المزارع',    color:'#10b981', desc:'يدير الموارد والأكل للجميع' },
  { id:'builder',   label:'🔨 البنّاء',    color:'#8b5cf6', desc:'يعمر ويحسّن السيرفر' },
  { id:'diplomat',  label:'💬 الدبلوماسي', color:'#06b6d4', desc:'يرحّب باللاعبين ويتواصل معهم' },
];

// ════════════════════════════════════════════════════════════════════════════
//  TASK MAP — توزيع المهام ديناميكياً حسب عدد البوتات المتصلة
//  المهام:  guardian  = مراقبة AFK + طرد الخاملين
//           diplomat  = ترحيب + تشجيع اللاعبين
//           commander = تقارير دورية + إعلانات
//           farmer    = تذكير بالأكل
//           optimizer = تحسين أداء السيرفر
// ═════════════════════════════════════════���══════════════════════════════════
const TASK_MAP = {
  1: [['guardian','diplomat','commander','farmer','optimizer']],
  2: [['guardian','commander'], ['diplomat','farmer','optimizer']],
  3: [['guardian','optimizer'], ['commander','farmer'], ['diplomat']],
  4: [['commander'], ['guardian'], ['farmer'], ['diplomat']],
};

// ════════════════════════════════════════════════════════════════════════════
//  PLAYER REGISTRY — سجل اللاعبين (ROLE-01)
// ════════════════════════════════════════════════════════════════════════════
const playerRegistry = new Map(); // username → { firstSeen, lastSeen, visits, joinedAt, lastChat }
const _chatRateMap   = new Map(); // slotId → lastSendTime (rate limit للـ /api/send-chat)

// Shared team state — حالة الفريق المشتركة
const teamState = { lastReport: null, eventPending: false };

// ════════════════════════════════════════════════════════════════════════════
//  DANGER BLOCKS & FOOD
// ════════════════════════════════════════════════════════════════════════════
const DANGER_BLOCKS = new Set([
  'lava','flowing_lava','fire','soul_fire','cactus','magma_block',
  'sweet_berry_bush','wither_rose','powder_snow',
]);
const FOOD_NAMES = [
  'bread','cooked_beef','cooked_chicken','cooked_pork_chop','cooked_salmon',
  'cooked_mutton','cooked_rabbit','apple','golden_apple','carrot','baked_potato',
  'melon_slice','cookie','dried_kelp','beef','pork_chop','chicken','salmon',
  'rabbit','mutton','pumpkin_pie','sweet_berries',
];
const DIGGABLE = [
  'stone','cobblestone','dirt','grass_block','sand','gravel','netherrack',
  'oak_log','spruce_log','birch_log','jungle_log','acacia_log','dark_oak_log',
  'coal_ore','iron_ore','gold_ore','diamond_ore','deepslate','clay','soul_sand',
  'andesite','diorite','granite',
];

// ════════════════════════════════════════════════════════════════════════════
//  CHAT DATA
// ════════════════════════════════════════════════════════════════════════════
const GENERAL_CHAT = [
  'hey','yo','lol','gg','bruh','fr?','nice','wow','يلا','ماشي','اوكي','هههه',
  'back','lmao','rip','bro fr','سبحان الله','omg','real??','اه والله',
  'anyone here?','مين اونلاين؟','fr fr','bro 😭','lag rn tbh',
  'night time already??','morning guys!','يلا نلعب','inventory full 😭',
  'صباح الـ grind!!','gn everyone','who else online?',
];
const SMART_REPLIES = {
  greet:   ['hey!','yo!','هاي!','ايه الأخبار','wassup bro','مرحبا!','ahlan!'],
  how:     ['good lol','fine والله','alright','chilling','not bad tbh','تمام بحمد الله'],
  bot:     ['no lol im human','أنا مش bot 😂','bruh im not a bot','what?? no lol','لأ يعني 😭'],
  afk:     ['nah im here','مش afk','just busy bro','im good','still here tbh'],
  bye:     ['bye!','later bro','cya','مع السلامة','yala bye','peace ✌️'],
  lag:     ['yeah bad rn','same lol','الـ lag terrible','fr ping rough'],
  diamond: ['y-58 يا جماعة','cave mining works','strip mine الطريقة'],
  food:    ['same lol جعان','need food too','farming rn','wheat soon yalla'],
  night:   ['scary night lol','الليل bad','mobs everywhere careful'],
  death:   ['F 💀','rip lol 😭','oof bro','كيف مت؟؟'],
  yes:     ['اه','yep','sure','facts','true'],
  no:      ['nah','لأ','idk','prob not'],
};
const B2B_GENERIC = [
  'fr??','nice lol','ماشي','اوكي bro','هههه','seriously??','lmaooo',
  'real??','bro 😭','lol yep','همممم','wait what','اه والله','fr fr',
  'اه كده؟','omg','هههه اه','يسطا!','dang bro','no way!!',
];

// ════════════════════════════════════════════════════════════════════════════
//  TEAM CONFIG — يُبنى من CFG عند بدء البوتات
// ════════════════════════════════════════════════════════════════════════════
function buildTeamCfg() {
  const names = [CFG.bot1Name, CFG.bot2Name, CFG.bot3Name, CFG.bot4Name];
  const count  = Math.min(CFG.botCount, 4);
  // تقسيم ذكي: لو بوتان فقط → بوت ن��ط + بوت مراقبة خفيف
  const lightMode = count <= 2; // وضع خفيف للبوت الثاني عند 1-2 بوتات
  const all = [
    {
      id:0, label:'حفّار', emoji:'⛏️', personality:'miner',
      username: names[0],
      sessionMinH:4, sessionMaxH:8, breakMinM:20, breakMaxM:60,
      chatStyle:[
        'بحفر deep rn','found iron!!','y-58 يا جماعة','الكهف ده ضخم جداً',
        'diamonds?? maybe!!','lava everywhere يا رب 😭','coal كتير هنا',
        'out of torches rip','creeper blew up my stuff 💀','cave sound scary lol',
        'ancient debris maybe??','full inventory already 😭','found spawner 👀',
        'skeleton almost got me لول','بحفر branch mine dude',
      ],
      oreTargets:['coal_ore','iron_ore','copper_ore','gold_ore','diamond_ore',
        'deepslate_iron_ore','deepslate_coal_ore','deepslate_copper_ore',
        'deepslate_gold_ore','deepslate_diamond_ore','redstone_ore','lapis_ore'],
      topicWords:['mine','dig','iron','coal','diamond','cave','ore','y-58','deepslate'],
    },
    {
      id:1, label:'بنّاء', emoji:'🏗️', personality:'builder',
      username: names[1],
      sessionMinH:5, sessionMaxH:9, breakMinM:25, breakMaxM:70,
      chatStyle:[
        'بباني بيتي شوية شوية 🏗️','need more wood lol','anyone got stone؟',
        'ran out of glass 😭','working on my farm','almost done with the roof!!',
        'adding a second floor يلا','this design coming together 🔥','بعمل storage room',
        'صممت حاجة حلوة النهارده','building underwater base 😱',
      ],
      oreTargets:['oak_log','birch_log','spruce_log','jungle_log','acacia_log',
        'dark_oak_log','stone','cobblestone','sand','gravel'],
      topicWords:['build','wood','stone','house','base','farm','glass','craft','design'],
    },
    {
      id:2, label:'مستكشف', emoji:'🗺️', personality:'explorer',
      username: names[2],
      sessionMinH:5, sessionMaxH:10, breakMinM:30, breakMaxM:90,
      chatStyle:[
        'بفتش على الخريطة','found a village!! 👀','this biome is SICK bro',
        'found desert pyramid!!','cherry blossom biome gorgeous',
        'ancient city down below scary 😱','warden almost got me omg!!',
        'exploring the nether rn 🔥','this mesa biome is wild bro',
        'beautiful sunset من هنا 🌅','found swamp village!! rare',
      ],
      oreTargets:['chest','barrel','crafting_table','furnace','lectern','bookshelf'],
      topicWords:['explore','village','biome','temple','coords','far','map','nether','end'],
    },
    {
      id:3, label:'مهندس ريدستون', emoji:'🔴', personality:'redstone',
      username: names[3],
      sessionMinH:4, sessionMaxH:9, breakMinM:20, breakMaxM:60,
      chatStyle:[
        'redstone circuit almost done 🔴','making auto farm rn!!','this piston door is tricky',
        'bro my flying machine broke 💀','comparator logic is wild','TNT duper working!!',
        'zero-tick farm patched ugh','need more redstone ore','my sorter is finally sorting',
        'observer chain going brr','made an auto smelter 🔥','slime block shenanigans',
        'flush piston door complete!!','lag machine? nah just redstone 😂',
      ],
      oreTargets:['redstone_ore','deepslate_redstone_ore','observer','piston',
        'sticky_piston','redstone_torch','lever','comparator'],
      topicWords:['redstone','piston','farm','auto','circuit','comparator','observer','machine'],
    },
  ];
  const result = all.slice(0, count);
  // تقسيم ذكي للمهام: بوت واحد أو اثنان → الثاني يصبح مراقب خفيف
  if (lightMode && result.length >= 2) {
    result[1] = { ...result[1], lightBot: true,
      sessionMinH: 10, sessionMaxH: 14, breakMinM: 5, breakMaxM: 10,
      chatStyle: ['مراقب السيرفر 👀','كل شيء تمام 👍','السيرفر مستقر','هنا للمراقبة 🛡️'] };
  }
  return result;
}

// ════════════════════════════════════════════════════════════════════════════
//  DUAL-SERVER: فريق السيرفر الثاني — نفس الشخصيات بأسماء مميزة
// ════════════════════════════════════════════════════════════════════════════
function buildTeamCfg2() {
  if (!CFG.host2) return [];
  const count2 = Math.min(Math.max(CFG.botCount2 || 2, 1), 4);
  const base = buildTeamCfg.call(null);
  // نبني من نفس القوالب لكن بأسماء مختلفة (suffix) واتجاه للسيرفر الثاني
  const team2 = [];
  for (let i = 0; i < count2; i++) {
    const tpl = base[i % base.length];
    // اسم فريد ≤ 16 حرف (حد ماينكرافت)
    const uname = (tpl.username + 'X').slice(0, 16);
    team2.push({
      ...tpl,
      id: 100 + i,                  // معرفات مميزة للسيرفر الثاني
      username: uname,
      serverHost: CFG.host2,
      serverPort: CFG.port2,
      serverVersion: CFG.version2,
      label: tpl.label + ' (س2)',
    });
  }
  return team2;
}

// ════════════════════════════════════════════════════════════════════════════
//  TASK MANAGER
// ════════════════════════════════════════════════════════════════════════════
class TaskManager {
  constructor() { this._task=null; this._pri=0; this._state=STATE.IDLE; this._timer=null; }
  tryAcquire(name, pri=0, tms=20000) {
    if (this._task && pri<=this._pri) return false;
    if (this._timer) { clearTimeout(this._timer); this._timer=null; }
    this._task=name; this._pri=pri;
    const n=name.toLowerCase();
    if (n.includes('dig'))    this._state=STATE.DIGGING;
    else if (n.includes('walk'))   this._state=STATE.WALKING;
    else if (n.includes('sleep'))  this._state=STATE.SLEEPING;
    else if (n.includes('follow')) this._state=STATE.FOLLOWING;
    else if (n.includes('farm'))   this._state=STATE.FARMING;
    else if (n.includes('cmd'))    this._state=STATE.COMMAND;
    else if (n.includes('eat'))    this._state=STATE.EATING;
    else if (n.includes('scan'))   this._state=STATE.SCANNING;
    else this._state=STATE.WALKING;
    this._timer=setTimeout(()=>{ if(this._task===name){ this._task=null; this._pri=0; this._state=STATE.IDLE; this._timer=null; }}, tms);
    return true;
  }
  release(name) { if(this._task===name){ if(this._timer){ clearTimeout(this._timer); this._timer=null; } this._task=null; this._pri=0; this._state=STATE.IDLE; } }
  reset() { if(this._timer){ clearTimeout(this._timer); this._timer=null; } this._task=null; this._pri=0; this._state=STATE.IDLE; }
  get busy()  { return !!this._task; }
  get state() { return this._state; }
}

// ════════════════════════════════════════════════════════════════════════════
//  HELPERS
// ════════════════════════════════════════════════════════════════════════════
async function humanSleep(mn, mx) {
  if (mn>=mx) { await sleep(mn); return; }
  const r=Math.random(), range=mx-mn;
  let ms = r<0.70 ? mn+Math.random()*range*0.50
         : r<0.95 ? mn+range*0.50+Math.random()*range*0.375
         :           mn+range*0.875+Math.random()*range*0.125;
  ms=Math.round(ms);
  const chunks=Math.floor(ms/2000); let elapsed=0;
  for (let i=0; i<chunks; i++) { await sleep(2000); elapsed+=2000; }
  await sleep(Math.max(0,ms-elapsed));
}

async function typeMsg(bot, msg) {
  if (!bot||!msg) return;
  await sleep(randInt(35,90)*msg.length+randInt(80,300));
  try { bot.chat(msg); } catch(_){}
}

function isChunkLoaded(bot, pos) {
  if (!bot||!pos) return false;
  try { const b=bot.blockAt(pos); return b!==null && b.type!==undefined; }
  catch(_) { return false; }
}

async function waitForChunk(bot, pos, maxWait=6000) {
  const t=Date.now();
  while (Date.now()-t<maxWait) { if (isChunkLoaded(bot,pos)) return true; await sleep(400); }
  return false;
}

async function smoothLook(bot, pos, steps=7, delay=55) {
  if (!bot?.entity) return;
  try {
    const ep=bot.entity.position;
    const dx=(pos.x||0)-ep.x, dy=((pos.y||ep.y)-ep.y)-1.62, dz=(pos.z||0)-ep.z;
    const dist=Math.sqrt(dx*dx+dz*dz);
    const ty=-Math.atan2(dx,dz), tp=-Math.atan2(dy,dist);
    const sy=bot.entity.yaw, sp=bot.entity.pitch;
    for (let i=1; i<=steps; i++) {
      const t=i/steps, e=t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
      let yd=ty-sy;
      while(yd>Math.PI) yd-=2*Math.PI;
      while(yd<-Math.PI) yd+=2*Math.PI;
      await bot.look(sy+yd*e, clamp(sp+(tp-sp)*e,-Math.PI/2,Math.PI/2), false);
      await sleep(Math.max(20,delay+randInt(-12,12)));
    }
  } catch(_){}
}

function dangerNear(bot) {
  if (!bot?.entity) return false;
  const pos=bot.entity.position;
  for (let dx=-2; dx<=2; dx++)
    for (let dy=-1; dy<=2; dy++)
      for (let dz=-2; dz<=2; dz++) {
        try { const b=bot.blockAt(pos.offset(dx,dy,dz)); if (b&&DANGER_BLOCKS.has(b.name)) return true; }
        catch(_){}
      }
  return false;
}

function scanEnv(bot) {
  const r={hasOre:false,hasWood:false,hasCrops:false,hasDanger:false,
    hasWater:false,hasPlayers:false,playerCount:0,isUnderground:false,isNight:false};
  if (!bot?.entity) return r;
  try {
    const pos=bot.entity.position;
    r.isNight=(bot.time?.timeOfDay??0)>12000;
    r.isUnderground=pos.y<60;
    const nearby=Object.values(bot.players||{}).filter(p=>p.entity&&p.username!==bot.username);
    r.hasPlayers=nearby.length>0; r.playerCount=nearby.length;
    for (const n of ['coal_ore','iron_ore','gold_ore','diamond_ore','deepslate_iron_ore']) {
      try { const b=bot.findBlock({matching:bl=>bl.name===n,maxDistance:8}); if(b){r.hasOre=true;break;} } catch(_){}
    }
    for (const n of ['oak_log','birch_log','spruce_log','jungle_log']) {
      try { const b=bot.findBlock({matching:bl=>bl.name===n,maxDistance:6}); if(b){r.hasWood=true;break;} } catch(_){}
    }
    r.hasDanger=dangerNear(bot);
  } catch(_){}
  return r;
}

// ════════════════════════════════════════════════════════════════════════════
//  TEAM CHAT LOCK
// ════════════════════════════════════════════════════════════════════════════
const teamChat = {
  locked:false, speaker:null, lastMsgTime:0,
  lock(id) { this.locked=true; this.speaker=id; this.lastMsgTime=Date.now(); setTimeout(()=>{ this.locked=false; },2500); },
  tryLock(id) { if (this.locked&&this.speaker!==id) return false; this.lock(id); return true; },
  canChat() { return Date.now()-this.lastMsgTime>1500; },
};

// ════════════════════════════════════════════════════════════════════════════
//  BOT SLOT — كل بوت له حالته المعزولة
// ════════════════════════════════════════════════════════════════════════════
class BotSlot {
  constructor(cfg) {
    this.cfg          = cfg;
    this.bot          = null;
    this.connecting   = false;
    this.spawnTime    = null;
    this.lastAct      = null;
    this.reconnDelay  = 5000;
    this.gen          = 0;
    this.sessCount    = 0;
    this.totalUptime  = 0;
    this.avgPing      = null;
    this.chatOff      = false;
    this.deepSleep    = false;
    this.connRefused  = 0;
    this.tasks        = new TaskManager();
    this.cmdQueue     = [];
    this.followTarget = null;
    this.envCache     = {};
    this.kickHistory  = [];
    this.pingHist     = [];
    this.isOp         = false;
    this.eating       = false;
    this.sleeping     = false;
    this._reconnTimer  = null;
    this._sessTimer    = null;
    this._keepTimer    = null;
    this._watchTimer   = null;
    this._lastVer      = null;
    this._deepSleepStart = null;
    this.assignedTasks   = [];   // يُحدَّث ديناميكياً من TeamCoordinator.redistributeTasks()
    this.role          = TEAM_ROLES[cfg.id % TEAM_ROLES.length];
    this.opActionsRun  = false;
    this.humanBehavior = null;
    this.combatSystem = null;
    this.survivalSystem = null;
    this.socialSystem = null;
    this.miningSystem = null;
    this.buildingSystem = null;
    this.explorationSystem = null;
    this.farmingSystem = null;
    this.craftingSystem = null;
    this.tradingSystem = null;
    this.sleepingSystem = null;
    this.dailyRoutine = null;
    this.swordCombat = null;
    this.bowCombat = null;
    this.defenseCombat = null;
    this.dodgeCombat = null;
    this.teamCombat = null;
    this.authMeHandler = null;
    this.qaSystem = null;
    this._stealthNames = [
      `${cfg.username}_x`,`Player${randInt(1000,9999)}`,`Craft${randInt(100,999)}`,
    ];
    this._stealthIdx = 0;
  }

  log(e, m) { botLog(this.cfg.id, e, m); }
  mark()     { this.lastAct=Date.now(); }
  alive(b,g) { return this.bot===b && this.gen===g && !!b?.entity; }

  // ═══ بدء أنظمة الحياة الواقعية ═══
  _startLifeSystems(bot) {
    let count = 0;
    try {
      // قتال
      if (CombatSystem) { this.combatSystem = new CombatSystem(bot); this.combatSystem.start(); count++; }

      // بقاء
      if (SurvivalSystem) { this.survivalSystem = new SurvivalSystem(bot); this.survivalSystem.start(); count++; }

      // تواصل
      if (SocialSystem) { this.socialSystem = new SocialSystem(bot); this.socialSystem.start(); count++; }

      // تعدين
      if (MiningSystem) { this.miningSystem = new MiningSystem(bot); this.miningSystem.start(); count++; }

      // بناء
      if (BuildingSystem) { this.buildingSystem = new BuildingSystem(bot); this.buildingSystem.start(); count++; }

      // استكشاف
      if (ExplorationSystem) { this.explorationSystem = new ExplorationSystem(bot); this.explorationSystem.start(); count++; }

      // زراعة
      if (FarmingSystem) { this.farmingSystem = new FarmingSystem(bot); this.farmingSystem.start(); count++; }

      // صناعة
      if (CraftingSystem) { this.craftingSystem = new CraftingSystem(bot); this.craftingSystem.start(); count++; }

      // تجارة
      if (TradingSystem) { this.tradingSystem = new TradingSystem(bot); this.tradingSystem.start(); count++; }

      // نوم
      if (SleepingSystem) { this.sleepingSystem = new SleepingSystem(bot); this.sleepingSystem.start(); count++; }

      // الذكاء اليومي
      if (DailyRoutine) {
        this.dailyRoutine = new DailyRoutine(bot, {
          survival: this.survivalSystem,
          mining: this.miningSystem,
          building: this.buildingSystem,
          exploration: this.explorationSystem,
          farming: this.farmingSystem,
          crafting: this.craftingSystem,
          social: this.socialSystem,
          sleeping: this.sleepingSystem,
        });
        this.dailyRoutine.start();
        count++;
      }

      // مهارات القتال المتقدمة
      if (SwordCombat) { this.swordCombat = new SwordCombat(bot); count++; }
      if (BowCombat) { this.bowCombat = new BowCombat(bot); count++; }
      if (DefenseCombat) { this.defenseCombat = new DefenseCombat(bot); count++; }
      if (DodgeCombat) { this.dodgeCombat = new DodgeCombat(bot); count++; }
      if (TeamCombat) { this.teamCombat = new TeamCombat(bot, []); count++; }

      // AuthMe handler
      if (AuthMeHandler) {
        this.authMeHandler = new AuthMeHandler(bot, {
          password: process.env.AUTHME_PASSWORD || '123456',
          autoLogin: true,
          autoRegister: true,
        });
        this.authMeHandler.start();
        count++;
      }

      // نظام الأسئلة والأجوبة
      if (QASystem) {
        this.qaSystem = new QASystem(bot);
        this.qaSystem.start();
        count++;
      }

      this.log('🎯', `بدأت ${count} نظام حياة واقعية`);
    } catch(e) {
      this.log('❌', `خطأ في بدء الأنظمة: ${e.message}`);
    }
  }

  // ═══ إيقاف أنظمة الحياة ═══
  _stopLifeSystems() {
    const systems = [
      this.combatSystem, this.survivalSystem, this.socialSystem,
      this.miningSystem, this.buildingSystem, this.explorationSystem,
      this.farmingSystem, this.craftingSystem, this.tradingSystem,
      this.sleepingSystem, this.dailyRoutine,
      this.swordCombat, this.bowCombat, this.defenseCombat,
      this.dodgeCombat, this.teamCombat, this.authMeHandler, this.qaSystem,
    ];
    for (const sys of systems) {
      if (sys) { try { sys.stop(); sys.destroy(); } catch(_) {} }
    }
    this.combatSystem = null;
    this.survivalSystem = null;
    this.socialSystem = null;
    this.miningSystem = null;
    this.buildingSystem = null;
    this.explorationSystem = null;
    this.farmingSystem = null;
    this.craftingSystem = null;
    this.tradingSystem = null;
    this.sleepingSystem = null;
    this.dailyRoutine = null;
    this.swordCombat = null;
    this.bowCombat = null;
    this.defenseCombat = null;
    this.dodgeCombat = null;
    this.teamCombat = null;
    this.authMeHandler = null;
    this.qaSystem = null;
  }
  clearCtrl() {
    for (const s of ['forward','back','left','right','jump','sprint','sneak'])
      try { this.bot?.setControlState(s,false); } catch(_){}
    this.tasks.reset();
  }
  getUser() { return this.cfg.username; }

  // ── Plugin Detection (PLUG-01) — يعمل مع OP وبدونه ────────────────────────
  async scanPlugins(bot, force=false) {
    if (force) this.isOp = true;
    this.log('🔍','فحص البلاجن...');
    addEvent('plugin','🔍 بدأ فحص البلاجن على السيرفر');
    if (this.isOp) {
      // مع OP: نستخدم الأوامر المباشرة
      const commands = ['/plugins','/pl','/pluginlist'];
      for (const cmd of commands) {
        try { bot.chat(cmd); await sleep(3000); break; } catch(_) {}
      }
    } else {
      // بدون OP: نطلب المعلومات من الـ Server Brand + version command
      try { bot.chat('/version'); await sleep(2000); } catch(_){}
      try { bot.chat('/help'); await sleep(2000); } catch(_){}
      // نستمع للردود في parsePluginsFromChat تلقائياً
      this.log('🔍','فحص سلبي بدون OP (نستمع لردود الشات)');
    }
  }

  parsePluginsFromChat(msg) {
    const lo = msg.toLowerCase();
    const cleaned = msg.replace(/\u00a7./g,'').replace(/[§❌✅]/g,'');

    // كشف مباشر من قائمة البلاجن
    const isPluginList = lo.includes('plugin') || lo.includes('pl:') || lo.includes('pl ') || lo.includes('/version') || lo.includes('running');
    if (isPluginList) {
      const parts = cleaned.split(/[\,\s]+/);
      const found = [];
      for (const part of parts) {
        const clean = part.trim().replace(/[\[\]()]/g,'');
        if (clean.length < 2 || clean.length > 40) continue;
        if (/^\d+$/.test(clean)) continue;
        if (['plugins','plugin','list','pl','enabled','disabled','total','server','running','version','bukkit','spigot','paper'].includes(clean.toLowerCase())) continue;
        found.push(clean);
      }
      if (found.length > 0) {
        const analyzed = found.map(n => analyzePlugin(n));
        const newPlugins = analyzed.filter(p => !detectedPlugins.some(e => e.name.toLowerCase()===p.name.toLowerCase()));
        if (newPlugins.length > 0) {
          detectedPlugins.push(...newPlugins);
          addEvent('plugin',`✅ اكتُشف ${newPlugins.length} بلاجن جديدة`);
          this.log('🔌',`اكتُشف ${detectedPlugins.length} بلاجن إجمالاً`);
          this.analyzePerformancePlugins();
        }
      }
    }

    // كشف سلبي: بلاجن معروفة تظهر في رسائل الشات العادية
    const PASSIVE_PLUGINS = [
      ['essentials','EssentialsX'],['worldguard','WorldGuard'],['worldedit','WorldEdit'],
      ['luckperms','LuckPerms'],['vault','Vault'],['clearlag','ClearLag'],
      ['coreprotect','CoreProtect'],['dynmap','Dynmap'],['griefprevention','GriefPrevention'],
      ['shopguiplus','ShopGUI+'],['mcmmo','mcMMO'],['aureliumskills','AureliumSkills'],
      ['discordsrv','DiscordSRV'],['geyser','Geyser'],['floodgate','Floodgate'],
      ['spark','spark'],['lagg','NoLagg'],['anticheat','AntiCheat'],
    ];
    for (const [key, name] of PASSIVE_PLUGINS) {
      if (lo.includes(key) && !detectedPlugins.some(p=>p.name.toLowerCase()===name.toLowerCase())) {
        const analyzed = analyzePlugin(name);
        detectedPlugins.push(analyzed);
        addEvent('plugin',`🔎 كُشف سلبياً: ${name}`);
      }
    }
  }

  analyzePerformancePlugins() {
    const perf = detectedPlugins.filter(p => p.cat==='performance' || p.cat==='afk');
    if (perf.length > 0) {
      addEvent('perf',`🚀 بلاجن أداء مكتشفة: ${perf.map(p=>p.name).join(', ')}`);
      this.log('🚀',`بلاجن أداء: ${perf.map(p=>p.name).join(', ')}`);
    }
    const hasAntiAfk = detectedPlugins.some(p=>p.cat==='afk');
    if (hasAntiAfk) {
      addEvent('info','✅ بلاجن anti-AFK موجودة — البوتات محمية من الـ kick');
    }
  }

  // ── Performance Monitor (PERF-01) ────────────────────────────────────────
  async monitorPerformance(bot, gen) {
    while (this.alive(bot, gen)) {
      try {
        await sleep(60000);
        if (!this.alive(bot, gen)) continue;
        performanceData.lastCheck = tsNow();

        // اقرأ TPS — مع OP بأمر /tps، وبدون OP نستمع للشات
        if (this.isOp) {
          try { bot.chat('/tps'); } catch(_){}
          await sleep(2000);
        }

        // مراقبة أداء البوت نفسه (ping) — تعمل مع/بدون OP
        const ping = this.avgPing || 0;
        if (ping > 500 || performanceData.lag) {
          this.log('⚠️','اكتُشف lag عالي (ping: ' + ping + 'ms)');
          addEvent('perf',`⚠️ Ping عالي: ${ping}ms — السيرفر يعاني lag`);
          // لو عندنا OP: نطبق التحسينات التلقائية
          if (this.isOp) await this.optimizePerformance(bot);
          // بدون OP: البوت ينتظر ويخفف نشاطه (Eco Mode مفعّل من parseTpsFromChat)
        }
      } catch(_) { await sleep(30000); }
    }
  }

  async optimizePerformance(bot) {
    if (!this.isOp) return;
    const cmds = [];

    // بناءً على البلاجن المكتشفة
    const hasClearLag = detectedPlugins.some(p=>p.name.toLowerCase().includes('clearlag'));
    const hasSpark     = detectedPlugins.some(p=>p.name.toLowerCase().includes('spark'));
    const hasLagg      = detectedPlugins.some(p=>p.name.toLowerCase().includes('lagg'));

    if (hasClearLag) cmds.push('/lagg clear');
    if (hasLagg)     cmds.push('/lagg clear');
    if (hasSpark)    cmds.push('/spark gc');

    // أوامر عامة
    cmds.push('/minecraft:kill @e[type=item]');

    for (const cmd of cmds) {
      try {
        bot.chat(cmd);
        await sleep(1500);
        addEvent('perf',`⚡ تم تنفيذ: ${cmd}`);
      } catch(_) {}
    }
  }

  parseTpsFromChat(msg) {
    const m = msg.match(/tps[:\s]+([0-9.]+)/i) ||
              msg.match(/([0-9.]+)\s*tps/i) ||
              msg.match(/TPS[^0-9]*([0-9.]+)/);
    if (m) {
      const tps = parseFloat(m[1]);
      if (!isNaN(tps) && tps >= 0 && tps <= 22) {
        performanceData.tps = tps;
        performanceData.lag = tps < 15;
        performanceData.history.push({ time: tsNow(), tps });
        if (performanceData.history.length > 30) performanceData.history.shift();

        // ── ECO MODE: تخفيف ذكي عند انخفاض TPS ──────────────────────────────
        if (tps < 14) {
          performanceData.ecoCount = Math.min(5, (performanceData.ecoCount || 0) + 1);
          if (!performanceData.ecoMode && performanceData.ecoCount >= 2) {
            performanceData.ecoMode = true;
            sysLog('🌿','ECO MODE مفعّل — تخفيف نشاط البوتات لتقليل الضغط على السيرفر');
            addEvent('perf',`🌿 ECO MODE: TPS=${tps.toFixed(1)} — البوتات تعمل بحد أدنى`);
          }
          addEvent('perf',`⚠️ TPS منخفض: ${tps.toFixed(1)} — السيرفر يعاني من lag`);
        } else if (tps >= 18) {
          performanceData.ecoCount = Math.max(0, (performanceData.ecoCount || 0) - 1);
          if (performanceData.ecoMode && performanceData.ecoCount === 0) {
            performanceData.ecoMode = false;
            sysLog('✅','ECO MODE منتهي — TPS عاد لطبيعي، البوتات تعمل بكامل طاقتها');
            addEvent('perf',`✅ ECO MODE منتهي: TPS=${tps.toFixed(1)} — عودة للنشاط الكامل`);
          }
        }
      }
    }
  }

  // ── Kick Analyzer ──────────────────────────────────────────────────────
  analyzeKick(raw) {
    let text=raw||'';
    try { const p=JSON.parse(raw); text=p.text||p.translate||raw; } catch(_){}
    const lo=text.toLowerCase();
    const isBot  = /\bbot\b|automated|captcha|verification|suspicious|\bdetected\b|\bhuman\b/.test(lo);
    const isBan  = /\bbanned\b|ip.?ban|suspended/.test(lo);
    const isStop = /server.*stop|shutdown|restart|closing/.test(lo);
    const isFull = /server is full|no slot/.test(lo);
    const isSess = /logged in from|already connected|duplicate/.test(lo);
    const isVer  = /outdated|version|protocol|incompatible/.test(lo);
    let delay = null;
    if (isBan)  delay = 8*60000+randInt(0,120000);
    if (isStop) delay = randInt(25000,45000);
    if (isFull) delay = randInt(90000,180000);
    if (isSess) delay = randInt(5*60000,8*60000);
    return { text, isBot, isBan, isStop, isFull, isSess, isVer, delay };
  }

  // ── Reconnect ──────────────────────────────────────────────────────────
  scheduleReconnect(delay) {
    if (this.deepSleep) return;           // FIX-2: لا إعادة اتصال في السبات
    if (this._reconnTimer) { clearTimeout(this._reconnTimer); this._reconnTimer=null; }
    const d = delay ?? Math.min(this.reconnDelay, 60000);
    this.reconnDelay = Math.min(this.reconnDelay * 1.5, 60000);
    this.log('⏳',`إعادة الاتصال خلال ${Math.round(d/1000)}ث`);
    this._reconnTimer = setTimeout(() => {
      this._reconnTimer=null;
      if (!this.deepSleep && !this.bot && !this.connecting) this.connect();
    }, d);
  }

  // ── CONNECT ────────────────────────────────────────────────────────────
  async connect() {
    if (this.deepSleep) return;
    if (this.bot || this.connecting) return;
    // FIX-WATCH: تنظيف watchTimer القديم قبل اتصال جديد
    if (this._watchTimer) { clearInterval(this._watchTimer); this._watchTimer = null; }
    this.connecting=true;
    // DUAL-SERVER: كل سلوت يمكن أن يتصل بسيرفر مختلف (serverHost في cfg)
    const srvHost = this.cfg.serverHost || CFG.host;
    const srvPort = this.cfg.serverPort || CFG.port;
    const srvVerCfg = this.cfg.serverVersion || CFG.version;
    this.log('🔗',`اتصال → ${srvHost}:${srvPort}`);
    addEvent('connect',`🔗 ${this.cfg.username} يحاول الاتصال (${srvHost})`);

    let ver = resolveVersion(srvVerCfg) || (this.cfg.serverHost ? this.cfg._autoVer : autoVersion) || null;
    if (!ver || ver==='auto') {
      ver = await detectServerVersion(srvHost, srvPort) || fallbackVersionList[0];
    }
    if (this.cfg.serverHost) { if (!this.cfg._autoVer) this.cfg._autoVer = ver; }
    else if (!autoVersion) autoVersion=ver;
    this._lastVer = ver;
    this.log('🎮',`الإصدار: ${ver}`);

    this.gen++;
    const g=this.gen;

    let bot;
    try {
      bot = mineflayer.createBot({
        host: srvHost, port: srvPort, username: this.getUser(),
        version: ver, disableChatSigning: true,
        checkTimeoutInterval: 60000, hideErrors: true,
        auth: 'offline',
      });
    } catch (e) {
      this.connecting=false;
      this.log('❌',`فشل الإنشاء: ${e.message}`);
      this.scheduleReconnect(30000);
      return;
    }

    this.bot=bot;
    this.connecting=false;

    // ANTI-01: حماية من الـ timeout
    const connTimer = setTimeout(() => {
      if (!bot.entity) {
        this.log('⏱️','timeout اتصال');
        try { bot.quit(); } catch(_){}
      }
    }, 45000);

    bot.on('login', () => {
      clearTimeout(connTimer);
      this.reconnDelay=5000;
      this.connRefused=0;
      this.spawnTime=Date.now();
      this.sessCount++;
      this.isOp=false;
      this.log('✅',`متصل | جلسة #${this.sessCount} | إصدار: ${ver}`);
      addEvent('connect',`✅ ${this.cfg.username} اتصل بنجاح (إصدار ${ver})`);
      serverInfo.version=ver;

      try { bot.loadPlugin(pathfinder); bot.pathfinder.setMovements(new Movements(bot)); } catch(_){}

      // بدء السلوك البشري المتقدم
      if (this.humanBehavior) { try { this.humanBehavior.stop(); } catch(_){} }
      this.humanBehavior = new HumanBehavior(bot, {
        behaviorIntensity: process.env.BEHAVIOR_INTENSITY || 'normal',
        chatEnabled: this.cfg.chatOff !== true,
      });
      this.humanBehavior.start();

      // بدء أنظمة الحياة الواقعية
      this._startLifeSystems(bot);

      // بدء نظام الوظائف الذكي
      const jobSys = getJobSystemForBot(this.cfg.id, bot);
      this.jobSystem = jobSys;
      jobSys.start();

      // بدء محرك الذكاء الاصطناعي
      if (this.aiEngine) { try { this.aiEngine.reset(); } catch(_){} }
      this.aiEngine = aiEngine;

      // بدء الحلقات
      this._startLoops(bot, g);

      // ALWAYS-ONLINE (24/7): البوت لا يأخذ استراحات إطلاقاً — الهدف إبقاء
      // سيرفر Aternos شغال 24 ساعة. الاستراحات القديمة كانت تترك السيرفر
      // فارغاً فيطفئه Aternos تلقائياً. يمكن إعادة الوضع القديم بـ ALWAYS_ONLINE=false
      const alwaysOnline = String(process.env.ALWAYS_ONLINE ?? 'true').toLowerCase() !== 'false';
      if (!alwaysOnline) {
        const sessLen = randInt(
          this.cfg.sessionMinH * 3600000,
          this.cfg.sessionMaxH * 3600000
        );
        this._sessTimer = setTimeout(() => {
          this.log('💤',`انتهت الجلسة — استراحة`);
          addEvent('session',`💤 ${this.cfg.username} يأخذ استراحة`);
          this.totalUptime += Math.round((Date.now()-(this.spawnTime||Date.now()))/1000);
          this.spawnTime=null;
          try { bot.quit(); } catch(_){}
          const breakLen = randInt(this.cfg.breakMinM, this.cfg.breakMaxM)*60000;
          this._reconnTimer = setTimeout(()=>{ this._reconnTimer=null; this.connect(); }, breakLen);
        }, sessLen);
      } else {
        this.log('♾️','وضع 24/7 مفعل — لا استراحات، البوت يبقى متصل دائماً');
      }
    });

    bot.on('spawn', () => {
      this.log('🌍','spawn');
      this.mark();
      this.startKeepAlive(bot, g);
      // بعد spawn بـ 10 ثواني: فحص البلاجن لو OP
      setTimeout(() => this.scanPlugins(bot), 10000);

      // Server Optimizer: تسجيل البوت
      if (serverOptimizer) {
        serverOptimizer.registerBot(this.cfg.username, bot);
      }
    });

    bot.on('chat', (username, message) => {
      if (username === bot.username) return;
      this.handleChat(username, message, bot, g);
      this.parsePluginsFromChat(message);
      this.parseTpsFromChat(message);

      // معلومات السيرفر
      const lo = message.toLowerCase();
      const isOpMsg =
        lo.includes('you are now an operator') ||
        lo.includes('granted op') ||
        lo.includes('op level') ||
        lo.includes('made') && lo.includes('server operator') ||
        lo.includes('you have been granted op') ||
        lo.includes('granted operator') ||
        (username==='' && /\bop\b/.test(lo) && !/\bshop\b|\bdrop\b|\btop\b|\bcrop\b/.test(lo));
      if (isOpMsg) {
        this.isOp=true;
        this.log('👑','حصل على OP!');
        addEvent('op',`👑 ${this.cfg.username} حصل على OP — بدء فحص البلاجن`);
        setTimeout(() => this.scanPlugins(bot), 2000);
        setTimeout(() => this.doOPActions(bot), 6000); // OP-OPT: تحسينات السيرفر التلقائية
      }

      // رسائل النظام — كشف TPS
      if (username==='') {
        this.parseTpsFromChat(message);
      }
    });

    // FIX-3: كشف OP من كل مصادر الرسائل الممكنة
    const detectOpText = (raw) => {
      if (this.isOp) return; // بالفعل عنده OP
      const tlo = raw.toLowerCase().replace(/[§\u00a7]./g,'').replace(/[""]/g,'"');
      const isOp =
        tlo.includes('you are now an operator') ||
        tlo.includes('granted op') ||
        tlo.includes('you have been granted op') ||
        tlo.includes('made') && tlo.includes('server operator') ||
        tlo.includes('granted operator') ||
        (tlo.includes('op') && tlo.includes('now') && (tlo.includes('you') || tlo.includes('are')));
      if (isOp) {
        this.isOp=true;
        this.log('👑','كُشف OP!');
        addEvent('op',`👑 ${this.cfg.username} حصل على OP — جاري فحص البلاجن والإعداد`);
        setTimeout(()=>this.scanPlugins(bot),2000);
        setTimeout(()=>this.doOPActions(bot),5000); // FIX: أضف doOPActions هنا أيضاً
      }
    };

    bot.on('message', (jsonMsg) => {
      try {
        // طريقة 1: toString() العادية
        const t1 = jsonMsg.toString();
        detectOpText(t1);
        this.parsePluginsFromChat(t1.toLowerCase());
        this.parseTpsFromChat(t1);
        // طريقة 2: text مباشر من الـ JSON
        try {
          const j = jsonMsg.json || jsonMsg;
          if (j && j.text) detectOpText(j.text);
          if (j && j.translate) detectOpText(j.translate);
          // استخراج extra
          if (j && Array.isArray(j.extra)) {
            j.extra.forEach(ex => { if(ex && ex.text) detectOpText(ex.text); });
          }
        } catch(_){}
      } catch(_){}
    });

    // FIX-3: Raw packet listener — يمسك أي صيغة من Aternos
    try {
      bot._client.on('chat', (packet) => {
        try {
          const raw = typeof packet.message==='string'
            ? packet.message
            : JSON.stringify(packet.message||'');
          detectOpText(raw);
          // حاول extract نص من JSON مباشرة
          try {
            const obj = JSON.parse(raw);
            if (obj.text) detectOpText(obj.text);
            if (obj.translate) detectOpText(obj.translate);
          } catch(_){}
        } catch(_){}
      });
    } catch(_){}

    bot.on('kicked', (reason) => {
      clearTimeout(connTimer);
      const k = this.analyzeKick(reason);
      this.log('🚫',`طُرد: ${k.text.slice(0,80)}`);
      addEvent('kick',`🚫 ${this.cfg.username} طُرد: ${k.text.slice(0,60)}`);
      this.kickHistory.unshift({ time: tsNow(), reason: k.text.slice(0,80) });
      if (this.kickHistory.length>5) this.kickHistory.length=5;
      // VER-02: إذا كان السبب version mismatch جرّب الإصدار التالي في القائمة
      if (k.isVer) {
        const curIdx = fallbackVersionList.indexOf(this._lastVer || '');
        const nextVer = curIdx >= 0 ? fallbackVersionList[curIdx + 1] : null;
        if (nextVer) {
          this.log('🔄',`إصدار غير متوافق — محاولة: ${nextVer}`);
          addEvent('connect',`🔄 إصدار بديل: ${nextVer}`);
          autoVersion = nextVer;
        }
      }
      this._cleanup(g);
      const delay = k.delay ?? this.reconnDelay;
      this.scheduleReconnect(delay);
    });

    bot.on('end', (reason) => {
      clearTimeout(connTimer);
      if (this.humanBehavior) { try { this.humanBehavior.stop(); } catch(_){} }
      this._stopLifeSystems();
      if (this.jobSystem) { try { this.jobSystem.stop(); } catch(_){} }
      removeJobSystem(this.cfg.id);
      this.log('🔌',`انقطع: ${reason||'unknown'}`);
      addEvent('disconnect',`🔌 ${this.cfg.username} انقطع: ${reason||'unknown'}`);

      // Server Optimizer: إلغاء تسجيل البوت
      if (serverOptimizer) {
        serverOptimizer.unregisterBot(this.cfg.username);
      }

      this._cleanup(g);
      if (!this._reconnTimer) this.scheduleReconnect();
    });

    // ROLE-01: سجل اللاعبين — تتبع الدخول والخروج
    bot.on('playerJoined', (player) => {
      if (player.username === bot.username) return;
      if (coord?.slots.some(s => s.cfg.username === player.username)) return;
      const now = tsNow();
      const existing = playerRegistry.get(player.username);
      if (!existing) {
        playerRegistry.set(player.username, {
          firstSeen: now, lastSeen: now, visits: 1,
          joinedAt: Date.now(), lastChat: null,
        });
        addEvent('info', `👋 لاعب جديد دخل: ${player.username}`);
        // الدبلوماسي يرحّب
        // SEC: تصفية اسم اللاعب قبل وضعه في رسالة الشات
        const safeUser = player.username.replace(/[^\x20-\x7E\u0600-\u06FF]/g,'').slice(0,16);
        const dip = coord?.slots.find(s => s.role?.id === 'diplomat' && s.bot);
        const welcomeBot = dip || (this.role?.id === 'diplomat' ? this : null);
        if (welcomeBot?.bot) {
          setTimeout(() => {
            try { welcomeBot.bot?.chat(`أهلاً يا ${safeUser}! 👋 مرحباً بك في السيرفر!`); } catch(_){}
          }, randInt(3000, 8000));
        }
      } else {
        existing.lastSeen = now;
        existing.visits++;
        existing.joinedAt = Date.now();
        existing.lastChat = null;
        const safeUser = player.username.replace(/[^\x20-\x7E\u0600-\u06FF]/g,'').slice(0,16);
        if (existing.visits > 1) addEvent('info', `🎮 ${player.username} عاد للسيرفر (زيارة #${existing.visits})`);
        const dip = coord?.slots.find(s => s.role?.id === 'diplomat' && s.bot);
        if (dip?.bot && existing.visits > 1) {
          setTimeout(() => {
            try { dip.bot?.chat(`يا هلا يا ${safeUser}! 🎮 زيارة رقم ${existing.visits}`); } catch(_){}
          }, randInt(4000, 9000));
        }
      }
      serverInfo.players = Object.keys(bot.players || {}).length;
    });

    bot.on('playerLeft', (player) => {
      if (player.username === bot.username) return;
      const reg = playerRegistry.get(player.username);
      if (reg) { reg.lastSeen = tsNow(); reg.joinedAt = null; }
      serverInfo.players = Math.max(0, (serverInfo.players || 1) - 1);
    });

    bot.on('error', err => {
      const c = err.code||err.message||'';
      if (/ECONNREFUSED|EHOSTUNREACH|ETIMEDOUT/.test(c)) {
        this.connRefused++;
        if (this.connRefused >= 3) {
          this.deepSleep=true;
          this._deepSleepStart = Date.now();
          // 24/7: نوم قصير (1.5-3 دقائق بدل 5-12) لإعادة الاتصال بأسرع وقت
          const d=randInt(90*1000,3*60000);
          this.log('😴',`DeepSleep ${Math.round(d/60000)} دقيقة`);
          addEvent('sleep',`😴 ${this.cfg.username} DeepSleep — السيرفر غير متاح`);
          // ANTI-02: تشغيل Aternos تلقائياً عند السبات العميق
          if (!aternosRunning) triggerAternos();
          setTimeout(()=>{
            this.deepSleep=false;
            this._deepSleepStart=null;
            this.connRefused=0;
            this.scheduleReconnect(5000);
          }, d);
          return;
        }
      }
      this.log('❌',`خطأ: ${err.message}`);
    });

    // Ping monitor — ANTI-01
    bot.on('physicsTick', () => {
      const p = bot.player?.ping;
      if (p!=null) {
        this.pingHist.push(p);
        if (this.pingHist.length>10) this.pingHist.shift();
        this.avgPing = Math.round(this.pingHist.reduce((a,b)=>a+b,0)/this.pingHist.length);
      }
      this.mark();
    });

    // ANTI-01: مراقبة الـ ticks — إذا توقف الـ bot نعيد الاتصال
    this._watchTimer = setInterval(() => {
      if (!this.bot || this.deepSleep) return;
      const idle = Date.now() - (this.lastAct || Date.now());
      if (idle > 2*60000 && this.bot?.entity) {
        this.log('🔄','watchdog: لا نشاط 2 دقيقة → إعادة اتصال');
        this.scheduleReconnect(3000);
      } else if (idle > 30000 && this.bot?.entity) {
        this.log('🔄','watchdog: لا نشاط 30 ث → keep-alive');
        this.mark();
        try { bot.swingArm(); } catch(_){}
      }
    }, 20000);
  }

  _cleanup(gen) {
    if (this._sessTimer)  { clearTimeout(this._sessTimer);   this._sessTimer=null; }
    if (this._keepTimer)  { clearInterval(this._keepTimer);  this._keepTimer=null; }
    if (this._watchTimer) { clearInterval(this._watchTimer); this._watchTimer=null; }
    if (this.gen===gen) {
      this.totalUptime += Math.round((Date.now()-(this.spawnTime||Date.now()))/1000);
      this.spawnTime=null; this.bot=null; this.isOp=false;
      this.eating=false;                  // FIX: reset eating lock on disconnect
      this.opActionsRun=false;            // FIX: allow doOPActions on next OP grant
      this.tasks.reset(); this.cmdQueue=[];
    }
  }

  _startLoops(bot, g) {
    this._runLoop('personality', ()=>this.personalityLoop(bot,g));
    this._runLoop('chat',        ()=>this.chatLoop(bot,g));
    this._runLoop('hunger',      ()=>this.hungerLoop(bot,g));
    this._runLoop('sleep',       ()=>this.sleepLoop(bot,g));
    this._runLoop('cmd',         ()=>this.cmdLoop(bot,g));
    this._runLoop('follow',      ()=>this.followLoop(bot,g));
    this._runLoop('perf',        ()=>this.monitorPerformance(bot,g));
    this._runLoop('role',        ()=>this.roleLoop(bot,g));
  }

  _runLoop(name, fn) {
    fn().catch(e => {
      if (!/EPIPE|ETIMEDOUT|ECONNRESET/.test(e.message||''))
        this.log('⚠️',`Loop ${name} crashed: ${e.message}`);
    });
  }

  // ── Real Player Activity Loop — FIX-1 ────────────────────────────────
  // بدل الـ AFK micro-movements، البوت بيعمل أنشطة حقيقية زي لاعب فعلي
  startKeepAlive(bot, gen) {
    if (this._keepTimer) { clearInterval(this._keepTimer); this._keepTimer=null; }
    const self = this;

    async function realPlayerActivity() {
      if (!self.bot || self.gen!==gen || !bot.entity || self.tasks.busy) return;
      self.mark();

      const r = Math.random();

      // 1) مشي حقيقي لمسافة معقولة (8-25 block) ثم إكمال طريق
      if (r < 0.30 && bot.pathfinder) {
        if (!self.tasks.tryAcquire('keep_walk',0,25000)) return;
        try {
          const pos = bot.entity.position;
          const angle = Math.random() * Math.PI * 2;
          const dist  = randInt(20, 60);
          const tx = pos.x + Math.cos(angle)*dist;
          const tz = pos.z + Math.sin(angle)*dist;
          bot.pathfinder.setGoal(new goals.GoalNear(tx, pos.y, tz, 2), true);
          // امشي 5-12 ثانية ثم وقّف
          await sleep(randInt(5000, 12000));
          try { bot.pathfinder.setGoal(null); } catch(_){}
          // انتظر 2-5 ثانية في المكان (لاعب حقيقي بيوقف ويبص)
          await sleep(randInt(2000, 5000));
          self.clearCtrl();
          // ارجع لنقطة قريبة من البداية
          if (self.alive(bot,gen) && !self.tasks.busy) {
            bot.pathfinder.setGoal(new goals.GoalNear(pos.x, pos.y, pos.z, 3), true);
            await sleep(randInt(5000, 10000));
            try { bot.pathfinder.setGoal(null); } catch(_){}
            self.clearCtrl();
          }
        } catch(_){ self.clearCtrl(); }
        finally { self.tasks.release('keep_walk'); }
      }

      // 2) كسر بلوكات حقيقي + بناء حقيقي — لعب حقيقي 100% (REAL-PLAY)
      else if (r < 0.52 && bot.entity) {
        if (!self.tasks.tryAcquire('keep_mine',0,30000)) return;
        try {
          // بلوكات آمنة للكسر (لا نكسر بلوكات لاعبين أو نادرة)
          const diggable = new Set([
            'dirt','grass_block','sand','gravel','stone','cobblestone',
            'oak_log','birch_log','spruce_log','jungle_log','acacia_log','dark_oak_log',
            'oak_leaves','birch_leaves','spruce_leaves','jungle_leaves',
            'netherrack','sandstone','andesite','diorite','granite','tuff','deepslate',
            'tall_grass','short_grass','grass','fern','snow',
          ]);
          const target = bot.findBlock({
            matching: (b) => b && diggable.has(b.name),
            maxDistance: 4,
          });
          if (target && bot.canDigBlock(target)) {
            // كسر حقيقي للبلوك — مثل لاعب فعلي
            await bot.lookAt(target.position.offset(0.5, 0.5, 0.5));
            await sleep(randInt(400, 900));
            await bot.dig(target);
            self.mark();
            await sleep(randInt(800, 1800));
            // 40%: يبني بلوك مكانه أو بجانبه (بناء حقيقي)
            if (Math.random() < 0.4 && self.alive(bot,gen)) {
              const placeable = bot.inventory.items().find(i =>
                /dirt|cobblestone|stone|sand|gravel|log|planks|netherrack|sandstone|andesite|diorite|granite/.test(i.name));
              if (placeable) {
                try {
                  await bot.equip(placeable, 'hand');
                  const ref = bot.blockAt(target.position.offset(0, -1, 0));
                  if (ref && ref.name !== 'air' && ref.name !== 'water' && ref.name !== 'lava') {
                    await bot.placeBlock(ref, new Vec3(0, 1, 0));
                    self.mark();
                  }
                } catch(_){}
              }
            }
            await sleep(randInt(1000, 2500));
          } else {
            // fallback: حركة الحفر التمثيلية لو مفيش بلوك قريب
            const yaw = bot.entity.yaw;
            await bot.look(yaw + randFloat(-0.5,0.5), randFloat(-0.6,-0.1), false);
            await sleep(randInt(500,1200));
            const swings = randInt(5, 15);
            for (let i=0; i<swings && self.alive(bot,gen); i++) {
              try { bot.swingArm(); } catch(_){}
              await bot.look(yaw + randFloat(-0.3,0.3), randFloat(-0.7,-0.1), false);
              await sleep(randInt(350, 650));
            }
          }
          // خطوتين للأمام بعد الحفر/البناء
          bot.setControlState('forward', true);
          await sleep(randInt(400, 900));
          bot.setControlState('forward', false);
          self.clearCtrl();
          await sleep(randInt(1500, 3000));
        } catch(_){ self.clearCtrl(); }
        finally { self.tasks.release('keep_mine'); }
      }

      // 3) نظر طبيعي للبيئة — يبص حوالين كأنه بيستكشف
      else if (r < 0.72) {
        const startYaw = bot.entity?.yaw || 0;
        const steps = randInt(4, 9);
        for (let i=0; i<steps && self.alive(bot,gen); i++) {
          try {
            const newYaw   = startYaw + randFloat(-Math.PI*0.8, Math.PI*0.8);
            const newPitch = randFloat(-0.7, 0.3);
            await bot.look(newYaw, newPitch, false);
            await sleep(randInt(600, 1800)); // وقت طبيعي بين النظرات
          } catch(_){ break; }
        }
        // بعد الاستكشاف خطوتين
        if (self.alive(bot,gen) && !self.tasks.busy && Math.random()<0.4) {
          try{
            const dir = pick(['forward','back','left','right']);
            bot.setControlState(dir, true);
            await sleep(randInt(600, 1400));
            bot.setControlState(dir, false);
            self.clearCtrl();
          } catch(_){ self.clearCtrl(); }
        }
      }

      // 4) يرتب inventory — يغيّر الـ hotbar زي لاعب بيفكر في السلاح
      else if (r < 0.86) {
        const slots = randInt(3, 7);
        for (let i=0; i<slots && self.alive(bot,gen); i++) {
          try { bot.setQuickBarSlot(randInt(0,8)); } catch(_){}
          await sleep(randInt(400, 1200));
          if (Math.random() < 0.5) {
            try { bot.swingArm(); } catch(_){}
            await sleep(randInt(200, 500));
          }
        }
        // ينظر لأسفل ��ي مفتش في صندوق أو crafting
        try { await bot.look(bot.entity?.yaw||0, 0.8, false); } catch(_){}
        await sleep(randInt(800, 2000));
      }

      // 5) نقر ورجوع — Crouch وامشي زي حذر
      else {
        if (!self.tasks.tryAcquire('keep_sneak',0,8000)) return;
        try {
          bot.setControlState('sneak', true);
          const dir = pick(['forward','left','right']);
          bot.setControlState(dir, true);
          await sleep(randInt(1500, 4000));
          bot.setControlState(dir, false);
          bot.setControlState('sneak', false);
          self.clearCtrl();
          await sleep(randInt(1000, 2500));
          // jump واحد طبيعي
          bot.setControlState('jump', true);
          await sleep(250);
          bot.setControlState('jump', false);
          self.clearCtrl();
        } catch(_){ self.clearCtrl(); }
        finally { self.tasks.release('keep_sneak'); }
      }
    }

    // شغّل النشاط — عادي: 8-15ث | ECO MODE: 30-50ث | lightBot: 40-70ث
    const interval = this.cfg.lightBot ? randInt(40000, 70000)
                   : performanceData.ecoMode ? randInt(30000, 50000)
                   : randInt(8000, 15000);
    this._keepTimer = setInterval(() => {
      // في ECO MODE أو lightBot: نتجنب المشي والحفر (أثقل الأنشطة)
      if (performanceData.ecoMode || this.cfg.lightBot) {
        if (!self.bot || !self.bot.entity) return;
        self.mark();
        // فقط نظرة عشوائية لإثبات الحياة
        const yaw = self.bot.entity?.yaw || 0;
        self.bot.look(yaw + randFloat(-1, 1), randFloat(-0.3, 0.2), false).catch(_=>{});
        if (Math.random() < 0.3) { try { self.bot.swingArm(); } catch(_){} }
      } else {
        realPlayerActivity().catch(_=>{});
      }
    }, interval);
  }

  // ── Personality Loop ──────────────────────────────────────────────────
  async personalityLoop(bot, gen) {
    await humanSleep(randInt(5000,20000), randInt(20000,40000));
    while (this.alive(bot, gen)) {
      try {
        // ECO MODE أو lightBot: فترات أطول بكثير
        const minW = (performanceData.ecoMode || this.cfg.lightBot) ? 300000 : 90000;
        const maxW = (performanceData.ecoMode || this.cfg.lightBot) ? 600000 : 360000;
        await humanSleep(minW, maxW);
        if (!this.alive(bot,gen)||!bot.entity) continue;
        if (this.tasks.busy) { await sleep(15000); continue; }
        // ECO MODE: نتخطى الحركات الثقيلة (pathfinder) كلياً
        if (performanceData.ecoMode || this.cfg.lightBot) {
          try { await bot.look(bot.entity.yaw+randFloat(-0.5,0.5), randFloat(-0.3,0.2), false); } catch(_){}
          await sleep(randInt(2000,5000));
          continue;
        }
        if (!this.tasks.tryAcquire('personality',0,60000)) continue;
        try {
          this.mark();
          const cfg=this.cfg;
          const env=scanEnv(bot);
          this.envCache=env;

          // حركة عشوائية
          if (!dangerNear(bot)&&bot.pathfinder) {
            const pos=bot.entity.position;
            const tx=pos.x+randFloat(-60,60), ty=pos.y, tz=pos.z+randFloat(-60,60);
            try {
              bot.pathfinder.setGoal(new goals.GoalNear(tx,ty,tz,3),true);
              await sleep(randInt(3000,8000));
              try { bot.pathfinder.setGoal(null); } catch(_){}
            } catch(_){}
          }

          // نظرة عشوائية
          const sy=bot.entity?.yaw||0;
          await bot.look(sy+randFloat(-2,2),randFloat(-0.5,0.5),false);
          await sleep(randInt(500,1500));

          // حفر (للحفّار)
          if (cfg.personality==='miner'&&env.hasOre&&!dangerNear(bot)) {
            for (const name of cfg.oreTargets) {
              try {
                const b=bot.findBlock({matching:bl=>bl.name===name,maxDistance:6});
                if (b&&isChunkLoaded(bot,b.position)) {
                  await smoothLook(bot,b.position.offset(0.5,0.5,0.5),7,55);
                  await sleep(randInt(500,1000));
                  await bot.dig(b,true);
                  await sleep(randInt(300,700));
                  break;
                }
              } catch(_){}
            }
          }
        } finally { this.clearCtrl(); this.tasks.release('personality'); }
      } catch(_) { this.clearCtrl(); this.tasks.release('personality'); await sleep(5*60000); }
    }
  }

  // ── Chat Loop ─────────────────────────────────────────────────────────
  async chatLoop(bot, gen) {
    await humanSleep(randInt(60000,180000), randInt(180000,360000));
    while (this.alive(bot,gen)) {
      try {
        // ECO MODE: شات أقل كثيراً (البوت يصمت معظم الوقت)
        const minW = performanceData.ecoMode ? 15*60000 : this.cfg.lightBot ? 10*60000 : 4*60000;
        const maxW = performanceData.ecoMode ? 30*60000 : this.cfg.lightBot ? 20*60000 : 18*60000;
        await humanSleep(minW, maxW);
        if (!this.alive(bot,gen)||this.chatOff||this.deepSleep) continue;
        if (!teamChat.tryLock(this.cfg.id)) continue;
        this.mark();
        const msg = pick([...this.cfg.chatStyle,...GENERAL_CHAT.slice(0,15)]);
        await typeMsg(bot, msg);
        addEvent('chat',`💬 ${bot.username}: ${msg}`);
      } catch(_) { await sleep(3*60000); }
    }
  }

  // ── Hunger Loop ───────────────────────────────────────────────────────
  async hungerLoop(bot, gen) {
    await sleep(randInt(15000, 25000));
    while (this.alive(bot, gen)) {
      try {
        await sleep(randInt(8000, 15000));
        if (!this.alive(bot, gen) || !bot.entity) continue;
        const food = typeof bot.food === 'number' ? bot.food : 20;

        // ── حالة طوارئ: جوع حاد + OP → أعطِ نفسك طعاماً ──────────────────
        if (food < 8 && this.isOp && !this.eating) {
          try {
            bot.chat('/give @s cooked_beef 32');
            addEvent('info', `🥩 ${this.cfg.username} أعطى نفسه أكل (جوع حاد)`);
            await sleep(2500);
          } catch(_) {}
        }

        // ── أكل عادي من الـ inventory ───────────────────────────────────────
        if (food < 14 && !this.eating) {
          this.eating = true;
          try {
            const item = bot.inventory?.items().find(i =>
              FOOD_NAMES.some(n => i.name.includes(n))
            );
            if (item) {
              await bot.equip(item, 'hand');
              await sleep(300);
              await bot.consume();
              this.mark();
            } else if (this.isOp) {
              // لا أكل في الـ inventory + عنده OP → أعطِ نفسه
              bot.chat('/give @s bread 32');
              await sleep(2500);
              // حاول أكل بعد الاستلام
              const fresh = bot.inventory?.items().find(i =>
                FOOD_NAMES.some(n => i.name.includes(n))
              );
              if (fresh) {
                await bot.equip(fresh, 'hand');
                await sleep(300);
                await bot.consume();
                this.mark();
              }
            }
          } catch(_) {
            // فشل الأكل — reset وحاول بعدين
          } finally {
            this.eating = false;
          }
        }
      } catch(_) { await sleep(15000); }
    }
  }

  // ── Sleep Loop ────────────────────────────────────────────────────────
  async sleepLoop(bot, gen) {
    while (this.alive(bot,gen)) {
      try {
        await sleep(randInt(25000,40000));
        if (!this.alive(bot,gen)||!bot.entity) continue;
        let tod=0; try { tod=bot.time?.timeOfDay??0; } catch(_){}
        if (tod>12600&&tod<23000&&!this.sleeping) {
          this.mark();
          let bed=null;
          try { bed=bot.findBlock({matching:bl=>bl.name.includes('_bed'),maxDistance:10}); } catch(_){}
          if (bed&&isChunkLoaded(bot,bed.position)) {
            this.sleeping=true;
            if (this.tasks.tryAcquire('sleep',1,65000)) {
              try {
                if (bot.pathfinder&&!dangerNear(bot)) {
                  bot.pathfinder.setGoal(new goals.GoalNear(bed.position.x,bed.position.y,bed.position.z,1),true);
                  await sleep(3000); try{bot.pathfinder.setGoal(null);}catch(_){}
                }
                await smoothLook(bot,bed.position.offset(0.5,0.5,0.5),6,60);
                await sleep(randInt(300,600));
                await bot.sleep(bed);
                await sleep(randInt(15000,45000));
                try{await bot.wake();}catch(_){}
                this.sleeping=false;
              } catch(_){this.sleeping=false;}
              finally{this.clearCtrl();this.tasks.release('sleep');}
            }
          }
        }
      } catch(_){await sleep(30000);}
    }
  }

  // ── Command Loop ──────────────────────────────────────────────────────
  async cmdLoop(bot, gen) {
    while (this.alive(bot,gen)) {
      try {
        await sleep(400);
        if (this.cmdQueue.length===0) continue;
        const cmd=this.cmdQueue.shift();
        if (!this.alive(bot,gen)) continue;
        const player=Object.values(bot.players||{}).find(p=>p.username.toLowerCase()===cmd.sender.toLowerCase()&&p.entity);
        this.log('⚙️',`أمر [${cmd.type}] من ${cmd.sender}`);
        switch(cmd.type) {
          case 'come': {
            if (!player?.entity) { if(teamChat.tryLock(this.cfg.id))await typeMsg(bot,'where are you? cant see u'); break; }
            if (!this.tasks.tryAcquire('cmd_come',2,25000)) break;
            try {
              const pp=player.entity.position;
              if (teamChat.tryLock(this.cfg.id)) await typeMsg(bot,pick(['coming!','on my way','omw']));
              if (!dangerNear(bot)&&bot.pathfinder) {
                bot.pathfinder.setGoal(new goals.GoalNear(pp.x,pp.y,pp.z,2),true);
                await sleep(15000); try{bot.pathfinder.setGoal(null);}catch(_){}
              }
            } finally{this.clearCtrl();this.tasks.release('cmd_come');}
            break;
          }
          case 'stop': {
            this.tasks.reset(); try{bot.pathfinder.setGoal(null);}catch(_){}
            this.clearCtrl(); this.followTarget=null;
            if(teamChat.tryLock(this.cfg.id))await typeMsg(bot,pick(['ok stopped','sure','ok']));
            break;
          }
          case 'follow': {
            this.followTarget=cmd.sender;
            if(teamChat.tryLock(this.cfg.id))await typeMsg(bot,pick(['following you!','ok following']));
            break;
          }
          case 'plugins': {
            await this.scanPlugins(bot);
            if(teamChat.tryLock(this.cfg.id))await typeMsg(bot,`Scanning plugins... found ${detectedPlugins.length} so far`);
            break;
          }
          case 'optimize': {
            await this.optimizePerformance(bot);
            if(teamChat.tryLock(this.cfg.id))await typeMsg(bot,'Optimization commands sent!');
            break;
          }
        }
      } catch(_){await sleep(2000);}
    }
  }

  // ── Follow Loop ───────────────────────────────────────────────────────
  async followLoop(bot, gen) {
    while (this.alive(bot,gen)) {
      try {
        await sleep(1500);
        if (!this.followTarget||!bot.entity) continue;
        if (this.tasks.busy&&this.tasks.state!==STATE.FOLLOWING){await sleep(3000);continue;}
        const player=Object.values(bot.players||{}).find(p=>p.username===this.followTarget&&p.entity);
        if (!player?.entity) continue;
        const dist=bot.entity.position.distanceTo(player.entity.position);
        if (dist>5) {
          if (!this.tasks.tryAcquire('follow',0,6000)){await sleep(2000);continue;}
          try {
            if (!dangerNear(bot)&&bot.pathfinder) {
              const pp=player.entity.position;
              bot.pathfinder.setGoal(new goals.GoalNear(pp.x,pp.y,pp.z,3),true);
              await sleep(2500); try{bot.pathfinder.setGoal(null);}catch(_){}
            }
          } finally{this.clearCtrl();this.tasks.release('follow');}
        }
      } catch(_){await sleep(3000);}
    }
  }

  // ── OP Optimizer (OP-OPT) ─────────────────────────────────────────────
  async doOPActions(bot) {
    if (this.opActionsRun) return;
    this.opActionsRun = true;
    this.log('⚡', 'تطبيق تحسينات السيرفر + إعداد الأكل التلقائي...');
    addEvent('op', `⚡ ${this.cfg.username} يطبق تحسينات السيرفر التلقائية`);

    // ── أولاً: أعطِ البوت أكلاً وفيراً (أهم خطوة) ───────────────────────
    if (this.alive(bot, this.gen)) {
      try {
        bot.chat('/give @s cooked_beef 64');
        await sleep(1200);
        bot.chat('/give @s bread 32');
        await sleep(1200);
        this.log('🥩', 'تم منح الأكل تلقائياً بعد الحصول على OP');
        addEvent('info', `🥩 ${this.cfg.username} أعطى نفسه أكلاً بعد OP`);
        // reset eating lock ليأكل فوراً في الـ hungerLoop
        this.eating = false;
      } catch(_) {}
      await sleep(1500);
    }

    // ── ثانياً: تحسينات السيرفر ─────────────────────────────────────────
    const cmds = [
      '/gamerule doPatrolSpawning false',
      '/gamerule doTraderSpawning false',
      '/gamerule doInsomnia false',
      '/gamerule announceAdvancements false',
      '/gamerule maxEntityCramming 8',
      '/gamerule spawnRadius 8',
    ];
    for (const cmd of cmds) {
      if (!this.alive(bot, this.gen)) break;
      await sleep(700 + randInt(200, 400));
      try { bot.chat(cmd); } catch(_) {}
    }
    if (this.alive(bot, this.gen)) {
      await sleep(1500);
      try { bot.chat('✅ تم تحسين أداء السيرفر تلقائياً — أداء أفضل للجميع!'); } catch(_) {}
    }
  }

  // ── Role Loop (ROLE-01) — سلوك خاص لكل دور ──────────��────────────────
  async roleLoop(bot, g) {
    await sleep(randInt(20000, 40000));
    while (this.alive(bot, g)) {
      try {
        await sleep(randInt(50000, 100000));
        if (!this.alive(bot, g)) continue;

        // ── قراءة المهام المخصصة ديناميكياً ──────────────────────────────
        // assignedTasks يُحدَّث من TeamCoordinator.redistributeTasks() عند
        // كل connect/disconnect، فلا حاجة لإعادة تشغيل البوت.
        const tasks = this.assignedTasks.length > 0
          ? this.assignedTasks
          : (this.role ? [this.role.id] : []);   // fallback لو لم يُوزَّع بعد

        const realPlayers = () => Object.keys(bot.players || {}).filter(n =>
          coord?.slots.every(s => s.cfg.username !== n)
        );

        // ──────────────────────────────────────────────────────────────────
        // 🛡️  guardian — مراقبة AFK وطرد الخاملين
        // ──────────────────────────────────────────────────────────────────
        if (tasks.includes('guardian')) {
          const now = Date.now();
          for (const [name] of playerRegistry) {
            if (coord?.slots.some(s => s.cfg.username === name)) continue;
            const reg = playerRegistry.get(name);
            if (!reg?.joinedAt) continue;
            if (now - reg.joinedAt > 35 * 60000) {
              const lastAct = reg.lastChat || reg.joinedAt;
              if (now - lastAct > 35 * 60000) {
                this.log('⏰', `AFK مشتبه: ${name}`);
                // SEC: تصفية اسم اللاعب قبل إرساله في أمر /kick (منع command injection)
                const safeName = name.replace(/[^a-zA-Z0-9_]/g,'').slice(0,16);
                if (!safeName) { reg.joinedAt = now; continue; }
                if (this.isOp) {
                  try { bot.chat(`/kick ${safeName} AFK لأكثر من 35 دقيقة`); } catch(_) {}
                  addEvent('info', `⏰ Guardian: طرد ${safeName} لعدم النشاط`);
                } else {
                  try { bot.chat(`${safeName} يبدو AFK منذ فترة طويلة 😴`); } catch(_) {}
                }
                reg.joinedAt = now;
              }
            }
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // 💬  diplomat — رسائل ترحيب + تشجيع دورية
        // ──────────────────────────────────────────────────────────────────
        if (tasks.includes('diplomat')) {
          const rp = realPlayers();
          if (rp.length > 0 && Math.random() < 0.3) {
            const msgs = [
              'استمتعوا باللعب! 🎮',
              'السيرفر شغّال 24/7 على طول 💪',
              'لو في مشكلة قولولنا 💬',
              'خليكوا حلوين مع بعض 😄',
              'السيرفر محمي ومراقب دايماً 🛡️',
              `${rp.length} لاعب متصل الآن — نشاط حلو! 🔥`,
            ];
            try { bot.chat(msgs[Math.floor(Math.random() * msgs.length)]); } catch(_) {}
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // 🎖️  commander — تقرير دوري + إعلان عند نشاط عالي
        // ──────────────────────────────────────────────────────────────────
        if (tasks.includes('commander')) {
          const rp = realPlayers();
          teamState.lastReport = {
            time: Date.now(), botsOnline: coord?.count() || 0,
            realPlayers: rp.length, tps: performanceData.tps,
          };
          if (rp.length >= 5 && !teamState.eventPending) {
            teamState.eventPending = true;
            addEvent('info', `🎖️ Commander: ${rp.length} لاعبين متصلين!`);
            try { bot.chat(`/title @a title {"text":"🔥 السيرفر نشط!","color":"gold"}`); } catch(_) {}
            setTimeout(() => { teamState.eventPending = false; }, 10 * 60000);
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // 🌾  farmer — تذكير بالأكل للاعبين
        // ──────────────────────────────────────────────────────────────────
        if (tasks.includes('farmer') && Math.random() < 0.2) {
          const rp = realPlayers();
          if (rp.length > 0) {
            const foodMsgs = [
              '🌾 المزرعة التلقائية شغّالة — أكل متاح في الـ spawn!',
              '🍞 لو جعان فيه أكل في الـ chest الرئيسي عند spawn 😄',
              '🥕 تذكّر تاخد أكل معاك قبل ما تنزل في الـ cave!',
            ];
            try { bot.chat(foodMsgs[Math.floor(Math.random() * foodMsgs.length)]); } catch(_) {}
          }
        }

        // ──────────────────────────────────────────────────────────────────
        // ⚡  optimizer — تحسين أداء السيرفر عند TPS منخفض
        // ──────────────────────────────────────────────────────────────────
        if (tasks.includes('optimizer')) {
          const tps = performanceData.tps;
          if (tps != null && tps < 14) {
            this.log('⚡', `optimizer: TPS=${tps} — محاولة تخفيف الضغط`);
            addEvent('perf', `⚡ Optimizer (${this.cfg.username}): TPS ${tps.toFixed(1)} — تفعيل تخفيف`);
            if (this.isOp) {
              try {
                bot.chat('/gamerule doMobSpawning false');
                await sleep(2000);
                bot.chat('/gamerule doMobSpawning true');
              } catch(_) {}
            } else {
              // بدون OP: فقط أبلغ اللاعبين
              try { bot.chat(`⚠️ TPS=${tps.toFixed(1)} — السيرفر شايل شوية، خليكوا light!`); } catch(_) {}
            }
          } else if (tps != null && tps >= 18 && performanceData.ecoMode) {
            // TPS جيد — ارفع eco mode
            addEvent('perf', `✅ Optimizer: TPS عادل (${tps.toFixed(1)}) — ECO mode سيُخفَّف`);
          }
        }

      } catch(_) { await sleep(5000); }
    }
  }

  // ── Chat Handler ──────────────────────────────────────────────────────
  handleChat(sender, message, bot, gen) {
    // تحديث آخر نشاط للاعب (لكشف AFK)
    const pReg = playerRegistry.get(sender);
    if (pReg) pReg.lastChat = Date.now();

    // كشف سلبي للبلاجن من أي رسالة شات (بدون OP)
    this.parsePluginsFromChat(message);
    // كشف TPS من أي رسالة (بعض البلاجن تبث TPS في الشات)
    this.parseTpsFromChat(message);

    const lo=message.toLowerCase();
    const myName=bot.username.toLowerCase();
    const addressed=lo.includes(myName)||lo.includes(myName.split('_')[0]);

    if (addressed) {
      if (/\bcome\b|تعال|هنا|اجي/.test(lo))       { this.cmdQueue.push({type:'come',sender}); return; }
      if (/\bstop\b|وقف|كفي/.test(lo))             { this.cmdQueue.push({type:'stop',sender}); return; }
      if (/\bfollow\b|اتبع|تابعني/.test(lo))        { this.cmdQueue.push({type:'follow',sender}); return; }
      if (/plugins|بلاجن/.test(lo))                 { this.cmdQueue.push({type:'plugins',sender}); return; }
      if (/optimize|أداء|تحسين/.test(lo))            { this.cmdQueue.push({type:'optimize',sender}); return; }
    }

    let pool=null;
    if (/hello|hi|hey|yo|مرحبا|هلا|السلام/.test(lo))    pool=SMART_REPLIES.greet;
    else if (/how are|ازيك|عامل/.test(lo))               pool=SMART_REPLIES.how;
    else if (/\bbot\b|are you.*bot|u a bot|بوت/.test(lo)) pool=SMART_REPLIES.bot;
    else if (/\bafk\b|sleeping|idle/.test(lo))            pool=SMART_REPLIES.afk;
    else if (/bye|cya|later|goodbye|مع السلامة/.test(lo)) pool=SMART_REPLIES.bye;
    else if (/\blag\b|ping/.test(lo))                     pool=SMART_REPLIES.lag;
    else if (/food|hungry|جوعان/.test(lo))                pool=SMART_REPLIES.food;
    else if (/die|died|rip|مات/.test(lo))                 pool=SMART_REPLIES.death;

    if (pool&&Math.random()<0.42) {
      const reply=pick(pool);
      setTimeout(async()=>{
        if (!this.alive(bot,gen)||this.chatOff) return;
        if (!teamChat.tryLock(this.cfg.id)) return;
        await typeMsg(bot,reply);
      }, randInt(3500,14000));
    }
  }

  snapshot() {
    const up=this.spawnTime?Math.round((Date.now()-this.spawnTime)/1000):0;
    const pos=this.bot?.entity?.position;
    return {
      id:this.cfg.id, label:this.cfg.label, emoji:this.cfg.emoji,
      username:this.bot?.username||this.cfg.username,
      personality:this.cfg.personality,
      connected:!!this.bot, connecting:this.connecting,
      uptime:up, totalUptime:this.totalUptime+up,
      sessions:this.sessCount, avgPing:this.avgPing,
      chatOff:this.chatOff, deepSleep:this.deepSleep,
      state:this.tasks.state, isOp:this.isOp,
      kicks:this.kickHistory,
      connRefused:this.connRefused,
      env:this.envCache,
      position: pos ? { x:Math.round(pos.x), y:Math.round(pos.y), z:Math.round(pos.z) } : null,
      role: this.role ? { id:this.role.id, label:this.role.label, color:this.role.color, desc:this.role.desc } : null,
      assignedTasks: this.assignedTasks.slice(),
      performanceMode: this.assignedTasks.includes('optimizer'),
      lightBot: this.cfg.lightBot || false,
      humanBehavior: this.humanBehavior ? this.humanBehavior.getStatus() : null,
      jobSystem: this.jobSystem ? this.jobSystem.getStatus() : null,
    };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  TEAM COORDINATOR
// ════════════════════════════════════════════════════════════════════════════
class TeamCoordinator {
  constructor() { this.slots=[]; this.live=new Set(); this.started=false; }
  add(s) { this.slots.push(s); }

  // ─── إعادة توزيع المهام ديناميكياً ──────────────────────────────────────
  redistributeTasks() {
    const n = Math.min(Math.max(this.live.size, 1), 4);
    const map = TASK_MAP[n] || TASK_MAP[4];
    this.slots.forEach((s, idx) => {
      // كل بوت يأخذ الصف المقابل له، أو آخر صف لو كان idx > map.length
      s.assignedTasks = map[Math.min(idx, map.length - 1)].slice();
      const taskLabel = s.assignedTasks.join(', ');
      if (typeof s.log === 'function') s.log('📋', `مهام جديدة (${n} بوت): [${taskLabel}]`);
      addEvent('info', `📋 ${s.cfg.username}: [${taskLabel}]`);
    });
  }

  onConnect(id) {
    this.live.add(id);
    this.redistributeTasks();
  }
  onDisconnect(id) {
    this.live.delete(id);
    if (this.dead) return;
    this.redistributeTasks();
    if (this.live.size === 0) {
      const b1 = this.slots[0];
      setTimeout(() => {
        if (!b1.deepSleep && !b1.bot && !b1.connecting && !b1._reconnTimer) b1.scheduleReconnect();
      }, 2500);
    }
  }
  destroy() {
    this.dead = true;
    this.stopAll();
  }
  count()  { return this.live.size; }
  status() { return this.slots.map(s=>s.snapshot()); }
  async startAll() {
    this.started=true;
    for (let i=0; i<this.slots.length; i++) {
      const s=this.slots[i];
      if (i>0) await sleep(randInt(CFG.staggerMin, CFG.staggerMax));
      s.connect();
    }
  }
  stopAll() {
    for (const s of this.slots) {
      s.deepSleep=true;
      if (s._reconnTimer) { clearTimeout(s._reconnTimer); s._reconnTimer=null; }
      if (s.bot) { try { s.bot.quit(); } catch(_){} }
    }
  }
  restartAll() { this.stopAll(); setTimeout(()=>{ this.slots.forEach(s=>{s.deepSleep=false;s.connect();}); }, 3000); }
}

// ════════════════════════════════════════════════════════════════════════════
//  MEMORY CLEANUP — MEM-01
// ════════════════════════════════════════════════════════════════════════════
setInterval(() => {
  if (EVENT_LOG.length > 100) EVENT_LOG.length = 100;
  if (performanceData.history.length > 20) performanceData.history.length = 20;

  // FIX: منع تسرب الذاكرة — حد playerRegistry بـ 200 مدخل (offline players first)
  if (playerRegistry.size > 200) {
    const toDelete = [...playerRegistry.entries()]
      .filter(([,p]) => p.joinedAt === null)   // offline أولاً
      .slice(0, playerRegistry.size - 200);
    toDelete.forEach(([k]) => playerRegistry.delete(k));
  }

  // حذف م��دلات الـ rate limit القديمة (أقدم من 5 دقائق)
  const rateCutoff = Date.now() - 5 * 60000;
  for (const [k, v] of _chatRateMap) { if (v < rateCutoff) _chatRateMap.delete(k); }

  try { if (global.gc) global.gc(); } catch(_){}
  saveData();
}, 30*60000);

// ════════════════════════════════════════════════════════════════════════════
//  TPS SPARKLINE — رسم بياني SVG للأداء
// ════════════════════════════════════════════════════════════════════════════
function tpsSparkline() {
  const h = performanceData.history;
  if (h.length < 2) return '<div style="color:#3d8c6a;font-size:12px;text-align:center;padding:12px 0">لا بيانات كافية بعد — في انتظار قراءة TPS...</div>';
  const W=340, H=70, PAD=6;
  const vals = h.map(p => p.tps);
  const mn = Math.max(0, Math.min(...vals) - 1);
  const mx = Math.min(22, Math.max(...vals) + 1);
  const range = mx - mn || 1;
  const pts = vals.map((v,i) => {
    const x = PAD + (i / (vals.length-1)) * (W - PAD*2);
    const y = H - PAD - ((v-mn)/range) * (H - PAD*2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  // خط الـ 15 TPS (حد lag)
  const lagY = (H - PAD - ((15-mn)/range) * (H - PAD*2)).toFixed(1);
  const lastTps = vals[vals.length-1];
  const lineColor = lastTps >= 18 ? '#00e676' : lastTps >= 14 ? '#ffca28' : '#ff5252';
  const fillPts = `${PAD},${H} ` + pts + ` ${W-PAD},${H}`;
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block">
    <defs>
      <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${lineColor}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${lineColor}" stop-opacity="0.02"/>
      </linearGradient>
    </defs>
    <polygon points="${fillPts}" fill="url(#tg)"/>
    <line x1="${PAD}" y1="${lagY}" x2="${W-PAD}" y2="${lagY}" stroke="#ffca28" stroke-width="1" stroke-dasharray="6,4" opacity="0.5"/>
    <polyline points="${pts}" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${(PAD + (vals.length-1)/(vals.length-1)*(W-PAD*2)).toFixed(1)}" cy="${(H - PAD - ((lastTps-mn)/range)*(H-PAD*2)).toFixed(1)}" r="4" fill="${lineColor}"/>
    <text x="${W-PAD-4}" y="14" text-anchor="end" fill="${lineColor}" font-size="11" font-weight="700">${lastTps.toFixed(1)} TPS</text>
    <text x="${PAD+4}" y="${parseFloat(lagY)-4}" fill="#ffca28" font-size="10" opacity="0.7">15 TPS</text>
  </svg>`;
}

// ════════════════════════════════════════════════════════════════════════════
//  DASHBOARD HTML — لوحة التحكم الكاملة
// ════════════════════════════════════════════════════════════════════════════
function getDashboardHTML(coord) {
  const team   = coord.status();
  const online = coord.count();
  const totSess = team.reduce((a,s)=>a+s.sessions,0);
  const totUp  = Math.floor(team.reduce((a,s)=>a+s.totalUptime,0)/3600);
  const uptime  = process.uptime();
  const procUp  = `${Math.floor(uptime/3600)}h ${Math.floor((uptime%3600)/60)}m`;
  const plugCount = detectedPlugins.length;
  const perfPlugs = detectedPlugins.filter(p=>p.cat==='performance');
  const tps       = performanceData.tps;
  const tpsColor  = !tps ? '#64748b' : tps>=18 ? '#22c55e' : tps>=14 ? '#f59e0b' : '#ef4444';
  const tpsLabel  = !tps ? 'N/A' : `${tps.toFixed(1)} TPS`;
  const ecoMode   = performanceData.ecoMode;
  const sparkSVG  = tpsSparkline();

  const botCards = team.map(s => {
    const h=Math.floor(s.uptime/3600), m=Math.floor((s.uptime%3600)/60), sc=s.uptime%60;
    const pingColor = !s.avgPing?'var(--muted)':s.avgPing<200?'#34d399':s.avgPing<500?'#fcd34d':'#f87171';
    let statusDot, statusText, statusColor;
    if (s.deepSleep)      { statusDot='💤'; statusText='سبات عميق';      statusColor='#c4b5fd'; }
    else if (s.connected) { statusDot='🟢'; statusText=`متصل — ${h}h ${m}m ${sc}s`; statusColor='#34d399'; }
    else if (s.connecting){ statusDot='🟡'; statusText='جاري الاتصال...'; statusColor='#fcd34d'; }
    else                  { statusDot='🔴'; statusText='في الانتظار';     statusColor='var(--muted)'; }
    const envChips = [];
    if (s.env?.hasOre)    envChips.push('<span class="chip chip-ore">⛏️ خام</span>');
    if (s.env?.hasWood)   envChips.push('<span class="chip chip-wood">🪵 أشجار</span>');
    if (s.env?.hasDanger) envChips.push('<span class="chip chip-danger">⚠️ خطر</span>');
    if (s.env?.isNight)   envChips.push('<span class="chip chip-night">🌙 ليل</span>');
    if (s.env?.hasPlayers)envChips.push(`<span class="chip chip-player">👤 ${s.env.playerCount}</span>`);
    const statusClass = s.connected ? 'online' : s.deepSleep ? 'sleeping' : s.connecting ? 'connecting' : 'offline';
    const envChipsNew = [];
    if (s.env?.hasOre)     envChipsNew.push('<span class="env-ch" style="color:#fbbf24;border-color:rgba(251,191,36,.2)">⛏️ خام</span>');
    if (s.env?.hasWood)    envChipsNew.push('<span class="env-ch" style="color:#a78bfa;border-color:rgba(167,139,250,.2)">🪵 أشجار</span>');
    if (s.env?.hasDanger)  envChipsNew.push('<span class="env-ch" style="color:#f87171;border-color:rgba(248,113,113,.2)">⚠️ خطر</span>');
    if (s.env?.isNight)    envChipsNew.push('<span class="env-ch" style="color:#818cf8;border-color:rgba(129,140,248,.2)">🌙 ليل</span>');
    if (s.env?.hasPlayers) envChipsNew.push(`<span class="env-ch" style="color:#22d3ee;border-color:rgba(34,211,238,.2)">👤 ${s.env.playerCount}</span>`);
    return `
    <div class="bot-card ${statusClass}">
      <div class="bot-header">
        <div class="bot-avatar">${s.emoji}</div>
        <div class="bot-info">
          <div class="bot-name">${s.username}</div>
          <div class="bot-role">${s.label}</div>
        </div>
        <span class="bot-status-badge" style="background:${statusColor}18;color:${statusColor};border:1px solid ${statusColor}40">${statusDot} ${statusText}</span>
      </div>
      <div class="bot-tags">
        ${s.role?`<span class="tag" style="background:${s.role.color}18;color:${s.role.color};border:1px solid ${s.role.color}40">${s.role.label}</span>`:''}
        ${s.isOp?'<span class="tag" style="background:rgba(251,191,36,.1);color:#fbbf24;border:1px solid rgba(251,191,36,.3)">👑 OP</span>':''}
        ${s.lightBot?'<span class="tag" style="background:rgba(34,211,238,.08);color:#22d3ee;border:1px solid rgba(34,211,238,.25)">💡 مساعد</span>':''}
        ${s.performanceMode?'<span class="tag" style="background:rgba(251,191,36,.08);color:#fbbf24;border:1px solid rgba(251,191,36,.2)">🌿 ECO</span>':''}
      </div>
      <div class="bot-stats">
        <div class="bot-stat"><span class="bot-stat-lbl">⏱️ الجلسة</span><span class="bot-stat-val" id="uptime-${s.id}">${h}h ${m}m ${sc}s</span></div>
        <div class="bot-stat"><span class="bot-stat-lbl">📊 إجمالي</span><span class="bot-stat-val">${Math.floor(s.totalUptime/3600)}h ${Math.floor((s.totalUptime%3600)/60)}m</span></div>
        <div class="bot-stat"><span class="bot-stat-lbl">📶 Ping</span><span class="bot-stat-val" id="ping-${s.id}" style="color:${pingColor}">${s.avgPing!=null?s.avgPing+'ms':'N/A'}</span></div>
        <div class="bot-stat"><span class="bot-stat-lbl">🔄 جلسات</span><span class="bot-stat-val">${s.sessions}${s.kicks.length?` · <span style="color:var(--red)">${s.kicks.length}x طُرد</span>`:''}</span></div>
      </div>
      <div class="bot-pos">📍 <span id="pos-${s.id}">${s.position?`${s.position.x}, ${s.position.y}, ${s.position.z}`:'—'}</span></div>
      <div style="font-size:11px;color:var(--text3);margin-bottom:8px;font-family:var(--mono)">⚙️ <span id="state-${s.id}">${s.state}</span></div>
      ${envChipsNew.length?`<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px">${envChipsNew.join('')}</div>`:''}
      <div class="bot-btns">
        <button onclick="botCmd('${s.id}','stop')" class="bot-btn red">⏹ وقف</button>
        <button onclick="botCmd('${s.id}','restart')" class="bot-btn green">🔄 إعادة</button>
        ${s.connected?`<button onclick="grantOp('${s.id}')" class="bot-btn gold">👑 OP</button>`:''}
        ${s.isOp?`<button onclick="botCmd('${s.id}','optimize')" class="bot-btn purple">⚡ تحسين</button>`:''}
      </div>
    </div>`;
  }).join('');

  const pluginRows = detectedPlugins.slice(0,30).map(p => {
    const catColor = {performance:'#22c55e',protection:'#3b82f6',utility:'#8b5cf6',
      security:'#f59e0b',admin:'#ec4899',economy:'#06b6d4',afk:'#10b981',misc:'#64748b'}[p.cat]||'#64748b';
    return `<tr>
      <td><strong>${p.name}</strong></td>
      <td><span class="cat-badge" style="background:${catColor}22;color:${catColor};border:1px solid ${catColor}44">${p.cat}</span></td>
      <td style="color:#94a3b8;font-size:12px">${p.desc}</td>
    </tr>`;
  }).join('') || '<tr><td colspan="3" style="text-align:center;color:#64748b;padding:20px">لم يُكتشف أي بلاجن بعد — أعطِ البوت OP</td></tr>';

  const eventRows = EVENT_LOG.slice(0,20).map(e => {
    const typeColor={connect:'#34d399',disconnect:'#5a7fa8',kick:'#f87171',
      plugin:'#c4b5fd',perf:'#fcd34d',op:'#fbbf24',chat:'#67e8f9',
      sleep:'#a78bfa',info:'#93c5fd',session:'#7f9cc0'}[e.type]||'#7f9cc0';
    return `<div class="ev-row"><span style="color:${typeColor}">${e.msg}</span><span class="ev-time">${e.time.slice(11,19)}</span></div>`;
  }).join('') || '<div class="ev-row" style="color:var(--muted)">لا أحداث بعد...</div>';

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sayed Bot Team v23</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0d1117;--surface:rgba(22,27,34,.72);--surface2:rgba(30,39,50,.75);--surface3:rgba(40,50,65,.8);
  --border:rgba(255,255,255,.06);--border2:rgba(255,255,255,.03);
  --text:#e6edf3;--text2:#8b949e;--text3:#6e7681;
  --green:#3fb950;--green2:#56d364;--green-bg:rgba(63,185,80,.1);
  --blue:#58a6ff;--blue2:#79c0ff;--blue-bg:rgba(88,166,255,.1);
  --purple:#bc8cff;--purple2:#d2a8ff;--purple-bg:rgba(188,140,255,.1);
  --amber:#d29922;--amber2:#e3b341;--amber-bg:rgba(210,153,34,.1);
  --red:#f85149;--red2:#ff7b72;--red-bg:rgba(248,81,73,.1);
  --cyan:#39d0d8;--cyan2:#56d4dd;--cyan-bg:rgba(57,208,216,.1);
  --radius:12px;--radius-sm:8px;--radius-xs:6px;
  --shadow:0 8px 32px rgba(0,0,0,.35);
  --font:'Noto Kufi Arabic','Inter',system-ui,sans-serif;
  --mono:'JetBrains Mono',monospace;
  --glass:rgba(22,27,34,.65);--glass-blur:20px;
}
html,body{min-height:100vh;scroll-behavior:smooth}
body{background:var(--bg);background-image:radial-gradient(ellipse 80% 50% at 20% 0%,rgba(63,185,80,.06) 0%,transparent 50%),radial-gradient(ellipse 60% 40% at 80% 100%,rgba(88,166,255,.04) 0%,transparent 50%);color:var(--text);font-family:var(--font);font-size:14px;direction:rtl;line-height:1.6}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(63,185,80,.25);border-radius:10px}
::selection{background:rgba(63,185,80,.3);color:#fff}
@keyframes fadeInUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes dotPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(.7)}}
@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(12px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

/* ═══ LAYOUT ═══ */
.layout{display:flex;min-height:100vh;position:relative;z-index:1}

/* ═══ SIDEBAR ═══ */
.sidebar{width:220px;flex-shrink:0;position:fixed;right:0;top:0;bottom:0;background:var(--glass);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border-left:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;z-index:100}
@media(max-width:900px){.sidebar{display:none}}
.sidebar-header{padding:20px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:12px}
.sidebar-logo{width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,var(--green),var(--blue));display:flex;align-items:center;justify-content:center;font-size:20px}
.sidebar-brand{flex:1}.sidebar-title{font-size:14px;font-weight:800;color:var(--text)}.sidebar-ver{font-size:10px;color:var(--green);font-weight:700;letter-spacing:.5px}
.sidebar-nav{flex:1;padding:12px;overflow-y:auto}
.nav-section{font-size:10px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:10px 12px 4px}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:var(--radius-sm);cursor:pointer;transition:all .2s;color:var(--text2);font-size:13px;font-weight:600;margin-bottom:2px;border:1px solid transparent;text-decoration:none}
a.nav-item:hover,a.nav-item:focus{text-decoration:none}
.nav-item:hover{background:var(--green-bg);color:var(--green);border-color:rgba(63,185,80,.1)}
.nav-item.active{background:var(--green-bg);color:var(--green);border-color:rgba(63,185,80,.2)}
.nav-icon{font-size:15px;width:20px;text-align:center}
.sidebar-footer{padding:16px;border-top:1px solid var(--border)}
.live-badge{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:var(--radius-sm);background:var(--green-bg);border:1px solid rgba(63,185,80,.15);font-size:12px;font-weight:700;color:var(--green)}
.live-dot{width:8px;height:8px;border-radius:50%;background:var(--green);animation:dotPulse 2s ease-in-out infinite}

/* ═══ MAIN ═══ */
.main{flex:1;margin-right:220px;padding:20px 24px;min-width:0;max-width:1200px}
@media(max-width:900px){.main{margin-right:0;padding:16px}}

/* ═══ HEADER ═══ */
.main-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--border)}
.main-title{font-size:18px;font-weight:900;display:flex;align-items:center;gap:8px}
.main-actions{display:flex;gap:6px;flex-wrap:wrap}

/* ═══ BUTTONS ═══ */
.btn{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:var(--radius-sm);font-size:12px;font-weight:700;font-family:var(--font);cursor:pointer;border:1px solid rgba(255,255,255,.08);background:var(--glass);backdrop-filter:blur(10px);color:var(--text2);transition:all .25s cubic-bezier(.4,0,.2,1);white-space:nowrap;text-decoration:none}
.btn:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.25)}.btn:active{transform:translateY(0) scale(.97)}
.btn-green{border-color:rgba(63,185,80,.25);color:var(--green);background:var(--green-bg)}.btn-green:hover{background:rgba(63,185,80,.18);border-color:rgba(63,185,80,.45);box-shadow:0 4px 18px rgba(63,185,80,.15)}
.btn-red{border-color:rgba(248,81,73,.25);color:var(--red);background:var(--red-bg)}.btn-red:hover{background:rgba(248,81,73,.18);border-color:rgba(248,81,73,.45);box-shadow:0 4px 18px rgba(248,81,73,.15)}
.btn-blue{border-color:rgba(88,166,255,.25);color:var(--blue);background:var(--blue-bg)}.btn-blue:hover{background:rgba(88,166,255,.18);border-color:rgba(88,166,255,.45)}
.btn-purple{border-color:rgba(188,140,255,.25);color:var(--purple);background:var(--purple-bg)}.btn-purple:hover{background:rgba(188,140,255,.18);border-color:rgba(188,140,255,.45)}
.btn-amber{border-color:rgba(210,153,34,.25);color:var(--amber);background:var(--amber-bg)}.btn-amber:hover{background:rgba(210,153,34,.18);border-color:rgba(210,153,34,.45)}

/* ═══ ECO BANNER ═══ */
.eco-banner{display:flex;align-items:center;gap:14px;background:var(--amber-bg);border:1px solid rgba(210,153,34,.15);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px;backdrop-filter:blur(10px)}
.eco-icon{font-size:24px}.eco-text{flex:1}.eco-title{font-size:13px;font-weight:800;color:var(--amber)}.eco-desc{font-size:10px;color:rgba(245,158,11,.7);margin-top:2px}.eco-value{font-size:20px;font-weight:900;color:var(--amber);font-family:var(--mono)}

/* ═══ STATS GRID ═══ */
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}
@media(max-width:800px){.stats-grid{grid-template-columns:repeat(2,1fr)}}
.stat-card{background:var(--glass);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border:1px solid rgba(255,255,255,.08);border-radius:var(--radius);padding:14px 12px;position:relative;overflow:hidden;transition:all .25s}
.stat-card::before{content:'';position:absolute;top:0;right:0;width:3px;height:100%;border-radius:0 var(--radius) var(--radius) 0}
.stat-card:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
.stat-card:hover::before{height:130%}
.stat-card.green::before{background:var(--green)}.stat-card.blue::before{background:var(--blue)}.stat-card.purple::before{background:var(--purple)}.stat-card.amber::before{background:var(--amber)}
.stat-icon{font-size:20px;margin-bottom:6px}
.stat-value{font-size:22px;font-weight:900;font-family:var(--mono);line-height:1;margin-bottom:3px}
.stat-label{font-size:9px;color:var(--text3);font-weight:600;text-transform:uppercase;letter-spacing:.5px}

/* ═══ SERVER BAR ═══ */
.server-bar{display:grid;grid-template-columns:repeat(5,1fr);background:var(--glass);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border:1px solid rgba(255,255,255,.08);border-radius:var(--radius);overflow:hidden;margin-bottom:16px}
.server-bar-item{padding:12px 14px;border-left:1px solid var(--border);transition:background .2s}
.server-bar-item:last-child{border-left:none}
.server-bar-item:hover{background:rgba(255,255,255,.02)}
.server-bar-label{font-size:9px;color:var(--text3);font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px}
.server-bar-value{font-size:12px;font-weight:700;font-family:var(--mono)}

/* ═══ TPS PANEL ═══ */
.tps-panel{background:var(--glass);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border:1px solid rgba(255,255,255,.08);border-radius:var(--radius);padding:14px 16px;margin-bottom:16px}
.tps-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.tps-title{font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px}
.tps-legend{display:flex;align-items:center;gap:14px;font-size:10px;color:var(--text3)}

/* ═══ SECTION ═══ */
.section{margin-bottom:16px;padding:14px 16px;background:var(--glass);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border:1px solid rgba(255,255,255,.08);border-radius:var(--radius)}
.section-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid var(--border2)}
.section-title{font-size:14px;font-weight:800;display:flex;align-items:center;gap:6px}
.section-sub{font-size:10px;color:var(--text3);font-weight:500}

/* ═══ BOT CARDS ═══ */
.bots-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.bot-card{background:var(--surface2);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:var(--radius);padding:14px;transition:all .25s;position:relative;overflow:hidden}
.bot-card::after{content:'';position:absolute;bottom:0;left:0;right:0;height:2px;transition:opacity .3s;opacity:0}
.bot-card:hover{transform:translateY(-2px);box-shadow:var(--shadow);border-color:rgba(255,255,255,.08)}.bot-card:hover::after{opacity:1}
.bot-card.online{border-color:rgba(16,185,129,.12)}.bot-card.online::after{background:linear-gradient(90deg,var(--green),var(--cyan));opacity:1}
.bot-card.sleeping{border-color:rgba(139,92,246,.12)}.bot-card.sleeping::after{background:linear-gradient(90deg,var(--purple),var(--blue));opacity:1}
.bot-card.connecting::after{background:linear-gradient(90deg,var(--amber),var(--red));opacity:1;animation:shimmer 2s linear infinite;background-size:200% 100%}
.bot-card.offline{border-color:rgba(239,68,68,.08)}.bot-card.offline::after{background:var(--red);opacity:.4}
.bot-header{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.bot-avatar{width:38px;height:38px;border-radius:8px;flex-shrink:0;background:var(--surface3);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:20px;transition:all .25s}
.bot-card:hover .bot-avatar{transform:scale(1.05)}
.bot-info{flex:1;min-width:0}.bot-name{font-size:13px;font-weight:800}.bot-role{font-size:10px;color:var(--text3);margin-top:1px}
.bot-status-badge{font-size:9px;font-weight:700;padding:2px 7px;border-radius:10px;white-space:nowrap}
.bot-tags{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}
.tag{font-size:9px;padding:2px 6px;border-radius:var(--radius-xs);font-weight:700;border:1px solid var(--border);color:var(--text2)}
.bot-stats{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px}
.bot-stat{background:rgba(255,255,255,.03);border-radius:var(--radius-xs);padding:6px 8px;border:1px solid var(--border2)}
.bot-stat-lbl{font-size:8px;color:var(--text3);font-weight:600;display:block;margin-bottom:1px}
.bot-stat-val{font-size:11px;font-weight:700;font-family:var(--mono)}
.bot-pos{display:flex;align-items:center;gap:5px;background:var(--cyan-bg);border:1px solid rgba(6,182,212,.1);border-radius:var(--radius-xs);padding:5px 8px;margin-bottom:6px;font-size:10px;color:var(--cyan);font-family:var(--mono);font-weight:600}
.bot-btns{display:flex;gap:4px}
.bot-btn{flex:1;padding:6px;border-radius:var(--radius-xs);font-size:11px;cursor:pointer;border:1px solid var(--border);background:var(--surface3);color:var(--text3);transition:all .2s;text-align:center;font-family:var(--font);font-weight:600}
.bot-btn:hover{transform:translateY(-1px);box-shadow:0 3px 8px rgba(0,0,0,.2)}.bot-btn:active{transform:scale(.95)}
.bot-btn.red:hover{border-color:rgba(248,81,73,.4);color:var(--red);background:var(--red-bg)}
.bot-btn.green:hover{border-color:rgba(63,185,80,.4);color:var(--green);background:var(--green-bg)}
.bot-btn.gold:hover{border-color:rgba(210,153,34,.4);color:var(--amber);background:var(--amber-bg)}
.bot-btn.purple:hover{border-color:rgba(188,140,255,.4);color:var(--purple);background:var(--purple-bg)}

/* ═══ TABLE ═══ */
.table-wrap{background:rgba(0,0,0,.15);border:1px solid var(--border);border-radius:var(--radius-sm);overflow:hidden}
.table-wrap table{width:100%;border-collapse:collapse}
.table-wrap th{text-align:right;padding:8px 12px;font-size:9px;text-transform:uppercase;letter-spacing:.5px;color:var(--text3);font-weight:700;background:rgba(255,255,255,.03);border-bottom:1px solid var(--border)}
.table-wrap td{padding:8px 12px;border-bottom:1px solid var(--border2);font-size:12px}
.table-wrap tr:last-child td{border-bottom:none}
.table-wrap tr:hover td{background:rgba(63,185,80,.02)}
.cat-badge{font-size:9px;padding:2px 6px;border-radius:var(--radius-xs);font-weight:700;display:inline-block}

/* ═══ EVENTS ═══ */
.events-panel{background:rgba(0,0,0,.15);border:1px solid var(--border);border-radius:var(--radius-sm);padding:4px;max-height:240px;overflow-y:auto}
.ev-row{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:var(--radius-xs);font-size:11px;transition:background .15s}
.ev-row:hover{background:rgba(255,255,255,.02)}
.ev-time{font-size:9px;color:var(--text3);font-family:var(--mono);white-space:nowrap;margin-right:auto}

/* ═══ CHAT ═══ */
.chat-box{background:rgba(0,0,0,.15);border:1px solid var(--border);border-radius:var(--radius-sm);padding:12px 14px}
.chat-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.chat-select,.chat-input{background:rgba(255,255,255,.04);border:1px solid var(--border);color:var(--text);border-radius:var(--radius-xs);padding:8px 10px;font-family:var(--font);font-size:12px;outline:none;transition:all .2s}
.chat-input{flex:1;min-width:160px}
.chat-input:focus,.chat-select:focus{border-color:var(--green);box-shadow:0 0 0 2px rgba(63,185,80,.1)}
.chat-send{background:var(--green-bg);border:1px solid rgba(63,185,80,.25);color:var(--green);border-radius:var(--radius-xs);padding:8px 18px;font-size:12px;font-weight:700;font-family:var(--font);cursor:pointer;transition:all .2s}
.chat-send:hover{transform:translateY(-1px);box-shadow:0 3px 12px rgba(63,185,80,.12)}

/* ═══ TOAST ═══ */
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(16px);background:var(--glass);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1);border-radius:var(--radius);padding:12px 24px;font-size:13px;font-weight:700;opacity:0;transition:all .3s;pointer-events:none;z-index:9999;max-width:380px;text-align:center;box-shadow:0 10px 36px rgba(0,0,0,.4)}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0);animation:toastIn .3s both}
.toast.ok{border-color:rgba(63,185,80,.4);color:var(--green)}
.toast.err{border-color:rgba(248,81,73,.4);color:var(--red)}
.toast.info{border-color:rgba(88,166,255,.4);color:var(--blue)}
.empty-state{text-align:center;color:var(--text3);padding:28px;font-size:13px}
.footer{text-align:center;color:var(--text3);font-size:11px;padding:20px 0 8px;opacity:.4}
</style>
</head>
<body>
<div class="layout">
<aside class="sidebar">
  <div class="sidebar-header">
    <div class="sidebar-logo">⛏️</div>
    <div class="sidebar-brand">
      <div class="sidebar-title">Sayed Bot</div>
      <div class="sidebar-ver">v23.0 ULTIMATE</div>
    </div>
  </div>
  <nav class="sidebar-nav">
    <div class="nav-section">الرئيسية</div>
    <a class="nav-item active" href="#sec-top" onclick="navTo(event,this,'sec-top')"><span class="nav-icon">📊</span>لوحة التحكم</a>
    <a class="nav-item" href="#sec-bots" onclick="navTo(event,this,'sec-bots')"><span class="nav-icon">🤖</span>البوتات</a>
    <a class="nav-item" href="#sec-plugins" onclick="navTo(event,this,'sec-plugins')"><span class="nav-icon">🔌</span>البلاجن</a>
    <a class="nav-item" href="#sec-players" onclick="navTo(event,this,'sec-players')"><span class="nav-icon">👥</span>اللاعبين</a>
    <a class="nav-item" href="#sec-events" onclick="navTo(event,this,'sec-events')"><span class="nav-icon">📋</span>الأحداث</a>
    <div class="nav-section">الإدارة</div>
    <a class="nav-item" href="#sec-aternos" onclick="navTo(event,this,'sec-aternos')"><span class="nav-icon">🌐</span>Aternos</a>
    <a class="nav-item" href="#sec-recovery" onclick="navTo(event,this,'sec-recovery')"><span class="nav-icon">🔧</span>التعافي</a>
    <a class="nav-item" href="/features"><span class="nav-icon">🎯</span>الميزات</a>
    <a class="nav-item" href="#sec-conn" onclick="navTo(event,this,'sec-conn')"><span class="nav-icon">🔗</span>الاتصال</a>
    <div class="nav-section">الإعدادات</div>
    <a class="nav-item" href="/setup"><span class="nav-icon">⚙️</span>الإعداد</a>
  </nav>
  <div class="sidebar-footer">
    <div class="live-badge">
      <span class="live-dot" id="liveDot"></span>
      <span id="navSt">${online}/${team.length} متصل</span>
    </div>
  </div>
</aside>

<main class="main" id="sec-top">

<div class="main-header">
  <h1 class="main-title">📊 لوحة التحكم</h1>
  <div class="main-actions">
    <button class="btn btn-green" onclick="location.reload()">🔄 تحديث</button>
    <button class="btn btn-amber" onclick="ctrlAll('restart')">⚡ إعادة الكل</button>
    <button class="btn btn-red" onclick="ctrlAll('stop')">�� إيقاف</button>
    <button class="btn btn-purple" onclick="forceScan()">🔍 فحص</button>
    <button class="btn btn-blue" onclick="startAternos()" id="aternosBtn">🔔 Aternos</button>
  </div>
</div>

${ecoMode?`<div class="eco-banner"><span class="eco-icon">🌿</span><div class="eco-text"><div class="eco-title">ECO MODE مفعّل</div><div class="eco-desc">TPS منخفض — البوتات أوقفت المشي والحفر تلقائياً</div></div><div class="eco-value">${tpsLabel}</div></div>`:''}

<div class="stats-grid">
  <div class="stat-card green"><div class="stat-icon">🤖</div><div class="stat-value" style="color:${online>0?'var(--green)':'var(--red)'}">${online}/${team.length}</div><div class="stat-label">بوتات متصلة</div></div>
  <div class="stat-card blue"><div class="stat-icon">⚡</div><div class="stat-value" data-tps style="color:${tpsColor}">${tpsLabel}</div><div class="stat-label">TPS السيرفر</div></div>
  <div class="stat-card purple"><div class="stat-icon">🔌</div><div class="stat-value" style="color:var(--purple)">${plugCount}</div><div class="stat-label">بلاجن مكتشفة</div></div>
  <div class="stat-card amber"><div class="stat-icon">👥</div><div class="stat-value" style="color:var(--cyan)">${playerRegistry.size}</div><div class="stat-label">لاعبين مسجّلين</div></div>
</div>

<div id="serverStatusBar" style="display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:var(--radius);background:${online>0?'rgba(63,185,80,.08)':'rgba(248,81,73,.08)'};border:1px solid ${online>0?'rgba(63,185,80,.2)':'rgba(248,81,73,.2)'};margin-bottom:16px;transition:all .3s">
  <span style="width:10px;height:10px;border-radius:50%;background:${online>0?'#3fb950':'#f85149'};box-shadow:0 0 8px ${online>0?'rgba(63,185,80,.5)':'rgba(248,81,73,.5)'};flex-shrink:0"></span>
  <span style="font-size:13px;font-weight:600;color:${online>0?'var(--green)':'var(--red)'}">${online>0?'🟢 السيرفر شغال':'🔴 السيرفر متوقف'}</span>
  <span style="font-size:11px;color:var(--text3);margin-right:auto" id="serverUptimeText">${procUp}</span>
</div>

<div class="server-bar">
  <div class="server-bar-item"><div class="server-bar-label">🌐 العنوان</div><div class="server-bar-value">${CFG.host}</div></div>
  <div class="server-bar-item"><div class="server-bar-label">🔌 البورت</div><div class="server-bar-value">${CFG.port}</div></div>
  <div class="server-bar-item"><div class="server-bar-label">🎮 الإصدار</div><div class="server-bar-value">${CFG.version==='auto'?`تلقائي (${autoVersion||'?'})`:CFG.version}</div></div>
  <div class="server-bar-item"><div class="server-bar-label">⚡ TPS</div><div class="server-bar-value" data-tps style="color:${tpsColor}">${tpsLabel}</div></div>
  <div class="server-bar-item"><div class="server-bar-label">🕐 تشغيل</div><div class="server-bar-value" style="color:var(--amber)">${procUp}</div></div>
</div>

<div class="tps-panel">
  <div class="tps-header">
    <div class="tps-title">📈 سجل أداء السيرفر</div>
    <div class="tps-legend"><span>● <span style="color:${tpsColor}">TPS</span></span><span style="color:var(--text3)">${performanceData.history.length} قراءة</span></div>
  </div>
  ${tpsSparkline()}
</div>

<div class="section" id="sec-bots">
  <div class="section-header"><h2 class="section-title">🤖 البوتات</h2><span class="section-sub">تحديث كل 15 ثانية</span></div>
  <div class="bots-grid">${botCards}</div>
</div>

<div class="section" id="sec-plugins">
  <div class="section-header"><h2 class="section-title">🔌 البلاجن المكتشفة</h2><div style="display:flex;gap:8px;align-items:center"><span class="section-sub">${plugCount} بلاجن</span><button class="btn btn-purple" onclick="forceScan()" style="padding:4px 10px;font-size:11px">🔍 فحص</button></div></div>
  <div class="table-wrap"><table><thead><tr><th>الاسم</th><th>التصنيف</th><th>الوصف</th></tr></thead><tbody>${detectedPlugins.slice(0,30).map(p=>{const cc={performance:'#10b981',protection:'#3b82f6',utility:'#8b5cf6',security:'#f59e0b',admin:'#ec4899',economy:'#06b6d4',afk:'#10b981',misc:'#64748b'}[p.cat]||'#64748b';return `<tr><td><strong>${p.name}</strong></td><td><span class="cat-badge" style="background:${cc}18;color:${cc};border:1px solid ${cc}40">${p.cat}</span></td><td style="color:var(--text3);font-size:12px">${p.desc}</td></tr>`}).join('')||'<tr><td colspan="3" style="text-align:center;color:var(--text3);padding:20px">لم يُكتشف أي بلاجن بعد</td></tr>'}</tbody></table></div>
</div>

<div class="section" id="sec-players">
  <div class="section-header"><h2 class="section-title">👥 سجل اللاعبين</h2><span class="section-sub">${playerRegistry.size} لاعب</span></div>
  <div class="table-wrap">${playerRegistry.size>0?`<table><thead><tr><th>اللاعب</th><th>أول ظهور</th><th>آخر ظهور</th><th>الزيارات</th><th>الحالة</th></tr></thead><tbody>${[...playerRegistry.entries()].slice(0,25).map(([name,p])=>{const isOn=p.joinedAt!==null;return `<tr><td><strong>${name}</strong></td><td style="color:var(--text3);font-family:var(--mono);font-size:12px">${p.firstSeen?p.firstSeen.slice(0,16):'—'}</td><td style="color:var(--text3);font-family:var(--mono);font-size:12px">${p.lastSeen?p.lastSeen.slice(0,16):'—'}</td><td style="color:var(--cyan);font-weight:700;font-family:var(--mono)">${p.visits}</td><td>${isOn?'<span style="color:var(--green);font-size:11px;font-weight:700">● متصل</span>':'<span style="color:var(--text3);font-size:11px">○ غير متصل</span>'}</td></tr>`}).join('')}</tbody></table>`:`<div class="empty-state">لم يُرصد أي لاعب بعد</div>`}</div>
</div>

<div class="section" id="sec-events">
  <div class="section-header"><h2 class="section-title">📋 سجل الأحداث</h2></div>
  <div class="events-panel" id="evbox">${eventRows}</div>
</div>

<div class="section" id="sec-chat">
  <div class="section-header"><h2 class="section-title">💬 إرسال رسالة</h2><span class="section-sub">عبر أي بوت متصل</span></div>
  <div class="chat-box"><div class="chat-row">
    <select id="chatBotId" class="chat-select">${team.map((s,i)=>`<option value="${i}">${s.emoji} ${s.username}${s.connected?' ✅':' ❌'}</option>`).join('')}</select>
    <input id="chatMsg" class="chat-input" type="text" placeholder="اكتب رسالة..." dir="auto" onkeydown="if(event.key==='Enter')sendChatMsg()">
    <button class="chat-send" onclick="sendChatMsg()">📤 إرسال</button>
  </div></div>
</div>

<div class="section" id="sec-aternos">
  <div class="section-header"><h2 class="section-title">🌐 حالة Aternos</h2><div style="display:flex;gap:8px;align-items:center"><span class="section-sub" id="aternosStatusText">جاري الفحص...</span><button class="btn btn-green" onclick="refreshAternosStatus()" style="padding:4px 10px;font-size:11px">🔄 تحديث</button></div></div>
  <div class="table-wrap"><table><thead><tr><th>المعلومة</th><th>القيمة</th></tr></thead><tbody>
    <tr><td>📊 الحالة</td><td id="ats-status" style="font-weight:700">—</td></tr>
    <tr><td>📍 موقع السيرفر</td><td id="ats-host" style="direction:ltr;font-family:var(--mono)">${CFG.host}:${CFG.port}</td></tr>
    <tr><td>👥 اللاعبون</td><td id="ats-players">—</td></tr>
    <tr><td>⏳ الطابور</td><td id="ats-queue">—</td></tr>
    <tr><td>💾 الذاكرة</td><td id="ats-ram">—</td></tr>
    <tr><td>🕐 آخر فحص</td><td id="ats-lastCheck" style="font-family:var(--mono);font-size:12px">—</td></tr>
  </tbody></table>
  <div style="padding:12px 14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-green" onclick="aternosAction('start')">🚀 تشغيل السيرفر</button><button class="btn btn-red" onclick="aternosAction('stop')">⏹ إيقاف السيرفر</button></div>
  </div>
</div>

<div class="section" id="sec-recovery">
  <div class="section-header"><h2 class="section-title">🔧 التعافي التلقائي</h2><span class="section-sub">Self-Healing</span></div>
  <div class="table-wrap"><table><thead><tr><th>المعلومة</th><th>القيمة</th></tr></thead><tbody>
    <tr><td>🔄 الحالة</td><td id="rec-state" style="font-weight:700">—</td></tr>
    <tr><td>🔢 المحاولات</td><td id="rec-attempts">—</td></tr>
    <tr><td>⏱️ آخر تعافي</td><td id="rec-lastRecovery" style="font-family:var(--mono);font-size:12px">—</td></tr>
    <tr><td>📋 السجل</td><td id="rec-log" style="font-size:12px">—</td></tr>
  </tbody></table>
  <div style="padding:12px 14px"><button class="btn btn-amber" onclick="resetRecovery()">🔄 إعادة تعيين</button></div>
  </div>
</div>

<div class="section" id="sec-optimizer">
  <div class="section-header"><h2 class="section-title">⚡ تحسين السيرفر</h2><span class="section-sub">Server Optimizer — تحسين تلقائي حسب الحالة</span></div>
  <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
    <div class="stat-card" id="opt-mode-card" style="border-left:3px solid var(--green)"><div class="stat-icon" id="opt-mode-icon">🟢</div><div class="stat-value" style="font-size:16px" id="opt-mode-text">طبيعي</div><div class="stat-label">الوضع الحالي</div></div>
    <div class="stat-card blue"><div class="stat-icon">📊</div><div class="stat-value" style="color:var(--cyan)" id="opt-tps">20</div><div class="stat-label">TPS</div></div>
    <div class="stat-card purple"><div class="stat-icon">💾</div><div class="stat-value" style="color:var(--purple)" id="opt-ram">50%</div><div class="stat-label">RAM</div></div>
    <div class="stat-card amber"><div class="stat-icon">🤖</div><div class="stat-value" style="color:var(--amber)" id="opt-bots">0</div><div class="stat-label">بوتات متصلة</div></div>
  </div>
  <div class="table-wrap" style="margin-top:10px"><table><thead><tr><th>المعلومة</th><th>القيمة</th></tr></thead><tbody>
    <tr><td>⏱️ مدة الوضع</td><td id="opt-uptime" style="font-family:var(--mono);font-size:12px">—</td></tr>
    <tr><td>🔄 تغييرات الوضع</td><td id="opt-changes">0</td></tr>
    <tr><td>📊 TPS المتوسط</td><td id="opt-avg-tps">20</td></tr>
    <tr><td>📊 أسوأ TPS</td><td id="opt-worst-tps" style="color:var(--red)">20</td></tr>
    <tr><td>📊 RAM المتوسط</td><td id="opt-avg-ram">50%</td></tr>
    <tr><td>📊 أسوأ RAM</td><td id="opt-worst-ram" style="color:var(--red)">50%</td></tr>
  </tbody></table>
  <div style="padding:12px 14px;display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn btn-green" onclick="setOptimizerMode('normal')">🟢 طبيعي</button>
    <button class="btn btn-amber" onclick="setOptimizerMode('moderate')">🟡 متوسط</button>
    <button class="btn btn-red" onclick="setOptimizerMode('critical')">🔴 حرج</button>
    <button class="btn btn-purple" onclick="forceOptimize()">🔧 تحسين إجباري</button>
  </div>
  </div>
</div>

<div class="section" id="sec-features">
  <div class="section-header"><h2 class="section-title">🎯 الميزات</h2><div style="display:flex;gap:6px;align-items:center"><span class="section-sub" id="featStats">جاري التحميل...</span><a href="/features" class="btn btn-purple" style="padding:4px 10px;font-size:10px;text-decoration:none">⚙️ إدارة الميزات</a></div></div>
  <div id="featuresGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px"><div class="empty-state">جاري تحميل الميزات...</div></div>
</div>

<div class="section" id="sec-conn">
  <div class="section-header"><h2 class="section-title">🔗 إحصائيات الاتصال</h2></div>
  <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat-card blue"><div class="stat-icon">🌐</div><div class="stat-value" style="color:var(--cyan)" id="conn-dns">0</div><div class="stat-label">DNS Cache</div></div>
    <div class="stat-card purple"><div class="stat-icon">📦</div><div class="stat-value" style="color:var(--purple)" id="conn-ver">0</div><div class="stat-label">Version Cache</div></div>
    <div class="stat-card amber"><div class="stat-icon">🔐</div><div class="stat-value" style="color:var(--amber)" id="conn-sec">—</div><div class="stat-label">الأمان</div></div>
  </div>
</div>

<div class="footer" style="margin-top:8px">⛏️ Sayed Bot Team v23.0 — Ultimate Edition — تحديث تلقائي كل 15 ثانية</div>
</main>
</div>
<div class="toast" id="toast"></div>

<script>
  let _liveTimer=null;
  let _sr=setTimeout(()=>location.reload(),90000);
  function resetSR(){clearTimeout(_sr);_sr=setTimeout(()=>location.reload(),90000)}

  // Sidebar navigation
  function navTo(e,el,id){
    e.preventDefault();
    const sec=document.getElementById(id);
    if(sec)sec.scrollIntoView({behavior:'smooth',block:'start'});
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
    el.classList.add('active');
  }

  async function liveUpdate(){
    try{
      const r=await fetch('/api/status');
      if(!r.ok)return;
      const d=await r.json();
      resetSR();
      // nav status
      const online=d.online??0,total=d.bots?.length??0;
      const navSt=document.getElementById('navSt');
      if(navSt)navSt.textContent=\`\${online}/\${total} متصل\`;
      const navLive=document.getElementById('navLive');
      if(navLive){
        navLive.style.color=online>0?'#34d399':'#f87171';
        navLive.style.borderColor=online>0?'rgba(52,211,153,.2)':'rgba(248,113,113,.2)';
        navLive.style.background=online>0?'rgba(52,211,153,.07)':'rgba(248,113,113,.06)';
      }
      // server status bar
      const sb=document.getElementById('serverStatusBar');
      if(sb){
        sb.style.background=online>0?'rgba(63,185,80,.08)':'rgba(248,81,73,.08)';
        sb.style.borderColor=online>0?'rgba(63,185,80,.2)':'rgba(248,81,73,.2)';
        const dot=sb.querySelector('span:first-child');
        if(dot){dot.style.background=online>0?'#3fb950':'#f85149';dot.style.boxShadow='0 0 8px '+(online>0?'rgba(63,185,80,.5)':'rgba(248,81,73,.5)');}
        const lbl=sb.querySelector('span:nth-child(2)');
        if(lbl){lbl.textContent=online>0?'🟢 السيرفر شغال':'🔴 السيرفر متوقف';lbl.style.color=online>0?'var(--green)':'var(--red)';}
      }
      // bot stats
      if(Array.isArray(d.bots)){
        d.bots.forEach(s=>{
          const pingEl=document.getElementById('ping-'+s.id);
          if(pingEl&&s.avgPing!=null)pingEl.textContent=s.avgPing+'ms';
          const posEl=document.getElementById('pos-'+s.id);
          if(posEl)posEl.textContent=s.position?\`\${s.position.x}, \${s.position.y}, \${s.position.z}\`:'—';
          const stEl=document.getElementById('state-'+s.id);
          if(stEl)stEl.textContent=s.state||'—';
          const upEl=document.getElementById('uptime-'+s.id);
          if(upEl&&s.uptime!=null){
            const h=Math.floor(s.uptime/3600),m=Math.floor((s.uptime%3600)/60),sc=s.uptime%60;
            upEl.textContent=\`\${h}h \${m}m \${sc}s\`;
          }
        });
      }
      // TPS
      const tps=d.performance?.tps;
      if(tps!=null){
        const c=tps>=18?'#34d399':tps>=14?'#fbbf24':'#f87171';
        document.querySelectorAll('[data-tps]').forEach(el=>{el.textContent=tps.toFixed(1)+' TPS';el.style.color=c});
      }
      // events
      if(Array.isArray(d.events)&&d.events.length){
        const evbox=document.getElementById('evbox');
        if(evbox){
          const tc={connect:'#34d399',disconnect:'#5a7fa8',kick:'#f87171',
            plugin:'#a78bfa',perf:'#fbbf24',op:'#fbbf24',chat:'#22d3ee',
            sleep:'#a78bfa',info:'#93c5fd',session:'#7f9cc0'};
          evbox.innerHTML=d.events.slice(0,20).map(e=>
            \`<div class="ev-row"><span style="color:\${tc[e.type]||'#7f9cc0'}">\${e.msg}</span><span class="ev-time">\${e.time.slice(11,19)}</span></div>\`
          ).join('');
        }
      }
      // aternos btn
      const ab=document.getElementById('aternosBtn');
      if(ab){
        ab.textContent=d.aternosRunning?'⏳ Aternos...':'🔔 Aternos';
        ab.disabled=!!d.aternosRunning;
      }
    }catch(_){}
  }

  _liveTimer=setInterval(liveUpdate,15000);

  // v19.0: تحديث الأقسام الجديدة كل 15 ثانية
  setInterval(()=>{
    refreshAternosStatus();
    refreshRecovery();
    refreshConnStats();
    refreshOptimizer();
  },15000);

  // v19.0: تحميل الميزات عند فتح الصفحة
  loadFeatures();
  refreshAternosStatus();
  refreshRecovery();
  refreshConnStats();
  refreshOptimizer();

  async function botCmd(id,cmd){
    try{
      const r=await fetch('/api/cmd',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({botId:parseInt(id),cmd})});
      const d=await r.json();
      showToast(d.ok?'✅ '+d.msg:'❌ '+(d.error||'خطأ'),d.ok?'ok':'err');
      setTimeout(liveUpdate,1000);
    }catch(e){showToast('❌ فشل الاتصال','err')}
  }

  async function ctrlAll(action){
    try{
      await fetch('/api/control',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action})});
      showToast(action==='stop'?'⏹ تم إيقاف الكل':'🔄 جاري إعادة تشغيل الكل','ok');
      setTimeout(liveUpdate,2000);
    }catch(e){showToast('❌ فشل','err')}
  }

  async function grantOp(id){
    try{
      const r=await fetch('/api/grant-op',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({botId:parseInt(id)})});
      const d=await r.json();
      showToast(d.ok?'👑 '+d.msg:'❌ '+(d.error||'خطأ'),d.ok?'ok':'err');
    }catch(e){showToast('❌ فشل','err')}
  }

  async function forceScan(){
    try{
      const r=await fetch('/api/force-scan',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      const d=await r.json();
      showToast(d.ok?'🔍 '+d.msg:'❌ '+(d.error||'خطأ'),d.ok?'ok':'err');
    }catch(e){showToast('❌ فشل','err')}
  }

  async function sendChatMsg(){
    const botId=document.getElementById('chatBotId')?.value??0;
    const msg=document.getElementById('chatMsg')?.value?.trim();
    if(!msg){showToast('⚠️ الرسالة فارغة','err');return}
    try{
      const r=await fetch('/api/send-chat',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({botId:parseInt(botId),msg})});
      const d=await r.json();
      if(d.ok){showToast('✅ '+d.msg,'ok');const i=document.getElementById('chatMsg');if(i)i.value='';}
      else showToast('❌ '+(d.error||'خطأ'),'err');
    }catch(e){showToast('❌ فشل','err')}
  }

  async function startAternos(){
    showToast('🔔 السيرفر متوقف! افتح aternos.org وشغّله يدوياً','info');
    try{await fetch('/api/aternos-start',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});}catch(_){}
    setTimeout(()=>{window.open('https://aternos.org/server/','_blank');},500);
  }

  // ══ v19.0: ATERNOS STATUS ══
  async function refreshAternosStatus(){
    try{
      const r=await fetch('/api/aternos/status');
      const d=await r.json();
      if(d.ok){
        var st=d.status||'unknown';
        var stEl=document.getElementById('ats-status');
        if(stEl){
          var stMap={online:'🟢 Online',offline:'🔴 Offline',starting:'🟡 Starting',loading:'🟡 Loading',stopping:'🔴 Stopping',unknown:'⚪ Unknown'};
          stEl.textContent=stMap[st]||st;
          stEl.style.color=st==='online'?'#34d399':st==='offline'?'#f87171':st==='starting'||st==='loading'?'#fbbf24':'#64748b';
        }
        var pl=document.getElementById('ats-players');
        if(pl&&d.info)pl.textContent=(d.info.players||0)+'/'+(d.info.maxPlayers||0);
        var q=document.getElementById('ats-queue');
        if(q)q.textContent=d.queue>0?'#'+d.queue:'لا يوجد';
        var rm=document.getElementById('ats-ram');
        if(rm&&d.info)rm.textContent=d.info.ram?d.info.ram+'MB':'—';
        var lc=document.getElementById('ats-lastCheck');
        if(lc&&d.lastCheck)lc.textContent=new Date(d.lastCheck).toLocaleTimeString('ar');
        var stxt=document.getElementById('aternosStatusText');
        if(stxt)stxt.textContent='الحالة: '+st;
      }
    }catch(_){}
  }

  async function aternosAction(action){
    try{
      showToast(action==='start'?'🚀 جاري تشغيل السيرفر...':'⏹ جاري إيقاف السيرفر...','info');
      const r=await fetch('/api/aternos/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      const d=await r.json();
      showToast(d.ok?(d.msg||'✅ نجح!'):'❌ '+(d.error||'فشل'),d.ok?'ok':'err');
      setTimeout(refreshAternosStatus,3000);
    }catch(e){showToast('❌ فشل الاتصال','err')}
  }

  // ══ v19.0: AUTO RECOVERY ══
  async function refreshRecovery(){
    try{
      const r=await fetch('/api/recovery/status');
      const d=await r.json();
      if(d.ok){
        var stEl=document.getElementById('rec-state');
        if(stEl){
          stEl.textContent=d.state||'—';
          stEl.style.color=d.state==='ONLINE'?'#34d399':d.state==='FAILED'?'#f87171':d.state==='RECOVERING'?'#fbbf24':'#64748b';
        }
        var at=document.getElementById('rec-attempts');
        if(at)at.textContent=(d.attempts||0)+'/'+(d.maxAttempts||5);
        var lr=document.getElementById('rec-lastRecovery');
        if(lr)lr.textContent=d.lastRecovery?new Date(d.lastRecovery).toLocaleTimeString('ar'):'—';
        var lg=document.getElementById('rec-log');
        if(lg&&d.recoveryLog){
          lg.innerHTML=d.recoveryLog.slice(-3).map(function(e){return '<div style="color:#94a3b8;padding:2px 0">'+(e.time?e.time.slice(11,19):'')+' — '+e.reason+' (#'+e.attempt+')</div>'}).join('')||'—';
        }
      }
    }catch(_){}
  }

  async function resetRecovery(){
    try{
      await fetch('/api/recovery/reset',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      showToast('✅ تم إعادة تعيين التعافي','ok');
      refreshRecovery();
    }catch(e){showToast('❌ فشل','err')}
  }

  // ══ v24.0: SERVER OPTIMIZER ══
  async function refreshOptimizer(){
    try{
      const r=await fetch('/api/optimizer');
      const d=await r.json();
      if(d.ok){
        // الوضع الحالي
        var modeEl=document.getElementById('opt-mode-card');
        var modeIcon=document.getElementById('opt-mode-icon');
        var modeText=document.getElementById('opt-mode-text');
        if(modeEl){
          var modeColors={critical:'#f87171',moderate:'#fbbf24',normal:'#34d399'};
          var modeIcons={critical:'🔴',moderate:'🟡',normal:'🟢'};
          var modeLabels={critical:'حرج',moderate:'متوسط',normal:'طبيعي'};
          modeEl.style.borderLeftColor=modeColors[d.currentMode]||'#34d399';
          if(modeIcon)modeIcon.textContent=modeIcons[d.currentMode]||'🟢';
          if(modeText){modeText.textContent=modeLabels[d.currentMode]||'طبيعي';modeText.style.color=modeColors[d.currentMode]||'#34d399';}
        }
        // المقاييس
        var tpsEl=document.getElementById('opt-tps');
        if(tpsEl){tpsEl.textContent=d.metrics?d.metrics.tps:'—';tpsEl.style.color=(d.metrics&&d.metrics.tps<16)?'#f87171':'#34d399';}
        var ramEl=document.getElementById('opt-ram');
        if(ramEl){ramEl.textContent=d.metrics?(d.metrics.ram+'%'):'—';ramEl.style.color=(d.metrics&&d.metrics.ram>80)?'#f87171':'#a78bfa';}
        var botsEl=document.getElementById('opt-bots');
        if(botsEl)botsEl.textContent=d.connectedBots||0;
        // الإحصائيات
        var upEl=document.getElementById('opt-uptime');
        if(upEl)upEl.textContent=d.modeUptimeMin?(d.modeUptimeMin+' دقيقة'):'—';
        var chEl=document.getElementById('opt-changes');
        if(chEl)chEl.textContent=d.stats?d.stats.modeChanges:0;
        var avgTps=document.getElementById('opt-avg-tps');
        if(avgTps)avgTps.textContent=d.stats?d.stats.avgTps.toFixed(1):'20';
        var worstTps=document.getElementById('opt-worst-tps');
        if(worstTps)worstTps.textContent=d.stats?d.stats.worstTps:'20';
        var avgRam=document.getElementById('opt-avg-ram');
        if(avgRam)avgRam.textContent=d.stats?(d.stats.avgRam.toFixed(1)+'%'):'50%';
        var worstRam=document.getElementById('opt-worst-ram');
        if(worstRam)worstRam.textContent=d.stats?(d.stats.worstRam+'%'):'50%';
      }
    }catch(_){}
  }

  async function setOptimizerMode(mode){
    try{
      showToast('🔄 جاري تغيير الوضع إلى '+mode+'...','info');
      const r=await fetch('/api/optimizer/mode',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode})});
      const d=await r.json();
      showToast(d.ok?(d.msg||'✅ نجح!'):'❌ '+(d.error||'فشل'),d.ok?'ok':'err');
      setTimeout(refreshOptimizer,1000);
    }catch(e){showToast('❌ فشل','err')}
  }

  async function forceOptimize(){
    try{
      showToast('🔧 جاري التحسين الإجباري...','info');
      const r=await fetch('/api/optimizer/force',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      const d=await r.json();
      showToast(d.ok?(d.msg||'✅ نجح!'):'❌ '+(d.error||'فشل'),d.ok?'ok':'err');
      setTimeout(refreshOptimizer,1000);
    }catch(e){showToast('❌ فشل','err')}
  }

  // ══ v19.0: FEATURES ══
  let _featuresData=null;
  let _featFilter='all';

  async function loadFeatures(){
    try{
      const r=await fetch('/api/features');
      const d=await r.json();
      if(d.ok){
        _featuresData=d;
        var stats=document.getElementById('featStats');
        if(stats)stats.textContent=(d.stats?d.stats.enabled:0)+'/'+(d.stats?d.stats.total:0)+' مفعلة — '+(d.activePreset||'custom');
        var catFilter=document.getElementById('featCategoryFilter');
        if(catFilter&&d.categories){
          catFilter.innerHTML='<option value="all">الكل</option>'+
            d.categories.map(function(c){return '<option value="'+c.id+'">'+c.name+'</option>'}).join('');
        }
        var presetSel=document.getElementById('featPresetSelect');
        if(presetSel&&d.presets){
          presetSel.innerHTML='<option value="">اختر Preset...</option>'+
            d.presets.map(function(p){return '<option value="'+p.id+'">'+p.name+'</option>'}).join('');
        }
        renderFeatures();
      }
    }catch(_){}
  }

  function filterFeatures(){
    _featFilter=document.getElementById('featCategoryFilter')?.value||'all';
    renderFeatures();
  }

  function renderFeatures(){
    if(!_featuresData)return;
    var grid=document.getElementById('featuresGrid');
    if(!grid)return;
    var feats=_featuresData.features||[];
    if(_featFilter!=='all')feats=feats.filter(function(f){return f.category===_featFilter});
    // FIX: categories comes as array from API, convert to map
    var catsArr=_featuresData.categories||[];
    var cats={};
    if(Array.isArray(catsArr)){
      catsArr.forEach(function(c){cats[c.id]=c;});
    }else{cats=catsArr;}
    if(!feats.length){grid.innerHTML='<div style="text-align:center;color:var(--text3);padding:24px;grid-column:1/-1">لا توجد ميزات حالياً</div>';return;}
    grid.innerHTML=feats.map(function(f){
      var cat=cats[f.category]||{name:f.category,color:'#64748b'};
      var checked=f.enabled?'checked':'';
      var toggleBg=f.enabled?'var(--accent)':'#374151';
      var toggleLeft=f.enabled?'20px':'3px';
      var cmds='';
      if(f.commands&&f.commands.length){
        cmds='<div style="font-size:10px;color:var(--text3);font-family:var(--mono);direction:ltr;text-align:left">'+f.commands.slice(0,3).join(' · ')+'</div>';
      }
      return '<div class="feat-card" style="background:var(--surface);backdrop-filter:blur(var(--glass-blur));-webkit-backdrop-filter:blur(var(--glass-blur));border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;display:flex;flex-direction:column;gap:8px;transition:border-color .2s">'+
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">'+
          '<div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1">'+
            '<span style="background:'+(cat.color||'#64748b')+'22;color:'+(cat.color||'#64748b')+';border:1px solid '+(cat.color||'#64748b')+'44;font-size:10px;padding:2px 8px;border-radius:var(--radius-xs);font-weight:700;white-space:nowrap">'+(cat.name||f.category)+'</span>'+
            '<strong style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+f.name+'</strong>'+
          '</div>'+
          '<label class="toggle" style="position:relative;display:inline-block;width:40px;height:22px;cursor:pointer;flex-shrink:0">'+
            '<input type="checkbox" '+checked+' data-fid="'+f.id+'" onchange="toggleFeature(this.dataset.fid,this.checked)" style="opacity:0;width:0;height:0;position:absolute">'+
            '<span style="position:absolute;cursor:pointer;inset:0;background:'+toggleBg+';border-radius:22px;transition:.3s">'+
              '<span style="position:absolute;height:16px;width:16px;left:'+toggleLeft+';bottom:3px;background:white;border-radius:50%;transition:.3s"></span>'+
            '</span>'+
          '</label>'+
        '</div>'+
        '<div style="font-size:11px;color:var(--text2);line-height:1.5">'+(f.description||'')+'</div>'+
        cmds+
      '</div>';
    }).join('');
  }

  async function toggleFeature(id,enabled){
    try{
      await fetch('/api/features/toggle',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({featureId:id,enabled:enabled})});
      if(_featuresData){
        var f=_featuresData.features.find(function(x){return x.id===id});
        if(f)f.enabled=enabled;
        var statsEl=document.getElementById('featStats');
        var en=(_featuresData.features||[]).filter(function(x){return x.enabled}).length;
        if(statsEl)statsEl.textContent=en+'/'+_featuresData.features.length+' مفعلة — custom';
      }
      showToast(enabled?'✅ تم تفعيل '+id:'⬜ تم تعطيل '+id,'ok');
    }catch(e){showToast('❌ فشل','err')}
  }

  async function applyPreset(){
    const pid=document.getElementById('featPresetSelect')?.value;
    if(!pid)return;
    try{
      showToast('📦 جاري تطبيق Preset: '+pid+'...','info');
      await fetch('/api/features/preset',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({presetId:pid})});
      await loadFeatures();
      showToast('✅ تم تطبيق Preset بنجاح!','ok');
    }catch(e){showToast('❌ فشل','err')}
  }

  // ══ v19.0: CONNECTION STATS ══
  async function refreshConnStats(){
    try{
      var r=await fetch('/api/connection/stats');
      var d=await r.json();
      if(d.ok){
        var dns=document.getElementById('conn-dns');
        if(dns)dns.textContent=d.dnsCacheSize||0;
        var ver=document.getElementById('conn-ver');
        if(ver)ver.textContent=d.versionCacheSize||0;
      }
    }catch(_){}
    try{
      var r2=await fetch('/api/security/status');
      var d2=await r2.json();
      if(d2.ok){
        var sec=document.getElementById('conn-sec');
        if(sec)sec.textContent=d2.authEnabled?'🔒 محمي':'🔓 مفتوح';
      }
    }catch(_){}
  }

  function showToast(msg,type='ok'){
    const t=document.getElementById('toast');
    if(!t)return;
    t.textContent=msg;
    t.className='toast '+type+' show';
    setTimeout(()=>{t.className='toast '+type},3200);
  }
</script>
</body>
</html>`;

}

// ════════════════════════════════════════════════════════════════════════════
//  SETUP WIZARD HTML — Gaming UI
// ════════════════════════════════════════════════════════════════════════════
function getSetupHTML() {
  const verGroups = {
    'الإصدارات القديمة (1.0 – 1.7)': ['1.0.0','1.1.0','1.2.1','1.3.1','1.4.2','1.5.0','1.6.1','1.7.2'],
    'الإصدارات الكلاسيكية (1.8 – 1.12)': ['1.8.0','1.9.0','1.10.0','1.11.0','1.12.0'],
    'الإصدارات الحديثة (1.13 – 1.19)': ['1.13.0','1.14.0','1.15.0','1.16.0','1.17.0','1.18.0','1.19.0'],
    'الإصدارات الجديدة (1.20 – 1.21)': ['1.20.0','1.21.0','1.21.2','1.21.3','1.21.4','1.21.5','1.21.6'],
    'إصدارات Bedrock': ['26.1.0','26.2.0'],
  };
  const verOptions = Object.entries(verGroups).map(([grp, vers]) =>
    `<optgroup label="${grp}">${vers.map(v=>`<option value="${v}">${v}</option>`).join('')}</optgroup>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>⛏️ Sayed Bot Team v23 — إعداد السيرفر</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');
:root{
  --bg:#0a0f1a;--bg2:#111827;--surface:#1a2332;--surface2:#1f2a3d;--card:#151f2e;
  --border:rgba(255,255,255,.08);--border2:rgba(255,255,255,.04);
  --text:#e2e8f0;--text2:#94a3b8;--text3:#64748b;
  --green:#10b981;--green2:#34d399;--green-bg:rgba(16,185,129,.08);
  --blue:#3b82f6;--blue2:#60a5fa;--blue-bg:rgba(59,130,246,.08);
  --purple:#8b5cf6;--purple2:#a78bfa;--purple-bg:rgba(139,92,246,.08);
  --amber:#f59e0b;--amber2:#fbbf24;--amber-bg:rgba(245,158,11,.08);
  --red:#ef4444;--red2:#f87171;--red-bg:rgba(239,68,68,.08);
  --cyan:#06b6d4;--cyan2:#22d3ee;
  --radius:14px;--radius-sm:10px;
  --shadow:0 8px 32px rgba(0,0,0,.4);
  --font:'Noto Kufi Arabic','Inter',system-ui,sans-serif;
  --mono:'JetBrains Mono',monospace;
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{min-height:100vh;scroll-behavior:smooth}
body{
  background:var(--bg);
  background-image:
    radial-gradient(ellipse 80% 50% at 50% 0%,rgba(16,185,129,.08) 0%,transparent 50%),
    radial-gradient(ellipse 60% 40% at 80% 100%,rgba(59,130,246,.05) 0%,transparent 50%),
    radial-gradient(ellipse 40% 30% at 20% 80%,rgba(139,92,246,.04) 0%,transparent 40%);
  color:var(--text);font-family:var(--font);
  display:flex;flex-direction:column;align-items:center;
  justify-content:flex-start;padding:20px 16px 60px;direction:rtl;
}
body::before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse 60% 40% at 50% 30%,rgba(16,185,129,.1) 0%,transparent 60%);animation:bgPulse 8s ease-in-out infinite alternate;pointer-events:none;z-index:0}
@keyframes bgPulse{from{opacity:.6}to{opacity:1}}

/* ─── Particles ─── */
#particles{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.p{position:absolute;border-radius:50%;animation:particleFloat linear infinite}
@keyframes particleFloat{0%{transform:translateY(100vh) rotate(0deg) scale(0)}20%{transform:translateY(80vh) rotate(144deg) scale(1)}80%{transform:translateY(20vh) rotate(576deg) scale(1)}100%{transform:translateY(-100px) rotate(720deg) scale(0)}}

/* ─── Header ─── */
.site-header{width:100%;max-width:640px;text-align:center;padding:40px 0 28px;position:relative;z-index:1;animation:headerIn .8s both}
@keyframes headerIn{from{opacity:0;transform:translateY(-30px)}to{opacity:1;transform:none}}
.logo{font-size:64px;display:block;margin-bottom:16px;animation:logoFloat 3s ease-in-out infinite;filter:drop-shadow(0 0 20px rgba(16,185,129,.3))}
@keyframes logoFloat{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-10px) rotate(5deg)}}
.site-header h1{
  font-size:clamp(26px,5vw,38px);font-weight:900;
  background:linear-gradient(135deg,#10b981,#3b82f6,#8b5cf6);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
  margin-bottom:10px;letter-spacing:-.5px;
  text-shadow:0 0 40px rgba(16,185,129,.2);
}
.site-header p{color:var(--text2);font-size:15px;line-height:1.7}
.badge-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}
.badge{background:rgba(26,35,50,.6);backdrop-filter:blur(10px);border:1px solid var(--border);border-radius:24px;padding:6px 14px;font-size:12px;color:var(--text2);display:flex;align-items:center;gap:6px;transition:all .3s}
.badge:hover{border-color:rgba(16,185,129,.3);transform:translateY(-2px);box-shadow:0 4px 15px rgba(16,185,129,.15)}
.badge span{color:var(--green);font-weight:700}

/* ─── Progress Bar ─── */
.progress-bar{width:100%;max-width:640px;display:flex;align-items:center;gap:0;margin-bottom:32px;position:relative;z-index:1;animation:progressIn .6s .3s both}
@keyframes progressIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
.prog-step{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;position:relative}
.prog-step:not(:last-child)::after{content:'';position:absolute;top:18px;right:calc(-50% + 18px);left:calc(50% + 18px);height:2px;background:var(--border);transition:background .5s cubic-bezier(.4,0,.2,1)}
.prog-step.done:not(:last-child)::after{background:linear-gradient(90deg,var(--green),var(--blue))}
.prog-dot{width:36px;height:36px;border-radius:50%;background:var(--surface);border:2px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:15px;transition:all .4s cubic-bezier(.4,0,.2,1)}
.prog-step.active .prog-dot{border-color:var(--green);background:rgba(16,185,129,.1);box-shadow:0 0 20px rgba(16,185,129,.5),0 0 40px rgba(16,185,129,.2);animation:dotPulse 2s ease-in-out infinite}
@keyframes dotPulse{0%,100%{box-shadow:0 0 20px rgba(16,185,129,.5),0 0 40px rgba(16,185,129,.2)}50%{box-shadow:0 0 30px rgba(16,185,129,.7),0 0 60px rgba(16,185,129,.3)}}
.prog-step.done .prog-dot{background:var(--green);border-color:var(--green);box-shadow:0 0 15px rgba(16,185,129,.4)}
.prog-label{font-size:11px;color:var(--text3);transition:color .3s;font-weight:600}
.prog-step.active .prog-label{color:var(--green)}
.prog-step.done .prog-label{color:var(--green2)}

/* ─── Card ─── */
.card{width:100%;max-width:640px;background:rgba(21,31,46,.8);backdrop-filter:blur(20px);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;position:relative;z-index:1;box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.05);transition:all .4s cubic-bezier(.4,0,.2,1);animation:cardIn .6s .4s both}
@keyframes cardIn{from{opacity:0;transform:translateY(30px) scale(.97)}to{opacity:1;transform:none}}
.card:hover{border-color:rgba(16,185,129,.2);box-shadow:var(--shadow),0 0 40px rgba(16,185,129,.1),inset 0 1px 0 rgba(255,255,255,.08)}
.card-top{background:linear-gradient(160deg,rgba(16,185,129,.08),rgba(59,130,246,.05));border-bottom:1px solid var(--border);padding:24px 28px 20px}
.card-top h2{font-size:20px;font-weight:800;margin-bottom:4px;display:flex;align-items:center;gap:8px}
.card-top p{color:var(--text2);font-size:13px}
.card-body{padding:24px 28px}

/* ─── Steps ─── */
.step-pane{display:none}
.step-pane.active{display:block;animation:stepIn .5s cubic-bezier(.4,0,.2,1)}
@keyframes stepIn{from{opacity:0;transform:translateY(20px) scale(.98)}to{opacity:1;transform:none}}

/* ─── Form Elements ─── */
.field{margin-bottom:22px}
.field label{display:block;font-size:13px;font-weight:700;color:var(--text);margin-bottom:8px;display:flex;align-items:center;gap:6px}
.field label .tip{font-weight:400;color:var(--text3);font-size:12px}
.field label .req{color:var(--red);margin-right:2px}
.input-wrap{position:relative}
.input-wrap .icon{position:absolute;top:50%;transform:translateY(-50%);right:12px;font-size:18px;pointer-events:none}
input[type=text],input[type=number],select{
  width:100%;background:var(--surface);
  border:1.5px solid var(--border);border-radius:var(--radius-sm);
  color:var(--text);padding:12px 42px 12px 14px;
  font-size:14px;font-family:var(--font);
  transition:all .3s cubic-bezier(.4,0,.2,1);
  direction:ltr;text-align:left;
}
input[type=text]:focus,input[type=number]:focus,select:focus{
  outline:none;border-color:var(--green);
  box-shadow:0 0 0 3px rgba(16,185,129,.15),0 0 20px rgba(16,185,129,.1);
  background:rgba(26,35,50,.8);
}
input.ok{border-color:var(--green);box-shadow:0 0 0 2px rgba(16,185,129,.1)}
input.bad{border-color:var(--red);box-shadow:0 0 0 2px rgba(239,68,68,.1)}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}

/* ─── Ping Bar ─── */
.ping-row{display:flex;gap:10px;margin-top:10px}
.ping-btn{flex-shrink:0;background:var(--green-bg);border:1px solid rgba(16,185,129,.3);border-radius:var(--radius-sm);color:var(--green);padding:11px 18px;font-size:13px;font-family:var(--font);font-weight:700;cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1);white-space:nowrap}
.ping-btn:hover{background:rgba(16,185,129,.15);border-color:rgba(16,185,129,.5);transform:translateY(-1px);box-shadow:0 4px 15px rgba(16,185,129,.2)}
.ping-btn:active{transform:translateY(0) scale(.97)}
.ping-btn:disabled{opacity:.5;cursor:not-allowed;transform:none}
.ping-result{flex:1;background:var(--surface);border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:11px 14px;font-size:13px;color:var(--text2);display:flex;align-items:center;gap:8px;transition:border-color .3s}

/* ─── Bot Count Cards ─── */
.count-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:4px}
.count-card{background:var(--surface);border:2px solid var(--border);border-radius:var(--radius);padding:16px 8px;text-align:center;cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1);position:relative;overflow:hidden}
.count-card::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(16,185,129,.05),rgba(59,130,246,.05));opacity:0;transition:opacity .3s}
.count-card:hover{border-color:rgba(16,185,129,.3);transform:translateY(-3px);box-shadow:0 8px 25px rgba(0,0,0,.3)}
.count-card:hover::before{opacity:1}
.count-card.selected{border-color:var(--green);background:rgba(16,185,129,.08);box-shadow:0 0 0 3px rgba(16,185,129,.15),0 8px 25px rgba(16,185,129,.15)}
.count-card.selected::before{opacity:1}
.count-card .num{font-size:28px;font-weight:900;color:var(--green);line-height:1;font-family:var(--mono)}
.count-card .lbl{font-size:11px;color:var(--text3);margin-top:6px;font-weight:600}
.count-card .icons{font-size:18px;margin-top:8px;letter-spacing:-2px}
.count-card .badge-rec{position:absolute;top:-8px;right:50%;transform:translateX(50%);background:linear-gradient(135deg,var(--green),var(--blue));color:#fff;border-radius:10px;font-size:10px;padding:3px 8px;font-weight:800;box-shadow:0 2px 10px rgba(16,185,129,.3)}
input[name=botCount]{display:none}

/* ─── Bot Name Rows ─── */
.bot-row{display:flex;gap:12px;align-items:center;margin-bottom:12px;background:var(--surface);border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:12px 16px;transition:all .3s cubic-bezier(.4,0,.2,1)}
.bot-row:hover{border-color:rgba(255,255,255,.1);transform:translateX(-2px)}
.bot-row:focus-within{border-color:var(--green);box-shadow:0 0 0 3px rgba(16,185,129,.1),0 0 20px rgba(16,185,129,.1)}
.bot-icon{font-size:24px;flex-shrink:0;animation:float 3s ease-in-out infinite}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.bot-info{flex:1;min-width:0}
.bot-info small{display:block;font-size:11px;color:var(--text3);margin-bottom:4px;font-weight:600}
.bot-info input{background:transparent;border:none;padding:0;font-size:15px;font-weight:800;color:var(--text);width:100%;font-family:var(--font)}
.bot-info input:focus{outline:none;box-shadow:none;border:none}
.bot-info input::placeholder{color:var(--text3)}

/* ─── Info boxes ─── */
.info-box{background:var(--blue-bg);border:1px solid rgba(59,130,246,.2);border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:20px;font-size:13px;color:var(--blue2);line-height:1.8}
.info-box code{background:rgba(59,130,246,.15);padding:2px 8px;border-radius:6px;font-family:var(--mono);font-size:12px}
.warn-box{background:var(--amber-bg);border:1px solid rgba(245,158,11,.2);border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:20px;font-size:13px;color:var(--amber2);line-height:1.8}
.tip-box{background:var(--green-bg);border:1px solid rgba(16,185,129,.2);border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:20px;font-size:13px;color:var(--green2);line-height:1.8}

/* ─── Buttons ─── */
.btn-row{display:flex;gap:12px;margin-top:28px}
.btn-primary{flex:1;background:linear-gradient(135deg,var(--green),#059669);color:white;border:none;border-radius:var(--radius-sm);padding:14px 24px;font-size:16px;font-weight:800;font-family:var(--font);cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1);box-shadow:0 4px 15px rgba(16,185,129,.3);position:relative;overflow:hidden}
.btn-primary::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.1),transparent);opacity:0;transition:opacity .3s}
.btn-primary:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 8px 25px rgba(16,185,129,.4)}
.btn-primary:hover::before{opacity:1}
.btn-primary:active{transform:translateY(0) scale(.98)}
.btn-primary:disabled{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}
.btn-back{background:var(--surface);color:var(--text2);border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:14px 24px;font-size:14px;font-family:var(--font);font-weight:700;cursor:pointer;transition:all .3s cubic-bezier(.4,0,.2,1)}
.btn-back:hover{border-color:var(--green);color:var(--green);transform:translateY(-1px);box-shadow:0 4px 15px rgba(16,185,129,.15)}

/* ─── Notifications ─── */
.notif{border-radius:var(--radius-sm);padding:14px 18px;margin-bottom:18px;font-size:13px;font-weight:600;display:none;animation:notifIn .4s cubic-bezier(.4,0,.2,1)}
@keyframes notifIn{from{opacity:0;transform:translateY(-10px) scale(.95)}to{opacity:1;transform:none}}
.notif.ok{background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);color:var(--green2);box-shadow:0 4px 15px rgba(16,185,129,.1)}
.notif.err{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.3);color:var(--red2);box-shadow:0 4px 15px rgba(239,68,68,.1)}

/* ─── Launch Overlay ─── */
.launch-overlay{position:fixed;inset:0;background:rgba(10,15,26,.95);backdrop-filter:blur(20px);display:none;align-items:center;justify-content:center;flex-direction:column;gap:24px;z-index:9999}
.launch-overlay.show{display:flex;animation:launchIn .5s cubic-bezier(.4,0,.2,1)}
@keyframes launchIn{from{opacity:0}to{opacity:1}}
.launch-logo{font-size:90px;animation:launchPulse 1.5s ease-in-out infinite,float 3s ease-in-out infinite;filter:drop-shadow(0 0 30px rgba(16,185,129,.4))}
@keyframes launchPulse{0%,100%{transform:scale(1) rotate(0deg)}50%{transform:scale(1.1) rotate(5deg)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.launch-text{font-size:24px;font-weight:900;background:linear-gradient(135deg,var(--green),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.launch-sub{font-size:14px;color:var(--text2)}
.launch-bar{width:280px;height:6px;background:var(--surface);border-radius:10px;overflow:hidden;border:1px solid var(--border)}
.launch-bar-fill{height:100%;width:0;background:linear-gradient(90deg,var(--green),var(--blue),var(--purple));border-radius:10px;animation:fill 2.5s ease forwards}
@keyframes fill{to{width:100%}}

/* ─── Version select ─── */
optgroup{background:var(--surface);color:var(--text2);font-size:12px;font-family:var(--font)}
option{background:var(--surface);color:var(--text)}
</style>
</head>
<body>

<div id="particles"></div>

<div class="site-header">
  <span class="logo">⛏️</span>
  <h1>Sayed Bot Team v23</h1>
  <p>بوتات Minecraft تعمل 24/7 — تبقي سيرفرك Aternos شغّال دايماً</p>
  <div class="badge-row">
    <div class="badge">🟢 <span>يعمل الآن</span></div>
    <div class="badge">🔒 <span>9 طبقات حماية</span></div>
    <div class="badge">🤖 <span>4 بوتات</span></div>
    <div class="badge">⚡ <span>كشف بلاجن تلقائي</span></div>
  </div>
</div>

<div class="progress-bar" id="progBar">
  <div class="prog-step active" data-s="1" onclick="goStep(1)">
    <div class="prog-dot">🌐</div>
    <div class="prog-label">السيرفر</div>
  </div>
  <div class="prog-step" data-s="2" onclick="goStep(2)">
    <div class="prog-dot">🎮</div>
    <div class="prog-label">الإصدار</div>
  </div>
  <div class="prog-step" data-s="3" onclick="goStep(3)">
    <div class="prog-dot">🤖</div>
    <div class="prog-label">البوتات</div>
  </div>
  <div class="prog-step" data-s="4" onclick="goStep(4)">
    <div class="prog-dot">🚀</div>
    <div class="prog-label">تشغيل</div>
  </div>
</div>

<div class="card">
  <div class="card-top" id="cardTop">
    <h2 id="stepTitle">🌐 خطوة 1 من 4 — بيانات السيرفر</h2>
    <p id="stepSub">أدخل عنوان سيرفر Aternos والبورت</p>
  </div>
  <div class="card-body">
    <div id="notif" class="notif"></div>

    <!-- ══ STEP 1: Server ══ -->
    <div class="step-pane active" id="pane1">
      <div class="info-box">
        📋 <strong>من أين تحصل على IP السيرفر؟</strong><br>
        روح <strong>Aternos → My Servers → اختار السيرفر → Connect</strong><br>
        هتلاقي عنوان زي: <code style="color:#60a5fa">myserver.aternos.me:25565</code>
      </div>

      <div class="field">
        <label>🌐 عنوان السيرفر (IP) <span class="req">*</span></label>
        <div class="input-wrap">
          <span class="icon">🏠</span>
          <input type="text" id="hostInput" placeholder="myserver.aternos.me"
                 value="${CFG.host||''}" autocomplete="off" spellcheck="false">
        </div>
      </div>

      <div class="field">
        <label>🔌 البورت <span class="tip">الافتراضي في Aternos هو 25565</span></label>
        <div class="input-wrap">
          <span class="icon">🔢</span>
          <input type="number" id="portInput" placeholder="25565"
                 value="${CFG.port||25565}" min="1" max="65535">
        </div>
      </div>

      <div class="field">
        <label>🔍 اختبر الاتصال <span class="tip">تأكد إن السيرفر شغّال قبل المتابعة</span></label>
        <div class="ping-row">
          <button class="ping-btn" onclick="doPing()">📡 Ping</button>
          <div class="ping-result" id="pingResult">
            <span>⬜</span> <span id="pingText">لم يتم الاختبار بعد</span>
          </div>
        </div>
      </div>

      <div class="field">
        <label>🌐 سيرفر ثاني (اختياري) <span class="tip">البوتات هتدخل السيرفرين في نفس الوقت</span></label>
        <div class="input-wrap">
          <span class="icon">🏠</span>
          <input type="text" id="host2Input" placeholder="server2.aternos.me (اتركه فارغ لو مش محتاجه)"
                 value="${CFG.host2||''}" autocomplete="off" spellcheck="false">
        </div>
      </div>

      <div class="field">
        <label>🔌 بورت السيرفر الثاني</label>
        <div class="input-wrap">
          <span class="icon">🔢</span>
          <input type="number" id="port2Input" placeholder="25565"
                 value="${CFG.port2||25565}" min="1" max="65535">
        </div>
      </div>

      <div class="btn-row">
        <button class="btn-primary" onclick="step1Next()">التالي ← إصدار السيرفر</button>
      </div>
    </div>

    <!-- ══ STEP 2: Version ══ -->
    <div class="step-pane" id="pane2">
      <div class="tip-box">
        💡 <strong>لا تعرف الإصدار؟</strong> اختر <strong>"كشف تلقائي"</strong> — البوت هيكتشف الإصدار لوحده عند الاتصال.<br>
        لو عارف الإصدار حدده يدوياً للاتصال أسرع.
      </div>

      <div class="field">
        <label>🎮 إصدار السيرفر</label>
        <div class="input-wrap">
          <span class="icon">📦</span>
          <select id="verSelect">
            <option value="auto" ${!CFG.version||CFG.version==='auto'?'selected':''}>🔍 كشف تلقائي (موصى به)</option>
            ${verOptions}
          </select>
        </div>
      </div>

      <div class="warn-box" id="verWarn" style="display:none">
        ⚠️ إصدارات Bedrock (26.x) تحتاج إن السيرفر يشتغل على Bedrock mode في Aternos
      </div>

      <div class="info-box">
        ✅ <strong>الإصدارات المدعومة:</strong><br>
        Java: 1.0.0 ← 1.21.6 &nbsp;|&nbsp; Bedrock: 26.1.0 و 26.2.0
      </div>

      <div class="btn-row">
        <button class="btn-back" onclick="goStep(1)">→ رجوع</button>
        <button class="btn-primary" onclick="goStep(3)">التالي ← اختر البوتات</button>
      </div>
    </div>

    <!-- ══ STEP 3: Bots ══ -->
    <div class="step-pane" id="pane3">
      <div class="field">
        <label>🤖 كم بوت تريد؟ <span class="tip">كل بوت له شخصية مختلفة</span></label>
        <div class="count-grid">
          <div class="count-card" data-n="1" onclick="selectCount(1)">
            <div class="num">1</div>
            <div class="icons">⛏️</div>
            <div class="lbl">بوت واحد</div>
          </div>
          <div class="count-card" data-n="2" onclick="selectCount(2)">
            <div class="num">2</div>
            <div class="icons">⛏️🏗️</div>
            <div class="lbl">اثنان</div>
          </div>
          <div class="count-card selected" data-n="3" onclick="selectCount(3)">
            <div class="num">3</div>
            <div class="icons">⛏️🏗️🗺️</div>
            <div class="lbl">ثلاثة</div>
          </div>
          <div class="count-card" data-n="4" onclick="selectCount(4)">
            <div class="badge-rec">MAX</div>
            <div class="num">4</div>
            <div class="icons">⛏️🏗️🗺️🔴</div>
            <div class="lbl">أربعة</div>
          </div>
        </div>
        <input type="hidden" name="botCount" id="botCountHidden" value="${CFG.botCount||3}">
      </div>

      <div class="field" style="margin-top:20px">
        <label>👤 أسماء البوتات <span class="tip">يجب أن تبدو كأسماء لاعبين حقيقيين</span></label>

        <div class="bot-row" id="botRow1">
          <div class="bot-icon">⛏️</div>
          <div class="bot-info">
            <small>حفّار — يحفر ويجمع خامات</small>
            <input type="text" id="b1" value="${CFG.bot1Name||'Alex_miner26'}" placeholder="Alex_miner26" dir="ltr">
          </div>
        </div>
        <div class="bot-row" id="botRow2">
          <div class="bot-icon">🏗️</div>
          <div class="bot-info">
            <small>بنّاء — يبني ويجمع خشب وحجارة</small>
            <input type="text" id="b2" value="${CFG.bot2Name||'Steve_builder'}" placeholder="Steve_builder" dir="ltr">
          </div>
        </div>
        <div class="bot-row" id="botRow3">
          <div class="bot-icon">🗺️</div>
          <div class="bot-info">
            <small>مستكشف — يجوب الخريطة ويكتشف</small>
            <input type="text" id="b3" value="${CFG.bot3Name||'NightExplorer'}" placeholder="NightExplorer" dir="ltr">
          </div>
        </div>
        <div class="bot-row" id="botRow4" style="display:none">
          <div class="bot-icon">🔴</div>
          <div class="bot-info">
            <small>مهندس ريدستون — يعمل مزارع وأجهزة</small>
            <input type="text" id="b4" value="${CFG.bot4Name||'RedstoneKing'}" placeholder="RedstoneKing" dir="ltr">
          </div>
        </div>

        <div class="warn-box" style="margin-top:12px">
          ⚠️ <strong>مهم:</strong> اختار أسماء تبدو طبيعية مثل لاعب حقيقي (حروف + أرقام).<br>
          تجنب كلمات مثل "bot" أو "robot" في الاسم — السيرفر قد يكشفها.
        </div>
      </div>

      <div class="btn-row">
        <button class="btn-back" onclick="goStep(2)">→ رجوع</button>
        <button class="btn-primary" onclick="goStep(4)">التالي ← مراجعة وتشغيل</button>
      </div>
    </div>

    <!-- ══ STEP 4: Review & Launch ══ -->
    <div class="step-pane" id="pane4">
      <div class="tip-box">
        🚀 كل شيء جاهز! راجع الإعدادات وابدأ تشغيل البوتات.
      </div>

      <div style="background:var(--surface);border:1.5px solid var(--border);border-radius:14px;padding:16px 20px;margin-bottom:18px">
        <div style="display:grid;grid-template-columns:auto 1fr;gap:8px 16px;font-size:14px;line-height:1.8">
          <span style="color:var(--muted)">🌐 السيرفر</span>   <span id="rv-host" style="font-weight:700;color:#60a5fa;direction:ltr">—</span>
          <span style="color:var(--muted)">🔌 البورت</span>    <span id="rv-port" style="font-weight:700">—</span>
          <span style="color:var(--muted)">🎮 الإصدار</span>   <span id="rv-ver"  style="font-weight:700">—</span>
          <span style="color:var(--muted)">🤖 البوتات</span>   <span id="rv-bots" style="font-weight:700">—</span>
          <span style="color:var(--muted)">👥 الأسماء</span>   <span id="rv-names" style="font-weight:700;font-size:12px;direction:ltr">—</span>
        </div>
      </div>

      <div class="info-box">
        🔒 <strong>بعد التشغيل:</strong><br>
        • افتح لوحة السيرفر في Aternos واعطِ OP للبوتات<br>
        • البوتات ستكتشف كل البلاجن تلقائياً عند الاتصال<br>
        • أضف <strong>UptimeRobot</strong> لإبقاء الـ Space شغّال 24/7
      </div>

      <div class="btn-row">
        <button class="btn-back" onclick="goStep(3)">→ رجوع</button>
        <button class="btn-primary" id="launchBtn" onclick="doLaunch()">🚀 ابدأ تشغيل البوتات!</button>
      </div>
    </div>
  </div>
</div>

<!-- Launch Overlay -->
<div class="launch-overlay" id="launchOverlay">
  <div class="launch-logo">⛏️</div>
  <div class="launch-text">جاري تشغيل البوتات...</div>
  <div class="launch-sub">يرجى الانتظار، سيتم التحويل تلقائياً</div>
  <div class="launch-bar"><div class="launch-bar-fill"></div></div>
</div>

<script>
/* ═══ Particles — توهج متحرك ═══ */
(function(){
  const c=document.getElementById('particles');
  const emojis=['⛏️','⬛','🟫','💎','🪨','🌿','🔥','⭐','✨','🟩'];
  const colors=['#10b981','#3b82f6','#8b5cf6','#06b6d4','#f59e0b'];
  for(let i=0;i<25;i++){
    const p=document.createElement('div');
    p.className='p';
    const isDot=Math.random()>.5;
    if(isDot){
      const size=4+Math.random()*6;
      p.style.cssText=\`
        left:\${Math.random()*100}%;
        width:\${size}px;height:\${size}px;
        background:\${colors[Math.floor(Math.random()*colors.length)]};
        border-radius:50%;box-shadow:0 0 \${size*2}px currentColor;
        animation-duration:\${10+Math.random()*20}s;
        animation-delay:-\${Math.random()*25}s;
        opacity:\${0.1+Math.random()*0.2};
      \`;
    }else{
      p.textContent=emojis[Math.floor(Math.random()*emojis.length)];
      p.style.cssText=\`
        left:\${Math.random()*100}%;
        width:20px;height:20px;
        font-size:\${12+Math.random()*14}px;
        animation-duration:\${10+Math.random()*20}s;
        animation-delay:-\${Math.random()*25}s;
        opacity:\${0.03+Math.random()*0.08};
        filter:blur(\${Math.random()*1}px);
      \`;
    }
    c.appendChild(p);
  }
})();

/* ═══ State ═══ */
let curStep = 1;
let selectedCount = ${CFG.botCount||3};

/* ═══ Goto Step ═══ */
function goStep(n) {
  if (n > curStep) {
    if (curStep===1 && !validateStep1()) return;
  }
  curStep = n;
  document.querySelectorAll('.step-pane').forEach(p=>p.classList.remove('active'));
  document.getElementById('pane'+n).classList.add('active');
  document.querySelectorAll('.prog-step').forEach(s=>{
    const sn=parseInt(s.dataset.s);
    s.classList.toggle('active', sn===n);
    s.classList.toggle('done', sn<n);
  });
  const titles=['','🌐 خطوة 1 من 4 — بيانات السيرفر','🎮 خطوة 2 من 4 — إصدار السيرفر','🤖 خطوة 3 من 4 — اختيار البوتات','🚀 خطوة 4 من 4 — مراجعة وتشغيل'];
  const subs=['','أدخل عنوان سيرفر Aternos والبورت','حدد إصدار السيرفر أو اتركه تلقائي','اختر عدد البوتات وأسمائهم','راجع الإعدادات واضغط تشغيل'];
  document.getElementById('stepTitle').textContent=titles[n];
  document.getElementById('stepSub').textContent=subs[n];
  if (n===4) fillReview();
  hideNotif();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* ═══ Step 1 ═══ */
function step1Next() {
  if (!validateStep1()) return;
  goStep(2);
}
function validateStep1() {
  const h = document.getElementById('hostInput').value.trim();
  if (!h) { showNotif('❌ يرجى إدخال عنوان السيرفر أولاً','err'); return false; }
  if (h.includes(' ')) { showNotif('❌ العنوان لا يجب أن يحتوي على مسافات','err'); return false; }
  return true;
}

/* ═══ Ping ═══ */
async function doPing() {
  const host = document.getElementById('hostInput').value.trim();
  const port = document.getElementById('portInput').value||'25565';
  if (!host) { showNotif('❌ أدخل عنوان السيرفر أولاً','err'); return; }
  const btn = document.querySelector('.ping-btn');
  const res = document.getElementById('pingResult');
  const txt = document.getElementById('pingText');
  btn.disabled=true; btn.textContent='⏳ جاري...';
  res.style.borderColor='var(--border)';
  txt.textContent='جاري الاتصال...';
  try {
    const t=Date.now();
    const r=await fetch('/api/ping-server?host='+encodeURIComponent(host)+'&port='+encodeURIComponent(port));
    const d=await r.json();
    const ms=Date.now()-t;
    if (d.online) {
      res.style.borderColor='var(--green)';
      txt.innerHTML=\`<span style="color:var(--green)">✅ متصل!</span> السيرفر شغّال — Ping: \${d.ping||ms}ms — الإصدار: \${d.version||'غير معروف'}\`;
      if (d.version && d.version!=='unknown') {
        const vSel=document.getElementById('verSelect');
        const opt=[...vSel.options].find(o=>o.value===d.version);
        if (opt) { vSel.value=d.version; }
      }
    } else {
      res.style.borderColor='var(--red)';
      txt.innerHTML=\`<span style="color:var(--red)">❌ لا يمكن الاتصال</span> — تأكد إن السيرفر شغّال في Aternos\`;
    }
  } catch(e) {
    res.style.borderColor='var(--yellow)';
    txt.innerHTML=\`<span style="color:var(--yellow)">⚠️ تعذّر الاختبار</span> — يمكنك المتابعة وسيحاول البوت الاتصال\`;
  }
  btn.disabled=false; btn.textContent='📡 Ping';
}

/* ═══ Version ═══ */
document.getElementById('verSelect').addEventListener('change', function(){
  const w=document.getElementById('verWarn');
  w.style.display=(this.value.startsWith('26.'))?'block':'none';
});

/* ═══ Bot Count ═══ */
function selectCount(n){
  selectedCount=n;
  document.querySelectorAll('.count-card').forEach(c=>{
    c.classList.toggle('selected', parseInt(c.dataset.n)===n);
  });
  document.getElementById('botCountHidden').value=n;
  ['botRow1','botRow2','botRow3','botRow4'].forEach((id,i)=>{
    document.getElementById(id).style.display=(i<n)?'flex':'none';
  });
}
selectCount(selectedCount);

/* ═══ Review ═══ */
function fillReview(){
  const host=document.getElementById('hostInput').value.trim();
  const port=document.getElementById('portInput').value||'25565';
  const ver=document.getElementById('verSelect');
  const verText=ver.options[ver.selectedIndex].text;
  const names=[];
  if(selectedCount>=1)names.push(document.getElementById('b1').value||'Alex_miner26');
  if(selectedCount>=2)names.push(document.getElementById('b2').value||'Steve_builder');
  if(selectedCount>=3)names.push(document.getElementById('b3').value||'NightExplorer');
  if(selectedCount>=4)names.push(document.getElementById('b4').value||'RedstoneKing');
  document.getElementById('rv-host').textContent=host;
  document.getElementById('rv-port').textContent=port;
  document.getElementById('rv-ver').textContent=verText;
  document.getElementById('rv-bots').textContent=selectedCount+' بوتات';
  document.getElementById('rv-names').textContent=names.join(' · ');
}

/* ═══ Launch ═══ */
async function doLaunch(){
  const btn=document.getElementById('launchBtn');
  btn.disabled=true; btn.textContent='⏳ جاري الإ��داد...';
  const data={
    host:document.getElementById('hostInput').value.trim(),
    port:parseInt(document.getElementById('portInput').value)||25565,
    version:document.getElementById('verSelect').value,
    botCount:selectedCount,
    bot1Name:document.getElementById('b1').value||'Alex_miner26',
    bot2Name:document.getElementById('b2').value||'Steve_builder',
    bot3Name:document.getElementById('b3').value||'NightExplorer',
    bot4Name:document.getElementById('b4').value||'RedstoneKing',
    host2:(document.getElementById('host2Input')?document.getElementById('host2Input').value.trim():''),
    port2:parseInt(document.getElementById('port2Input')?document.getElementById('port2Input').value:'25565')||25565,
    version2:'auto',
    botCount2:2,
  };
  if(!data.host){showNotif('❌ عنوان السيرفر مطلوب','err');btn.disabled=false;btn.textContent='🚀 ابدأ تشغيل البوتات!';return;}
  try{
    const r=await fetch('/api/setup',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(data)
    });
    const d=await r.json();
    if(d.ok){
      document.getElementById('launchOverlay').classList.add('show');
      setTimeout(()=>location.href='/',3000);
    } else {
      showNotif('❌ '+(d.error||'خطأ غير معروف'),'err');
      btn.disabled=false;btn.textContent='🚀 ابدأ تشغيل البوتات!';
    }
  } catch(e){
    showNotif('❌ فشل الاتصال: '+e.message,'err');
    btn.disabled=false;btn.textContent='🚀 ابدأ تشغيل البوتات!';
  }
}

/* ═══ Notif ═══ */
function showNotif(msg,type){
  const el=document.getElementById('notif');
  el.textContent=msg; el.className='notif '+type; el.style.display='block';
  clearTimeout(showNotif._t);
  showNotif._t=setTimeout(()=>el.style.display='none',4000);
}
function hideNotif(){document.getElementById('notif').style.display='none';}
</script>
</body>
</html>`;
}

// ════════════════════════════════════════════════════════════════════════════
//  FEATURES MANAGEMENT PAGE
// ════════════════════════════════════════════════════════════════════════════
function getFeaturesHTML() {
  const cats = [
    {id:'protection',name:'الحماية',icon:'🛡️',color:'#3b82f6'},
    {id:'performance',name:'الأداء',icon:'⚡',color:'#10b981'},
    {id:'economy',name:'الاقتصاد',icon:'💰',color:'#f59e0b'},
    {id:'player',name:'��للاعبين',icon:'👥',color:'#8b5cf6'},
    {id:'world',name:'العوالم',icon:'🌍',color:'#06b6d4'},
    {id:'fun',name:'الترفيه',icon:'🎮',color:'#ec4899'},
    {id:'admin',name:'الإدارة',icon:'⚙️',color:'#ef4444'},
    {id:'bots',name:'البوتات',icon:'🤖',color:'#10b981'}
  ];

  const allFeatures = [
    // ═══ الحماية (50) ═══
    {id:'worldguard',name:'WorldGuard',cat:'protection',desc:'حماية المناطق من التخريب',on:true},
    {id:'worldedit',name:'WorldEdit',cat:'protection',desc:'أداة تعديل الخريطة',on:true},
    {id:'coreprotect',name:'CoreProtect',cat:'protection',desc:'تسجيل و التراجع',on:true},
    {id:'griefprevention',name:'GriefPrevention',cat:'protection',desc:'حماية الأراضي بالفأس',on:true},
    {id:'anticheat',name:'AntiCheat',cat:'protection',desc:'كشف الغش و hacks',on:true},
    {id:'combatlog',name:'CombatLog',cat:'protection',desc:'منع الفرار من القتال',on:true},
    {id:'spawnprotection',name:'SpawnProtection',cat:'protection',desc:'حماية الـ Spawn',on:true},
    {id:'lwc',name:'LWC Lock',cat:'protection',desc:'قفل الصناديق والأبواب',on:false},
    {id:'redprotect',name:'RedProtect',cat:'protection',desc:'حماية مناطق متقدمة',on:false},
    {id:'towny',name:'Towny',cat:'protection',desc:'نظام مدن وأراضي',on:false},
    {id:'factions',name:'Factions',cat:'protection',desc:'نظام فصائل وحروب',on:false},
    {id:'lands',name:'Lands',cat:'protection',desc:'نظام أراضي مبسط',on:false},
    {id:'playerwarps',name:'PlayerWarps',cat:'protection',desc:'نقاط teleport خاصة',on:false},
    {id:'antiexplosion',name:'AntiExplosion',cat:'protection',desc:'منع الانفجارات',on:false},
    {id:'antispam',name:'AntiSpam',cat:'protection',desc:'منع السبام في الشات',on:false},
    {id:'antifirewall',name:'FireWall',cat:'protection',desc:'جدار حماية مت��دم',on:false},
    {id:'authme',name:'AuthMe',cat:'protection',desc:'تسجيل دخول أمان',on:false},
    {id:'badlion',name:'BadLion',cat:'protection',desc:'حماية Badlion',on:false},
    {id:'nokick',name:'NoKick',cat:'protection',desc:'منع الطرد التعسفي',on:false},
    {id:'sfprotect',name:'SkyFilter',cat:'protection',desc:'فلتر SkyBlock',on:false},
    {id:'worldbackup',name:'WorldBackup',cat:'protection',desc:'نسخ احتياطي للعوالم',on:false},
    {id:'itemprotect',name:'ItemProtect',cat:'protection',desc:'حماية الأغراض الملقاة',on:false},
    {id:'lockdoors',name:'LockDoors',cat:'protection',desc:'قفل الأبواب',on:false},
    {id:'regionprotect',name:'RegionProtect',cat:'protection',desc:'حماية المناطق التلقائية',on:false},
    {id:'pvplogger',name:'PvPLogger',cat:'protection',desc:'مراقبة PvP',on:false},
    {id:'sleepignore',name:'SleepIgnore',cat:'protection',desc:'تجاهل النوم الق��ري',on:false},
    {id:'claimchunk',name:'ClaimChunk',cat:'protection',desc:'مطالعة بالـ chunks',on:false},
    {id:'simpleflags',name:'SimpleFlags',cat:'protection',desc:'علامات بسيطة للمناطق',on:false},
    {id:'blocklogging',name:'BlockLogging',cat:'protection',desc:'تسجيل تعديلات الكتل',on:false},
    {id:'antigrief',name:'AntiGrief',cat:'protection',desc:'كشف ومنع التخريب',on:false},
    {id:'areaoverlap',name:'AreaOverlap',cat:'protection',desc:'منع تداخل المناطق',on:false},
    {id:'safeexit',name:'SafeExit',cat:'protection',desc:'خروج آمن',on:false},
    {id:'worldguardex',name:'WG-Extended',cat:'protection',desc:'إضافات WorldGuard',on:false},
    {id:'pvpbalance',name:'PvPBalance',cat:'protection',desc:'توازن PvP',on:false},
    {id:'chestlock',name:'ChestLock',cat:'protection',desc:'قفل الصناديق المتقدم',on:false},
    {id:'entryprotect',name:'EntryProtect',cat:'protection',desc:'حماية المداخل',on:false},
    {id:'antiportal',name:'AntiPortal',cat:'protection',desc:'منع البوابات التعسفية',on:false},
    {id:'trapped',name:'Trapped',cat:'protection',desc:'مناطق الأسر',on:false},
    {id:'claimextend',name:'ClaimExtend',cat:'protection',desc:'توسيع المطالبات',on:false},
    {id:'spawnflags',name:'SpawnFlags',cat:'protection',desc:'علامات Spawning',on:false},
    {id:'blockregen',name:'BlockRegen',cat:'protection',desc:'تجديد الكتل تلقائياً',on:false},
    {id:'firecontrol',name:'FireControl',cat:'protection',desc:'تحكم بالنار',on:false},
    {id:'lavacontrol',name:'LavaControl',cat:'protection',desc:'تحكم في الحمم',on:false},
    {id:'watercontrol',name:'WaterControl',cat:'protection',desc:'تحكم في الماء',on:false},
    {id:'tntcontrol',name:'TNTControl',cat:'protection',desc:'تحكم في الـ TNT',on:false},
    {id:'creepercontrol',name:'CreeperControl',cat:'protection',desc:'تحكم في الـ Creeper',on:false},
    {id:'endermancontrol',name:'EndermanControl',cat:'protection',desc:'تحكم في Enderman',on:false},
    {id:'slimecontrol',name:'SlimeControl',cat:'protection',desc:'تحكم في Slime',on:false},
    {id:'mobcontrol',name:'MobControl',cat:'protection',desc:'تحكم عام في المخلوقات',on:false},
    {id:'griefalert',name:'GriefAlert',cat:'protection',desc:'تنبيهات التخريب',on:false},

    // ═══ الأداء (50) ═══
    {id:'clearlag',name:'ClearLag',cat:'performance',desc:'تنظيف entities الزائدة',on:true},
    {id:'spark',name:'Spark',cat:'performance',desc:'مراقبة TPS و RAM',on:true},
    {id:'chunky',name:'Chunky',cat:'performance',desc:'توليد chunks مسبقاً',on:true},
    {id:'nolagg',name:'NoLagg',cat:'performance',desc:'إزالة entities الزائدة',on:true},
    {id:'farmcontrol',name:'FarmControl',cat:'performance',desc:'تحكم بحجم المزارع',on:true},
    {id:'entityclearer',name:'EntityClearer',cat:'performance',desc:'تنظيف entities تلقائي',on:true},
    {id:'tpsmonitor',name:'TPSMonitor',cat:'performance',desc:'مراقبة TPS مع تنبيهات',on:true},
    {id:'performanceplus',name:'PerformancePlus',cat:'performance',desc:'تحسين عام',on:false},
    {id:'fawe',name:'FastAsyncWorldEdit',cat:'performance',desc:'نسخة أسرع من WE',on:false},
    {id:'optimizedgenerators',name:'OptimizedGens',cat:'performance',desc:'تحسين المولدات',on:false},
    {id:'pufferfish',name:'Pufferfish',cat:'performance',desc:'تحسينات Paper',on:false},
    {id:'purpur',name:'Purpur',cat:'performance',desc:'تحسينات Paper+',on:false},
    {id:'aikarflags',name:'Aikar Flags',cat:'performance',desc:'تحسينات JVM',on:false},
    {id:'lithium',name:'Lithium',cat:'performance',desc:'تحسينات عامة',on:false},
    {id:'phosphor',name:'Phosphor',cat:'performance',desc:'تحسين الإضاءة',on:false},
    {id:'starlight',name:'Starlight',cat:'performance',desc:'محرك إضاءة سريع',on:false},
    {id:'asyncworld',name:'AsyncWorld',cat:'performance',desc:'تحميل العوالم غير المتزامن',on:false},
    {id:'mobfan',name:'MobFan',cat:'performance',desc:'تقليل عدد المخلوقات',on:false},
    {id:'slaboptimizer',name:'SlabOptimizer',cat:'performance',desc:'تحسين الألواح',on:false},
    {id:'redstonelag',name:'RedstoneLag',cat:'performance',desc:'تقليل lag الريدستون',on:false},
    {id:'itemhider',name:'ItemHider',cat:'performance',desc:'إخفاء الأغراض الملقاة',on:false},
    {id:'limitentities',name:'LimitEntities',cat:'performance',desc:'تحديد عدد entities',on:false},
    {id:'entitytracker',name:'EntityTracker',cat:'performance',desc:'تتبع entities',on:false},
    {id:'cacheprotocol',name:'CacheProtocol',cat:'performance',desc:'تخزين مؤ��ت للبروتوكول',on:false},
    {id:'packetlimiter',name:'PacketLimiter',cat:'performance',desc:'تحديد الحزم',on:false},
    {id:'timings',name:'Timings',cat:'performance',desc:'قياس أداء مفصل',on:false},
    {id:'gccontrol',name:'GCControl',cat:'performance',desc:'تحكم في garbage collector',on:false},
    {id:'heapdump',name:'HeapDump',cat:'performance',desc:'تصدير ذاكرة',on:false},
    {id:'memmonitor',name:'MemMonitor',cat:'performance',desc:'مراقبة الذاكرة',on:false},
    {id:'cpumonitor',name:'CPUMonitor',cat:'performance',desc:'مراقبة المعالج',on:false},
    {id:'diskmonitor',name:'DiskMonitor',cat:'performance',desc:'مراقبة القرص',on:false},
    {id:'netmonitor',name:'NetMonitor',cat:'performance',desc:'مراقبة الشبكة',on:false},
    {id:'threadwatch',name:'ThreadWatch',cat:'performance',desc:'مراقبة الخيوط',on:false},
    {id:'tickmonitor',name:'TickMonitor',cat:'performance',desc:'مراقبة الـ ticks',on:false},
    {id:'chunkoptim',name:'ChunkOptim',cat:'performance',desc:'تحسين chunks',on:false},
    {id:'lightoptim',name:'LightOptim',cat:'performance',desc:'تحسين الإضاءة',on:false},
    {id:'pathoptim',name:'PathOptim',cat:'performance',desc:'تحسين المسارات',on:false},
    {id:'aioptim',name:'AIOptim',cat:'performance',desc:'تحسين AI المخلوقات',on:false},
    {id:'redstoneoptim',name:'RedstoneOptim',cat:'performance',desc:'تحسين الريدستون',on:false},
    {id:'wateroptim',name:'WaterOptim',cat:'performance',desc:'تحسين تدفق الماء',on:false},
    {id:'fireoptim',name:'FireOptim',cat:'performance',desc:'تحسين انتشار النار',on:false},
    {id:'expopt',name:'ExpOptim',cat:'performance',desc:'تحسين خبرة XP',on:false},
    {id:'itemoptim',name:'ItemOptim',cat:'performance',desc:'تحسين الأغراض',on:false},
    {id:'moboptim',name:'MobOptim',cat:'performance',desc:'تحسين المخلوقات',on:false},
    {id:'nbtcompress',name:'NBTCompress',cat:'performance',desc:'ضغط البيانات NBT',on:false},
    {id:'chunkcache',name:'ChunkCache',cat:'performance',desc:'تخزين chunks مؤقت',on:false},
    {id:'packetcompress',name:'PacketCompress',cat:'performance',desc:'ضغط الحزم',on:false},
    {id:'networkoptim',name:'NetworkOptim',cat:'performance',desc:'تحسين الشبكة',on:false},
    {id:'iooptim',name:'IOOptim',cat:'performance',desc:'تحسين الإدخال/الإخراج',on:false},

    // ═══ الاقتصاد (40) ═══
    {id:'essentials_eco',name:'EssentialsX Economy',cat:'economy',desc:'نظام اقتصاد أساسي',on:true},
    {id:'shopguiplus',name:'ShopGUI+',cat:'economy',desc:'متجر GUI',on:true},
    {id:'auctionhouse',name:'AuctionHouse',cat:'economy',desc:'نظام مزادات',on:false},
    {id:'jobs',name:'Jobs',cat:'economy',desc:'نظام وظائف',on:false},
    {id:'crates',name:'Crates',cat:'economy',desc:'صناديق عشوائية',on:false},
    {id:'mcmmo',name:'mcMMO',cat:'economy',desc:'مهارات RPG',on:false},
    {id:'skills',name:'AureliumSkills',cat:'economy',desc:'مهارات متقدمة',on:false},
    {id:'tokenmanager',name:'TokenManager',cat:'economy',desc:'نظام توكنات',on:false},
    {id:'votifier',name:'Votifier',cat:'economy',desc:'مكافآت التصويت',on:false},
    {id:'luckyblocks',name:'LuckyBlocks',cat:'economy',desc:'صناديق حظ',on:false},
    {id:'bankplus',name:'BankPlus',cat:'economy',desc:'نظام بنك متقدم',on:false},
    {id:'coinflip',name:'CoinFlip',cat:'economy',desc:'رمي عملة',on:false},
    {id:'bounty',name:'Bounty',cat:'economy',desc:'مكافآت على القتل',on:false},
    {id:'robbery',name:'Robbery',cat:'economy',desc:'نظام سرقة',on:false},
    {id:'lottery',name:'Lottery',cat:'economy',desc:'نظام يانصيب',on:false},
    {id:'withdraw',name:'Withdraw',cat:'economy',desc:'سحب عملات',on:false},
    {id:'deposity',name:'Deposity',cat:'economy',desc:'إيداع عملات',on:false},
    {id:'transfer',name:'Transfer',cat:'economy',desc:'تحويل عملات',on:false},
    {id:'salary',name:'Salary',cat:'economy',desc:'رواتب يومية',on:false},
    {id:'taxes',name:'Taxes',cat:'economy',desc:'نظام ضرائب',on:false},
    {id:'market',name:'Market',cat:'economy',desc:'سوق للاعبين',on:false},
    {id:'trading',name:'Trading',cat:'economy',desc:'تبادل أغراض',on:false},
    {id:'auctionplus',name:'AuctionPlus',cat:'economy',desc:'مزادات إضافية',on:false},
    {id:'mining',name:'MiningRewards',cat:'economy',desc:'مكافآت الحفر',on:false},
    {id:'farming',name:'FarmingRewards',cat:'economy',desc:'مكافآت الزراعة',on:false},
    {id:'fishing',name:'FishingRewards',cat:'economy',desc:'مكافآت الصيد',on:false},
    {id:'woodcutting',name:'WoodCutting',cat:'economy',desc:'مكافآت قطع الأشجار',on:false},
    {id:'smelting',name:'SmeltingRewards',cat:'economy',desc:'مكافآت الصهر',on:false},
    {id:'breeding',name:'BreedingRewards',cat:'economy',desc:'مكافآت التكاثر',on:false},
    {id:'enchanting',name:'EnchantRewards',cat:'economy',desc:'مكافآت التسحيم',on:false},
    {id:'brewing',name:'BrewingRewards',cat:'economy',desc:'مكافآت التخمير',on:false},
    {id:'tradingpost',name:'TradingPost',cat:'economy',desc:'نقاط تبادل',on:false},
    {id:'playershops',name:'PlayerShops',cat:'economy',desc:'متاجر لاعبين',on:false},
    {id:'baltop',name:'BalTop',cat:'economy',desc:'أغنى اللاعبين',on:false},
    {id:'paymulti',name:'PayMulti',cat:'economy',desc:'مضاعفة الدفع',on:false},
    {id:'dailyreward',name:'DailyReward',cat:'economy',desc:'مكافأة يومية',on:false},
    {id:'weeklyreward',name:'WeeklyReward',cat:'economy',desc:'مكافأة أسبوعية',on:false},
    {id:'vipshop',name:'VIPShop',cat:'economy',desc:'متجر VIP',on:false},
    {id:'blackmarket',name:'BlackMarket',cat:'economy',desc:'السوق السوداء',on:false},
    {id:'itemshop',name:'ItemShop',cat:'economy',desc:'متجر أغراض',on:false},

    // ═══ اللاعبين (40) ═══
    {id:'essentials_cmds',name:'EssentialsX Commands',cat:'player',desc:'أوامر أساسية: /tpa, /home',on:true},
    {id:'luckperms',name:'LuckPerms',cat:'admin',desc:'إدارة الصلاحيات',on:true},
    {id:'tab',name:'TAB',cat:'player',desc:'تخصيص قائمة اللاعبين',on:true},
    {id:'placeholderapi',name:'PlaceholderAPI',cat:'player',desc:'API للـ placeholders',on:true},
    {id:'skinsrestorer',name:'SkinsRestorer',cat:'player',desc:'استعادة الـ skins',on:true},
    {id:'chatmanager',name:'ChatManager',cat:'player',desc:'إدارة الشات',on:true},
    {id:'afkplus',name:'AntiAFK+',cat:'player',desc:'منع طرد AFK',on:true},
    {id:'discordsrv',name:'DiscordSRV',cat:'admin',desc:'ربط Discord',on:true},
    {id:'backpacks',name:'Backpacks',cat:'player',desc:'حقائب ظهر',on:false},
    {id:'nicknames',name:'Nicknames',cat:'player',desc:'تغيير الأسماء',on:false},
    {id:'heads',name:'HeadsDatabase',cat:'player',desc:'رؤوس لاعبين',on:false},
    {id:'silktouch',name:'SilkSpawners',cat:'player',desc:'نقل مولدات',on:false},
    {id:'homesystem',name:'HomeSystem',cat:'player',desc:'نظام بيوت متقدم',on:false},
    {id:'warpsystem',name:'WarpSystem',cat:'player',desc:'نظام نقاط انتقال',on:false},
    {id:'tpamulti',name:'TPAMulti',cat:'player',desc:'طلب انتقال متعدد',on:false},
    {id:'tpcoords',name:'TPCoords',cat:'player',desc:'انتقال بالإحداثيات',on:false},
    {id:'msgreply',name:'MsgReply',cat:'player',desc:'رد سريع على الرسائل',on:false},
    {id:'socialspy',name:'SocialSpy',cat:'player',desc:'متابعة المحادثات',on:false},
    {id:'flyzone',name:'FlyZone',cat:'player',desc:'مناطق طيران',on:false},
    {id:'speedmine',name:'SpeedMine',cat:'player',desc:'حفر سريع',on:false},
    {id:'doublejump',name:'DoubleJump',cat:'player',desc:'قفزة مزدوجة',on:false},
    {id:'jetpack',name:'JetPack',cat:'player',desc:'حقيبة نارية',on:false},
    {id:'godmode',name:'GodMode',cat:'player',desc:'وضع الإله',on:false},
    {id:'fly',name:'Fly',cat:'player',desc:'الطيران',on:false},
    {id:'vanish',name:'Vanish',cat:'player',desc:'الاختفاء',on:false},
    {id:'spectator',name:'Spectator',cat:'player',desc:'المشاهدة',on:false},
    {id:'heal',name:'Heal',cat:'player',desc:'العلاج',on:false},
    {id:'feed',name:'Feed',cat:'player',desc:'التغذية',on:false},
    {id:'kit',name:'Kit',cat:'player',desc:'أدوات جاهزة',on:false},
    {id:'spawn',name:'Spawn',cat:'player',desc:'العودة للـ spawn',on:false},
    {id:'back',name:'Back',cat:'player',desc:'العودة للمكان السابق',on:false},
    {id:'hat',name:'Hat',cat:'player',desc:'ارتداء القبعة',on:false},
    {id:'enderchest',name:'EnderChest',cat:'player',desc:'فتح صندوق Ender',on:false},
    {id:'craft',name:'Craft',cat:'player',desc:'صناعة في أي مكان',on:false},
    {id:'anvil',name:'Anvil',cat:'player',desc:'مسمار في أي مكان',on:false},
    {id:'enchant',name:'Enchant',cat:'player',desc:'تسحيم في أي مكان',on:false},
    {id:'repair',name:'Repair',cat:'player',desc:'إصلاح في أي مكان',on:false},
    {id:'trash',name:'Trash',cat:'player',desc:'سلة مهملات',on:false},
    {id:'report',name:'Report',cat:'player',desc:'الإبلاغ عن لاعب',on:false},
    {id:'warn',name:'Warn',cat:'player',desc:'تحذير لاعب',on:false},

    // ═══ العوالم (30) ═══
    {id:'multiverse',name:'Multiverse-Core',cat:'world',desc:'إدارة عوالم متعددة',on:true},
    {id:'dynmap',name:'Dynmap',cat:'world',desc:'خريطة ديناميكية',on:true},
    {id:'bluemap',name:'BlueMap',cat:'world',desc:'خريطة ثلاثية الأبعاد',on:false},
    {id:'mv_inventories',name:'MV-Inventories',cat:'world',desc:'مخزونات منفصلة',on:false},
    {id:'plotme',name:'PlotMe',cat:'world',desc:'نظام مساحات بناء',on:false},
    {id:'myworlds',name:'MyWorlds',cat:'world',desc:'إدارة عوالم',on:false},
    {id:'voidgen',name:'VoidGen',cat:'world',desc:'توليد عوالم فارغة',on:false},
    {id:'worldborder',name:'WorldBorder',cat:'world',desc:'حدود عالم',on:false},
    {id:'netherportals',name:'NetherPortals',cat:'world',desc:'تخصيص بوابات',on:false},
    {id:'timecontrol',name:'TimeControl',cat:'world',desc:'تحكم بالوقت',on:false},
    {id:'weathercontrol',name:'WeatherControl',cat:'world',desc:'تحكم بالطقس',on:false},
    {id:'terraincontrol',name:'TerrainControl',cat:'world',desc:'تحكم بالطبوغرافيا',on:false},
    {id:'worldgen',name:'WorldGen',cat:'world',desc:'توليد عوالم',on:false},
    {id:'biomectl',name:'BiomeControl',cat:'world',desc:'تحكم بالبيئات',on:false},
    {id:'oregen',name:'OreGen',cat:'world',desc:'توليد الخامات',on:false},
    {id:'treegen',name:'TreeGen',cat:'world',desc:'توليد الأشجار',on:false},
    {id:'structuregen',name:'StructureGen',cat:'world',desc:'توليد الهياكل',on:false},
    {id:'dungeongen',name:'DungeonGen',cat:'world',desc:'توليد الزنزانات',on:false},
    {id:'villagegen',name:'VillageGen',cat:'world',desc:'توليد القرى',on:false},
    {id:'citygen',name:'CityGen',cat:'world',desc:'توليد المدن',on:false},
    {id:'islandgen',name:'IslandGen',cat:'world',desc:'توليد الجزر',on:false},
    {id:'flatworld',name:'FlatWorld',cat:'world',desc:'عوالم مسطحة',on:false},
    {id:'amplified',name:'Amplified',cat:'world',desc:'عوالم مكبرة',on:false},
    {id:'superflat',name:'SuperFlat',cat:'world',desc:'عوالم مسطحة خارقة',on:false},
    {id:'skyworld',name:'SkyWorld',cat:'world',desc:'عالم سماوي',on:false},
    {id:'netherworld',name:'NetherWorld',cat:'world',desc:'عالم Nether',on:false},
    {id:'endworld',name:'EndWorld',cat:'world',desc:'عالم End',on:false},
    {id:'pocketworld',name:'PocketWorld',cat:'world',desc:'عوالم جيبية',on:false},
    {id:'minworld',name:'MiniWorld',cat:'world',desc:'عوالم صغيرة',on:false},
    {id:'megaworld',name:'MegaWorld',cat:'world',desc:'عوالم ضخمة',on:false},

    // ═══ الترفيه (40) ═══
    {id:'bedwars',name:'BedWars',cat:'fun',desc:'لعبة BedWars',on:false},
    {id:'skyblock',name:'ASkyBlock',cat:'fun',desc:'نظام SkyBlock',on:false},
    {id:'parkour',name:'Parkour',cat:'fun',desc:'مسارات Parkour',on:false},
    {id:'duels',name:'Duels',cat:'fun',desc:'قتال 1v1',on:false},
    {id:'arenapvp',name:'ArenaPvP',cat:'fun',desc:'منطقة PvP',on:false},
    {id:'treasurereward',name:'TreasureReward',cat:'fun',desc:'مكافآت يومية',on:false},
    {id:'deathmessages',name:'DeathMessages',cat:'fun',desc:'رسائل وفاة',on:false},
    {id:'mobarena',name:'MobArena',cat:'fun',desc:'﹗ arena مخلوقات',on:false},
    {id:'minigames',name:'Minigames',cat:'fun',desc:'ميني غيمز',on:false},
    {id:'trivia',name:'Trivia',cat:'fun',desc:'أسئلة معلومات',on:false},
    {id:'sitanywhere',name:'SitAnywhere',cat:'fun',desc:'الجلوس في أي مكان',on:false},
    {id:'cosmetics',name:'CosmeticsPlus',cat:'fun',desc:'تزيينات',on:false},
    {id:'marriage',name:'Marriage',cat:'fun',desc:'نظام زواج',on:false},
    {id:'pets',name:'PetMaster',cat:'fun',desc:'حيوانات أليفة',on:false},
    {id:'headhunting',name:'HeadHunting',cat:'fun',desc:'صيد رؤوس',on:false},
    {id:'treecapitator',name:'Treecapitator',cat:'fun',desc:'قطع الأشجار',on:false},
    {id:'veinminer',name:'VeinMiner',cat:'fun',desc:'حفر الأوردة',on:false},
    {id:'durabilityping',name:'DurabilityPing',cat:'fun',desc:'تنبيه التلف',on:false},
    {id:'nightmare',name:'Nightmare',cat:'fun',desc:'مخلوقات مرعبة',on:false},
    {id:'armorstandtools',name:'ArmorStandTools',cat:'fun',desc:'تخصيص دروع الخشب',on:false},
    {id:'dropparty',name:'DropParty',cat:'fun',desc:'حزب إسقاط',on:false},
    {id:'lottery_fun',name:'Lottery Fun',cat:'fun',desc:'يانصيب ترفيهي',on:false},
    {id:'wheeloffortune',name:'WheelOfFortune',cat:'fun',desc:'عجلة الحظ',on:false},
    {id:'dailylogin',name:'DailyLogin',cat:'fun',desc:'تسجيل دخول يومي',on:false},
    {id:'streak',name:'Streak',cat:'fun',desc:'أيام متتالية',on:false},
    {id:'achievements',name:'Achievements',cat:'fun',desc:'إنجازات',on:false},
    {id:'leaderboard',name:'Leaderboard',cat:'fun',desc:'لوحة صدارة',on:false},
    {id:'rankup',name:'RankUp',cat:'fun',desc:'ترقيات',on:false},
    {id:'title',name:'Titles',cat:'fun',desc:'ألقاب',on:false},
    {id:'particle',name:'Particles',cat:'fun',desc:'جسيمات',on:false},
    {id:'hologram',name:'Hologram',cat:'fun',desc:'هولوغرام',on:false},
    {id:'disguise',name:'Disguise',cat:'fun',desc:'تنكر',on:false},
    {id:'morph',name:'Morph',cat:'fun',desc:'تحول',on:false},
    {id:'furniture',name:'Furniture',cat:'fun',desc:'أثاث',on:false},
    {id:'player_heads',name:'PlayerHeads',cat:'fun',desc:'رؤوس لاعبين ترفيهية',on:false},
    {id:'skulls',name:'Skulls',cat:'fun',desc:'جماجم',on:false},
    {id:'paintings',name:'Paintings',cat:'fun',desc:'لوحات',on:false},
    {id:'books',name:'Books',cat:'fun',desc:'كتب',on:false},
    {id:'music',name:'Music',cat:'fun',desc:'موسيقى',on:false},
    {id:'fireworks',name:'Fireworks',cat:'fun',desc:'ألعاب نارية',on:false},

    // ═══ الإدارة (30) ═══
    {id:'lp_groups',name:'LuckPerms Groups',cat:'admin',desc:'إدارة المجموعات',on:true},
    {id:'bansystem',name:'BanSystem',cat:'admin',desc:'نظام حظر و طرد',on:true},
    {id:'admin_tools',name:'AdminTools',cat:'admin',desc:'أدوات الإدارة المتقدمة',on:true},
    {id:'essentials_admin',name:'EssentialsX Admin',cat:'admin',desc:'أوامر الإدارة المتقدمة',on:true},
    {id:'vault_admin',name:'Vault',cat:'admin',desc:'API الأمان والصلاحيات',on:true},
    {id:'server_logs',name:'ServerLogs',cat:'admin',desc:'سجلات السيرفر',on:true},
    {id:'permission_manager',name:'PermissionManager',cat:'admin',desc:'مدير الصلاحيات',on:true},
    {id:'console_logger',name:'ConsoleLogger',cat:'admin',desc:'تسجيل وحدة التحكم',on:true},
    {id:'server_monitor',name:'ServerMonitor',cat:'admin',desc:'مراقبة السيرفر',on:true},
    {id:'luckyperms',name:'LuckPerms Editor',cat:'admin',desc:'محرر الصلاحيات',on:false},
    {id:'commandspy',name:'CommandSpy',cat:'admin',desc:'متابعة الأوامر',on:false},
    {id:'alert',name:'Alert',cat:'admin',desc:'تنبيهات إدارية',on:false},
    {id:'freeze',name:'Freeze',cat:'admin',desc:'تجميد لاعب',on:false},
    {id:'jail',name:'Jail',cat:'admin',desc:'سجن لاعب',on:false},
    {id:'mute',name:'Mute',cat:'admin',desc:'كتم لاعب',on:false},
    {id:'kick',name:'Kick',cat:'admin',desc:'طرد لاعب',on:false},
    {id:'ban',name:'Ban',cat:'admin',desc:'حظر لاعب',on:false},
    {id:'tempban',name:'TempBan',cat:'admin',desc:'حظر مؤقت',on:false},
    {id:'ipban',name:'IPBan',cat:'admin',desc:'حظر IP',on:false},
    {id:'unban',name:'UnBan',cat:'admin',desc:'رفع الحظر',on:false},
    {id:'pardon',name:'Pardon',cat:'admin',desc:'عفو',on:false},
    {id:'broadcast',name:'Broadcast',cat:'admin',desc:'بث عام',on:false},
    {id:'announce',name:'Announce',cat:'admin',desc:'إعلان',on:false},
    {id:'broadcasttitle',name:'BroadcastTitle',cat:'admin',desc:'بث بعنوان',on:false},
    {id:'serverlist',name:'ServerList',cat:'admin',desc:'قائمة السيرفر',on:false},
    {id:'serverinfo',name:'ServerInfo',cat:'admin',desc:'معلومات السيرفر',on:false},
    {id:'serverreload',name:'ServerReload',cat:'admin',desc:'إعادة تحميل',on:false},
    {id:'serverbackup',name:'ServerBackup',cat:'admin',desc:'نسخ احتياطي',on:false},
    {id:'serverrestart',name:'ServerRestart',cat:'admin',desc:'إعادة تشغيل',on:false},

    // ═══ البوتات (20) ═══
    {id:'humanbehavior',name:'HumanBehavior',cat:'bots',desc:'سلوك بشري واقعي',on:true},
    {id:'aibehavior',name:'AI Engine',cat:'bots',desc:'محرك ذكاء اصطناعي',on:true},
    {id:'pathfinding',name:'PathFinding',cat:'bots',desc:'إيجاد مسارات',on:true},
    {id:'chatresponse',name:'ChatResponse',cat:'bots',desc:'ردود المحادثة',on:true},
    {id:'followplayer',name:'FollowPlayer',cat:'bots',desc:'متابعة اللاعبين',on:true},
    {id:'buildskill',name:'BuildSkill',cat:'bots',desc:'مهارة البناء',on:true},
    {id:'mineskill',name:'MineSkill',cat:'bots',desc:'مهارة الحفر',on:true},
    {id:'farmskill',name:'FarmSkill',cat:'bots',desc:'مهارة الزراعة',on:true},
    {id:'fightskill',name:'FightSkill',cat:'bots',desc:'مهارة القتال',on:true},
    {id:'craftskill',name:'CraftSkill',cat:'bots',desc:'مهارة الصناعة',on:true},
    {id:'fishskill',name:'FishSkill',cat:'bots',desc:'مهارة الصيد',on:true},
    {id:'sleepcycle',name:'SleepCycle',cat:'bots',desc:'دورة النوم',on:true},
    {id:'survivalinstinct',name:'SurvivalInstinct',cat:'bots',desc:'بقاء واقعي',on:true},
    {id:'weatherreact',name:'WeatherReact',cat:'bots',desc:'رد على الطقس',on:false},
    {id:'daynight',name:'DayNight',cat:'bots',desc:'دورة الليل والنهار',on:false},
    {id:'sociallearning',name:'SocialLearning',cat:'bots',desc:'تعلم اجتماعي',on:false},
    {id:'memorysystem',name:'MemorySystem',cat:'bots',desc:'نظام ذاكرة',on:false},
    {id:'goalsetting',name:'GoalSetting',cat:'bots',desc:'تحديد أهداف',on:false},
    {id:'threatassess',name:'ThreatAssess',cat:'bots',desc:'تقييم التهديدات',on:false},
    {id:'multiserver',name:'MultiServer',cat:'bots',desc:'إدارة سيرفرات متعددة',on:false}
  ];

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>🎯 إدارة الميزات — Sayed Bot v23</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#0d1117;--surface:rgba(22,27,34,.72);--surface2:rgba(30,39,50,.75);--surface3:rgba(40,50,65,.8);--border:rgba(255,255,255,.06);--border2:rgba(255,255,255,.03);--text:#e6edf3;--text2:#8b949e;--text3:#6e7681;--green:#3fb950;--green2:#56d364;--green-bg:rgba(63,185,80,.1);--blue:#58a6ff;--blue-bg:rgba(88,166,255,.1);--purple:#bc8cff;--purple-bg:rgba(188,140,255,.1);--amber:#d29922;--amber-bg:rgba(210,153,34,.1);--red:#f85149;--red-bg:rgba(248,81,73,.1);--cyan:#39d0d8;--radius:12px;--radius-sm:8px;--font:'Noto Kufi Arabic','Inter',system-ui,sans-serif;--mono:'JetBrains Mono',monospace;--glass:rgba(22,27,34,.65);--glass-blur:20px}
html,body{min-height:100vh}
body{background:var(--bg);background-image:radial-gradient(ellipse 80% 50% at 20% 0%,rgba(63,185,80,.06) 0%,transparent 50%),radial-gradient(ellipse 60% 40% at 80% 100%,rgba(88,166,255,.04) 0%,transparent 50%);color:var(--text);font-family:var(--font);font-size:14px;direction:rtl;padding:20px 24px}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(63,185,80,.25);border-radius:10px}

/* Header */
.page-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;padding-bottom:16px;border-bottom:1px solid var(--border);flex-wrap:wrap;gap:12px}
.page-title{font-size:20px;font-weight:900;display:flex;align-items:center;gap:8px}
.page-title span{background:linear-gradient(135deg,var(--green),var(--blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.header-actions{display:flex;gap:8px;flex-wrap:wrap}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:5px;padding:7px 14px;border-radius:var(--radius-sm);font-size:12px;font-weight:700;font-family:var(--font);cursor:pointer;border:1px solid rgba(255,255,255,.08);background:var(--glass);backdrop-filter:blur(10px);color:var(--text2);transition:all .2s;white-space:nowrap;text-decoration:none}
.btn:hover{transform:translateY(-1px);box-shadow:0 4px 12px rgba(0,0,0,.25)}.btn:active{transform:scale(.97)}
.btn-green{border-color:rgba(63,185,80,.25);color:var(--green);background:var(--green-bg)}.btn-green:hover{background:rgba(63,185,80,.18)}
.btn-red{border-color:rgba(248,81,73,.25);color:var(--red);background:var(--red-bg)}.btn-red:hover{background:rgba(248,81,73,.18)}
.btn-blue{border-color:rgba(88,166,255,.25);color:var(--blue);background:var(--blue-bg)}.btn-blue:hover{background:rgba(88,166,255,.18)}
.btn-purple{border-color:rgba(188,140,255,.25);color:var(--purple);background:var(--purple-bg)}.btn-purple:hover{background:rgba(188,140,255,.18)}
.btn-amber{border-color:rgba(210,153,34,.25);color:var(--amber);background:var(--amber-bg)}.btn-amber:hover{background:rgba(210,153,34,.18)}

/* Search & Filter */
.controls{display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap;align-items:center}
.search-box{flex:1;min-width:200px;background:var(--glass);border:1px solid rgba(255,255,255,.08);border-radius:var(--radius-sm);padding:9px 14px;color:var(--text);font-family:var(--font);font-size:13px;outline:none;transition:all .2s}
.search-box:focus{border-color:var(--green);box-shadow:0 0 0 2px rgba(63,185,80,.1)}
.filter-tabs{display:flex;gap:4px;flex-wrap:wrap}
.filter-tab{padding:6px 12px;border-radius:var(--radius-sm);font-size:11px;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.06);background:var(--glass);color:var(--text3);transition:all .2s;font-family:var(--font)}
.filter-tab:hover{border-color:rgba(255,255,255,.1);color:var(--text2)}
.filter-tab.active{background:var(--green-bg);border-color:rgba(63,185,80,.25);color:var(--green)}

/* Stats Bar */
.stats-bar{display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap}
.stat-pill{background:var(--glass);border:1px solid rgba(255,255,255,.06);border-radius:20px;padding:6px 14px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:6px}
.stat-pill .num{font-family:var(--mono);font-weight:900}

/* Category Section */
.cat-section{margin-bottom:20px}
.cat-header{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid var(--border)}
.cat-icon{font-size:18px}
.cat-name{font-size:15px;font-weight:800;flex:1}
.cat-count{font-size:11px;color:var(--text3);font-family:var(--mono);background:rgba(255,255,255,.05);padding:2px 8px;border-radius:10px}
.cat-toggle{font-size:11px;color:var(--green);cursor:pointer;font-weight:700;transition:color .2s;background:none;border:none;font-family:var(--font)}
.cat-toggle:hover{color:var(--green2)}

/* Feature Cards */
.features-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px}
.feature-card{background:var(--glass);border:1px solid rgba(255,255,255,.06);border-radius:var(--radius-sm);padding:12px 14px;display:flex;align-items:center;gap:12px;transition:all .2s}
.feature-card:hover{border-color:rgba(255,255,255,.1);background:var(--surface2)}
.feature-card.disabled{opacity:.5}
.feature-info{flex:1;min-width:0}
.feature-name{font-size:12px;font-weight:700;margin-bottom:2px}
.feature-desc{font-size:10px;color:var(--text3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* Toggle Switch */
.toggle{position:relative;width:36px;height:20px;flex-shrink:0;display:inline-block}
.toggle input{opacity:0;width:0;height:0;position:absolute}
.toggle-slider{position:absolute;inset:0;background:rgba(255,255,255,.08);border:1px solid var(--border);border-radius:20px;cursor:pointer;transition:all .3s}
.toggle-slider::before{content:'';position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:var(--text3);transition:all .3s}
.toggle input:checked+.toggle-slider{background:var(--green);border-color:var(--green)}
.toggle input:checked+.toggle-slider::before{transform:translateX(-16px);background:#fff}

/* Toast */
.toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(12px);background:var(--glass);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1);border-radius:var(--radius);padding:10px 20px;font-size:12px;font-weight:700;opacity:0;transition:all .3s;pointer-events:none;z-index:9999;box-shadow:0 8px 30px rgba(0,0,0,.4)}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.toast.ok{border-color:rgba(63,185,80,.4);color:var(--green)}
.toast.err{border-color:rgba(248,81,73,.4);color:var(--red)}

/* Empty */
.empty{text-align:center;color:var(--text3);padding:40px;font-size:14px}

/* Responsive */
@media(max-width:768px){.features-grid{grid-template-columns:1fr}.page-header{flex-direction:column;align-items:flex-start}}
</style>
</head>
<body>

<div class="page-header">
  <h1 class="page-title">🎯 <span>إدارة الميزات</span></h1>
  <div class="header-actions">
    <a href="/" class="btn btn-blue">📊 لوحة التحكم</a>
    <button class="btn btn-green" onclick="saveAll()">💾 حفظ</button>
    <button class="btn btn-purple" onclick="exportFeatures()">📤 تصدير</button>
    <button class="btn btn-amber" onclick="document.getElementById('importFile').click()">📥 استيراد</button>
    <input type="file" id="importFile" accept=".json" style="display:none" onchange="importFeatures(event)">
  </div>
</div>

<div class="controls">
  <input type="text" class="search-box" id="searchBox" placeholder="🔍 بحث بالاسم..." oninput="filterFeatures()">
  <div class="filter-tabs" id="filterTabs">
    <div class="filter-tab active" data-cat="all" onclick="setFilter('all')">الكل</div>
    ${cats.map(c=>`<div class="filter-tab" data-cat="${c.id}" onclick="setFilter('${c.id}')" style="--c:${c.color}">${c.icon} ${c.name}</div>`).join('')}
  </div>
</div>

<div class="stats-bar" id="statsBar"></div>

<div id="featuresContainer"></div>

<div class="toast" id="toast"></div>

<script>
const CATS=${JSON.stringify(cats)};
let ALL_FEATURES=${JSON.stringify(allFeatures)};
let currentFilter='all';
let features={};

// Load saved state
try{const s=localStorage.getItem('sb_features');if(s)features=JSON.parse(s);}catch(_){}
// Merge with defaults
ALL_FEATURES.forEach(f=>{if(features[f.id]===undefined)features[f.id]=f.on;});

function render(){
  var q=(document.getElementById('searchBox').value||'').toLowerCase();
  var filtered=ALL_FEATURES.filter(function(f){
    if(currentFilter!=='all'&&f.cat!==currentFilter)return false;
    if(q&&f.name.toLowerCase().indexOf(q)<0&&f.desc.toLowerCase().indexOf(q)<0)return false;
    return true;
  });
  
  var enabled=ALL_FEATURES.filter(function(f){return features[f.id];}).length;
  document.getElementById('statsBar').innerHTML='<div class="stat-pill" style="border-color:rgba(63,185,80,.3);color:var(--green)">✅ المفعلة: <span class="num">'+enabled+'</span></div><div class="stat-pill" style="border-color:rgba(248,81,73,.3);color:var(--red)">❌ المعطّلة: <span class="num">'+(ALL_FEATURES.length-enabled)+'</span></div><div class="stat-pill" style="border-color:rgba(88,166,255,.3);color:var(--blue)">📊 الإجمالي: <span class="num">'+ALL_FEATURES.length+'</span></div>';

  var grouped={};
  filtered.forEach(function(f){if(!grouped[f.cat])grouped[f.cat]=[];grouped[f.cat].push(f);});

  var html='';
  CATS.forEach(function(c){
    var feats=grouped[c.id];
    if(!feats||!feats.length)return;
    var catEnabled=feats.filter(function(f){return features[f.id];}).length;
    html+='<div class="cat-section" data-cat="'+c.id+'">';
    html+='<div class="cat-header">';
    html+='<span class="cat-icon">'+c.icon+'</span>';
    html+='<span class="cat-name" style="color:'+c.color+'">'+c.name+'</span>';
    html+='<span class="cat-count">'+catEnabled+'/'+feats.length+'</span>';
    html+='<button class="cat-toggle" data-cid="'+c.id+'" onclick="toggleCat(this.dataset.cid)">تشغيل الكل / إيقاف الكل</button>';
    html+='</div>';
    html+='<div class="features-grid">';
    feats.forEach(function(f){
      var cls=features[f.id]?'feature-card':'feature-card disabled';
      var chk=features[f.id]?'checked':'';
      html+='<div class="'+cls+'" id="fc-'+f.id+'">';
      html+='<label class="toggle">';
      html+='<input type="checkbox" '+chk+' data-fid="'+f.id+'" onchange="toggleFeature(this.dataset.fid,this.checked)">';
      html+='<span class="toggle-slider"></span>';
      html+='</label>';
      html+='<div class="feature-info">';
      html+='<div class="feature-name">'+f.name+'</div>';
      html+='<div class="feature-desc">'+f.desc+'</div>';
      html+='</div></div>';
    });
    html+='</div></div>';
  });
  
  if(!filtered.length)html='<div class="empty">لا توجد ميزات مطابقة للبحث</div>';
  document.getElementById('featuresContainer').innerHTML=html;
}

function toggleFeature(id,val){
  features[id]=val;
  const card=document.getElementById('fc-'+id);
  if(card)card.classList.toggle('disabled',!val);
  localStorage.setItem('sb_features',JSON.stringify(features));
  updateStats();
}

function toggleCat(catId){
  const feats=ALL_FEATURES.filter(f=>f.cat===catId);
  const allOn=feats.every(f=>features[f.id]);
  feats.forEach(f=>{features[f.id]=!allOn;});
  localStorage.setItem('sb_features',JSON.stringify(features));
  render();
}

function setFilter(cat){
  currentFilter=cat;
  document.querySelectorAll('.filter-tab').forEach(t=>t.classList.toggle('active',t.dataset.cat===cat));
  render();
}

function filterFeatures(){render();}

function updateStats(){
  const enabled=ALL_FEATURES.filter(f=>features[f.id]).length;
  document.getElementById('statsBar').innerHTML=\`
    <div class="stat-pill" style="border-color:rgba(63,185,80,.3);color:var(--green)">✅ المفعلة: <span class="num">\${enabled}</span></div>
    <div class="stat-pill" style="border-color:rgba(248,81,73,.3);color:var(--red)">❌ المعطّلة: <span class="num">\${ALL_FEATURES.length-enabled}</span></div>
    <div class="stat-pill" style="border-color:rgba(88,166,255,.3);color:var(--blue)">📊 الإجمالي: <span class="num">\${ALL_FEATURES.length}</span></div>
  \`;
}

async function saveAll(){
  try{
    await fetch('/api/features/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({features})});
    showToast('✅ تم حفظ جميع التغييرات','ok');
  }catch(e){showToast('❌ فشل الحفظ','err');}
}

function exportFeatures(){
  const data=JSON.stringify({features,exportedAt:new Date().toISOString()},null,2);
  const blob=new Blob([data],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='features-config.json';a.click();
  showToast('✅ تم التصدير','ok');
}

function importFeatures(e){
  const file=e.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=function(ev){
    try{
      const data=JSON.parse(ev.target.result);
      if(data.features){Object.assign(features,data.features);localStorage.setItem('sb_features',JSON.stringify(features));render();showToast('✅ تم الاستيراد','ok');}
      else showToast('❌ ملف غير صالح','err');
    }catch(_){showToast('❌ ملف غير صالح','err');}
  };
  reader.readAsText(file);
}

function showToast(msg,type){
  const t=document.getElementById('toast');t.textContent=msg;t.className='toast show '+type;
  clearTimeout(showToast._t);showToast._t=setTimeout(()=>t.className='toast',3000);
}

render();
</script>
</body>
</html>`;
}

// ════════════════════════════════════════════════════════════════════════════
//  EXPRESS SERVER
// ════════════════════════════════════════════════════════════════════════════
const app  = express();
let coord  = new TeamCoordinator();

app.use(express.json());
app.use(express.urlencoded({ extended:true }));

// ANTI-01: منع HuggingFace من إيقاف الـ Space
app.use((req, res, next) => {
  res.setHeader('Cache-Control','no-store, no-cache, must-revalidate');
  res.setHeader('X-Bot-Status','running');
  next();
});

// Health Check — ANTI-01 + ANTI-02
app.get('/healthz', (req,res) => {
  const online = coord.count();
  // ANTI-02: لو كل البوتات في سبات عميق أكتر من 20 دقيقة → شغّل Aternos
  const allSleep = coord.slots.length > 0 && coord.slots.every(s => s.deepSleep);
  if (allSleep && !aternosRunning) {
    const oldest = Math.min(...coord.slots.map(s => s._deepSleepStart || Date.now()));
    if (Date.now() - oldest > 20 * 60000) {
      sysLog('🔄', 'healthz: كل البوتات في سبات عميق — تشغيل Aternos');
      triggerAternos();
    }
  }
  res.json({
    status:'ok', botsOnline:online, botsTotal:coord.slots.length,
    uptime:Math.floor(process.uptime()), configured:CFG.isConfigured,
    host:CFG.host, version:autoVersion||CFG.version,
    plugins:detectedPlugins.length,
    tps:performanceData.tps, lag:performanceData.lag,
    allSleep, aternosRunning,
  });
});

// ANTI-01: Ping endpoint
app.get('/ping', (req,res) => res.send('pong'));

// Setup: Test server connection from browser
app.get('/api/ping-server', async (req, res) => {
  const host = String(req.query.host||'').trim().slice(0,200);
  const port = Math.max(1, Math.min(65535, parseInt(req.query.port)||25565));
  if (!host) { res.json({online:false, error:'no host'}); return; }
  try {
    const mcProto = require('minecraft-protocol');
    const t = Date.now();
    mcProto.ping({ host, port, closeTimeout:5000 }, (err, data) => {
      if (err) { res.json({online:false, error:err.message}); return; }
      const ping = Date.now()-t;
      const version = data && (data.version?.name || data.version);
      res.json({ online:true, ping, version: version||'unknown',
        players: data && data.players
          ? { online: data.players.online, max: data.players.max } : null });
    });
  } catch(e) {
    res.json({online:false, error:e.message});
  }
});

// Dashboard
app.get('/', (req,res) => {
  if (!CFG.isConfigured) { res.redirect('/setup'); return; }
  res.send(getDashboardHTML(coord));
});

// Setup Wizard
app.get('/setup', (req,res) => res.send(getSetupHTML()));

// Features Management Page
app.get('/features', (req,res) => res.send(getFeaturesHTML()));

// Save Config & Start Bots
app.post('/api/setup', async (req,res) => {
  try {
    const { host, port, version, botCount, bot1Name, bot2Name, bot3Name, bot4Name,
            host2, port2, version2, botCount2 } = req.body;
    if (!host || host.trim()==='') { res.json({ok:false,error:'عنوان السيرفر مطلوب'}); return; }
    saveConfig({ host:host.trim(), port:parseInt(port)||25565, version:version||'auto',
      botCount:parseInt(botCount)||4,
      bot1Name:bot1Name||'Alex_miner26', bot2Name:bot2Name||'Steve_builder',
      bot3Name:bot3Name||'NightExplorer',  bot4Name:bot4Name||'RedstoneKing',
      host2:(host2||'').trim(), port2:parseInt(port2)||25565,
      version2:version2||'auto', botCount2:parseInt(botCount2)||2 });
    sysLog('⚙️',`إعداد جديد: ${CFG.host}:${CFG.port} | إصدار: ${CFG.version}`);
    addEvent('info',`⚙️ إعداد جديد: ${CFG.host}:${CFG.port}`);
    // FIX-2: دمّر الـ coord القديم تماماً حتى لا يتصل البوتات القديمة من جديد
    try { coord.destroy(); } catch(_){}
    detectedPlugins.length = 0;   // صفّر البلاجن للسيرفر الجديد
    autoVersion = null;
    await sleep(3000);
    coord = new TeamCoordinator();
    const teamCfg = buildTeamCfg();
    teamCfg.forEach(c => coord.add(new BotSlot(c)));
    // DUAL-SERVER: أضف بوتات السيرفر الثاني إن وجد
    if (CFG.host2) {
      buildTeamCfg2().forEach(c => coord.add(new BotSlot(c)));
      sysLog('🌐',`سيرفر ثاني: ${CFG.host2}:${CFG.port2}`);
    }
    coord.startAll();
    res.json({ok:true});
  } catch(e) {
    res.json({ok:false,error:e.message});
  }
});

// Bot Status API
app.get('/api/status', (req,res) => {
  res.json({
    ok:true, bots:coord.status(), online:coord.count(),
    plugins:detectedPlugins,
    performance:{ ...performanceData, ecoMode:performanceData.ecoMode },
    config:{ host:CFG.host, port:CFG.port, version:CFG.version, autoVersion },
    events:EVENT_LOG.slice(0,20),
    aternosRunning,
    hfSpaceUrl: HF_SPACE_URL || null,
    optimizer: serverOptimizer ? serverOptimizer.getStatus() : null,
  });
});

// Server Optimizer API
app.get('/api/optimizer', (req,res) => {
  if (!serverOptimizer) {
    res.json({ok:false, error:'Server Optimizer غير مفعل'});
    return;
  }
  res.json({ok:true, ...serverOptimizer.getStatus()});
});

app.post('/api/optimizer/mode', (req,res) => {
  if (!serverOptimizer) {
    res.json({ok:false, error:'Server Optimizer غير مفعل'});
    return;
  }
  const { mode } = req.body;
  if (!mode || !['critical','moderate','normal'].includes(mode)) {
    res.json({ok:false, error:'وضع غير صحيح — استخدم: critical, moderate, normal'});
    return;
  }
  const success = serverOptimizer.setMode(mode);
  res.json({ok:success, msg:success ? `تم تغيير الوضع إلى ${mode}` : 'فشل التغيير'});
});

app.post('/api/optimizer/force', (req,res) => {
  if (!serverOptimizer) {
    res.json({ok:false, error:'Server Optimizer غير مفعل'});
    return;
  }
  serverOptimizer.forceOptimization();
  res.json({ok:true, msg:'تم التحسين الإجباري'});
});

// SEC: قائمة الأوام�� المسموحة فقط من الداشبورد
const ALLOWED_BOT_CMDS = new Set(['stop','restart','plugins','optimize','come','follow','sleep','wake']);

// Bot Command API
app.post('/api/cmd', (req,res) => {
  try {
    const { botId, cmd } = req.body;
    // SEC: تحقق من صحة الأمر قبل تنفيذه
    if (!cmd || !ALLOWED_BOT_CMDS.has(String(cmd))) {
      res.json({ok:false, error:`أمر غير مسموح: ${String(cmd).slice(0,20)}`}); return;
    }
    const slot = coord.slots[parseInt(botId)];
    if (!slot) { res.json({ok:false,error:'بوت غير موجود'}); return; }
    if (cmd==='stop') {
      if (slot._reconnTimer) { clearTimeout(slot._reconnTimer); slot._reconnTimer=null; }
      if (slot.bot) { try{slot.bot.quit();}catch(_){} }
      res.json({ok:true,msg:'تم إيقاف البوت'});
    } else if (cmd==='restart') {
      if (slot.bot) { try{slot.bot.quit();}catch(_){} }
      slot.deepSleep=false;
      setTimeout(()=>slot.connect(),3000);
      res.json({ok:true,msg:'جاري إعادة التشغيل'});
    } else if (cmd==='plugins' && slot.bot) {
      slot.scanPlugins(slot.bot);
      res.json({ok:true,msg:'جاري فحص البلاجن'});
    } else if (cmd==='optimize' && slot.bot && slot.isOp) {
      slot.optimizePerformance(slot.bot);
      res.json({ok:true,msg:'جاري تحسين الأداء'});
    } else {
      slot.cmdQueue.push({type:cmd, sender:'dashboard'});
      res.json({ok:true,msg:`أمر [${cmd}] أُضيف للقائمة`});
    }
  } catch(e) { res.json({ok:false,error:e.message}); }
});

// Control All
app.post('/api/control', (req,res) => {
  const { action } = req.body;
  if (action==='stop')    { coord.stopAll();    addEvent('info','⏹ تم إيقاف جميع البوتات'); }
  if (action==='restart') { coord.restartAll(); addEvent('info','🔄 جاري إعادة تشغيل جميع البوتات'); }
  res.json({ok:true});
});

// Grant OP يدوياً لبوت محدد وفحص البلاجن
app.post('/api/grant-op', (req,res) => {
  try {
    const { botId } = req.body;
    const slot = coord.slots[botId];
    if (!slot) { res.json({ok:false,error:'بوت غير موجود'}); return; }
    if (!slot.bot) { res.json({ok:false,error:'البوت غير متصل حالياً'}); return; }
    slot.isOp = true;
    slot.scanPlugins(slot.bot, true);
    addEvent('op',`👑 ${slot.cfg.username} مُنح OP يدوياً — جاري فحص البلاجن`);
    res.json({ok:true, msg:`${slot.cfg.username} الآن OP — جاري فحص البلاجن (5 ثواني)`});
  } catch(e){ res.json({ok:false,error:e.message}); }
});

// Force Scan — يفحص البلاجن بدون شرط OP (المستخدم منح OP يدوياً)
app.post('/api/force-scan', (req,res) => {
  let scanned = 0;
  for (const slot of coord.slots) {
    if (slot.bot) {
      slot.isOp = true;
      slot.scanPlugins(slot.bot, true);
      scanned++;
    }
  }
  if (scanned === 0) {
    res.json({ok:false, error:'لا يوجد بوت متصل حالياً'});
  } else {
    addEvent('plugin', `🔍 بدأ فحص البلاجن على ${scanned} بوت (force)`);
    res.json({ok:true, msg:`جاري فحص البلاجن على ${scanned} بوت...`});
  }
});

// Plugins API
app.get('/api/plugins', (req,res) => res.json({ok:true,plugins:detectedPlugins}));

// Performance API
app.get('/api/perf', (req,res) => res.json({ok:true,...performanceData}));

// CHAT-01: إرسال رسالة في السيرفر من الداشبورد
app.post('/api/send-chat', (req,res) => {
  try {
    const { botId, msg } = req.body;
    if (!msg || !String(msg).trim()) { res.json({ok:false,error:'الرسالة فارغة'}); return; }
    const slot = coord.slots[parseInt(botId) || 0];
    if (!slot) { res.json({ok:false,error:'بوت غير موجود'}); return; }
    if (!slot.bot) { res.json({ok:false,error:'البوت غير متصل حالياً'}); return; }

    // SEC: rate limit — منع الـ spam
    const now = Date.now();
    const last = _chatRateMap.get(slot.cfg.id) || 0;
    if (now - last < 2000) { res.json({ok:false,error:'انتظر ثانيتين بين الرسائل'}); return; }
    _chatRateMap.set(slot.cfg.id, now);

    // SEC: إزالة الـ control chars ومنع أوامر / المباشرة (إلا لو OP)
    let cleanMsg = String(msg).trim()
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g,'') // control chars
      .slice(0, 200);
    if (cleanMsg.startsWith('/') && !slot.isOp) {
      res.json({ok:false, error:'أوامر / غير مسموحة بدون OP'}); return;
    }
    if (!cleanMsg) { res.json({ok:false,error:'رسالة فارغة بعد التنظيف'}); return; }

    slot.bot.chat(cleanMsg);
    addEvent('chat', `💬 [داشبورد→${slot.cfg.username}]: ${cleanMsg}`);
    res.json({ok:true, msg:`تم الإرسال عبر ${slot.cfg.username}`});
  } catch(e) { res.json({ok:false,error:e.message}); }
});

// ROLE-01: سجل اللاعبين API
app.get('/api/players', (req,res) => {
  const list = [...playerRegistry.entries()].map(([name, p]) => ({
    name, ...p, online: p.joinedAt !== null,
  }));
  res.json({ ok:true, total: playerRegistry.size, players: list });
});

// ANTI-02: تشغيل Aternos يدوياً من الداشبورد
app.post('/api/aternos-start', (req,res) => {
  if (aternosRunning) {
    res.json({ok:false, error:'Aternos يعمل بالفعل، انتظر حتى ينتهي'});
    return;
  }
  triggerAternos();
  res.json({ok:true, msg:'جاري تشغيل Aternos... تحقق من سجل الأحداث'});
});

// HF-ALIVE: إبقاء HuggingFace Space حي — طبقتين
// طبقة 1: ping داخلي يمنع Docker من اعتبار الـ container idle
// طبقة 2: ping خارجي على URL الـ Space (يمنع HF من إيقافه)
// HF_SPACE_URL: يُكتشف تلقائياً من SPACE_HOST (HuggingFace يضبطه تلقائياً)
const HF_SPACE_URL = process.env.HF_SPACE_URL ||
  (process.env.SPACE_HOST ? `https://${process.env.SPACE_HOST}` : '') ||
  (process.env.SPACE_ID  ? `https://${process.env.SPACE_ID.replace('/','-')}.hf.space` : '');

function keepAlive() {
  // — طبقة 1: self-ping داخلي ───────────────────────────────────────────
  try {
    http.get(`http://localhost:${CFG.dashPort}/healthz`, r => r.resume()).on('error',()=>{});
  } catch(_){}

  // — طبقة 2: ping خارجي على HF Space URL ───────────────────────────────
  if (HF_SPACE_URL) {
    try {
      const https = require('https');
      const target = HF_SPACE_URL.replace(/\/$/, '') + '/healthz';
      const mod = target.startsWith('https') ? https : http;
      const req = mod.get(target, { headers:{'User-Agent':'SayedBotTeam-KeepAlive/1.0'}, timeout:15000 }, r => {
        r.resume();
        sysLog('🏓', `HF ping → ${r.statusCode}`);
      });
      req.on('error', () => {});
      req.on('timeout', () => req.destroy());
    } catch(_){}
  }
}

// HF-WAKE: endpoint مخصص للـ external monitors (cron-job.org / UptimeRobot)
app.get('/wake', (_req, res) => {
  res.json({ ok:true, ts: Date.now(), bots: coord?.count() || 0 });
});

setInterval(keepAlive, 4*60000); // كل 4 دقائق — يمنع HF pause

// ════════════════════════════════════════════════════════════════════════════
//  GUARDIAN 24/7 — حارس يتأكد كل 90 ثانية أن البوتات متصلة أو في طريقها
//  للاتصال. لو لقى سلوت "ميت" (لا بوت، لا اتصال جارٍ، لا مؤقت إعادة اتصال،
//  ولا نوم عميق) يجبره على إعادة الاتصال فوراً. هذا يضمن عدم بقاء السيرفر
//  فارغاً أبداً حتى لو فشلت كل آليات إعادة الاتصال الأخرى.
// ════════════════════════════════════════════════════════════════════════════
setInterval(() => {
  try {
    if (!coord || !coord.slots || coord.dead) return;
    for (const s of coord.slots) {
      if (!s.bot && !s.connecting && !s._reconnTimer && !s.deepSleep) {
        sysLog('🛡️', `Guardian: ${s.cfg.username} عالق بدون اتصال → إعادة اتصال إجبارية`);
        addEvent('info', `🛡️ Guardian أعاد ${s.cfg.username} للاتصال`);
        try { s.scheduleReconnect(2000); } catch(_){}
      }
      // لو النوم العميق طال أكثر من 10 دقائق — أيقظه بالقوة
      if (s.deepSleep && s._deepSleepStart && Date.now() - s._deepSleepStart > 10*60000) {
        sysLog('🛡️', `Guardian: ${s.cfg.username} في نوم عميق طويل → إيقاظ إجباري`);
        s.deepSleep = false; s.connRefused = 0;
        try { s.scheduleReconnect(2000); } catch(_){}
      }
    }
  } catch(_){}
}, 90000);

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 NEW MODULES INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════
const security    = new SecurityManager();
const features    = new FeaturesEngine();
const connManager = new ConnectionManager();
const aiEngine    = new AIEngine();
const perfOpt     = new PerformanceOptimizer({ memoryLimitMB: 380, autoTune: true });
const multiServer = new MultiServerManager();

// تهيئة الموديولات
features.init();
perfOpt.start();

// ════════════════════════════════════════════════════════════════════════════
//  Smart Job System — إدارة الوظائف الذكية لكل بوت
// ════════════════════════════════════════════════════════════════════════════
const jobSystems = new Map(); // botId → SmartJobSystem

function getJobSystemForBot(botId, botInstance) {
  if (jobSystems.has(botId)) return jobSystems.get(botId);
  const js = new SmartJobSystem(botInstance, { behaviorMode: 'balanced' });
  jobSystems.set(botId, js);
  return js;
}

function removeJobSystem(botId) {
  const js = jobSystems.get(botId);
  if (js) { js.destroy(); jobSystems.delete(botId); }
}

// خطة العمل المشتركة بين البوتات
let sharedPlan = null;

function generateSharedPlan(botCount) {
  const tempBot = { entity: null, registry: null };
  const tempJS = new SmartJobSystem(tempBot);
  sharedPlan = tempJS.generatePlan(botCount);
  return sharedPlan;
}

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 FEATURES API — GET/POST /api/features
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/features', (req, res) => {
  res.json({ ok: true, ...features.getApiData() });
});

app.get('/api/features/:id', (req, res) => {
  const f = features.getFeature(req.params.id);
  if (!f) { res.json({ ok: false, error: 'ميزة غير موجودة' }); return; }
  res.json({ ok: true, feature: f });
});

app.post('/api/features/toggle', security.checkApiRateLimit ? (req, res, next) => {
  if (!security.checkApiRateLimit(req.ip)) {
    res.status(429).json({ ok: false, error: 'Too many requests' });
    return;
  }
  next();
} : (req, res, next) => next(), (req, res) => {
  try {
    const { featureId, enabled } = req.body;
    if (!featureId) { res.json({ ok: false, error: 'featureId مطلوب' }); return; }
    const result = features.toggleFeature(featureId, !!enabled);
    res.json({ ok: result });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/features/config', (req, res) => {
  try {
    const { featureId, config } = req.body;
    if (!featureId) { res.json({ ok: false, error: 'featureId مطلوب' }); return; }
    const result = features.updateFeatureConfig(featureId, config);
    res.json({ ok: result });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/features/preset', (req, res) => {
  try {
    const { presetId } = req.body;
    if (!presetId) { res.json({ ok: false, error: 'presetId مطلوب' }); return; }
    const result = features.applyPreset(presetId);
    res.json({ ok: result, preset: presetId });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/features/export', (req, res) => {
  try {
    const data = features.exportConfig();
    res.json({ ok: true, data });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/features/import', (req, res) => {
  try {
    const { data } = req.body;
    if (!data) { res.json({ ok: false, error: 'data مطلوب' }); return; }
    const result = features.importConfig(data);
    res.json({ ok: result });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.get('/api/features/stats', (req, res) => {
  res.json({ ok: true, ...features.getStats() });
});

// Save features from management page
app.post('/api/features/save', (req, res) => {
  try {
    const { features: newFeatures } = req.body;
    if (!newFeatures || typeof newFeatures !== 'object') {
      res.json({ ok: false, error: 'features مطلوب' }); return;
    }
    Object.entries(newFeatures).forEach(([id, enabled]) => {
      features.toggleFeature(id, !!enabled);
    });
    res.json({ ok: true, msg: 'تم حفظ ' + Object.keys(newFeatures).length + ' ميزة' });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 ATERNOS API — Server Status + Auto Start
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/aternos/status', async (req, res) => {
  try {
    if (!serverMonitor) { res.json({ ok: false, error: 'Monitor غير متاح' }); return; }
    const status = await serverMonitor.api.getFullStatus();
    res.json({ ok: true, ...status });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/aternos/start', async (req, res) => {
  try {
    if (!serverMonitor) { res.json({ ok: false, error: 'Monitor غير متاح' }); return; }
    const started = await serverMonitor.api.startServer();
    res.json({ ok: started, msg: started ? 'جاري تشغيل السيرفر...' : 'فشل التشغيل' });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/aternos/stop', async (req, res) => {
  try {
    if (!serverMonitor) { res.json({ ok: false, error: 'Monitor غير متاح' }); return; }
    const stopped = await serverMonitor.api.stopServer();
    res.json({ ok: stopped, msg: stopped ? 'جاري إيقاف السيرفر...' : 'فشل الإيقاف' });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 HUMAN BEHAVIOR API — 100 ميزة سلوك بشري
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/human/status', (req, res) => {
  try {
    const statuses = coord.slots.map(s => ({
      id: s.cfg.id,
      username: s.cfg.username,
      human: s.humanBehavior ? s.humanBehavior.getStatus() : null,
    }));
    res.json({ ok: true, slots: statuses });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.get('/api/human/features', (req, res) => {
  try {
    const slot = coord.slots[0];
    if (!slot?.humanBehavior) { res.json({ ok: false, error: 'HumanBehavior غير متاح' }); return; }
    const hb = slot.humanBehavior;
    res.json({
      ok: true,
      features: Object.entries(hb.features).map(([id, f]) => ({ id, ...f })),
      personality: hb._personality,
      stats: hb.getStats(),
    });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/human/toggle', (req, res) => {
  try {
    const { featureId, enabled } = req.body;
    if (!featureId) { res.json({ ok: false, error: 'featureId مطلوب' }); return; }
    let toggled = 0;
    coord.slots.forEach(s => {
      if (s.humanBehavior) {
        s.humanBehavior.toggleFeature(featureId, !!enabled);
        toggled++;
      }
    });
    res.json({ ok: true, toggled, featureId, enabled: !!enabled });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/human/intensity', (req, res) => {
  try {
    const { intensity } = req.body;
    if (!['low', 'normal', 'high', 'maximum'].includes(intensity)) {
      res.json({ ok: false, error: 'intensity يجب أن يكون: low, normal, high, maximum' });
      return;
    }
    coord.slots.forEach(s => {
      if (s.humanBehavior) s.humanBehavior.setIntensity(intensity);
    });
    res.json({ ok: true, intensity });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 RECOVERY API — Auto Recovery Status
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/recovery/status', (req, res) => {
  try {
    if (!autoRecovery) { res.json({ ok: false, error: 'AutoRecovery غير متاح' }); return; }
    res.json({ ok: true, ...autoRecovery.getStatus() });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/recovery/reset', (req, res) => {
  try {
    if (!autoRecovery) { res.json({ ok: false, error: 'AutoRecovery غير متاح' }); return; }
    autoRecovery.reset();
    res.json({ ok: true, msg: 'تم إعادة تعيين التعافي' });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v19.0 CONNECTION MANAGER API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/connection/stats', (req, res) => {
  res.json({ ok: true, ...connManager.getStatus() });
});

// ═══════════��════════════════���═══════════════════════════════════════════════
//  v19.0 SECURITY API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/security/status', (req, res) => {
  res.json({ ok: true, ...security.getStatus() });
});

app.post('/api/security/login', (req, res) => {
  try {
    const { password } = req.body;
    const result = security.login(password, req.ip || 'unknown');
    res.json(result);
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v23.0 AI ENGINE API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/ai/status', (req, res) => {
  res.json({ ok: true, ...aiEngine.getStatus() });
});

app.get('/api/ai/metrics', (req, res) => {
  res.json({ ok: true, metrics: aiEngine.getMetrics() });
});

app.post('/api/ai/memory/add', (req, res) => {
  try {
    const { type, content, importance } = req.body;
    aiEngine.memory.remember(type, content, importance || 5);
    res.json({ ok: true });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/ai/personality/update', (req, res) => {
  try {
    const { trait, value } = req.body;
    if (aiEngine.personality[trait] !== undefined) {
      aiEngine.personality[trait] = Math.max(0, Math.min(1, value));
      res.json({ ok: true });
    } else {
      res.json({ ok: false, error: 'Trait غير موجود' });
    }
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

// ════════════════════════════════════════════════════════════════════════════
//  v23.0 PERFORMANCE OPTIMIZER API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/performance/metrics', (req, res) => {
  res.json({ ok: true, ...perfOpt.getMetrics() });
});

app.get('/api/performance/health', (req, res) => {
  res.json({ ok: true, ...perfOpt.getHealth() });
});

app.post('/api/performance/gc', (req, res) => {
  try {
    if (global.gc) {
      global.gc();
      res.json({ ok: true, msg: 'تم تشغيل GC يدوياً' });
    } else {
      res.json({ ok: false, error: 'GC غير متاح — أضف --expose-gc' });
    }
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/performance/cache/clear', (req, res) => {
  perfOpt.cacheClear();
  res.json({ ok: true, msg: 'تم مسح الكاش' });
});

// ════════════════════════════════════════════════════════════════════════════
//  v23.0 SMART JOB SYSTEM API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/jobs/status', (req, res) => {
  const statuses = {};
  jobSystems.forEach((js, id) => { statuses[id] = js.getStatus(); });
  res.json({ ok: true, bots: statuses, totalBots: jobSystems.size });
});

app.get('/api/jobs/tasks', (req, res) => {
  res.json({ ok: true, tasks: TASK_DEFINITIONS, roles: BOT_ROLES });
});

app.post('/api/jobs/plan', (req, res) => {
  try {
    const { botCount } = req.body;
    const plan = generateSharedPlan(botCount || coord.count() || 1);
    res.json({ ok: true, plan, botCount: botCount || coord.count() || 1 });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/jobs/execute', async (req, res) => {
  try {
    const { botId, taskId } = req.body;
    const js = jobSystems.get(botId);
    if (!js) { res.json({ ok: false, error: 'بوت غير موجود' }); return; }
    const task = TASK_DEFINITIONS[taskId];
    if (!task) { res.json({ ok: false, error: 'مهمة غير موجودة' }); return; }
    const result = await js.executeTask(task);
    res.json({ ok: result, taskId });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.get('/api/jobs/scan/:botId', (req, res) => {
  const js = jobSystems.get(req.params.botId);
  if (!js) { res.json({ ok: false, error: 'بوت غير موجود' }); return; }
  const scan = js.scanSurroundings(16);
  res.json({ ok: true, ...scan });
});

// ════════════════════════════════════════════════════════════════════════════
//  v23.0 MULTI-SERVER API
// ════════════════════════════════════════════════════════════════════════════
app.get('/api/servers', (req, res) => {
  res.json({ ok: true, ...multiServer.getStatus() });
});

app.post('/api/servers/add', (req, res) => {
  try {
    const { id, name, host, port, version, maxBots } = req.body;
    if (!id || !host) { res.json({ ok: false, error: 'id و host مطلوبين' }); return; }
    multiServer.addServer(id, { name, host, port, version, maxBots });
    res.json({ ok: true });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.post('/api/servers/remove', (req, res) => {
  try {
    const { id } = req.body;
    multiServer.removeServer(id);
    res.json({ ok: true });
  } catch (e) { res.json({ ok: false, error: e.message }); }
});

app.get('/api/servers/next', (req, res) => {
  const next = multiServer.getNextServer();
  res.json({ ok: true, server: next });
});

// ════════════════════════════════════════════════════════════════════════════
//  START
// ════════════════════════════════════════════════════════════════════════════
let serverMonitor = null;
let autoRecovery = null;
let serverOptimizer = null;

const server = app.listen(CFG.dashPort, '0.0.0.0', () => {
  sysLog('🌐',`Dashboard على http://0.0.0.0:${CFG.dashPort}`);
  if (!CFG.isConfigured) {
    sysLog('⚙️','لا يوجد إعداد — افتح لوحة التحكم للإعداد');
  } else {
    sysLog('🚀',`بدء تشغيل ${CFG.botCount} بوت على ${CFG.host}:${CFG.port}`);
    const teamCfg = buildTeamCfg();
    teamCfg.forEach(c => coord.add(new BotSlot(c)));
    // DUAL-SERVER: لو فيه سيرفر ثاني، أضف بوتاته لنفس المنسق
    if (CFG.host2) {
      const team2 = buildTeamCfg2();
      team2.forEach(c => coord.add(new BotSlot(c)));
      sysLog('🌐',`سيرفر ثاني: ${CFG.host2}:${CFG.port2} (${team2.length} بوت)`);
      addEvent('info',`🌐 سيرفر ثاني: ${CFG.host2}:${CFG.port2}`);
    }
    coord.startAll().catch(() => {});
    addEvent('info',`🚀 تشغيل ${CFG.botCount} بوتات على ${CFG.host}:${CFG.port}`);

    // v19.0: تهيئة Server Monitor + Auto Recovery
    serverMonitor = new ServerMonitor({
      username: process.env.ATERNOS_USER || '',
      password: process.env.ATERNOS_PASS || '',
      serverName: process.env.ATERNOS_SERVER || '',
      pollInterval: 30000
    });
    autoRecovery = new AutoRecovery(serverMonitor, {
      maxAttempts: 9999,        // 24/7: لا نستسلم أبداً
      baseDelay: 20000,
      maxDelay: 180000
    });
    serverMonitor.start();
    autoRecovery.start();
    serverMonitor.on('statusChange', (status, info) => {
      sysLog('📊', `Aternos Status: ${status}`);
      addEvent('info', `📊 حالة Aternos: ${status}`);
    });
    serverMonitor.on('deepSleep', (phase) => {
      sysLog('😴', `Deep Sleep: ${phase}`);
      addEvent('sleep', `😴 Deep Sleep: ${phase}`);
    });
    autoRecovery.on('recovering', (entry) => {
      sysLog('🔧', `Auto Recovery #${entry.attempt}: ${entry.reason}`);
      addEvent('info', `🔧 التعافي #${entry.attempt}: ${entry.reason}`);
    });
    autoRecovery.on('recovered', () => {
      sysLog('✅', 'Auto Recovery: تم التعافي بنجاح!');
      addEvent('info', '✅ تم التعافي من Deep Sleep بنجاح!');
    });
    addEvent('info', '🛡️ v19.0: Server Monitor + Auto Recovery + Features Engine مفعلة');

    // v24.0: Server Optimizer — تحسين السيرفر في الأوقات الحرجة والمتوسطة
    if (ServerOptimizer) {
      serverOptimizer = new ServerOptimizer({
        checkInterval: 10000,
        reportInterval: 300000,
        autoModeSwitch: true
      });
      serverOptimizer.start();
      serverOptimizer.on('modeChange', (change) => {
        sysLog('🔄', `Server Optimizer: ${change.from} → ${change.to}`);
        addEvent('info', `🔄 تغيير وضع السيرفر: ${change.from} → ${change.to}`);
      });
      serverOptimizer.on('report', (status) => {
        sysLog('📊', `Optimizer Report: ${status.modeLabel} | TPS: ${status.metrics.tps} | RAM: ${status.metrics.ram}%`);
      });
      addEvent('info', '⚡ Server Optimizer v1.0 مفعل — تحسين تلقائي للسيرفر');
    }
  }
});

// ANTI-01: keep server alive on socket errors
server.on('error', err => {
  if (err.code==='EADDRINUSE') {
    sysLog('❌',`البورت ${CFG.dashPort} مشغول!`);
    process.exit(1);
  }
  sysLog('⚠️',`خطأ server: ${err.message}`);
});

// ANTI-01: graceful shutdown
['SIGTERM','SIGINT'].forEach(sig => {
  process.on(sig, () => {
    sysLog('👋','إيقاف...');
    coord.stopAll();
    server.close(() => process.exit(0));
  });
});

sysLog('✅','Sayed Bot Team v19.0 — Aternos Master! Features Engine + Auto Recovery + Security + Real-time Dashboard');
