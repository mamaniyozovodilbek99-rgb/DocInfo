'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { StepDetector, DailyStore, SensorSession, NativeSession, hasNativeProvider, localDay, STORAGE_KEY } = require('../shifotop/Shifotop/assets/shifo-steps-v41.js');

function signal(detector, duration, makeSample, dt = 20, start = 0) {
  let count = 0;
  for (let t = start; t < start + duration; t += dt) count += detector.push(Object.assign({ time: t }, makeSample(t)));
  return count;
}
function walking(t, hz = 2, amplitude = 2) {
  return { gravity: { x: 0.05 * Math.sin(t / 77), y: 0, z: 9.81 + amplitude * Math.sin(2 * Math.PI * hz * t / 1000) } };
}
class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(key) { return this.map.get(key) || null; }
  setItem(key, value) { this.map.set(key, String(value)); }
}
class Events {
  constructor() { this.listeners = new Map(); }
  addEventListener(name, fn) { if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  emit(name, event = {}) { for (const fn of [...(this.listeners.get(name) || [])]) fn(event); }
  count(name) { return this.listeners.get(name)?.size || 0; }
}
function environment(permission) {
  const win = new Events(), doc = new Events(), timers = new Map();
  let time = 0, next = 1;
  const base = new Date(2026, 11, 28, 12).getTime();
  doc.hidden = false;
  win.isSecureContext = true;
  win.DeviceMotionEvent = function () {};
  if (permission) win.DeviceMotionEvent.requestPermission = permission;
  win.performance = { now: () => time };
  win.setTimeout = (fn, delay) => { const id = next++; timers.set(id, { fn, at: time + delay, interval: 0 }); return id; };
  win.setInterval = (fn, delay) => { const id = next++; timers.set(id, { fn, at: time + delay, interval: delay }); return id; };
  win.clearTimeout = win.clearInterval = id => timers.delete(id);
  const now = () => base + time;
  const store = new DailyStore(new MemoryStorage(), now);
  const session = new SensorSession(win, doc, store, { now, clock: () => time });
  function advance(delta) {
    const end = time + delta;
    for (;;) {
      const ready = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!ready) break;
      const [id, timer] = ready; time = timer.at;
      if (timer.interval) timer.at += timer.interval; else timers.delete(id);
      timer.fn();
    }
    time = end;
  }
  return { win, doc, store, session, advance, clock: () => time };
}

test('walking signals at 25/50/100 Hz yield one estimated step per cadence cycle after warm-up', () => {
  for (const dt of [40, 20, 10]) {
    const count = signal(new StepDetector(), 20000, t => walking(t), dt);
    assert.ok(count >= 36 && count <= 40, `sample interval ${dt}: ${count}`);
  }
});
test('walking is orientation independent when gravity samples are available', () => {
  const count = signal(new StepDetector(), 20000, t => ({ gravity: { x: 9.81 + 2 * Math.sin(2 * Math.PI * 1.8 * t / 1000), y: 0, z: 0 } }));
  assert.ok(count >= 32 && count <= 36, String(count));
});
test('linear-acceleration fallback does not double-count the absolute-value waveform', () => {
  const count = signal(new StepDetector(), 20000, t => ({ acceleration: { x: 0, y: 2 * Math.sin(2 * Math.PI * 2 * t / 1000), z: 0 } }));
  assert.ok(count >= 36 && count <= 40, String(count));
});
test('no motion, deterministic low-amplitude jitter and null data produce zero', () => {
  assert.equal(signal(new StepDetector(), 20000, () => ({ gravity: { x: 0, y: 0, z: 9.81 } })), 0);
  assert.equal(signal(new StepDetector(), 20000, t => walking(t, 7, 0.14)), 0);
  assert.equal(signal(new StepDetector(), 20000, () => ({ gravity: { x: null, y: null, z: null } })), 0);
});
test('an isolated bump cannot pass the consecutive-cadence confirmation', () => {
  const count = signal(new StepDetector(), 10000, t => ({ gravity: { x: 0, y: 0, z: 9.81 - 1.4 * Math.exp(-(((t - 2700) / 80) ** 2)) + 3 * Math.exp(-(((t - 2900) / 80) ** 2)) } }));
  assert.equal(count, 0);
});
test('fast shaking, very slow invalid cadence and extreme rotation are suppressed', () => {
  assert.equal(signal(new StepDetector(), 20000, t => walking(t, 4.5, 4)), 0);
  assert.equal(signal(new StepDetector(), 20000, t => walking(t, 0.45, 3)), 0);
  assert.equal(signal(new StepDetector(), 20000, t => Object.assign(walking(t), { rotation: { alpha: 500, beta: 0, gamma: 0 } })), 0);
});
test('long gaps clear a partially confirmed walk instead of joining isolated bursts', () => {
  const d = new StepDetector();
  const first = signal(d, 1800, t => walking(t));
  const second = signal(d, 1800, t => walking(t), 20, 5000);
  assert.equal(first + second, 0);
});
test('non-finite samples and large outliers cannot add steps', () => {
  const d = new StepDetector();
  assert.equal(signal(d, 5000, () => ({ gravity: { x: NaN, y: 0, z: 9.81 } })), 0);
  assert.equal(signal(d, 5000, () => ({ gravity: { x: 100, y: 0, z: 9.81 } }), 20, 5000), 0);
});

