/* ShifoTop v41: foreground DeviceMotion walking estimates; no remote data or demo counts.
 * Permission references: https://www.w3.org/TR/orientation-event/
 * https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static
 * The heuristic is deliberately conservative and is not hardware-validated.
 */
(function (root, factory) {
  'use strict';
  var lib = factory();
  if (typeof module === 'object' && module.exports) module.exports = lib;
  if (root && root.document && !root.ShifoSteps) root.ShifoSteps = lib.install(root);
})(typeof window === 'undefined' ? null : window, function () {
  'use strict';
  var STORAGE_KEY = 'shifotop-steps-v41';
  var DEFAULT_GOAL = 6000;
  var MAX_STEPS = 200000;
  var finite = function (n) { return typeof n === 'number' && Number.isFinite(n); };
  var vectorOK = function (v) { return !!v && finite(v.x) && finite(v.y) && finite(v.z); };
  var clamp = function (n, lo, hi) { return Math.min(hi, Math.max(lo, n)); };
  function localDay(value) {
    var d = value instanceof Date ? value : new Date(value);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function validGoal(value) {
    return Number.isInteger(value) && (value === 0 || (value >= 500 && value <= 50000));
  }
  function median(values) {
    var a = values.slice().sort(function (x, y) { return x - y; });
    return a[Math.floor(a.length / 2)];
  }

  /* Signed, smoothed acceleration excursions, followed by a four-peak cadence gate.
   * Gravity magnitude makes the common sensor path independent of phone orientation.
   * The fallback uses a stable dominant signed axis, avoiding doubled |acceleration| peaks.
   * Cadence 0.32–1.3 s, peak width/amplitude, trough, and rotation gates suppress common
   * idle noise, individual bumps and rapid shakes. Walking-like shaking can still fool it.
   */
  function StepDetector() { this.reset(); }
  StepDetector.prototype.reset = function () {
    this.lastTime = null; this.mode = null; this.baseline = 0; this.smooth = 0;
    this.noise = 0.08; this.warmUntil = 0; this.blockedUntil = 0;
    this.energy = [0, 0, 0]; this.axis = 2; this.trough = 0;
    this.candidate = null; this.peaks = []; this.confirmed = false;
  };
  StepDetector.prototype.breakRun = function () {
    this.candidate = null; this.peaks = []; this.confirmed = false; this.trough = 0;
  };
  StepDetector.prototype.register = function (peak) {
    var previous = this.peaks[this.peaks.length - 1];
    if (previous) {
      var gap = peak.time - previous.time;
      var intervals = this.peaks.slice(1).map(function (p, i) { return p.time - this.peaks[i].time; }, this);
      var inconsistent = intervals.length >= 2 && Math.abs(gap - median(intervals)) > median(intervals) * 0.35;
      var amplitudes = this.peaks.slice(-3).map(function (p) { return p.amplitude; }).concat(peak.amplitude);
      if (gap < 320 || gap > 1300 || inconsistent || Math.max.apply(null, amplitudes) / Math.min.apply(null, amplitudes) > 2.7) {
        this.peaks = [peak]; this.confirmed = false; return 0;
      }
    }
    this.peaks.push(peak);
    if (this.peaks.length < 4) return 0;
    if (!this.confirmed) { this.confirmed = true; return 4; }
    this.peaks = this.peaks.slice(-4);
    return 1;
  };
  StepDetector.prototype.push = function (sample) {
    if (!sample || !finite(sample.time)) return 0;
    var gravity = vectorOK(sample.gravity);
    var vector = gravity ? sample.gravity : sample.acceleration;
    if (!vectorOK(vector)) return 0;
    var t = sample.time, mode = gravity ? 'gravity' : 'linear';
    var norm = Math.hypot(vector.x, vector.y, vector.z);
    var rotation = sample.rotation;
    var turn = rotation && finite(rotation.alpha) && finite(rotation.beta) && finite(rotation.gamma)
      ? Math.hypot(rotation.alpha, rotation.beta, rotation.gamma) : 0;
    if (norm > 35 || (gravity && norm < 2) || turn > 400) {
      this.reset(); this.blockedUntil = t + 650; return 0;
    }
    if (t < this.blockedUntil) return 0;
    if (this.lastTime !== null && (t <= this.lastTime || t - this.lastTime > 500 || mode !== this.mode)) this.reset();
    var dt = this.lastTime === null ? 0.02 : clamp((t - this.lastTime) / 1000, 0.005, 0.12);
    var values = [vector.x, vector.y, vector.z];
    var raw = norm;
    if (!gravity) {
      for (var i = 0; i < 3; i += 1) this.energy[i] += dt / (0.6 + dt) * (Math.abs(values[i]) - this.energy[i]);
      var strongest = this.energy.indexOf(Math.max.apply(null, this.energy));
      if (this.lastTime === null || this.energy[strongest] > this.energy[this.axis] * 1.8 + 0.15) {
        if (this.lastTime !== null && strongest !== this.axis) { this.breakRun(); this.smooth = 0; this.warmUntil = t + 650; }
        this.axis = strongest;
      }
      raw = values[this.axis];
    }
    if (this.lastTime === null) {
      this.lastTime = t; this.mode = mode; this.baseline = raw; this.warmUntil = t + 650; return 0;
    }
    this.lastTime = t;
    this.baseline += dt / (0.75 + dt) * (raw - this.baseline);
    var previousSmooth = this.smooth;
    this.smooth += dt / (0.055 + dt) * ((raw - this.baseline) - this.smooth);
    var signal = this.smooth;
    if (Math.abs(signal) < 0.45) this.noise += dt / (1 + dt) * (Math.abs(signal) - this.noise);
    if (Math.abs(signal) > 6.5) { this.breakRun(); this.blockedUntil = t + 650; return 0; }
    this.trough = Math.min(this.trough, signal);
    if (t < this.warmUntil) return 0;
    if (this.peaks.length && t - this.peaks[this.peaks.length - 1].time > 1500) this.breakRun();
    var threshold = Math.max(0.72, this.noise * 4.8);
    if (!this.candidate && signal >= threshold && previousSmooth < threshold) {
      this.candidate = { start: t, time: t, amplitude: signal, trough: this.trough };
    }
    if (!this.candidate) return 0;
    if (signal > this.candidate.amplitude) { this.candidate.amplitude = signal; this.candidate.time = t; }
    var duration = t - this.candidate.start;
    if (duration > 450) { this.breakRun(); return 0; }
    if (signal > threshold * 0.45) return 0;
    var peak = this.candidate;
    this.candidate = null; this.trough = Math.min(0, signal);
    if (duration < 70 || peak.amplitude > 6 || peak.trough > -0.3 || peak.amplitude - peak.trough < 1.2) return 0;
    return this.register(peak);
  };

  function DailyStore(storage, now) {
    this.storage = storage; this.now = now || Date.now; this.storageAvailable = !!storage;
    this.value = { version: 1, date: localDay(this.now()), steps: 0, goal: DEFAULT_GOAL, source: 'device-motion' };
    var saved = null;
    try { var raw = storage && storage.getItem(STORAGE_KEY); if (raw) { try { saved = JSON.parse(raw); } catch (_) {} } }
    catch (_) { this.storageAvailable = false; }
    if (saved && saved.version === 1 && saved.source === 'device-motion') {
      if (validGoal(saved.goal)) this.value.goal = saved.goal;
      if (saved.date === this.value.date && Number.isInteger(saved.steps) && saved.steps >= 0 && saved.steps <= MAX_STEPS) this.value.steps = saved.steps;
    }
  }
  DailyStore.prototype.reconcile = function (keepGoal) {
    var saved = null, changed = false;
    try {
      var raw = this.storage && this.storage.getItem(STORAGE_KEY);
      if (raw) { try { saved = JSON.parse(raw); } catch (_) {} }
    } catch (_) { this.storageAvailable = false; }
    if (!saved || saved.version !== 1 || saved.source !== 'device-motion') return false;
    if (saved.date === this.value.date && Number.isInteger(saved.steps) && saved.steps >= 0 && saved.steps <= MAX_STEPS && saved.steps > this.value.steps) {
      this.value.steps = saved.steps; changed = true;
    }
    if (!keepGoal && validGoal(saved.goal) && saved.goal !== this.value.goal) { this.value.goal = saved.goal; changed = true; }
    return changed;
  };
  DailyStore.prototype.save = function (keepGoal) {
    // A BFCache-restored page must never overwrite a newer same-day total/goal.
    this.reconcile(keepGoal);
    try {
      if (!this.storage) throw new Error('storage unavailable');
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.value)); this.storageAvailable = true;
    } catch (_) { this.storageAvailable = false; }
  };
  DailyStore.prototype.rollover = function () {
    var date = localDay(this.now());
    if (date === this.value.date) return false;
    this.value.date = date; this.value.steps = 0; this.save(); return true;
  };
  DailyStore.prototype.add = function (steps) {
    this.rollover(); this.reconcile();
    if (!Number.isInteger(steps) || steps < 1 || steps > 4) return;
    this.value.steps = Math.min(MAX_STEPS, this.value.steps + steps); this.save();
  };
  DailyStore.prototype.setGoal = function (goal) {
    if (!validGoal(goal)) return false;
    this.rollover(); this.reconcile(); this.value.goal = goal; this.save(true); return true;
  };

  function SensorSession(win, doc, store, options) {
    options = options || {};
    this.win = win; this.doc = doc; this.store = store;
    this.now = options.now || Date.now;
    this.clock = options.clock || function () { return win.performance.now(); };
    this.detector = new StepDetector(); this.status = 'idle'; this.running = false;
    this.listeners = []; this.generation = 0; this.watchdog = null; this.midnight = null;
    this.lastSignalAt = 0; this.motionHandler = this.handleMotion.bind(this);
    this.visibilityHandler = this.visibility.bind(this);
    this.pageHideHandler = function () { this.pause('hidden'); this.clearMidnight(); }.bind(this);
    this.pageShowHandler = function () { this.sync(); if (!doc.hidden) this.scheduleMidnight(); }.bind(this);
    this.storageHandler = function (event) { if (event.key === STORAGE_KEY || event.key === null) this.sync(); }.bind(this);
    doc.addEventListener('visibilitychange', this.visibilityHandler);
    win.addEventListener('pagehide', this.pageHideHandler);
    win.addEventListener('pageshow', this.pageShowHandler);
    win.addEventListener('storage', this.storageHandler);
    if (!doc.hidden) this.scheduleMidnight();
  }
  SensorSession.prototype.snapshot = function () {
    var v = this.store.value;
    return { date: v.date, steps: v.steps, goal: v.goal, status: this.status, running: this.running,
      estimated: true, source: 'device-motion', storageAvailable: this.store.storageAvailable,
      goalReached: v.goal > 0 && v.steps >= v.goal };
  };
  SensorSession.prototype.notify = function () {
    var value = this.snapshot();
    this.listeners.slice().forEach(function (fn) { try { fn(value); } catch (_) {} });
  };
  SensorSession.prototype.subscribe = function (fn) { this.listeners.push(fn); };
  SensorSession.prototype.setStatus = function (status) { if (this.status !== status) { this.status = status; this.notify(); } };
  SensorSession.prototype.rollover = function () {
    if (this.store.rollover()) { this.detector.reset(); this.notify(); return true; }
    return false;
  };
  SensorSession.prototype.sync = function () { this.rollover(); if (this.store.reconcile()) this.notify(); };
  SensorSession.prototype.today = function () { this.sync(); return this.snapshot(); };
  SensorSession.prototype.clearMidnight = function () { if (this.midnight !== null) this.win.clearTimeout(this.midnight); this.midnight = null; };
  SensorSession.prototype.scheduleMidnight = function () {
    this.clearMidnight();
    var now = new Date(this.now()), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    this.midnight = this.win.setTimeout(function () {
      this.midnight = null; this.rollover(); if (!this.doc.hidden) this.scheduleMidnight();
    }.bind(this), Math.max(100, next.getTime() - now.getTime() + 50));
  };
  SensorSession.prototype.availability = function () {
    if (!this.win.isSecureContext) return 'insecure';
    if (!this.win.DeviceMotionEvent) return 'unsupported';
    var policy = this.doc.permissionsPolicy || this.doc.featurePolicy;
    if (policy && typeof policy.allowsFeature === 'function') {
      try { if (!policy.allowsFeature('accelerometer') || !policy.allowsFeature('gyroscope')) return 'blocked'; } catch (_) {}
    }
    return null;
  };
  SensorSession.prototype.start = function () {
    if (this.running || this.status === 'requesting') return Promise.resolve(false);
    if (this.doc.hidden) { this.setStatus('hidden'); return Promise.resolve(false); }
    var unavailable = this.availability();
    if (unavailable) { this.setStatus(unavailable); return Promise.resolve(false); }
    this.rollover();
    var generation = ++this.generation, permission;
    this.setStatus('requesting');
    try {
      // Called synchronously by the trusted Start click, before any await/microtask.
      permission = typeof this.win.DeviceMotionEvent.requestPermission === 'function'
        ? this.win.DeviceMotionEvent.requestPermission() : 'granted';
    } catch (_) { this.setStatus('denied'); return Promise.resolve(false); }
    return Promise.resolve(permission).then(function (result) {
      if (generation !== this.generation) return false;
      if (this.doc.hidden) { this.pause('hidden'); return false; }
      if (result !== 'granted') { this.setStatus('denied'); return false; }
      this.detector.reset(); this.running = true; this.lastSignalAt = this.clock();
      this.win.addEventListener('devicemotion', this.motionHandler, { passive: true });
      this.watchdog = this.win.setInterval(function () {
        this.rollover();
        if (this.clock() - this.lastSignalAt >= 6500) this.pause('no-data');
      }.bind(this), 1000);
      this.scheduleMidnight(); this.setStatus('waiting'); return true;
    }.bind(this)).catch(function () {
      if (generation === this.generation) this.setStatus('denied');
      return false;
    }.bind(this));
  };
  SensorSession.prototype.handleMotion = function (event) {
    if (!this.running || event.isTrusted === false) return;
    if (this.doc.hidden) { this.pause('hidden'); return; }
    var gravity = event.accelerationIncludingGravity, acceleration = event.acceleration;
    if (!vectorOK(gravity) && !vectorOK(acceleration)) return;
    // An all-zero gravity vector is not usable earth-bound walking data.
    if (vectorOK(gravity) && Math.hypot(gravity.x, gravity.y, gravity.z) < 2) return;
    this.rollover(); this.lastSignalAt = this.clock();
    this.setStatus('counting');
    var steps = this.detector.push({ time: this.lastSignalAt, gravity: gravity, acceleration: acceleration, rotation: event.rotationRate });
    if (steps) { this.store.add(steps); this.notify(); }
  };
  SensorSession.prototype.pause = function (reason) {
    ++this.generation;
    this.win.removeEventListener('devicemotion', this.motionHandler);
    if (this.watchdog !== null) this.win.clearInterval(this.watchdog);
    this.watchdog = null; this.running = false; this.detector.reset(); this.store.save();
    this.status = reason || 'paused'; this.notify();
  };
  SensorSession.prototype.visibility = function () {
    if (this.doc.hidden) {
      if (this.running || this.status === 'requesting') this.pause('hidden');
      this.clearMidnight();
    } else { this.sync(); this.scheduleMidnight(); }
  };
  SensorSession.prototype.setGoal = function (goal) {
    if (!this.store.setGoal(goal)) return false;
    this.notify(); return true;
  };
  SensorSession.prototype.destroy = function () {
    this.pause('paused'); this.clearMidnight();
    this.doc.removeEventListener('visibilitychange', this.visibilityHandler);
    this.win.removeEventListener('pagehide', this.pageHideHandler);
    this.win.removeEventListener('pageshow', this.pageShowHandler);
    this.win.removeEventListener('storage', this.storageHandler); this.listeners = [];
  };

  function hasNativeProvider(win) {
    try {
      return !!win.Capacitor && win.Capacitor.isNativePlatform() && win.Capacitor.getPlatform() === 'ios' &&
        !!win.ShifoNativeSteps && win.ShifoNativeSteps.isAvailable();
    } catch (_) { return false; }
  }

  // Core Motion supplies its own daily total. The browser store is used only for
  // the independent goal; OS totals are never added to or saved as web estimates.
  function NativeSession(win, doc, store, adapter, options) {
    options = options || {};
    this.win = win; this.doc = doc; this.store = store; this.adapter = adapter;
    this.now = options.now || Date.now; this.latest = adapter.cachedToday();
    this.listeners = []; this.busy = false; this.error = false; this.disposed = false;
    this.generation = 0; this.pendingRefresh = null; this.unsubscribe = null;
    this.visibilityHandler = function () { if (!doc.hidden) this.refresh(); }.bind(this);
    this.pageShowHandler = function () { this.refresh(); }.bind(this);
    this.storageHandler = function (event) { if (event.key === STORAGE_KEY || event.key === null) { store.reconcile(); this.notify(); } }.bind(this);
    doc.addEventListener('visibilitychange', this.visibilityHandler);
    win.addEventListener('pageshow', this.pageShowHandler);
    win.addEventListener('storage', this.storageHandler);
    this.listenerReady = adapter.subscribe(function (value) { this.accept(value); }.bind(this)).then(function (unsubscribe) {
      if (this.disposed) unsubscribe(); else this.unsubscribe = unsubscribe;
    }.bind(this)).catch(function () { if (!this.disposed) { this.error = true; this.notify(); } }.bind(this));
    // Reading the current grant never shows a prompt. Consent is requested only
    // by start(), called from the visible Start button.
    this.ready = this.refresh();
  }
  NativeSession.prototype.accept = function (value) {
    if (this.disposed || !value || value.source !== 'ios-cmpedometer') return;
    this.latest = value; this.error = !!value.error; this.notify();
  };
  NativeSession.prototype.snapshot = function () {
    var date = localDay(this.now()), raw = this.latest, known = raw && raw.date === date;
    var permission = raw ? raw.permission : 'unknown';
    var steps = known && permission === 'authorized' && Number.isSafeInteger(raw.steps) && raw.steps >= 0 ? raw.steps : null;
    var running = !!(raw && raw.trackingEnabled && permission === 'authorized');
    var status = 'idle';
    if (raw && !raw.available) status = 'unsupported';
    else if (permission === 'denied' || permission === 'restricted') status = 'denied';
    else if (this.busy) status = 'requesting';
    else if (this.error) status = 'native-error';
    else if (!raw || (permission === 'authorized' && steps === null)) status = 'native-loading';
    else if (running) status = raw.liveUpdates ? 'counting' : 'native-history';
    else if (steps !== null) status = 'native-ready';
    return {
      date: date, steps: steps, goal: this.store.value.goal, source: 'ios-cmpedometer', estimated: true,
      status: status, running: running, busy: this.busy, permission: permission,
      updatedAt: known && raw ? raw.updatedAt : null,
      backgroundHistoryAvailable: !!(raw && raw.backgroundHistoryAvailable),
      storageAvailable: this.store.storageAvailable,
      goalReached: steps !== null && this.store.value.goal > 0 && steps >= this.store.value.goal
    };
  };
  NativeSession.prototype.today = function () { this.store.reconcile(); return this.snapshot(); };
  NativeSession.prototype.notify = function () {
    if (this.disposed) return;
    var value = this.snapshot(); this.listeners.forEach(function (fn) { try { fn(value); } catch (_) {} });
  };
  NativeSession.prototype.subscribe = function (fn) { this.listeners.push(fn); };
  NativeSession.prototype.refresh = function () {
    if (this.disposed || this.doc.hidden) return Promise.resolve(false);
    if (this.pendingRefresh) return this.pendingRefresh;
    this.store.reconcile();
    var pending = Promise.resolve().then(function () { return this.adapter.permission(); }.bind(this)).then(function (value) {
      if (this.disposed) return false;
      this.accept(value);
      return value.permission === 'authorized' ? this.adapter.getToday().then(function (result) { this.accept(result); return true; }.bind(this)) : false;
    }.bind(this)).catch(function () {
      if (!this.disposed) { this.error = true; this.notify(); } return false;
    }.bind(this)).finally(function () { if (this.pendingRefresh === pending) this.pendingRefresh = null; }.bind(this));
    this.pendingRefresh = pending; return pending;
  };
  NativeSession.prototype.start = function () {
    if (this.disposed || this.doc.hidden || this.busy) return Promise.resolve(false);
    var generation = ++this.generation;
    this.busy = true; this.error = false; this.notify();
    return this.adapter.permission().then(function (value) {
      if (generation !== this.generation || this.disposed || this.doc.hidden) return null;
      this.accept(value);
      return value.available && value.permission === 'notDetermined' ? this.adapter.requestPermission() : value;
    }.bind(this)).then(function (value) {
      if (!value || generation !== this.generation || this.disposed || this.doc.hidden) return false;
      this.accept(value);
      if (!value.available || value.permission !== 'authorized') return false;
      return this.adapter.start().then(function (result) { this.accept(result); return true; }.bind(this));
    }.bind(this)).catch(function () {
      if (generation === this.generation && !this.disposed) this.error = true;
      return false;
    }.bind(this)).finally(function () {
      if (generation === this.generation) { this.busy = false; this.notify(); }
    }.bind(this));
  };
  NativeSession.prototype.pause = function () {
    ++this.generation; this.busy = false;
    return this.adapter.stop().then(function (value) { this.accept(value); return true; }.bind(this)).catch(function () {
      this.error = true; this.notify(); return false;
    }.bind(this));
  };
  NativeSession.prototype.setGoal = function (goal) {
    if (!this.store.setGoal(goal)) return false;
    this.notify(); return true;
  };
  NativeSession.prototype.destroy = function () {
    this.disposed = true; ++this.generation;
    if (this.unsubscribe) this.unsubscribe();
    this.doc.removeEventListener('visibilitychange', this.visibilityHandler);
    this.win.removeEventListener('pageshow', this.pageShowHandler);
    this.win.removeEventListener('storage', this.storageHandler); this.listeners = [];
  };

  var WORDS = {
    uz: {
      title: 'Qadamlar', back: 'Orqaga', today: 'Bugun', estimate: 'sensor hisoblagan taxminiy qadam', start: 'Boshlash', pause: 'Pauza',
      goal: 'Shaxsiy kunlik maqsad', save: 'Saqlash', goalOff: 'Maqsad belgilanmagan', goalText: 'Maqsad', achieved: 'Maqsadga yetdingiz',
      goalHelp: '0 — maqsadsiz. Maqsadni o‘zgartirish qadam sonini o‘zgartirmaydi.', goalError: '0 yoki 500–50 000 oralig‘idagi butun sonni kiriting.', goalSaved: 'Maqsad saqlandi.',
      instruction: 'Telefonni cho‘ntagingizda barqaror tutib, bir necha qadam yuring. Dastlabki muntazam qadamlar birga qo‘shiladi.',
      limitation: 'Faqat shu sahifa ko‘rinib, ekran ochiq turganda sanaydi. Bu panelni yopish sanashni to‘xtatmaydi. Boshqa sahifaga o‘tish yoki ekranni qulflash sanashni to‘xtatadi; qaytgach Boshlashni bosing.',
      accuracy: 'Bu sensor harakatidan olingan taxmin. Telefonni silkitish yoki uni qanday tutishingiz natijaga ta’sir qilishi mumkin.',
      privacy: 'Kunlik son va maqsad faqat shu brauzerda saqlanadi. Sensor ma’lumoti serverga yuborilmaydi.',
      storage: 'Brauzer saqlashni chekladi. Bu safardagi qadamlar sahifa yopilganda yo‘qolishi mumkin.',
      idle: 'Boshlash tugmasi orqali telefon sensorini yoqing.', requesting: 'Harakat sensoriga ruxsat so‘ralmoqda…', waiting: 'Sensor ma’lumoti kutilmoqda…', counting: 'Sensor faol — yurishingiz sanalmoqda.', paused: 'Pauzada. Davom etish uchun Boshlashni bosing.', hidden: 'Sahifa yashirilgani uchun to‘xtadi. Davom etish uchun Boshlashni bosing.',
      denied: 'Sensorga ruxsat berilmadi. Brauzerning sayt ruxsatlarini tekshiring yoki sahifani qayta ochib urinib ko‘ring.',
      unsupported: 'Bu brauzer harakat sensorini taqdim etmayapti. Sensorli telefon brauzerida oching.',
      insecure: 'Sensor uchun sahifani xavfsiz HTTPS manzilidan ochish kerak.', blocked: 'Bu sahifa kontekstida sensor ruxsati cheklangan. Saytni telefon brauzerida bevosita oching.',
      'no-data': 'Sensor ma’lumoti kelmadi. Qurilma yoki brauzer uni bermayotgan bo‘lishi mumkin. Telefon brauzerida qayta urinib ko‘ring.'
    },
    ru: {
      title: 'Шаги', back: 'Назад', today: 'Сегодня', estimate: 'примерное число шагов по датчику', start: 'Начать', pause: 'Пауза',
      goal: 'Личная цель на день', save: 'Сохранить', goalOff: 'Цель не задана', goalText: 'Цель', achieved: 'Цель достигнута',
      goalHelp: '0 — без цели. Изменение цели не меняет число шагов.', goalError: 'Введите 0 или целое число от 500 до 50 000.', goalSaved: 'Цель сохранена.',
      instruction: 'Держите телефон устойчиво в кармане и пройдите несколько шагов. Первые ритмичные шаги добавятся вместе.',
      limitation: 'Считает только пока эта страница видна и экран разблокирован. Закрытие этой панели не останавливает счёт. Другая страница или блокировка экрана останавливают его; вернувшись, нажмите «Начать».',
      accuracy: 'Это оценка по движениям датчика. Встряхивание телефона и его положение могут влиять на результат.',
      privacy: 'Дневной итог и цель сохраняются только в этом браузере. Данные датчика не отправляются на сервер.',
      storage: 'Браузер ограничил сохранение. Шаги этой сессии могут потеряться при закрытии страницы.',
      idle: 'Нажмите «Начать», чтобы включить датчик телефона.', requesting: 'Запрашиваем доступ к датчику движения…', waiting: 'Ожидаем данные датчика…', counting: 'Датчик активен — считаем ходьбу.', paused: 'Пауза. Для продолжения нажмите «Начать».', hidden: 'Страница была скрыта; счёт остановлен. Для продолжения нажмите «Начать».',
      denied: 'Доступ к датчику не разрешён. Проверьте разрешения сайта в браузере или откройте страницу заново.',
      unsupported: 'Этот браузер не предоставляет датчик движения. Откройте сайт в браузере телефона с датчиком.',
      insecure: 'Для датчика откройте страницу по защищённому адресу HTTPS.', blocked: 'Доступ к датчику ограничен в этом контексте. Откройте сайт напрямую в браузере телефона.',
      'no-data': 'Данные датчика не поступили. Устройство или браузер могут их не предоставлять. Попробуйте снова в браузере телефона.'
    },
    en: {
      title: 'Steps', back: 'Back', today: 'Today', estimate: 'estimated steps from the phone sensor', start: 'Start', pause: 'Pause',
      goal: 'Personal daily goal', save: 'Save', goalOff: 'No goal set', goalText: 'Goal', achieved: 'Goal reached',
      goalHelp: '0 means no goal. Changing the goal does not change the step count.', goalError: 'Enter 0 or a whole number from 500 to 50,000.', goalSaved: 'Goal saved.',
      instruction: 'Keep the phone steady in your pocket and walk a few steps. The first consistent steps are added together.',
      limitation: 'Counts only while this page is visible and the screen is unlocked. Closing this panel keeps counting. Changing pages or locking the screen stops it; press Start when you return.',
      accuracy: 'This is an estimate from sensor movement. Shaking the phone and how you carry it can affect the result.',
      privacy: 'The daily total and goal stay in this browser. Sensor readings are never sent to a server.',
      storage: 'Browser storage is restricted. Steps from this session may be lost when the page closes.',
      idle: 'Press Start to enable the phone sensor.', requesting: 'Requesting motion-sensor permission…', waiting: 'Waiting for sensor data…', counting: 'Sensor active — counting walking steps.', paused: 'Paused. Press Start to continue.', hidden: 'The page was hidden, so counting stopped. Press Start to continue.',
      denied: 'Sensor permission was denied. Check this site’s browser permissions or reopen the page and try again.',
      unsupported: 'This browser does not provide a motion sensor. Open the site in a phone browser with sensor support.',
      insecure: 'Open this page over secure HTTPS to use the sensor.', blocked: 'Sensor access is restricted in this page context. Open the site directly in your phone browser.',
      'no-data': 'No sensor data arrived. This device or browser may not provide it. Try again in your phone browser.'
    }
  };

  var NATIVE_WORDS = {
    uz: {
      estimate: 'iPhone tizimi hisoblagan bugungi qadamlar', start: 'Ulash / yangilash', pause: 'Yangilashni to‘xtatish',
      instruction: 'Boshlashda iPhone’ning Harakat va fitnes ruxsatini bering. Bugungi jami telefon tizimidan olinadi; avvalgi brauzer soniga qo‘shilmaydi.',
      limitation: 'Ekran qulflanganda ilova jonli yangilanmaydi. Ilovaga qaytganda iPhone saqlagan bugungi qadamlar qayta olinadi. Yangilashni to‘xtatish tizim tarixini o‘chirmaydi.',
      accuracy: 'Natija iPhone harakat sensorining bahosi. Telefonni olib yurmasangiz, u qadamlaringizni qayd etmaydi.',
      privacy: 'Qadamlar telefondagi Core Motion’dan olinadi va serverga yuborilmaydi. Maqsad shu qurilmada saqlanadi.',
      storage: 'Maqsadni mahalliy saqlash cheklangan. iPhone’ning tizimdagi qadamlar tarixi bundan o‘chmaydi.',
      idle: 'iPhone qadamlariga ruxsat berish uchun Ulash / yangilash tugmasini bosing.',
      requesting: 'iPhone ruxsati va qadamlar ma’lumoti tekshirilmoqda…',
      counting: 'iPhone qadamlar jami yangilanmoqda.',
      denied: 'Harakat va fitnes ruxsati yo‘q. iPhone Sozlamalari → Maxfiylik va xavfsizlik → Harakat va fitnes bo‘limini tekshiring.',
      unsupported: 'Bu qurilmada Core Motion qadamlar hisoblagichi mavjud emas.',
      'native-loading': 'iPhone qadamlar tarixi olinmoqda…',
      'native-ready': 'iPhone’ning bugungi jami olindi. Jonli yangilash uchun Ulash / yangilashni bosing.',
      'native-history': 'Jonli yangilash vaqtincha to‘xtagan. Qaytganda iPhone tarixi qayta olinadi.',
      'native-error': 'iPhone qadamlar ma’lumotini hozir bera olmadi. Ilova ochiq turganda qayta urinib ko‘ring.'
    },
    ru: {
      estimate: 'сегодняшние шаги по данным iPhone', start: 'Подключить / обновить', pause: 'Остановить обновления',
      instruction: 'Разрешите доступ к «Движению и фитнесу» на iPhone. Дневной итог берётся из системы и не прибавляется к прежнему счётчику браузера.',
      limitation: 'При блокировке экрана приложение не обновляется в реальном времени. После возврата оно запрашивает сохранённые iPhone шаги за сегодня. Остановка обновлений не удаляет системную историю.',
      accuracy: 'Это оценка датчика движения iPhone. Если телефон не при вас, он не зарегистрирует ваши шаги.',
      privacy: 'Шаги читаются из Core Motion на телефоне и не отправляются на сервер. Цель хранится на этом устройстве.',
      storage: 'Локальное сохранение цели ограничено. Это не удаляет историю шагов в системе iPhone.',
      idle: 'Нажмите «Подключить / обновить», чтобы разрешить доступ к шагам iPhone.',
      requesting: 'Проверяем разрешение и данные шагов iPhone…',
      counting: 'Обновляем дневной итог шагов iPhone.',
      denied: 'Нет доступа к «Движению и фитнесу». Проверьте Настройки iPhone → Конфиденциальность и безопасность → Движение и фитнес.',
      unsupported: 'Счётчик шагов Core Motion недоступен на этом устройстве.',
      'native-loading': 'Загружаем историю шагов iPhone…',
      'native-ready': 'Получен дневной итог iPhone. Для текущих обновлений нажмите «Подключить / обновить».',
      'native-history': 'Текущие обновления приостановлены. При возврате запросим историю iPhone.',
      'native-error': 'iPhone пока не предоставил данные шагов. Повторите попытку, когда приложение открыто.'
    },
    en: {
      estimate: 'today’s steps reported by iPhone', start: 'Connect / refresh', pause: 'Stop updates',
      instruction: 'Allow Motion & Fitness access on iPhone. The daily total comes from the system; it is not added to the previous browser count.',
      limitation: 'The app does not update live while the screen is locked. On return, it retrieves today’s steps recorded by iPhone. Stopping updates does not erase system history.',
      accuracy: 'This is an estimate from the iPhone motion sensor. The phone cannot record your steps when you are not carrying it.',
      privacy: 'Steps are read from Core Motion on this phone and never sent to a server. The goal stays on this device.',
      storage: 'Local goal storage is restricted. This does not erase the iPhone system’s step history.',
      idle: 'Press Connect / refresh to allow access to iPhone steps.',
      requesting: 'Checking iPhone permission and step data…',
      counting: 'Updating today’s iPhone step total.',
      denied: 'Motion & Fitness access is unavailable. Check iPhone Settings → Privacy & Security → Motion & Fitness.',
      unsupported: 'Core Motion step counting is unavailable on this device.',
      'native-loading': 'Loading iPhone step history…',
      'native-ready': 'Today’s iPhone total is available. Press Connect / refresh for live updates.',
      'native-history': 'Live updates are paused. iPhone history will refresh on return.',
      'native-error': 'iPhone could not provide step data now. Try again while the app is open.'
    }
  };

  function install(win) {
    var doc = win.document, storage = null;
    try { storage = win.localStorage; } catch (_) {}
    var store = new DailyStore(storage);
    var session = hasNativeProvider(win) ? new NativeSession(win, doc, store, win.ShifoNativeSteps) : new SensorSession(win, doc, store);
    var dialog = null, previousFocus = null, closeCallback = null, closeReason = 'close', modalOpen = false, fixedLang = null;
    var fallbackInert = [], nodes = {};
    function lang() {
      if (fixedLang && WORDS[fixedLang]) return fixedLang;
      var value;
      try { value = storage && storage.getItem('shifotop-language'); } catch (_) {}
      if (!WORDS[value]) value = (doc.documentElement.lang || 'uz').slice(0, 2);
      return WORDS[value] ? value : 'uz';
    }
    function emit(name, detail) {
      try { win.dispatchEvent(new win.CustomEvent(name, { detail: detail })); } catch (_) {}
    }
    function render(snapshot) {
      if (!dialog) return;
      var language = lang(), state = snapshot || session.today();
      var words = state.source === 'ios-cmpedometer' ? Object.assign({}, WORDS[language], NATIVE_WORDS[language]) : WORDS[language];
      dialog.lang = language;
      dialog.dataset.source = state.source;
      dialog.querySelectorAll('[data-sf-step-text]').forEach(function (el) { el.textContent = words[el.getAttribute('data-sf-step-text')]; });
      var exitButton=dialog.querySelector('.sf-steps-close');if(exitButton)exitButton.setAttribute('aria-label',language==='uz'?'Yopish':language==='ru'?'Закрыть':'Close');
      nodes.count.textContent = Number.isFinite(state.steps) ? state.steps.toLocaleString(language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US') : '—';
      var statusText = words[state.status] || words.idle;
      if (nodes.status.textContent !== statusText) nodes.status.textContent = statusText;
      nodes.status.dataset.status = state.status;
      nodes.start.disabled = (state.running && state.status !== 'native-error') || state.status === 'requesting';
      nodes.pause.disabled = !state.running && state.status !== 'requesting';
      nodes.storage.hidden = state.storageAvailable;
      if (doc.activeElement !== nodes.goal) nodes.goal.value = String(state.goal);
      nodes.progress.max = state.goal || 1; nodes.progress.value = Math.min(state.steps || 0, state.goal || 0);
      nodes.progress.hidden = state.goal === 0 || !Number.isFinite(state.steps);
      nodes.progress.setAttribute('aria-label', words.goal);
      nodes.goalSummary.textContent = state.goal === 0 ? words.goalOff : (state.goalReached ? words.achieved + ' · ' : '') + words.goalText + ': ' + state.goal.toLocaleString();
    }
    function finishClose() {
      if (!modalOpen) return;
      modalOpen = false;
      fallbackInert.forEach(function (entry) { entry[0].inert = entry[1]; }); fallbackInert = [];
      var callback = closeCallback; closeCallback = null;
      var value = Object.assign({ reason: closeReason }, session.today());
      if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        try { previousFocus.focus({ preventScroll: true }); } catch (_) { previousFocus.focus(); }
      }
      previousFocus = null;
      emit('shifotop:steps-close', value);
      if (callback) { try { callback(closeReason); } catch (_) {} }
    }
    function close(reason) {
      if (!dialog || !modalOpen) return;
      closeReason = typeof reason === 'string' ? reason : 'close';
      if (typeof dialog.close === 'function') dialog.close();
      else { dialog.removeAttribute('open'); finishClose(); }
    }
    function build() {
      if (dialog) return;
      dialog = doc.createElement('dialog'); dialog.id = 'sfStepsV41'; dialog.className = 'sf-steps-v41';
      dialog.setAttribute('aria-labelledby', 'sfStepsTitle'); dialog.setAttribute('aria-describedby', 'sfStepsLimit');
      dialog.innerHTML = '<div class="sf-steps-inner"><div class="sf-steps-header"><button type="button" class="sf-steps-close" data-step-action="close" aria-label="Yopish">×</button><h2 id="sfStepsTitle" data-sf-step-text="title"></h2><span class="sf-steps-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 14c-2 0-3 2-3 4s1 3 3 3 3-1 3-3-1-4-3-4Zm8-11c-2 0-3 2-3 4s1 3 3 3 3-1 3-3-1-4-3-4ZM5 10l2-4m9 12 2-4"/></svg></span></div><div class="sf-steps-body"><div class="sf-steps-total"><p data-sf-step-text="today"></p><strong id="sfStepsCount">0</strong><span data-sf-step-text="estimate"></span></div><p id="sfStepsStatus" class="sf-steps-status" role="status" aria-live="polite"></p><div class="sf-steps-actions"><button type="button" class="sf-steps-primary" id="sfStepsStart" data-sf-step-text="start"></button><button type="button" id="sfStepsPause" data-sf-step-text="pause"></button></div><p class="sf-steps-instruction" data-sf-step-text="instruction"></p><div class="sf-steps-goal"><p id="sfStepsGoalSummary"></p><progress id="sfStepsProgress" value="0" max="6000"></progress><form id="sfStepsGoalForm"><label for="sfStepsGoalInput" data-sf-step-text="goal"></label><div class="sf-steps-goal-row"><input id="sfStepsGoalInput" type="number" inputmode="numeric" min="0" max="50000" step="1" aria-describedby="sfStepsGoalHelp sfStepsGoalMessage"><button type="submit" data-sf-step-text="save"></button></div><p id="sfStepsGoalHelp" data-sf-step-text="goalHelp"></p><p id="sfStepsGoalMessage" role="status" aria-live="polite"></p></form></div><p id="sfStepsLimit" class="sf-steps-limit" data-sf-step-text="limitation"></p><p class="sf-steps-note" data-sf-step-text="accuracy"></p><p class="sf-steps-note" data-sf-step-text="privacy"></p><p id="sfStepsStorage" class="sf-steps-storage" data-sf-step-text="storage" hidden></p></div></div>';
      doc.body.appendChild(dialog);
      nodes = { count: dialog.querySelector('#sfStepsCount'), status: dialog.querySelector('#sfStepsStatus'), start: dialog.querySelector('#sfStepsStart'), pause: dialog.querySelector('#sfStepsPause'), goal: dialog.querySelector('#sfStepsGoalInput'), progress: dialog.querySelector('#sfStepsProgress'), goalSummary: dialog.querySelector('#sfStepsGoalSummary'), storage: dialog.querySelector('#sfStepsStorage'), goalMessage: dialog.querySelector('#sfStepsGoalMessage') };
      dialog.querySelector('[data-step-action="close"]').addEventListener('click', function () { close('close'); });
      nodes.start.addEventListener('click', function (event) { if (event.isTrusted !== false) session.start(); });
      nodes.pause.addEventListener('click', function () { session.pause('paused'); });
      dialog.querySelector('#sfStepsGoalForm').addEventListener('submit', function (event) {
        event.preventDefault(); var value = nodes.goal.value.trim(), goal = Number(value);
        var okay = value !== '' && session.setGoal(goal);
        nodes.goal.setAttribute('aria-invalid', okay ? 'false' : 'true');
        nodes.goalMessage.textContent = WORDS[lang()][okay ? 'goalSaved' : 'goalError'];
      });
      dialog.addEventListener('cancel', function (event) { event.preventDefault(); close('escape'); });
      dialog.addEventListener('close', finishClose);
      dialog.addEventListener('click', function (event) {
        if (event.target !== dialog) return;
        var rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close('backdrop');
      });
      dialog.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && typeof dialog.showModal !== 'function') { event.preventDefault(); close('escape'); return; }
        if (event.key !== 'Tab') return;
        var focusable = Array.from(dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]')).filter(function (el) { return el.getClientRects().length; });
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
      });
    }
    function open(options) {
      options = options || {};
      if (!doc.body) return false;
      fixedLang = WORDS[options.lang] ? options.lang : null;
      build();
      if (session instanceof NativeSession) session.refresh();
      if (typeof options.onClose === 'function') closeCallback = options.onClose;
      render(session.today());
      if (!modalOpen) {
        previousFocus = doc.activeElement; closeReason = 'close';
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else {
          dialog.classList.add('sf-steps-fallback');
          dialog.setAttribute('open', ''); dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
          Array.from(doc.body.children).forEach(function (el) { if (el !== dialog) { fallbackInert.push([el, el.inert]); el.inert = true; } });
        }
        modalOpen = true;
      }
      (nodes.start.disabled ? dialog.querySelector('.sf-steps-close') : nodes.start).focus({ preventScroll: true });
      return true;
    }
    session.subscribe(function (value) { render(value); emit('shifotop:steps', value); });
    win.addEventListener('keydown', function (event) {
      if (!modalOpen || !dialog || !dialog.hasAttribute('open') || event.key !== 'Escape') return;
      var activeDialog = doc.activeElement && doc.activeElement.closest ? doc.activeElement.closest('dialog[open]') : null;
      if (activeDialog && activeDialog !== dialog) return;
      event.preventDefault(); event.stopImmediatePropagation(); close('escape');
    }, true);
    win.addEventListener('shifotop:language', function () { render(); });
    win.addEventListener('languagechange', function () { render(); });
    win.addEventListener('storage', function (event) { if (event.key === 'shifotop-language') render(); });
    return Object.freeze({ version: 41, open: open, close: close, today: session.today.bind(session), pause: function () { session.pause('paused'); } });
  }
  return { StepDetector: StepDetector, DailyStore: DailyStore, SensorSession: SensorSession, NativeSession: NativeSession, hasNativeProvider: hasNativeProvider, localDay: localDay, install: install, STORAGE_KEY: STORAGE_KEY };
});
