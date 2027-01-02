const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const app = path.resolve(__dirname, '../shifotop/Shifotop');
const origin = 'https://example.test';
const scope = origin + '/';
const callbacks = {};
const files = new Map();
const deleted = [];
let installed = [], networkCalls = 0, claimed = false, skipped = false;
const cache = {
  addAll: async urls => { installed = urls; },
  match: async url => files.get(url),
  put: async (url, value) => files.set(url, value)
};
const sandbox = {
  URL, Response,
  self: { registration: { scope }, location: { origin },
    addEventListener: (name, fn) => { callbacks[name] = fn; },
    skipWaiting: async () => { skipped = true; },
    clients: { claim: async () => { claimed = true; } }
  },
  caches: {
    open: async name => { assert.equal(name, 'shifotop-shell-v46'); return cache; },
    match: async url => files.get(url),
    keys: async () => ['shifotop-shell-v40', 'shifotop-shell-v41', 'shifotop-shell-v43', 'shifotop-shell-v44', 'shifotop-shell-v45', 'other-application'],
    delete: async name => { deleted.push(name); return true; }
  },
  fetch: async () => { networkCalls++; throw new Error('offline'); }
};
vm.runInNewContext(readFileSync(path.join(app, 'sw.js'), 'utf8'), sandbox);
async function lifecycle(name) {
  let pending;
  callbacks[name]({ waitUntil: value => { pending = value; } });
  await pending;
}
function fetchEvent(url, options = {}) {
  const pending = [];
  let response;
  callbacks.fetch({
    request: { url, method: options.method || 'GET', mode: options.mode || 'cors' },
    waitUntil: value => pending.push(value),
    respondWith: value => { response = value; }
  });
  return response && Promise.all([response, ...pending]).then(([result]) => result);
}
(async () => {
  await lifecycle('install');
  assert.equal(skipped, true);
  assert(installed.includes('./assets/shifo-steps-v41.js?v=44'));
  assert(installed.includes('./assets/shifo-body-v41.js?v=46'));
  assert(installed.includes('./assets/shifo-body-v41.css?v=46'));
  assert(installed.includes('./assets/shifo-all-section-headers-v45.css?v=45'));
  assert(installed.includes('./assets/shifo-unified-v32.css?v=44'));
  for (const asset of installed) assert(existsSync(path.join(app, asset.split('?')[0])), 'Missing precache asset: ' + asset);
  await lifecycle('activate');
  assert.deepEqual(deleted, ['shifotop-shell-v40','shifotop-shell-v41','shifotop-shell-v43','shifotop-shell-v44','shifotop-shell-v45']);
  assert.equal(claimed, true);
  for (const url of [origin + '/api/profile', origin + '/index.html?open=profile', 'https://database.example.test/private']) {
    assert.equal(fetchEvent(url), undefined, 'Private or unrelated response must not be cached');
  }
  assert.equal(fetchEvent(origin + '/free-home.html', { method: 'POST' }), undefined);
  files.set(scope + 'free-home.html', new Response('<main>offline home</main>'));
  const home = await fetchEvent(scope + '?lang=uz', { mode: 'navigate' });
  assert.match(await home.text(), /offline home/);
  assert.equal(networkCalls, 1);
  const cssURL = scope + 'assets/shifo-unified-v32.css?v=44';
  files.set(cssURL, new Response('cached css'));
  assert.equal(await (await fetchEvent(cssURL)).text(), 'cached css');
  assert.equal(networkCalls, 1, 'Versioned cached asset must work offline');
  assert.equal(fetchEvent(scope + 'assets/shifo-unified-v32.css?v=40'), undefined);
  files.delete(scope + 'free-home.html');
  assert.equal((await fetchEvent(scope, { mode: 'navigate' })).status, 503);
  // An online visit must replace the initial snapshot even without a new worker.
  const homeURL = scope + 'free-home.html';
  const navigate = (url = homeURL) => fetchEvent(url, { mode: 'navigate' });
  const html = (body, headers = {}) => new Response(body, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...headers }
  });
  const offline = sandbox.fetch;
  files.set(homeURL, html('old'));
  sandbox.fetch = async () => html('new');
  assert.equal(await (await navigate()).text(), 'new');
  sandbox.fetch = offline;
  assert.equal(await (await navigate(scope + '?lang=uz')).clone().text(), 'new',
    'Offline navigation should use the latest public home');

  // A route, private response, or error must never replace the public document.
  const redirected = html('redirect');
  Object.defineProperty(redirected, 'redirected', { value: true });
  for (const [url, response] of [
    [scope, html('index')], [homeURL + '?open=profile', html('profile')],
    [homeURL, html('private', { 'Cache-Control': 'private, no-cache' })],
    [homeURL, html('personal', { Vary: 'Accept-Encoding, Cookie' })],
    [homeURL, redirected], [homeURL, new Response('not HTML')],
    [homeURL, new Response('error', { status: 500, headers: { 'Content-Type': 'text/html' } })]
  ]) {
    sandbox.fetch = async () => response;
    assert.equal(await navigate(url), response);
    assert.equal(await files.get(homeURL).clone().text(), 'new');
  }
  cache.put = async () => { throw new Error('quota exceeded'); };
  sandbox.fetch = async () => html('live');
  assert.equal(await (await navigate()).text(), 'live', 'Cache failure must not mask online content');
  console.log('Service worker: home refresh, offline home/assets, cache scope, private-response exclusion and cache migration pass.');
})().catch(error => { console.error(error); process.exitCode = 1; });