test('daily totals persist, reset on the local calendar day and retain the independent goal', () => {
  const storage = new MemoryStorage();
  let now = new Date(2026, 11, 28, 23, 59, 59).getTime();
  const store = new DailyStore(storage, () => now);
  store.add(4); assert.equal(store.setGoal(8000), true);
  assert.equal(new DailyStore(storage, () => now).value.steps, 4);
  assert.equal(store.value.steps, 4);
  now += 2000; assert.equal(store.rollover(), true);
  assert.equal(store.value.steps, 0); assert.equal(store.value.goal, 8000);
  assert.equal(store.value.date, localDay(now));
});
test('corrupt storage, old manual/demo data, invalid totals and invalid goals are ignored', () => {
  const storage = new MemoryStorage(), now = Date.now();
  storage.setItem(STORAGE_KEY, 'broken');
  assert.equal(new DailyStore(storage, () => now).value.steps, 0);
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, date: localDay(now), steps: 9876, goal: 8000, source: 'manual' }));
  assert.equal(new DailyStore(storage, () => now).value.steps, 0);
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, date: localDay(now), steps: -2, goal: -100, source: 'device-motion' }));
  const store = new DailyStore(storage, () => now);
  assert.equal(store.value.steps, 0); assert.equal(store.value.goal, 6000);
  assert.equal(store.setGoal(1.5), false); assert.equal(store.setGoal(499), false);
  assert.equal(store.setGoal(0), true); assert.equal(store.value.steps, 0);
});
test('blocked storage keeps honest in-memory estimates without throwing', () => {
  const store = new DailyStore({ getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } });
  store.add(4);
  assert.equal(store.value.steps, 4); assert.equal(store.storageAvailable, false);
});
test('BFCache-stale save and new increments preserve the newer total and goal without double adding', () => {
  const storage = new MemoryStorage(), now = Date.now();
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, date: localDay(now), steps: 100, goal: 6000, source: 'device-motion' }));
  const home = new DailyStore(storage, () => now), index = new DailyStore(storage, () => now);
  for (let i = 0; i < 12; i++) index.add(4);
  index.add(2); index.setGoal(8000);
  home.save();
  assert.equal(home.value.steps, 150); assert.equal(home.value.goal, 8000);
  home.add(1); assert.equal(home.value.steps, 151);
  home.save(); assert.equal(home.value.steps, 151);
  index.reconcile(); assert.equal(index.value.steps, 151);
});

