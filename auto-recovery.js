'use strict';

/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 *  Auto Recovery — v19.0 | Self-Healing Engine                              ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 *  ✅ State Machine: IDLE → CHECKING → RECOVERING → WAITING → ONLINE       ║
 *  ✅ Auto-Start Aternos عند فشل الاتصال                                    ║
 *  ✅ Auto-Reconnect Botات بعد تشغيل السيرفر                                 ║
 *  ✅ Verify Plugins بعد الاتصال                                            ║
 *  ✅ Smart Backoff: Exponential + Jitter                                   ║
 *  ✅ Max Recovery Attempts: 5 ثم توقف                                     ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

const { EventEmitter } = require('events');

const sleep = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));
const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const tsNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

const STATE = Object.freeze({
  IDLE: 'IDLE',
  CHECKING: 'CHECKING',
  RECOVERING: 'RECOVERING',
  WAITING: 'WAITING',
  ONLINE: 'ONLINE',
  FAILED: 'FAILED'
});

class AutoRecovery extends EventEmitter {
  constructor(serverMonitor, options = {}) {
    super();
    this.monitor = serverMonitor;
    this.state = STATE.IDLE;
    this.maxAttempts = options.maxAttempts || 5;
    this.baseDelay = options.baseDelay || 30000;
    this.maxDelay = options.maxDelay || 300000;
    this.cooldownMs = options.cooldownMs || 120000;
    this.attempts = 0;
    this.lastRecovery = null;
    this.recoveryLog = [];
    this._running = false;
    this._stateTimer = null;
    this._log('RECOVERY', 'تم إنشاء Auto Recovery Engine');
  }

  _log(tag, msg) {
    const ts = tsNow();
    console.log(`[${ts}] [RECOVERY] ${tag}  ${msg}`);
  }

  _setState(newState) {
    const old = this.state;
    this.state = newState;
    if (old !== newState) {
      this._log('🔄', `حالة: ${old} → ${newState}`);
      this.emit('stateChange', newState, old);
    }
  }

  _calcDelay() {
    const exp = Math.min(this.attempts, 10);
    const base = this.baseDelay * Math.pow(2, exp);
    const jitter = randInt(0, Math.floor(base * 0.3));
    return Math.min(base + jitter, this.maxDelay);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._log('🟢', 'بدء مراقبة التعافي...');
    this.monitor.on('statusChange', (status) => this._onStatusChange(status));
    this.monitor.on('deepSleep', (phase) => this._onDeepSleep(phase));
  }

  stop() {
    this._running = false;
    if (this._stateTimer) { clearTimeout(this._stateTimer); this._stateTimer = null; }
    this._log('🔴', 'إيقاف Auto Recovery');
  }

  _onStatusChange(status) {
    if (status === 'online') {
      this._setState(STATE.ONLINE);
      this.attempts = 0;
      this._log('✅', 'السيرفر Online — التعافي ناجح!');
      this.emit('recovered');
    } else if (status === 'starting' || status === 'loading') {
      this._setState(STATE.WAITING);
      this._log('⏳', 'السيرفر قيد التشغيل...');
    } else if (status === 'offline' || status === 'unknown') {
      if (this.state !== STATE.RECOVERING) {
        this._triggerRecovery('status_offline');
      }
    }
  }

  _onDeepSleep(phase) {
    if (phase === 'timeout') {
      this._triggerRecovery('deep_sleep_timeout');
    }
  }

