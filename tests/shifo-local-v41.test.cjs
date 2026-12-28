'use strict';
// Run: node tests/shifo-local-v41.test.cjs. No browser, GPS, phone, or network calls.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
let documentStub;
class ElementStub {
  constructor(tag) {
    this.tagName = tag.toUpperCase(); this.children = []; this.handlers = {};
    this.attributes = {}; this.dataset = {}; this.style = {}; this.isConnected = true;
    this.value = ''; this.textContent = ''; this.classList = { add() {} };
  }
  append(...items) { for (const item of items) { item.parent = this; item.isConnected = true; this.children.push(item); } }
  replaceChildren(...items) {
    for (const item of this.children) { item.isConnected = false; item.parent = null; }
    this.children = []; this.append(...items);
  }
  setAttribute(key, value) { this.attributes[key] = String(value); }
  removeAttribute(key) { delete this.attributes[key]; }
  addEventListener(type, handler) { (this.handlers[type] ??= []).push(handler); }
  fire(type, extra = {}) { for (const handler of this.handlers[type] || []) handler({ preventDefault() {}, stopPropagation() {}, ...extra }); }
  focus() { documentStub.activeElement = this; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); this.isConnected = false; }
  getClientRects() { return this.isConnected ? [{}] : []; }
  querySelectorAll() { return walk(this).filter(item => ['A', 'BUTTON', 'INPUT'].includes(item.tagName) && !item.disabled); }
}
function walk(element) { return [element, ...element.children.flatMap(walk)]; }
const requests = [];
documentStub = {
  documentElement: { lang: 'uz' }, body: new ElementStub('body'),
  activeElement: new ElementStub('button'), createElement: tag => new ElementStub(tag)
};
const sandbox = {
  URL, document: documentStub,
  navigator: { geolocation: { getCurrentPosition(success, error, options) { requests.push({ success, error, options }); } } },
  window: {
    addEventListener() {}, requestAnimationFrame(callback) { callback(); },
    fetch() { throw Error('Unexpected fetch'); }, open() { throw Error('Unexpected popup'); },
    get localStorage() { throw Error('Unexpected storage'); }
  }
};
const source = fs.readFileSync(path.resolve(__dirname, '../shifotop/Shifotop/assets/shifo-local-v41.js'), 'utf8');
vm.createContext(sandbox); vm.runInContext(source, sandbox);
const nearby = sandbox.window.ShifoNearby, about = sandbox.window.ShifoAbout;
let checks = 0;
function check(callback) { callback(); checks++; }
function find(predicate) { return walk(documentStub.body).find(predicate); }
function gpsButton() { return find(item => item.tagName === 'BUTTON' && item.textContent === 'Joylashuvimdan foydalanish'); }
function dialog() { return find(item => item.tagName === 'DIALOG'); }

nearby.open();
check(() => assert.equal(requests.length, 0));
check(() => assert.equal(dialog().dataset.panel, 'nearby'));
check(() => assert.equal(find(item => item.href === 'tel:103').tagName, 'A'));
gpsButton().fire('click');
check(() => assert.equal(requests.length, 1));
check(() => assert.equal(requests[0].options.timeout, 8000));
check(() => assert.equal(requests[0].options.enableHighAccuracy, false));
check(() => assert.equal(requests[0].options.maximumAge, 30000));
requests[0].success({ coords: { latitude: 41.31, longitude: 69.27 } });
const locationLink = find(item => item.tagName === 'A' && item.className.includes('sf-local-primary'));
check(() => {
  const url = new URL(locationLink.href);
  assert.equal(url.origin, 'https://www.google.com'); assert.equal(url.pathname, '/maps/search/');
  assert.equal(url.searchParams.get('api'), '1');
  assert.equal(url.searchParams.get('query'), 'hospitals near 41.310000,69.270000');
  assert.equal(url.searchParams.has('center'), false);
});
check(() => assert.ok(walk(dialog()).some(item => item.textContent.includes('Google Mapsga yuboriladi'))));
const input = find(item => item.tagName === 'INPUT'), form = find(item => item.tagName === 'FORM');
input.value = ' '; form.fire('submit');
check(() => assert.equal(input.attributes['aria-invalid'], 'true'));
input.value = 'Tashkent & <script>'; form.fire('submit');
check(() => {
  const link = find(item => item.tagName === 'A' && item.className.includes('sf-local-primary'));
  assert.equal(new URL(link.href).searchParams.get('query'), 'hospitals near Tashkent & <script>');
  assert.equal(walk(dialog()).some(item => item.tagName === 'SCRIPT'), false);
});
let closed;
nearby.close(); nearby.open({ onClose: reason => closed = reason });
gpsButton().fire('click'); const late = requests.at(-1); nearby.close('escape');
late.success({ coords: { latitude: 41, longitude: 69 } });
check(() => assert.equal(closed, 'escape'));
check(() => assert.equal(dialog(), undefined));
nearby.open(); gpsButton().fire('click'); requests.at(-1).error({ code: 1 });
check(() => assert.ok(walk(dialog()).some(item => item.textContent.includes('ruxsat berilmadi'))));
gpsButton().fire('click'); requests.at(-1).error({ code: 3 });
check(() => assert.ok(walk(dialog()).some(item => item.textContent.includes('vaqti tugadi'))));
nearby.close();
const before = requests.length; about.open();
check(() => assert.equal(requests.length, before));
check(() => { for (const url of ['https://t.me/shifotop', 'https://instagram.com/shifotop', 'https://www.shifo-top.uz/']) assert.ok(find(item => item.href === url)); });
about.close();
for (const lang of ['uz', 'ru', 'en']) {
  documentStub.documentElement.lang = lang;
  nearby.open(); check(() => assert.ok(find(item => item.tagName === 'H2').textContent)); nearby.close();
  about.open(); check(() => assert.ok(find(item => item.tagName === 'H2').textContent)); about.close();
}
check(() => assert.equal(/\.innerHTML\s*=|insertAdjacentHTML|window\.open\s*\(|localStorage|\bfetch\s*\(/.test(source), false));
console.log(`PASS: ${checks} local-panel checks — explicit GPS, Maps query, manual input, permission/timeout, stale callbacks, About links, locales, no storage/network/popup/HTML sinks.`);