test('permission request runs synchronously before the returned promise resolves; data start is conditional', async () => {
  let requested = 0;
  const env = environment(() => { requested++; return Promise.resolve('granted'); });
  assert.equal(env.win.count('devicemotion'), 0);
  const pending = env.session.start(); assert.equal(requested, 1);
  assert.equal(env.win.count('devicemotion'), 0);
  assert.equal(await pending, true); assert.equal(env.win.count('devicemotion'), 1);
  assert.equal(env.session.today().status, 'waiting');
  env.session.destroy();
});
test('denied permission never attaches the sensor listener', async () => {
  const env = environment(() => Promise.resolve('denied'));
  assert.equal(await env.session.start(), false);
  assert.equal(env.session.today().status, 'denied'); assert.equal(env.win.count('devicemotion'), 0);
  env.session.destroy();
});
test('insecure, missing API and Permissions Policy restrictions have distinct states', async () => {
  for (const state of ['insecure', 'unsupported', 'blocked']) {
    const env = environment();
    if (state === 'insecure') env.win.isSecureContext = false;
    if (state === 'unsupported') env.win.DeviceMotionEvent = undefined;
    if (state === 'blocked') env.doc.permissionsPolicy = { allowsFeature: () => false };
    assert.equal(await env.session.start(), false); assert.equal(env.session.today().status, state);
    assert.equal(env.win.count('devicemotion'), 0); env.session.destroy();
  }
});
test('missing or null sensor events time out without inventing steps', async () => {
  const env = environment(); await env.session.start();
  env.win.emit('devicemotion', { isTrusted: true, accelerationIncludingGravity: { x: null, y: null, z: null } });
  env.advance(7000);
  assert.equal(env.session.today().steps, 0); assert.equal(env.session.today().status, 'no-data');
  assert.equal(env.win.count('devicemotion'), 0); env.session.destroy();
});
test('all-zero gravity samples do not pretend a usable phone sensor is active', async () => {
  const env = environment(); await env.session.start();
  for (let t = 0; t < 7000; t += 100) {
    env.advance(100); env.win.emit('devicemotion', { isTrusted: true, accelerationIncludingGravity: { x: 0, y: 0, z: 0 } });
  }
  assert.equal(env.session.today().steps, 0); assert.equal(env.session.today().status, 'no-data');
  env.session.destroy();
});
test('synthetic motion events are ignored; trusted walking events update the real-session estimate', async () => {
  const env = environment(); await env.session.start();
  for (let t = 0; t < 6000; t += 20) {
    env.advance(20); env.win.emit('devicemotion', { isTrusted: false, accelerationIncludingGravity: walking(t).gravity });
  }
  assert.equal(env.session.today().steps, 0);
  for (let t = 0; t < 12000; t += 20) {
    env.advance(20); env.win.emit('devicemotion', { isTrusted: true, accelerationIncludingGravity: walking(t).gravity });
  }
  assert.ok(env.session.today().steps >= 20 && env.session.today().steps <= 24);
  assert.equal(env.session.today().source, 'device-motion'); assert.equal(env.session.today().estimated, true);
  env.session.destroy();
});
test('hidden/pagehide pause removes listeners and visible/pageshow does not silently restart', async () => {
  const env = environment(); await env.session.start();
  env.doc.hidden = true; env.doc.emit('visibilitychange');
  assert.equal(env.win.count('devicemotion'), 0); assert.equal(env.session.today().status, 'hidden');
  env.doc.hidden = false; env.doc.emit('visibilitychange'); env.win.emit('pageshow');
  assert.equal(env.session.today().running, false); assert.equal(env.win.count('devicemotion'), 0);
  await env.session.start(); env.win.emit('pagehide');
  assert.equal(env.win.count('devicemotion'), 0); env.session.destroy();
});
test('a late permission response cannot restart a session paused while permission was pending', async () => {
  let resolve;
  const env = environment(() => new Promise(r => { resolve = r; }));
  const start = env.session.start(); env.doc.hidden = true; env.doc.emit('visibilitychange'); resolve('granted');
  assert.equal(await start, false); assert.equal(env.session.today().running, false);
  assert.equal(env.win.count('devicemotion'), 0); env.session.destroy();
});
test('pageshow, visibility return and storage changes reconcile the latest same-day total/goal', () => {
  const env = environment();
  const other = new DailyStore(env.store.storage, env.store.now);
  other.add(4); other.setGoal(9000); env.win.emit('pageshow');
  assert.equal(env.store.value.steps, 4); assert.equal(env.store.value.goal, 9000);
  other.add(4); env.doc.emit('visibilitychange'); assert.equal(env.store.value.steps, 8);
  other.setGoal(0); env.win.emit('storage', { key: STORAGE_KEY }); assert.equal(env.store.value.goal, 0);
  env.session.pause(); assert.equal(new DailyStore(env.store.storage, env.store.now).value.steps, 8);
  env.session.destroy();
});

function nativeEnvironment(permission = 'authorized') {
  const win = new Events(), doc = new Events(), storage = new MemoryStorage();
  let now = new Date(2026, 11, 28, 12).getTime(), listener, permissionResult;
  doc.hidden = false;
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, date: localDay(now), steps: 9000, goal: 8000, source: 'device-motion' }));
  const store = new DailyStore(storage, () => now), calls = [];
  let value = { available: true, platform: 'ios', source: 'ios-cmpedometer', date: localDay(now), steps: permission === 'authorized' ? 120 : null,
    permission, trackingEnabled: false, liveUpdates: false, backgroundHistoryAvailable: permission === 'authorized', updatedAt: '2026-12-28T07:00:00Z' };
  const adapter = {
    isAvailable: () => true,
    cachedToday: () => null,
    subscribe: async fn => { listener = fn; return () => { listener = null; }; },
    permission: async () => { calls.push('permission'); return value; },
    requestPermission: async () => { calls.push('requestPermission'); if (permissionResult) value = await permissionResult; return value; },
    getToday: async () => { calls.push('getToday'); return value; },
    start: async () => { calls.push('start'); value = { ...value, trackingEnabled: true, liveUpdates: true }; return value; },
    stop: async () => { calls.push('stop'); value = { ...value, trackingEnabled: false, liveUpdates: false }; return value; }
  };
  win.ShifoNativeSteps = adapter;
  win.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios' };
  const session = new NativeSession(win, doc, store, adapter, { now: () => now });
  return { win, doc, store, storage, calls, session, set: change => { value = { ...value, ...change }; },
    emit: () => listener?.(value), later: ms => { now += ms; }, deferPermission: pending => { permissionResult = pending; } };
}
const flushNative = () => new Promise(resolve => setImmediate(resolve));

