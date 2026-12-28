/* Optional iOS provider. Copy into web assets after the native runtime is bundled.
 * This adapter never adds OS totals to ShifoSteps' foreground estimates.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  if (root && !root.ShifoNativeSteps) root.ShifoNativeSteps = factory(root);
})(typeof window === 'undefined' ? null : window, function (win) {
  'use strict';
  var plugin = null, handle = null, pending = null, generation = 0, disposed = false;
  var cached = null, subscribers = new Set();
  function unavailable() { var error = new Error('The installed iOS pedometer bridge is unavailable.'); error.code = 'NATIVE_UNAVAILABLE'; return error; }
  function isAvailable() {
    var cap = win.Capacitor;
    try { return !disposed && !!cap && cap.isNativePlatform() && cap.getPlatform() === 'ios' && cap.isPluginAvailable('ShifoPedometer'); }
    catch (_) { return false; }
  }
  function native() {
    if (!isAvailable()) throw unavailable();
    if (!plugin) {
      var cap = win.Capacitor;
      plugin = win.ShifoPedometerPlugin || (cap.Plugins && cap.Plugins.ShifoPedometer);
      if (!plugin && typeof cap.registerPlugin === 'function') plugin = cap.registerPlugin('ShifoPedometer');
    }
    if (!plugin) throw unavailable();
    return plugin;
  }
  function emit(name, detail) {
    try { win.dispatchEvent(new win.CustomEvent(name, { detail: detail })); } catch (_) {}
  }
  function publish(value) {
    if (!value || value.source !== 'ios-cmpedometer' || !/^\d{4}-\d{2}-\d{2}$/.test(value.date || '') ||
        !(value.steps === null || (Number.isSafeInteger(value.steps) && value.steps >= 0))) {
      var error = new Error('Invalid native step snapshot.'); error.code = 'NATIVE_INVALID_DATA'; throw error;
    }
    if (disposed) return value;
    cached = Object.freeze(Object.assign({}, value));
    subscribers.forEach(function (fn) { try { fn(cached); } catch (_) {} });
    emit('shifotop:native-steps', cached);
    return cached;
  }
  function ensureListener() {
    if (disposed) return Promise.reject(unavailable());
    if (handle) return Promise.resolve(handle);
    if (pending) return pending;
    var instance;
    try { instance = native(); } catch (error) { return Promise.reject(error); }
    var current = generation;
    var request = Promise.resolve(instance.addListener('stepsChanged', function (value) {
      if (disposed || current !== generation) return;
      try { publish(value); } catch (error) { emit('shifotop:native-steps-error', { code: error.code }); }
    })).then(function (listener) {
      if (disposed || current !== generation) { return Promise.resolve(listener.remove()).then(function () { return null; }); }
      handle = listener; return listener;
    }).finally(function () { if (pending === request) pending = null; });
    pending = request; return request;
  }
  function detach() {
    generation += 1;
    var oldHandle = handle, oldPending = pending;
    handle = null; pending = null;
    var jobs = [];
    if (oldHandle) jobs.push(Promise.resolve(oldHandle.remove()));
    if (oldPending) jobs.push(oldPending.catch(function () {}));
    return Promise.all(jobs).then(function () {});
  }
  function invoke(method) {
    var instance;
    try { instance = native(); } catch (error) { return Promise.reject(error); }
    return Promise.resolve().then(function () { return instance[method](); }).then(publish);
  }
  function pageHide() { detach().catch(function () {}); }
  function pageShow() {
    if (!isAvailable()) return;
    ensureListener().then(function () {
      if (cached && cached.permission === 'authorized') return invoke('getToday');
    }).catch(function (error) { emit('shifotop:native-steps-error', { code: error.code || 'NATIVE_REFRESH_FAILED' }); });
  }
  win.addEventListener('pagehide', pageHide);
  win.addEventListener('pageshow', pageShow);
  return Object.freeze({
    isAvailable: isAvailable,
    available: function () { return invoke('available'); },
    permission: function () { return invoke('permission'); },
    requestPermission: function () { return invoke('requestPermission'); },
    start: function () { return ensureListener().then(function () { return invoke('start'); }); },
    stop: function () { return invoke('stop'); },
    getToday: function () { return invoke('getToday'); },
    cachedToday: function () { return cached; },
    subscribe: function (listener) {
      if (typeof listener !== 'function') return Promise.reject(new TypeError('A listener function is required.'));
      return ensureListener().then(function () {
        if (disposed) throw unavailable();
        subscribers.add(listener); if (cached) { try { listener(cached); } catch (_) {} }
        return function () { subscribers.delete(listener); };
      });
    },
    destroy: function () {
      disposed = true; subscribers.clear();
      win.removeEventListener('pagehide', pageHide); win.removeEventListener('pageshow', pageShow);
      return detach();
    }
  });
});