  async _triggerRecovery(reason) {
    if (this.state === STATE.RECOVERING) return;
    if (this.attempts >= this.maxAttempts) {
      this._setState(STATE.FAILED);
      this._log('❌', `تجاوز الحد الأقصى للمحاولات (${this.maxAttempts}) — إعادة المحاولة تلقائياً بعد 10 دقائق`);
      this.emit('recoveryFailed', { attempts: this.attempts, reason });
      // 24/7: لا نتوقف نهائياً — نصفّر العداد ونعيد المحاولة بعد 10 دقائق
      if (this._stateTimer) clearTimeout(this._stateTimer);
      this._stateTimer = setTimeout(() => {
        this.attempts = 0;
        this._setState(STATE.IDLE);
        this._triggerRecovery('auto_retry_after_cooldown');
      }, 600000);
      return;
    }
    if (this.lastRecovery && (Date.now() - this.lastRecovery) < this.cooldownMs) {
      this._log('⏳', 'في فترة cooldown — تخطي...');
      return;
    }
    this._setState(STATE.RECOVERING);
    this.attempts++;
    this.lastRecovery = Date.now();
    const delay = this._calcDelay();
    const logEntry = {
      time: tsNow(),
      attempt: this.attempts,
      reason,
      delay: Math.round(delay / 1000)
    };
    this.recoveryLog.push(logEntry);
    if (this.recoveryLog.length > 20) this.recoveryLog.shift();
    this._log('🔧', `محاولة تعافي #${this.attempts}/${this.maxAttempts} — السبب: ${reason} — تأخير: ${Math.round(delay / 1000)}ث`);
    this.emit('recovering', logEntry);
    this._stateTimer = setTimeout(() => this._doRecovery(), delay);
  }

  async _doRecovery() {
    if (!this._running) return;
    this._setState(STATE.CHECKING);
    try {
      this._log('🔍', 'فحص حالة السيرفر...');
      const status = await this.monitor.api.getServerStatus();
      if (status === 'online') {
        this._setState(STATE.ONLINE);
        this.attempts = 0;
        this._log('✅', 'السيرفر يعمل بالفعل!');
        this.emit('recovered');
        return;
      }
      if (status === 'starting' || status === 'loading') {
        this._setState(STATE.WAITING);
        this._log('⏳', 'السيرفر قيد التشغيل — في الانتظار...');
        const success = await this.monitor.api.waitForStatus('online', 600000);
        if (success) {
          this._setState(STATE.ONLINE);
          this.attempts = 0;
          this.emit('recovered');
        }
        return;
      }
      this._log('🚀', 'محاولة تشغيل السيرفر...');
      const started = await this.monitor.api.startServer();
      if (!started) {
        this._log('❌', 'فشل بدء التشغيل');
        this._setState(STATE.RECOVERING);
        const nextDelay = this._calcDelay();
        this._stateTimer = setTimeout(() => this._doRecovery(), nextDelay);
        return;
      }
      this._setState(STATE.WAITING);
      this._log('⏳', 'في انتظار تشغيل السيرفر (حد أقصى 10 دقائق)...');
      const success = await this.monitor.api.waitForStatus('online', 600000, 15000);
      if (success) {
        this._setState(STATE.ONLINE);
        this.attempts = 0;
        this._log('✅', 'تم التعافي بنجاح! السيرفر يعمل.');
        this.emit('recovered');
        this.emit('readyForReconnect');
      } else {
        this._log('❌', 'انتهت المهلة — السيرفر لم يعمل');
        this._setState(STATE.RECOVERING);
        const nextDelay = this._calcDelay();
        this._stateTimer = setTimeout(() => this._doRecovery(), nextDelay);
      }
    } catch (e) {
      this._log('❌', `خطأ في التعافي: ${e.message}`);
      this._setState(STATE.RECOVERING);
      const nextDelay = this._calcDelay();
      this._stateTimer = setTimeout(() => this._doRecovery(), nextDelay);
    }
  }

  reset() {
    this.attempts = 0;
    this.lastRecovery = null;
    this._setState(STATE.IDLE);
    if (this._stateTimer) { clearTimeout(this._stateTimer); this._stateTimer = null; }
    this._log('🔄', 'إعادة تعيين التعافي');
  }

  getStatus() {
    return {
      state: this.state,
      attempts: this.attempts,
      maxAttempts: this.maxAttempts,
      lastRecovery: this.lastRecovery,
      recoveryLog: this.recoveryLog.slice(-10),
      running: this._running
    };
  }
}

module.exports = { AutoRecovery };
