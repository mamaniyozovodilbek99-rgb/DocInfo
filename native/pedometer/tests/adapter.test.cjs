'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../web/shifo-native-steps-adapter.js'), 'utf8');
const context = { module: { exports: {} }, Promise, Set, Object, Number, Error, TypeError };
vm.runInNewContext(source, context);
const createAdapter = context.module.exports;

class Events {
  constructor() { this.listeners = new Map(); }
  addEventListener(name, fn) { if (!this.listeners.has(name)) this.listeners.set(name, new Set()); this.listeners.get(name).add(fn); }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  dispatchEvent(event) { for (const fn of this.listeners.get(event.type) || []) fn(event); }
  count(name) { return this.listeners.get(name)?.size || 0; }
}
const snapshot = changes => Object.assign({
  available: true, platform: 'ios', source: 'ios-cmpedometer', permission: 'authorized',
  date: '2026-12-28', timeZone: 'Asia/Tashkent', periodStart: '2026-12-27T19:00:00Z',
  steps: 123, updatedAt: '2026-12-28T09:00:00Z', trackingEnabled: false,
  liveUpdates: false, backgroundHistoryAvailable: true, historicalDays: 7
}, changes);
function environment(options = {}) {
  const win = new Events();
  win.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init.detail; } };
  win.Capacitor = {
    isNativePlatform: () => options.native !== false,
    getPlatform: () => options.platform || 'ios',
    isPluginAvailable: () => options.installed !== false
  };
  let value = snapshot(options.value), listener = null, added = 0, removed = 0;
  const calls = [];
  const plugin = { addListener(name, fn) {
    assert.equal(name, 'stepsChanged'); added++; listener = fn;
    const handle = { remove: async () => { removed++; if (listener === fn) listener = null; } };
    return options.addListener ? options.addListener(handle) : Promise.resolve(handle);
  } };
  for (const name of ['available', 'permission', 'requestPermission', 'start', 'stop', 'getToday']) {
    plugin[name] = async () => { calls.push(name); return value; };
  }
  win.ShifoPedometerPlugin = plugin;
  const adapter = createAdapter(win);
  return { win, adapter, calls, set: next => { value = next; }, emit: next => listener?.(next), added: () => added, removed: () => removed };
}
const tick = () => new Promise(resolve => setImmediate(resolve));

test('plain browsers and non-iOS hosts have no native provider and make no native calls', async () => {
  for (const options of [{ native: false }, { platform: 'android' }, { installed: false }]) {
    const env = environment(options);
    assert.equal(env.adapter.isAvailable(), false);
    await assert.rejects(env.adapter.getToday(), { code: 'NATIVE_UNAVAILABLE' });
    assert.deepEqual(env.calls, []);
    await env.adapter.destroy();
  }
});
test('the adapter returns the native total unchanged and freezes the published snapshot', async () => {
  const env = environment();
  env.win.ShifoSteps = { today: () => ({ steps: 9000 }) };
  assert.equal(env.adapter.isAvailable(), true);
  const result = await env.adapter.getToday();
  assert.equal(result.steps, 123);
  assert.equal(env.adapter.cachedToday(), result);
  assert.equal(Object.isFrozen(result), true);
  await env.adapter.destroy();
});
test('denied or unknown step data remains null; it is never fabricated as zero', async () => {
  const env = environment({ value: { permission: 'denied', steps: null, updatedAt: null } });
  const result = await env.adapter.permission();
  assert.equal(result.steps, null); assert.equal(result.permission, 'denied');
  assert.deepEqual(env.calls, ['permission']);
  await env.adapter.destroy();
});
test('invalid native data is rejected rather than exposed as a count', async () => {
  const env = environment();
  for (const value of [snapshot({ steps: -1 }), snapshot({ steps: NaN }), snapshot({ source: 'manual' }), snapshot({ date: 'invalid' })]) {
    env.set(value);
    await assert.rejects(env.adapter.getToday(), { code: 'NATIVE_INVALID_DATA' });
  }
  assert.equal(env.adapter.cachedToday(), null);
  await env.adapter.destroy();
});
test('start and multiple subscribers share one listener; consumer failures do not stop others', async () => {
  const env = environment();
  const received = [];
  const off1 = await env.adapter.subscribe(() => { throw new Error('consumer'); });
  const off2 = await env.adapter.subscribe(value => received.push(value.steps));
  await env.adapter.start();
  env.emit(snapshot({ steps: 124 }));
  assert.equal(env.added(), 1);
  assert.deepEqual(received, [123, 124]);
  off1(); off2();
  env.emit(snapshot({ steps: 125 }));
  assert.deepEqual(received, [123, 124]);
  await env.adapter.destroy();
  assert.equal(env.removed(), 1);
  assert.equal(env.win.count('pagehide'), 0); assert.equal(env.win.count('pageshow'), 0);
  assert.equal(env.calls.includes('stop'), false);
});
test('a native listener resolving after destruction is removed instead of leaked', async () => {
  let finish;
  const env = environment({ addListener: handle => new Promise(resolve => { finish = () => resolve(handle); }) });
  const subscribe = env.adapter.subscribe(() => {});
  const rejected = assert.rejects(subscribe, { code: 'NATIVE_UNAVAILABLE' });
  const destroyed = env.adapter.destroy();
  finish(); await destroyed; await rejected;
  assert.equal(env.removed(), 1); assert.equal(env.adapter.isAvailable(), false);
});
test('pagehide removes the owned listener; pageshow reconnects and refreshes authorized history', async () => {
  const env = environment();
  const values = [];
  await env.adapter.subscribe(value => values.push(value.steps));
  await env.adapter.getToday();
  env.win.dispatchEvent({ type: 'pagehide' }); await tick();
  assert.equal(env.removed(), 1);
  env.set(snapshot({ steps: 170 }));
  env.win.dispatchEvent({ type: 'pageshow' }); await tick();
  assert.equal(env.added(), 2); assert.equal(values.at(-1), 170);
  assert.equal(env.calls.filter(name => name === 'getToday').length, 2);
  await env.adapter.destroy(); assert.equal(env.removed(), 2);
});