test('native selection requires an installed iOS bridge, never a browser global alone', () => {
  const win = { ShifoNativeSteps: { isAvailable: () => true } };
  assert.equal(hasNativeProvider(win), false);
  win.Capacitor = { isNativePlatform: () => false, getPlatform: () => 'ios' };
  assert.equal(hasNativeProvider(win), false);
  win.Capacitor.isNativePlatform = () => true;
  assert.equal(hasNativeProvider(win), true);
  win.Capacitor.getPlatform = () => 'android';
  assert.equal(hasNativeProvider(win), false);
});
test('native UI uses the OS total alone, preserves the separate goal, and never overwrites web counts', async () => {
  const env = nativeEnvironment();
  assert.equal(env.session.today().steps, null);
  await env.session.ready;
  assert.equal(env.session.today().steps, 120);
  assert.equal(env.session.today().source, 'ios-cmpedometer');
  assert.equal(env.session.today().goal, 8000);
  assert.equal(env.session.setGoal(7000), true);
  const saved = JSON.parse(env.storage.getItem(STORAGE_KEY));
  assert.equal(saved.steps, 9000); assert.equal(saved.goal, 7000);
  assert.equal(env.win.count('devicemotion'), 0);
  env.session.destroy();
});
test('native initialization never requests consent; denied remains null and cannot start updates', async () => {
  for (const permission of ['notDetermined', 'denied', 'restricted']) {
    const env = nativeEnvironment(permission); await env.session.ready;
    assert.equal(env.calls.includes('requestPermission'), false);
    assert.equal(env.session.today().steps, null);
    await env.session.start();
    assert.equal(env.calls.includes('requestPermission'), permission === 'notDetermined');
    assert.equal(env.calls.includes('start'), false);
    assert.equal(env.win.count('devicemotion'), 0);
    env.session.destroy();
  }
});
test('native Start requests consent only from that action and enables live updates after grant', async () => {
  const env = nativeEnvironment('notDetermined'); await env.session.ready;
  env.deferPermission(Promise.resolve({ available: true, source: 'ios-cmpedometer', date: env.session.today().date, steps: 130, permission: 'authorized' }));
  assert.equal(await env.session.start(), true);
  assert.equal(env.calls.includes('requestPermission'), true);
  assert.ok(env.calls.indexOf('requestPermission') < env.calls.indexOf('start'));
  assert.equal(env.session.today().steps, 130); assert.equal(env.session.today().running, true);
  assert.equal(env.session.today().status, 'counting');
  await env.session.pause(); assert.equal(env.session.today().running, false);
  assert.equal(env.session.today().steps, 130);
  env.session.destroy();
});
test('pause invalidates a pending native consent action so it cannot start later', async () => {
  const env = nativeEnvironment('notDetermined'); await env.session.ready;
  let resolve;
  env.deferPermission(new Promise(done => { resolve = done; }));
  const start = env.session.start(); await flushNative();
  assert.equal(env.calls.includes('requestPermission'), true);
  await env.session.pause();
  resolve({ available: true, source: 'ios-cmpedometer', date: env.session.today().date, steps: 130, permission: 'authorized' });
  assert.equal(await start, false); assert.equal(env.calls.includes('start'), false);
  assert.equal(env.session.today().busy, false);
  env.session.destroy();
});
test('native resume refreshes OS history without adding the stored web total; old-day data is unknown', async () => {
  const env = nativeEnvironment(); await env.session.ready;
  env.doc.hidden = true; env.doc.emit('visibilitychange');
  env.set({ steps: 450 }); env.doc.hidden = false; env.doc.emit('visibilitychange'); await flushNative();
  assert.equal(env.session.today().steps, 450);
  env.later(24 * 60 * 60 * 1000);
  assert.equal(env.session.today().steps, null);
  env.set({ date: env.session.today().date, steps: 7 }); env.win.emit('pageshow'); await flushNative();
  assert.equal(env.session.today().steps, 7);
  env.session.destroy();
  assert.equal(env.doc.count('visibilitychange'), 0); assert.equal(env.win.count('pageshow'), 0);
});
