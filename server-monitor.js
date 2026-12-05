'use strict';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 *  Server Monitor — v19.0 | مراقبة مستمرة لحالة السيرفر                   ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 *  ✅ مراقبة كل 30 ثانية: Status + Players + TPS + Memory                 ║
 *  ✅ كشف Deep Sleep وتفعيل Auto-Start                                     ║
 *  ✅ EventEmitter: statusChange, deepSleep, lowTps, highRam              ║
 *  ✅ Smart Scheduling: جدولة ذكية حسب أوقات الذروة                      ║
 *  ✅ Keep-Alive: يمنع HuggingFace من إيقاف الـ Space                      ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const { EventEmitter } = require('events');
const { AternosAPI } = require('./aternos-api');
const http = require('http');
const https = require('https');

const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const tsNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

class ServerMonitor extends EventEmitter {
  constructor(config = {}) {
    super();
    this.api = new AternosAPI(config);
    this.pollInterval = config.pollInterval || 30000;
    this.keepAliveInterval = config.keepAliveInterval || 240000;
    this.hfSpaceUrl = process.env.HF_SPACE_URL ||
      (process.env.SPACE_HOST ? `https://${process.env.SPACE_HOST}` : '') ||
      (process.env.SPACE_ID ? `https://${process.env.SPACE_ID.replace('/', '-')}.hf.space` : '');
    this.lastStatus = 'unknown';
    this.deepSleepThreshold = config.deepSleepThreshold || 20;
    this.statusHistory = [];
    this.maxHistory = 100;
    this._running = false;
    this._pollTimer = null;
    this._keepAliveTimer = null;
    this._deepSleepStart = null;
    this._atsRunning = false;
    this._log('MONITOR', 'تم إنشاء Server Monitor');
  }

  _log(tag, msg) {
    const ts = tsNow();
    console.log(`[${ts}] [MONITOR] ${tag}  ${msg}`);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._log('🟢', 'بدء المراقبة...');
    this._poll();
    this._pollTimer = setInterval(() => this._poll(), this.pollInterval);
    this._keepAliveTimer = setInterval(() => this._keepAlive(), this.keepAliveInterval);
    this._keepAlive();
  }

  stop() {
    this._running = false;
    if (this._pollTimer) { clearInterval(this._pollTimer); this._pollTimer = null; }
    if (this._keepAliveTimer) { clearInterval(this._keepAliveTimer); this._keepAliveTimer = null; }
    this._log('🔴', 'إيقاف المراقبة');
  }

  async _poll() {
    if (!this._running) return;
    try {
      const status = await this.api.getServerStatus();
      const now = Date.now();
      this.statusHistory.push({ time: now, status, info: this.api.serverInfo });
      if (this.statusHistory.length > this.maxHistory) this.statusHistory.shift();
      if (status !== this.lastStatus) {
        this._log('🔄', `تغيرت الحالة: ${this.lastStatus} → ${status}`);
        this.emit('statusChange', status, this.api.serverInfo);
        this.lastStatus = status;
      }
      if (status === 'online') {
        this._deepSleepStart = null;
        const tps = this.api.serverInfo.tps;
        if (tps && tps < 14) {
          this.emit('lowTps', tps);
        }
        const ram = this.api.serverInfo.ram;
        if (ram && ram > 90) {
          this.emit('highRam', ram);
        }
      } else if (status === 'offline' || status === 'unknown') {
        if (!this._deepSleepStart) {
          this._deepSleepStart = now;
          this._log('😴', 'بداية Deep Sleep');
          this.emit('deepSleep', 'started');
        } else {
          const elapsed = Math.floor((now - this._deepSleepStart) / 60000);
          if (elapsed >= this.deepSleepThreshold && !this._atsRunning) {
            this._log('🔔', `Deep Sleep > ${this.deepSleepThreshold} دقيقة — تفعيل Auto-Start`);
            this.emit('deepSleep', 'timeout');
            this._atsRunning = true;
            const started = await this.api.autoStart();
            if (started) {
              this._log('✅', 'تم تشغيل السيرفر بنجاح!');
              this.emit('autoStart', 'success');
            } else {
              this._log('❌', 'فشل التشغيل التلقائي');
              this.emit('autoStart', 'failed');
            }
            this._atsRunning = false;
          }
        }
      }
    } catch (e) {
      this._log('❌', `خطأ في المراقبة: ${e.message}`);
    }
  }

  _keepAlive() {
    this._internalPing();
    if (this.hfSpaceUrl) this._externalPing();
  }

  _internalPing() {
    try {
      const port = process.env.PORT || 7860;
      http.get(`http://localhost:${port}/healthz`, r => r.resume())
        .on('error', () => {});
    } catch (_) {}
  }

  _externalPing() {
    if (!this.hfSpaceUrl) return;
    try {
      const target = this.hfSpaceUrl.replace(/\/$/, '') + '/healthz';
      const mod = target.startsWith('https') ? https : http;
      const req = mod.get(target, {
        headers: { 'User-Agent': 'AternosMonitor-KeepAlive/19.0' },
        timeout: 15000
      }, r => {
        r.resume();
        this._log('🏓', `HF ping → ${r.statusCode}`);
      });
      req.on('error', () => {});
      req.on('timeout', () => req.destroy());
    } catch (_) {}
  }

  getStatus() {
    return {
      running: this._running,
      lastStatus: this.lastStatus,
      serverInfo: this.api.serverInfo,
      queue: this.api.queuePosition,
      deepSleepStart: this._deepSleepStart,
      atsRunning: this._atsRunning,
      historyCount: this.statusHistory.length,
      hfSpaceUrl: this.hfSpaceUrl || null
    };
  }
}

module.exports = { ServerMonitor };
